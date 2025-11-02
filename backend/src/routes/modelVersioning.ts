import express from 'express';
import multer from 'multer';
import { ModelVersioningService } from '../services/modelVersioningService';
import { authenticateToken } from '../auth/middleware';
import { auditLog } from '../utils/auditLogger';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });
const modelVersioningService = new ModelVersioningService();

// ==================== MODEL REGISTRY ====================

/**
 * Get all models for a team
 */
router.get('/registry', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.query;
    
    if (!teamId) {
      return res.status(400).json({ error: 'Team ID is required' });
    }

    const models = await modelVersioningService.getModelRegistry(teamId as string, true);
    res.json(models);
  } catch (error) {
    console.error('Failed to get model registry:', error);
    res.status(500).json({ error: 'Failed to fetch model registry' });
  }
});

/**
 * Create a new model registry entry
 */
router.post('/registry', authenticateToken, async (req, res) => {
  try {
    const { name, description, teamId, modelType, framework, tags, metadata } = req.body;
    const userId = req.user.id;

    if (!name || !teamId || !modelType || !framework) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const modelId = await modelVersioningService.createModelRegistry({
      name,
      description,
      teamId,
      modelType,
      framework,
      tags,
      metadata
    });

    await auditLog(userId, 'model_registry_created', 'model', modelId, name);

    res.json({ id: modelId, message: 'Model registry created successfully' });
  } catch (error) {
    console.error('Failed to create model registry:', error);
    res.status(500).json({ error: 'Failed to create model registry' });
  }
});

// ==================== MODEL VERSIONS ====================

/**
 * Get all versions for a model
 */
router.get('/:modelId/versions', authenticateToken, async (req, res) => {
  try {
    const { modelId } = req.params;
    
    // Get model info to verify team access
    const models = await modelVersioningService.getModelRegistry(req.user.teamId, false);
    const model = models.find(m => m.id === modelId);
    
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    // Get versions directly from database
    const versions = await modelVersioningService.pool.query(
      'SELECT * FROM model_versions WHERE model_id = $1 ORDER BY created_at DESC',
      [modelId]
    );

    res.json(versions.rows);
  } catch (error) {
    console.error('Failed to get model versions:', error);
    res.status(500).json({ error: 'Failed to fetch model versions' });
  }
});

/**
 * Create a new model version
 */
router.post('/versions', authenticateToken, upload.array('artifacts', 10), async (req, res) => {
  try {
    const {
      modelId,
      versionNumber,
      versionAlias,
      description,
      trainingConfig,
      hyperparams,
      inputSchema,
      outputSchema
    } = req.body;

    const userId = req.user.id;

    if (!modelId || !versionNumber) {
      return res.status(400).json({ error: 'Model ID and version number are required' });
    }

    // Parse JSON fields
    const configData = {
      modelId,
      versionNumber,
      versionAlias,
      description,
      trainingConfig: trainingConfig ? JSON.parse(trainingConfig) : {},
      hyperparams: hyperparams ? JSON.parse(hyperparams) : {},
      inputSchema: inputSchema ? JSON.parse(inputSchema) : {},
      outputSchema: outputSchema ? JSON.parse(outputSchema) : {}
    };

    // Process artifacts
    const artifacts = (req.files as Express.Multer.File[]).map(file => ({
      type: getArtifactTypeFromFilename(file.originalname),
      filePath: file.path,
      fileName: file.originalname
    }));

    const versionId = await modelVersioningService.createModelVersion(configData, artifacts, userId);

    await auditLog(userId, 'model_version_created', 'model_version', versionId, 
      `${modelId}:${versionNumber}`);

    res.json({ id: versionId, message: 'Model version created successfully' });
  } catch (error) {
    console.error('Failed to create model version:', error);
    res.status(500).json({ error: 'Failed to create model version' });
  }
});

/**
 * Delete a model version
 */
router.delete('/versions/:versionId', authenticateToken, async (req, res) => {
  try {
    const { versionId } = req.params;
    const userId = req.user.id;

    await modelVersioningService.pool.query(
      'DELETE FROM model_versions WHERE id = $1',
      [versionId]
    );

    await auditLog(userId, 'model_version_deleted', 'model_version', versionId, versionId);

    res.json({ message: 'Model version deleted successfully' });
  } catch (error) {
    console.error('Failed to delete model version:', error);
    res.status(500).json({ error: 'Failed to delete model version' });
  }
});

// ==================== VALIDATION ====================

/**
 * Get validation runs for a model version
 */
