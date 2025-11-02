import express from 'express';
import { AutoMLController } from '../controllers/automlController';
import { logger } from '../utils/logger';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const datasetSchema = Joi.object({
  data: Joi.array().items(Joi.array().items(Joi.number())).required(),
  target: Joi.array().items(Joi.number()).optional(),
  featureNames: Joi.array().items(Joi.string()).optional(),
  targetName: Joi.string().optional(),
  taskType: Joi.string().valid('classification', 'regression', 'clustering').required()
});

const automlConfigSchema = Joi.object({
  maxModels: Joi.number().integer().min(1).max(50).default(10),
  maxTime: Joi.number().integer().min(1).max(1440).default(60), // minutes
  cvFolds: Joi.number().integer().min(2).max(10).default(5),
  optimizationMethod: Joi.string().valid('bayesian', 'grid', 'random').default('bayesian'),
  optimizationIterations: Joi.number().integer().min(10).max(1000).default(100),
  preprocessing: Joi.object({
    featureScaling: Joi.string().valid('none', 'standard', 'minmax', 'robust').default('standard'),
    handleMissing: Joi.string().valid('drop', 'mean', 'median', 'mode').default('mean'),
    handleCategorical: Joi.string().valid('onehot', 'label', 'target').default('onehot'),
    featureSelection: Joi.object({
      enabled: Joi.boolean().default(false),
      method: Joi.string().valid('correlation', 'mutual_info', 'chi2', 'f_test').default('correlation'),
      threshold: Joi.number().min(0.01).max(1.0).default(0.1),
      maxFeatures: Joi.number().integer().min(1).max(1000).default(50)
    }).optional(),
    dimensionalityReduction: Joi.object({
      enabled: Joi.boolean().default(false),
      method: Joi.string().valid('pca', 'ica', 'tsne', 'umap').default('pca'),
      nComponents: Joi.number().integer().min(2).max(50).default(10)
    }).optional()
  }).optional(),
  ensemble: Joi.object({
    enabled: Joi.boolean().default(false),
    method: Joi.string().valid('voting', 'stacking', 'blending', 'bagging', 'boosting').default('voting'),
    maxModels: Joi.number().integer().min(2).max(10).default(5),
    votingType: Joi.string().valid('hard', 'soft').optional(),
    stackingMethod: Joi.string().valid('linear', 'nonlinear').optional()
  }).optional()
});

const runAutoMLSchema = Joi.object({
  dataset: datasetSchema.required(),
  config: automlConfigSchema.required()
});

// Initialize controller
const automlController = new AutoMLController();

// ==================== AutoML Pipeline Routes ====================

/**
 * Run AutoML pipeline
 */
