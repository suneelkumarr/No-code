/**
 * Model Versioning System Tests
 * Comprehensive test suite for the model versioning and rollback system
 */

import { ModelVersioningService } from '../src/services/modelVersioningService';
import { Pool, Client } from 'pg';
import AWS from 'aws-sdk';

// Mock environment variables for testing
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';
process.env.AWS_ACCESS_KEY_ID = 'test';
process.env.AWS_SECRET_ACCESS_KEY = 'test';
process.env.AWS_REGION = 'us-east-1';
process.env.S3_BUCKET = 'test-models';

describe('Model Versioning System', () => {
  let modelService: ModelVersioningService;
  let pool: Pool;

  beforeAll(async () => {
    modelService = new ModelVersioningService();
    pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
  });

  afterAll(async () => {
    await modelService.cleanup();
    await pool.end();
  });

  beforeEach(async () => {
    // Setup test database
    await pool.query(`
      TRUNCATE TABLE model_registry, model_versions, model_validation_runs, 
                   model_lineage, model_deployments, model_monitoring, 
                   model_comparisons RESTART IDENTITY CASCADE;
    `);
  });

  describe('Model Registry', () => {
    test('should create a new model registry entry', async () => {
      const teamId = 'team-123';
      const metadata = {
        name: 'Test Model',
        description: 'A test model for validation',
        teamId,
        modelType: 'classification',
        framework: 'sklearn',
        tags: ['test', 'validation'],
        metadata: { test: true }
      };

      const modelId = await modelService.createModelRegistry(metadata);

      expect(modelId).toBeDefined();
      expect(typeof modelId).toBe('string');

      // Verify in database
      const result = await pool.query('SELECT * FROM model_registry WHERE id = $1', [modelId]);
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].name).toBe(metadata.name);
      expect(result.rows[0].team_id).toBe(teamId);
    });

    test('should retrieve models by team', async () => {
      // Create test data
      const teamId1 = 'team-123';
      const teamId2 = 'team-456';
      
      await modelService.createModelRegistry({
        name: 'Model 1',
        teamId: teamId1,
        modelType: 'classification',
        framework: 'sklearn'
      });

      await modelService.createModelRegistry({
        name: 'Model 2',
        teamId: teamId1,
        modelType: 'regression',
        framework: 'xgboost'
      });

      await modelService.createModelRegistry({
        name: 'Model 3',
        teamId: teamId2,
        modelType: 'nlp',
        framework: 'pytorch'
      });

      // Test retrieval
      const team1Models = await modelService.getModelRegistry(teamId1);
      expect(team1Models.length).toBe(2);

      const team2Models = await modelService.getModelRegistry(teamId2);
      expect(team2Models.length).toBe(1);
    });
  });

  describe('Model Versions', () => {
    test('should create a new model version', async () => {
      // Setup model
      const modelId = await modelService.createModelRegistry({
        name: 'Test Model',
        teamId: 'team-123',
        modelType: 'classification',
        framework: 'sklearn'
      });

      // Create version data
      const versionData = {
        modelId,
        versionNumber: '1.0.0',
        versionAlias: 'stable',
        description: 'Initial production version',
        trainingConfig: { epochs: 100, learning_rate: 0.01 },
        hyperparams: { n_estimators: 100, max_depth: 6 },
        inputSchema: { feature1: 'float', feature2: 'int' },
        outputSchema: { prediction: 'float', confidence: 'float' }
      };

      // Create test artifacts
      const artifacts = [
        {
          type: 'model_binary',
          filePath: '/tmp/test_model.pkl',
          fileName: 'test_model.pkl',
          metadata: { format: 'pickle', version: '1.0.0' }
        },
        {
          type: 'config',
          filePath: '/tmp/model_config.json',
          fileName: 'model_config.json',
          metadata: { config_version: '1.0' }
        }
      ];

      const versionId = await modelService.createModelVersion(
        versionData,
        artifacts,
        'user-123'
      );

      expect(versionId).toBeDefined();

      // Verify in database
      const result = await pool.query('SELECT * FROM model_versions WHERE id = $1', [versionId]);
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].version_number).toBe('1.0.0');
      expect(result.rows[0].model_id).toBe(modelId);
    });
  });

  describe('Validation Pipeline', () => {
    test('should run validation tests', async () => {
      // Setup model and version
      const modelId = await modelService.createModelRegistry({
        name: 'Test Model',
        teamId: 'team-123',
        modelType: 'classification',
        framework: 'sklearn'
      });

      // Create mock version without actual artifacts
      const versionData = {
        modelId,
        versionNumber: '1.0.0',
        description: 'Test version'
      };

      const versionId = await modelService.createModelVersion(
        versionData,
        [],
        'user-123'
      );

      // Run validation
      const validationTypes = ['performance', 'bias'];
      const runIds = await modelService.runModelValidation(
        versionId,
        validationTypes,
        's3://test-dataset/test.csv'
      );

      expect(runIds.length).toBe(2);
      expect(runIds.every(id => typeof id === 'string')).toBe(true);

      // Verify validation runs in database
      const result = await pool.query(
        'SELECT * FROM model_validation_runs WHERE model_version_id = $1',
        [versionId]
      );
      expect(result.rows.length).toBe(2);
    });
  });

  describe('Model Comparison', () => {
    test('should compare model versions', async () => {
      const teamId = 'team-123';
      const userId = 'user-123';

      // Create models and versions
      const modelId = await modelService.createModelRegistry({
        name: 'Test Model',
        teamId,
        modelType: 'classification',
        framework: 'sklearn'
      });

      // Create version 1
      const version1Id = await modelService.createModelVersion({
        modelId,
        versionNumber: '1.0.0',
        metrics: { accuracy: 0.85, f1_score: 0.82, inference_time_ms: 100 }
      }, [], userId);

      // Create version 2
      const version2Id = await modelService.createModelVersion({
        modelId,
        versionNumber: '1.1.0',
        metrics: { accuracy: 0.92, f1_score: 0.89, inference_time_ms: 120 }
      }, [], userId);

      // Run comparison
      const comparisonId = await modelService.compareModels({
        name: 'Performance Comparison',
        description: 'Comparing v1.0.0 vs v1.1.0',
        modelVersionIds: [version1Id, version2Id],
        comparisonMetrics: ['accuracy', 'f1_score', 'inference_time_ms']
      }, teamId, userId);

      expect(comparisonId).toBeDefined();

      // Verify comparison results
      const result = await pool.query(
        'SELECT * FROM model_comparisons WHERE id = $1',
        [comparisonId]
      );
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].status).toBe('completed');
    });
  });

  describe('Model Lineage', () => {
    test('should track model lineage', async () => {
      // Create parent version
      const parentVersionId = await modelService.createModelVersion({
        modelId: 'model-123',
        versionNumber: '1.0.0'
      }, [], 'user-123');

      // Create child version
      const childVersionId = await modelService.createModelVersion({
        modelId: 'model-123',
        versionNumber: '1.1.0',
        parentVersionId
      }, [], 'user-123');

      // Record lineage
      const lineageId = await modelService.recordModelLineage(
        parentVersionId,
        childVersionId,
        'fine_tuned_from',
        { learning_rate_improvement: 0.1 }
      );

      expect(lineageId).toBeDefined();

      // Verify lineage
      const result = await modelService.getModelLineage(childVersionId);
      expect(result.ancestors.length).toBe(1);
      expect(result.ancestors[0].relationship_type).toBe('fine_tuned_from');
    });
  });

  describe('Deployment Management', () => {
    test('should deploy a model version', async () => {
      const userId = 'user-123';

      // Create model and version
      const modelId = await modelService.createModelRegistry({
        name: 'Test Model',
        teamId: 'team-123',
        modelType: 'classification',
        framework: 'sklearn'
      });

      const versionId = await modelService.createModelVersion({
        modelId,
        versionNumber: '1.0.0'
      }, [], userId);

      // Deploy to staging
      const deploymentId = await modelService.deployModel(versionId, {
        environment: 'staging',
        deploymentStrategy: 'blue_green',
        scalingConfig: { minReplicas: 1, maxReplicas: 3 },
        healthCheckConfig: { path: '/health', port: 8080 }
      }, userId);

      expect(deploymentId).toBeDefined();

      // Verify deployment
      const result = await pool.query(
        'SELECT * FROM model_deployments WHERE id = $1',
        [deploymentId]
      );
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].status).toBe('deployed');
      expect(result.rows[0].environment).toBe('staging');
    });

    test('should handle model rollback', async () => {
      const userId = 'user-123';

      // Create and deploy production version
      const productionVersionId = await modelService.createModelVersion({
        modelId: 'model-123',
        versionNumber: '1.0.0'
      }, [], userId);

      const productionDeploymentId = await modelService.deployModel(productionVersionId, {
        environment: 'production',
        deploymentStrategy: 'blue_green'
      }, userId);

      // Create rollback version
      const rollbackVersionId = await modelService.createModelVersion({
        modelId: 'model-123',
        versionNumber: '0.9.0'
      }, [], userId);

      // Perform rollback
      const rollbackDeploymentId = await modelService.rollbackModel(
        productionDeploymentId,
        rollbackVersionId,
        userId
      );

      expect(rollbackDeploymentId).toBeDefined();

      // Verify rollback
      const result = await pool.query(
        'SELECT * FROM model_deployments WHERE id = $1',
        [rollbackDeploymentId]
      );
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].model_version_id).toBe(rollbackVersionId);
    });
  });

  describe('Documentation Generation', () => {
    test('should generate model documentation', async () => {
      const modelId = await modelService.createModelRegistry({
        name: 'Test Model',
        teamId: 'team-123',
        modelType: 'classification',
        framework: 'sklearn'
      });

      const versionId = await modelService.createModelVersion({
        modelId,
        versionNumber: '1.0.0',
        inputSchema: { feature: 'float' },
        outputSchema: { prediction: 'float' }
      }, [], 'user-123');

      // Generate documentation
      const docIds = await modelService.generateModelDocumentation(
        versionId,
        ['api_docs', 'technical_spec', 'model_card']
      );

      expect(docIds.length).toBe(3);
      expect(docIds.every(id => typeof id === 'string')).toBe(true);

      // Verify documentation in database
      const result = await pool.query(
        'SELECT * FROM model_documentation WHERE model_version_id = $1',
        [versionId]
      );
      expect(result.rows.length).toBe(3);
    });
  });

  describe('Monitoring Integration', () => {
    test('should handle performance monitoring', async () => {
      // Create deployment
      const deploymentId = await modelService.deployModel('version-123', {
        environment: 'production',
        deploymentStrategy: 'blue_green'
      }, 'user-123');

      // Simulate monitoring
      await modelService.monitorModelPerformance(deploymentId);

      // Verify monitoring data
      const result = await pool.query(
        'SELECT * FROM model_monitoring WHERE model_deployment_id = $1',
        [deploymentId]
      );
      expect(result.rows.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    test('should handle invalid model creation', async () => {
      await expect(
        modelService.createModelRegistry({
          name: '', // Invalid: empty name
          teamId: 'team-123',
          modelType: 'classification',
          framework: 'sklearn'
        })
      ).rejects.toThrow();
    });

    test('should handle missing version data', async () => {
      await expect(
        modelService.createModelVersion({
          modelId: '', // Invalid: empty model ID
          versionNumber: '1.0.0'
        }, [], 'user-123')
      ).rejects.toThrow();
    });

    test('should handle invalid comparison parameters', async () => {
      await expect(
        modelService.compareModels({
          name: 'Test Comparison',
          modelVersionIds: [], // Invalid: empty array
          comparisonMetrics: ['accuracy']
        }, 'team-123', 'user-123')
      ).rejects.toThrow();
    });
  });
});

// Integration tests with mock AWS S3
describe('S3 Integration', () => {
  let s3Mock: any;
  let originalS3: any;

  beforeEach(() => {
    // Mock AWS S3
    s3Mock = {
      upload: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({
          Location: 's3://test-bucket/models/version-123/model.pkl',
          Key: 'models/version-123/model.pkl'
        })
      })
    };
    
    originalS3 = AWS.S3;
    (AWS as any).S3 = jest.fn().mockImplementation(() => s3Mock);
  });

  afterEach(() => {
    (AWS as any).S3 = originalS3;
  });

  test('should upload artifacts to S3', async () => {
    const modelService = new ModelVersioningService();
    
    const artifacts = [
      {
        type: 'model_binary',
        filePath: '/tmp/test_model.pkl',
        fileName: 'test_model.pkl'
      }
    ];

    const versionId = 'version-123';
    const uris = await (modelService as any).uploadArtifacts(versionId, artifacts);

    expect(uris).toHaveLength(1);
    expect(uris[0]).toBe('s3://test-bucket/models/version-123/test_model.pkl');
    expect(s3Mock.upload).toHaveBeenCalledWith(
      expect.objectContaining({
        Bucket: 'enterprise-ai-models',
        Key: 'models/version-123/test_model.pkl'
      })
    );
  });
});