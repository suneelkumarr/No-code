import { Request, Response } from 'express';
import { AutoMLService, DatasetConfig } from '../services/automlService';
import { logger } from '../utils/logger';

export class AutoMLController {
  private automlService: AutoMLService;

  constructor() {
    this.automlService = new AutoMLService();
  }

  async runAutoML(req: Request, res: Response) {
    try {
      const { dataset, config } = req.body;

      // Validate request
      if (!dataset || !dataset.data || !dataset.taskType) {
        return res.status(400).json({
          success: false,
          error: 'Missing required dataset information'
        });
      }

      if (!config) {
        return res.status(400).json({
          success: false,
          error: 'Missing AutoML configuration'
        });
      }

      logger.info('Starting AutoML pipeline request', {
        taskType: dataset.taskType,
        sampleCount: dataset.data.length,
        featureCount: dataset.data[0]?.length || 0,
        config
      });

      // Run AutoML pipeline
      const results = await this.automlService.runAutoML(dataset as DatasetConfig, config);

      logger.info('AutoML pipeline completed successfully', {
        bestModel: results.bestModel,
        totalTime: results.metadata.totalTime,
        modelsEvaluated: results.metadata.modelsEvaluated
      });

      res.json({
        success: true,
        data: results
      });

    } catch (error) {
      logger.error('AutoML pipeline failed:', error);
      
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  }

  async getSupportedModels(req: Request, res: Response) {
    try {
      const models = [
        // Classification Models
        {
          id: 'random_forest_classifier',
          name: 'Random Forest Classifier',
          type: 'ensemble',
          algorithm: 'random_forest',
          supportedTasks: ['classification', 'regression'],
          hyperparameters: {
            nEstimators: { min: 10, max: 200, default: 100 },
            maxDepth: { min: 3, max: 20, default: 10 },
            minSamplesSplit: { min: 2, max: 10, default: 2 },
            minSamplesLeaf: { min: 1, max: 5, default: 1 },
            maxFeatures: ['auto', 'sqrt', 'log2', 'none']
          }
        },
        {
          id: 'gradient_boosting_classifier',
          name: 'Gradient Boosting Classifier',
          type: 'ensemble',
          algorithm: 'gradient_boosting',
          supportedTasks: ['classification', 'regression'],
          hyperparameters: {
            nEstimators: { min: 50, max: 300, default: 100 },
            learningRate: { min: 0.01, max: 0.3, default: 0.1 },
            maxDepth: { min: 3, max: 10, default: 3 },
            subsample: { min: 0.6, max: 1.0, default: 1.0 }
          }
        },
        {
          id: 'xgboost_classifier',
          name: 'XGBoost Classifier',
          type: 'ensemble',
          algorithm: 'xgboost',
          supportedTasks: ['classification', 'regression'],
          hyperparameters: {
            nEstimators: { min: 50, max: 300, default: 100 },
            learningRate: { min: 0.01, max: 0.3, default: 0.1 },
            maxDepth: { min: 3, max: 10, default: 6 },
            subsample: { min: 0.6, max: 1.0, default: 1.0 },
            colsampleBytree: { min: 0.6, max: 1.0, default: 1.0 }
          }
        },
        {
          id: 'logistic_regression',
          name: 'Logistic Regression',
          type: 'linear',
          algorithm: 'logistic_regression',
          supportedTasks: ['classification'],
          hyperparameters: {
            C: { min: 0.001, max: 1000, default: 1.0 },
            penalty: ['l1', 'l2', 'elasticnet'],
            solver: ['liblinear', 'saga', 'lbfgs'],
            maxIter: { min: 100, max: 1000, default: 100 }
          }
        },
        {
          id: 'svm_classifier',
          name: 'Support Vector Machine',
          type: 'linear',
          algorithm: 'svm',
          supportedTasks: ['classification'],
          hyperparameters: {
            C: { min: 0.001, max: 1000, default: 1.0 },
            kernel: ['linear', 'rbf', 'poly', 'sigmoid'],
            gamma: ['scale', 'auto'],
            degree: { min: 2, max: 5, default: 3 }
          }
        },
        {
          id: 'neural_network_classifier',
          name: 'Neural Network Classifier',
          type: 'neural',
          algorithm: 'neural_network',
          supportedTasks: ['classification', 'regression'],
          hyperparameters: {
            hiddenLayerSizes: { min: 10, max: 500, default: 100 },
            activation: ['relu', 'tanh', 'logistic'],
            solver: ['adam', 'lbfgs', 'sgd'],
            alpha: { min: 0.0001, max: 1.0, default: 0.0001 },
            learningRate: ['constant', 'adaptive', 'invscaling'],
            maxIter: { min: 200, max: 1000, default: 200 }
          }
        },
        {
          id: 'naive_bayes',
          name: 'Naive Bayes',
          type: 'bayesian',
          algorithm: 'naive_bayes',
          supportedTasks: ['classification'],
          hyperparameters: {
            alpha: { min: 0.001, max: 1.0, default: 1.0 }
          }
        },
        // Regression Models
        {
          id: 'linear_regression',
          name: 'Linear Regression',
          type: 'linear',
          algorithm: 'linear_regression',
          supportedTasks: ['regression'],
          hyperparameters: {
            fitIntercept: [true, false],
            normalize: [true, false]
          }
        },
        {
          id: 'ridge_regression',
          name: 'Ridge Regression',
          type: 'linear',
          algorithm: 'ridge_regression',
          supportedTasks: ['regression'],
          hyperparameters: {
            alpha: { min: 0.001, max: 1000, default: 1.0 }
          }
        },
        {
          id: 'lasso_regression',
          name: 'Lasso Regression',
          type: 'linear',
          algorithm: 'lasso_regression',
          supportedTasks: ['regression'],
          hyperparameters: {
            alpha: { min: 0.001, max: 1000, default: 1.0 },
            maxIter: { min: 100, max: 1000, default: 1000 }
          }
        }
      ];

      res.json({
        success: true,
        data: models
      });

    } catch (error) {
      logger.error('Failed to get supported models:', error);
      
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  }

  async getOptimizationPresets(req: Request, res: Response) {
    try {
      const presets = [
        {
          id: 'quick',
          name: 'Quick Optimization',
          description: 'Fast hyperparameter search for rapid prototyping',
          iterations: 50,
          timeLimit: 10,
          expectedQuality: 'fast',
          useCase: 'Exploratory analysis and initial experiments'
        },
        {
          id: 'balanced',
          name: 'Balanced Search',
          description: 'Good balance between speed and optimization quality',
          iterations: 100,
          timeLimit: 30,
          expectedQuality: 'balanced',
          useCase: 'Standard machine learning projects'
        },
        {
          id: 'thorough',
          name: 'Thorough Optimization',
          description: 'Extensive search for best possible performance',
          iterations: 300,
          timeLimit: 120,
          expectedQuality: 'thorough',
          useCase: 'Production models and competitions'
        },
        {
          id: 'custom',
          name: 'Custom Configuration',
          description: 'Manually configure all optimization parameters',
          iterations: 150,
          timeLimit: 60,
          expectedQuality: 'balanced',
          useCase: 'Advanced users with specific requirements'
        }
      ];

      res.json({
        success: true,
        data: presets
      });

    } catch (error) {
      logger.error('Failed to get optimization presets:', error);
      
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  }
}