router.get('/:modelVersionId/validation-runs', authenticateToken, async (req, res) => {
  try {
    const { modelVersionId } = req.params;

    const result = await modelVersioningService.pool.query(
      'SELECT * FROM model_validation_runs WHERE model_version_id = $1 ORDER BY started_at DESC',
      [modelVersionId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Failed to get validation runs:', error);
    res.status(500).json({ error: 'Failed to fetch validation runs' });
  }
});

/**
 * Run validation tests on a model version
 */
router.post('/validation/run', authenticateToken, async (req, res) => {
  try {
    const { modelVersionId, validationTypes, testDatasetUri, customThreshold } = req.body;
    const userId = req.user.id;

    if (!modelVersionId || !validationTypes || validationTypes.length === 0) {
      return res.status(400).json({ error: 'Model version ID and validation types are required' });
    }

    const runIds = await modelVersioningService.runModelValidation(
      modelVersionId,
      validationTypes,
      testDatasetUri
    );

    await auditLog(userId, 'validation_started', 'model_version', modelVersionId, 
      `Validation: ${validationTypes.join(', ')}`);

    res.json({ runIds, message: 'Validation started successfully' });
  } catch (error) {
    console.error('Failed to run validation:', error);
    res.status(500).json({ error: 'Failed to start validation' });
  }
});

// ==================== DEPLOYMENT ====================

/**
 * Get all deployments for a team
 */
router.get('/deployments', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.query;

    const result = await modelVersioningService.pool.query(
      `SELECT md.*, mv.version_number, mr.name as model_name
       FROM model_deployments md
       JOIN model_versions mv ON md.model_version_id = mv.id
       JOIN model_registry mr ON mv.model_id = mr.id
       WHERE mr.team_id = $1
       ORDER BY md.deployed_at DESC`,
      [teamId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Failed to get deployments:', error);
    res.status(500).json({ error: 'Failed to fetch deployments' });
  }
});

/**
 * Deploy a model version
 */
router.post('/deploy', authenticateToken, async (req, res) => {
  try {
    const { modelVersionId, deploymentConfig } = req.body;
    const userId = req.user.id;

    if (!modelVersionId || !deploymentConfig) {
      return res.status(400).json({ error: 'Model version ID and deployment config are required' });
    }

    const deploymentId = await modelVersioningService.deployModel(
      modelVersionId,
      deploymentConfig,
      userId
    );

    res.json({ id: deploymentId, message: 'Model deployed successfully' });
  } catch (error) {
    console.error('Failed to deploy model:', error);
    res.status(500).json({ error: 'Failed to deploy model' });
  }
});

/**
 * Rollback a model deployment
 */
router.post('/rollback', authenticateToken, async (req, res) => {
  try {
    const { currentDeploymentId, targetVersionId } = req.body;
    const userId = req.user.id;

    if (!currentDeploymentId || !targetVersionId) {
      return res.status(400).json({ error: 'Current deployment ID and target version ID are required' });
    }

    const newDeploymentId = await modelVersioningService.rollbackModel(
      currentDeploymentId,
      targetVersionId,
      userId
    );

    res.json({ id: newDeploymentId, message: 'Model rolled back successfully' });
  } catch (error) {
    console.error('Failed to rollback model:', error);
    res.status(500).json({ error: 'Failed to rollback model' });
  }
});

/**
 * Canary deployment
 */
router.post('/canary-deploy', authenticateToken, async (req, res) => {
  try {
    const { modelVersionId, productionVersionId, trafficSplitPercentage } = req.body;
    const userId = req.user.id;

    if (!modelVersionId || !productionVersionId) {
      return res.status(400).json({ error: 'Model version ID and production version ID are required' });
    }

    const deploymentId = await modelVersioningService.canaryDeploy(
      modelVersionId,
      productionVersionId,
      trafficSplitPercentage || 10,
      userId
    );

    res.json({ id: deploymentId, message: 'Canary deployment started successfully' });
  } catch (error) {
    console.error('Failed to start canary deployment:', error);
    res.status(500).json({ error: 'Failed to start canary deployment' });
  }
});

// ==================== COMPARISON ====================

/**
 * Get model comparisons for a team
 */
router.get('/comparisons', authenticateToken, async (req, res) => {
  try {
    const { teamId } = req.query;

    const result = await modelVersioningService.pool.query(
      'SELECT * FROM model_comparisons WHERE team_id = $1 ORDER BY created_at DESC',
      [teamId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Failed to get comparisons:', error);
    res.status(500).json({ error: 'Failed to fetch comparisons' });
  }
});

/**
 * Compare model versions
 */
router.post('/compare', authenticateToken, async (req, res) => {
  try {
    const { name, description, modelVersionIds, comparisonMetrics } = req.body;
    const userId = req.user.id;
    const teamId = req.user.teamId;

    if (!name || !modelVersionIds || modelVersionIds.length < 2 || !comparisonMetrics) {
      return res.status(400).json({ error: 'Invalid comparison parameters' });
    }

    const comparisonId = await modelVersioningService.compareModels({
      name,
      description,
      modelVersionIds,
      comparisonMetrics
    }, teamId, userId);

    res.json({ id: comparisonId, message: 'Model comparison completed successfully' });
  } catch (error) {
    console.error('Failed to compare models:', error);
    res.status(500).json({ error: 'Failed to compare models' });
  }
});

// ==================== MONITORING ====================

/**
 * Get deployments with monitoring metrics
 */
router.get('/deployments/with-metrics', authenticateToken, async (req, res) => {
  try {
    const teamId = req.user.teamId;

    const deploymentsResult = await modelVersioningService.pool.query(
      `SELECT md.id as deployment_id, md.environment, mv.version_number, mr.name as model_name
       FROM model_deployments md
       JOIN model_versions mv ON md.model_version_id = mv.id
       JOIN model_registry mr ON mv.model_id = mr.id
       WHERE mr.team_id = $1 AND md.status = 'deployed'`,
      [teamId]
    );

    const deployments = [];

    for (const deployment of deploymentsResult.rows) {
      const metricsResult = await modelVersioningService.pool.query(
        'SELECT * FROM model_monitoring WHERE model_deployment_id = $1 ORDER BY measured_at DESC LIMIT 50',
        [deployment.deployment_id]
      );

      const health = calculateDeploymentHealth(metricsResult.rows);

      deployments.push({
        deploymentId: deployment.deployment_id,
        deploymentName: `${deployment.model_name}:${deployment.version_number}`,
        environment: deployment.environment,
        metrics: metricsResult.rows,
        health,
        lastUpdate: metricsResult.rows[0]?.measured_at || new Date().toISOString()
      });
    }

    res.json(deployments);
  } catch (error) {
    console.error('Failed to get deployments with metrics:', error);
    res.status(500).json({ error: 'Failed to fetch monitoring data' });
  }
});

/**
 * Get monitoring metrics for a deployment
 */
router.get('/deployments/:deploymentId/metrics', authenticateToken, async (req, res) => {
  try {
    const { deploymentId } = req.params;
    const { monitoringType, metricName, limit = 100 } = req.query;

    let query = 'SELECT * FROM model_monitoring WHERE model_deployment_id = $1';
    const params = [deploymentId];

    if (monitoringType) {
      query += ' AND monitoring_type = $2';
      params.push(monitoringType as string);
    }

    if (metricName) {
      query += ' AND metric_name = $' + (params.length + 1);
      params.push(metricName as string);
    }

    query += ' ORDER BY measured_at DESC LIMIT $' + (params.length + 1);
    params.push(parseInt(limit as string));

    const result = await modelVersioningService.pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Failed to get monitoring metrics:', error);
    res.status(500).json({ error: 'Failed to fetch monitoring metrics' });
  }
});

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get artifact type from filename
 */
function getArtifactTypeFromFilename(filename: string): string {
  const ext = filename.toLowerCase().split('.').pop();
  
  const typeMap: Record<string, string> = {
    'pkl': 'model_binary',
    'joblib': 'model_binary',
    'pt': 'model_binary',
    'pth': 'model_binary',
    'h5': 'model_binary',
    'pb': 'model_binary',
    'onnx': 'model_binary',
    'mlmodel': 'model_binary',
    'json': 'config',
    'yaml': 'config',
    'yml': 'config',
    'md': 'documentation',
    'txt': 'documentation'
  };

  return typeMap[ext || ''] || 'metadata';
}

/**
 * Calculate deployment health based on monitoring metrics
 */
function calculateDeploymentHealth(metrics: any[]): 'healthy' | 'warning' | 'critical' {
  if (metrics.length === 0) return 'healthy';

  const criticalMetrics = metrics.filter(m => m.status === 'critical').length;
  const warningMetrics = metrics.filter(m => m.status === 'warning').length;
  const totalMetrics = metrics.length;

  const criticalRatio = criticalMetrics / totalMetrics;
  const warningRatio = warningMetrics / totalMetrics;

  if (criticalRatio > 0.1 || criticalMetrics > 0) {
    return 'critical';
  } else if (warningRatio > 0.3 || warningMetrics > 3) {
    return 'warning';
  } else {
    return 'healthy';
  }
}

export default router;