router.post('/run', async (req, res) => {
  try {
    const { error, value } = runAutoMLSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    logger.info('AutoML pipeline request received', {
      taskType: value.dataset.taskType,
      sampleCount: value.dataset.data.length,
      featureCount: value.dataset.data[0]?.length || 0,
      config: value.config
    });

    // Run AutoML pipeline
    await automlController.runAutoML(req, res);

  } catch (error) {
    logger.error('AutoML pipeline route error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get supported model architectures
 */
router.get('/models', async (req, res) => {
  try {
    await automlController.getSupportedModels(req, res);
  } catch (error) {
    logger.error('Failed to get supported models:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get optimization presets
 */
router.get('/presets', async (req, res) => {
  try {
    await automlController.getOptimizationPresets(req, res);
  } catch (error) {
    logger.error('Failed to get optimization presets:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Validate dataset format
 */
router.post('/validate-dataset', async (req, res) => {
  try {
    const { error, value } = datasetSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message
      });
    }

    // Perform dataset validation
    const { data, target, taskType } = value;
    
    // Check basic data requirements
    if (!data || data.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Dataset is empty'
      });
    }

    if (!data[0] || data[0].length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Dataset has no features'
      });
    }

    // Check for missing values and inconsistencies
    const sampleCount = data.length;
    const featureCount = data[0].length;
    
    let missingValues = 0;
    let invalidValues = 0;
    
    data.forEach((row, rowIndex) => {
      if (row.length !== featureCount) {
        invalidValues++;
      }
      row.forEach(value => {
        if (value === null || value === undefined || isNaN(value)) {
          missingValues++;
        }
      });
    });

    // Validate target if provided
    let targetIssues = [];
    if (target) {
      if (target.length !== sampleCount) {
        targetIssues.push('Target length does not match data length');
      }
      
      if (taskType === 'classification') {
        const uniqueClasses = [...new Set(target)];
        if (uniqueClasses.length < 2) {
          targetIssues.push('Classification requires at least 2 classes');
        }
        if (uniqueClasses.length > sampleCount / 2) {
          targetIssues.push('Too many unique classes for dataset size');
        }
      }
    }

    const isValid = missingValues === 0 && invalidValues === 0 && targetIssues.length === 0;

    res.json({
      success: true,
      data: {
        isValid,
        sampleCount,
        featureCount,
        missingValues,
        invalidValues,
        targetIssues,
        recommendations: [
          missingValues > 0 ? 'Consider handling missing values' : null,
          invalidValues > 0 ? 'Fix inconsistent row lengths' : null,
          targetIssues.length > 0 ? 'Review target variable' : null
        ].filter(Boolean)
      }
    });

  } catch (error) {
    logger.error('Dataset validation failed:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get AutoML pipeline status
 */
router.get('/status/:pipelineId', async (req, res) => {
  try {
    const { pipelineId } = req.params;
    
    // In a real implementation, this would track pipeline status
    // For now, return a mock response
    res.json({
      success: true,
      data: {
        pipelineId,
        status: 'completed',
        progress: 100,
        currentStep: 'Pipeline completed successfully',
        startedAt: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
        completedAt: new Date().toISOString(),
        estimatedTimeRemaining: 0,
        results: {
          modelsEvaluated: 3,
          bestModel: 'random_forest_classifier',
          bestScore: 0.89
        }
      }
    });

  } catch (error) {
    logger.error('Failed to get pipeline status:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Cancel running AutoML pipeline
 */
router.post('/cancel/:pipelineId', async (req, res) => {
  try {
    const { pipelineId } = req.params;
    
    // In a real implementation, this would cancel the pipeline
    res.json({
      success: true,
      message: 'Pipeline cancellation requested',
      pipelineId
    });

  } catch (error) {
    logger.error('Failed to cancel pipeline:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Get pipeline history
 */
router.get('/history', async (req, res) => {
  try {
    const { userId, limit = 10 } = req.query;
    
    // In a real implementation, this would fetch from database
    const mockHistory = [
      {
        pipelineId: 'pipeline_001',
        taskType: 'classification',
        status: 'completed',
        startedAt: new Date(Date.now() - 3600000).toISOString(),
        completedAt: new Date(Date.now() - 300000).toISOString(),
        bestModel: 'random_forest_classifier',
        bestScore: 0.89,
        modelsEvaluated: 5,
        totalTime: 300000
      },
      {
        pipelineId: 'pipeline_002',
        taskType: 'regression',
        status: 'completed',
        startedAt: new Date(Date.now() - 7200000).toISOString(),
        completedAt: new Date(Date.now() - 6600000).toISOString(),
        bestModel: 'gradient_boosting_regressor',
        bestScore: 0.82,
        modelsEvaluated: 3,
        totalTime: 420000
      }
    ];

    res.json({
      success: true,
      data: mockHistory.slice(0, parseInt(limit as string))
    });

  } catch (error) {
    logger.error('Failed to get pipeline history:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * Export AutoML results
 */
router.get('/export/:pipelineId', async (req, res) => {
  try {
    const { pipelineId } = req.params;
    const { format = 'json' } = req.query;
    
    if (format === 'json') {
      // In a real implementation, this would fetch and format results
      res.json({
        success: true,
        data: {
          pipelineId,
          exportedAt: new Date().toISOString(),
          format,
          results: {
            bestModel: 'random_forest_classifier',
            performance: {
              accuracy: 0.89,
              f1Score: 0.88
            },
            allModels: [],
            metadata: {
              totalTime: 300000,
              modelsEvaluated: 3
            }
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Unsupported export format'
      });
    }

  } catch (error) {
    logger.error('Failed to export results:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// ==================== Health Check and Utility Routes ====================

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'automl-service',
    version: '1.0.0',
    supportedTasks: ['classification', 'regression', 'clustering'],
    supportedModels: 10
  });
});

/**
 * Get service capabilities
 */
router.get('/capabilities', (req, res) => {
  res.json({
    success: true,
    data: {
      features: [
        'Automated model selection',
        'Hyperparameter optimization',
        'Cross-validation',
        'Ensemble generation',
        'Feature engineering',
        'Performance comparison'
      ],
      supportedTasks: [
        {
          type: 'classification',
          models: ['Random Forest', 'Gradient Boosting', 'XGBoost', 'SVM', 'Neural Network'],
          metrics: ['accuracy', 'precision', 'recall', 'f1_score', 'roc_auc']
        },
        {
          type: 'regression',
          models: ['Linear Regression', 'Ridge', 'Lasso', 'Random Forest', 'Gradient Boosting'],
          metrics: ['mse', 'mae', 'r2_score', 'rmse']
        },
        {
          type: 'clustering',
          models: ['K-Means', 'DBSCAN', 'Hierarchical Clustering'],
          metrics: ['silhouette_score', 'adjusted_rand_score', 'normalized_mutual_info']
        }
      ],
      optimizationMethods: ['bayesian', 'grid_search', 'random_search'],
      preprocessing: {
        featureScaling: ['standard', 'minmax', 'robust'],
        featureSelection: ['correlation', 'mutual_info', 'chi2', 'f_test'],
        dimensionalityReduction: ['pca', 'ica', 'tsne', 'umap']
      },
      ensembleMethods: ['voting', 'stacking', 'blending', 'bagging', 'boosting']
    }
  });
});

export default router;