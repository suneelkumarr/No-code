import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AutoMLConfig, AutoMLResult } from '../../../backend/src/services/automlService';
import { AutoMLConfigPanel } from './AutoMLConfigPanel';
import { 
  Zap, 
  Play, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Target,
  TrendingUp
} from 'lucide-react';

// Mock AutoML Service for demo purposes
class MockAutoMLService {
  async runAutoML(config: AutoMLConfig): Promise<AutoMLResult> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Generate mock results based on the configuration
    const mockResults: AutoMLResult = {
      bestModel: 'random_forest_classifier_optimized',
      bestPerformance: {
        accuracy: 0.89 + Math.random() * 0.08,
        precision: 0.87 + Math.random() * 0.08,
        recall: 0.88 + Math.random() * 0.08,
        f1Score: 0.88 + Math.random() * 0.08,
        trainingTime: 1200 + Math.random() * 800,
        inferenceTime: 15 + Math.random() * 10,
        modelSize: 2048576 + Math.random() * 1024768
      },
      bestPreprocessing: config.preprocessing,
      ensembleModels: config.ensemble.enabled ? ['rf_opt', 'gb_opt', 'xgb_opt'] : undefined,
      ensemblePerformance: config.ensemble.enabled ? {
        accuracy: 0.91 + Math.random() * 0.05,
        precision: 0.90 + Math.random() * 0.05,
        recall: 0.91 + Math.random() * 0.05,
        f1Score: 0.91 + Math.random() * 0.05,
        trainingTime: 2400 + Math.random() * 1200,
        inferenceTime: 25 + Math.random() * 15,
        modelSize: 5242880 + Math.random() * 2097152
      } : undefined,
      allResults: [
        {
          modelId: 'random_forest_classifier_optimized',
          architecture: {
            id: 'random_forest_classifier',
            name: 'Random Forest Classifier',
            type: 'ensemble',
            algorithm: 'random_forest'
          },
          performance: {
            meanScore: 0.89 + Math.random() * 0.08,
            stdScore: 0.02 + Math.random() * 0.02,
            scores: [0.87, 0.89, 0.91, 0.88, 0.90],
            foldResults: Array(5).fill(null).map(() => ({
              accuracy: 0.88 + Math.random() * 0.08,
              precision: 0.87 + Math.random() * 0.08,
              recall: 0.88 + Math.random() * 0.08,
              f1Score: 0.88 + Math.random() * 0.08,
              trainingTime: 1200 + Math.random() * 800,
              inferenceTime: 15 + Math.random() * 10,
              modelSize: 2048576 + Math.random() * 1024768
            })),
            confidenceInterval: [0.85, 0.93]
          },
          preprocessing: config.preprocessing
        },
        {
          modelId: 'gradient_boosting_classifier_optimized',
          architecture: {
            id: 'gradient_boosting_classifier',
            name: 'Gradient Boosting Classifier',
            type: 'ensemble',
            algorithm: 'gradient_boosting'
          },
          performance: {
            meanScore: 0.87 + Math.random() * 0.08,
            stdScore: 0.02 + Math.random() * 0.02,
            scores: [0.85, 0.87, 0.89, 0.86, 0.88],
            foldResults: Array(5).fill(null).map(() => ({
              accuracy: 0.86 + Math.random() * 0.08,
              precision: 0.85 + Math.random() * 0.08,
              recall: 0.86 + Math.random() * 0.08,
              f1Score: 0.86 + Math.random() * 0.08,
              trainingTime: 1800 + Math.random() * 1200,
              inferenceTime: 20 + Math.random() * 15,
              modelSize: 1536000 + Math.random() * 768000
            })),
            confidenceInterval: [0.83, 0.91]
          },
          preprocessing: config.preprocessing
        },
        {
          modelId: 'logistic_regression_optimized',
          architecture: {
            id: 'logistic_regression',
            name: 'Logistic Regression',
            type: 'linear',
            algorithm: 'logistic_regression'
          },
          performance: {
            meanScore: 0.82 + Math.random() * 0.08,
            stdScore: 0.03 + Math.random() * 0.02,
            scores: [0.80, 0.82, 0.84, 0.81, 0.83],
            foldResults: Array(5).fill(null).map(() => ({
              accuracy: 0.81 + Math.random() * 0.08,
              precision: 0.80 + Math.random() * 0.08,
              recall: 0.81 + Math.random() * 0.08,
              f1Score: 0.81 + Math.random() * 0.08,
              trainingTime: 200 + Math.random() * 300,
              inferenceTime: 5 + Math.random() * 5,
              modelSize: 102400 + Math.random() * 51200
            })),
            confidenceInterval: [0.77, 0.87]
          },
          preprocessing: config.preprocessing
        }
      ],
      featureImportance: {
        'feature_1': 0.15 + Math.random() * 0.1,
        'feature_2': 0.12 + Math.random() * 0.1,
        'feature_3': 0.10 + Math.random() * 0.1,
        'feature_4': 0.08 + Math.random() * 0.1,
        'feature_5': 0.07 + Math.random() * 0.1,
        'feature_6': 0.06 + Math.random() * 0.1,
        'feature_7': 0.05 + Math.random() * 0.1,
        'feature_8': 0.04 + Math.random() * 0.1
      },
      predictionExamples: {
        inputs: [
          [5.1, 3.5, 1.4, 0.2],
          [4.9, 3.0, 1.4, 0.2],
          [4.7, 3.2, 1.3, 0.2],
          [6.4, 3.2, 4.5, 1.5],
          [6.9, 3.1, 4.9, 1.5]
        ],
        predictions: [0, 0, 0, 1, 1],
        actual: [0, 0, 0, 1, 1]
      },
      metadata: {
        totalTime: 300000 + Math.random() * 60000,
        modelsEvaluated: 3,
        featureCount: 8,
        sampleCount: 150,
        taskType: config.taskType,
        timestamp: new Date().toISOString()
      }
    };

    return mockResults;
  }
}

export const AutoMLDemo: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<AutoMLResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'running' | 'complete' | 'error'>('idle');
  const [currentStep, setCurrentStep] = useState<string>('');

  const automlService = new MockAutoMLService();

  const simulateProgress = () => {
    setProgress(0);
    const steps = [
      'Initializing pipeline...',
      'Loading dataset...',
      'Feature engineering...',
      'Model architecture search...',
      'Hyperparameter optimization...',
      'Cross-validation...',
      'Ensemble generation...',
      'Final evaluation...'
    ];

    let currentStepIndex = 0;
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 - prev) * 0.1;
        if (newProgress > (currentStepIndex + 1) * (100 / steps.length)) {
          currentStepIndex++;
          setCurrentStep(steps[Math.min(currentStepIndex, steps.length - 1)]);
        }
        
        if (newProgress >= 100) {
          clearInterval(interval);
          return 100;
        }
        return newProgress;
      });
    }, 200);

    return interval;
  };

  const handleRunAutoML = async (config: AutoMLConfig) => {
    setIsRunning(true);
    setStatus('running');
    setProgress(0);
    setCurrentStep('Starting AutoML pipeline...');
    
    const progressInterval = simulateProgress();

    try {
      const result = await automlService.runAutoML(config);
      clearInterval(progressInterval);
      setProgress(100);
      setCurrentStep('AutoML pipeline completed successfully!');
      setStatus('complete');
      setResults(result);
    } catch (error) {
      clearInterval(progressInterval);
      setStatus('error');
      setCurrentStep('AutoML pipeline failed');
      console.error('AutoML failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const resetDemo = () => {
    setResults(null);
    setStatus('idle');
    setProgress(0);
    setCurrentStep('');
    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AutoML Pipeline System
              </h1>
              <p className="text-muted-foreground text-lg">
                Automated Machine Learning for Model Development & Optimization
              </p>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-2">
            <Badge variant="secondary" className="text-sm">
              <Target className="h-3 w-3 mr-1" />
              Automated Model Selection
            </Badge>
            <Badge variant="secondary" className="text-sm">
              <TrendingUp className="h-3 w-3 mr-1" />
              Hyperparameter Optimization
            </Badge>
            <Badge variant="secondary" className="text-sm">
              <Clock className="h-3 w-3 mr-1" />
              Real-time Progress
            </Badge>
          </div>
        </div>

        {/* Status Card */}
        {status !== 'idle' && (
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {status === 'running' && <Loader2 className="h-5 w-5 animate-spin" />}
                {status === 'complete' && <CheckCircle className="h-5 w-5 text-green-600" />}
                {status === 'error' && <AlertCircle className="h-5 w-5 text-red-600" />}
                Pipeline Status
              </CardTitle>
              <CardDescription>
                {currentStep || 'AutoML pipeline ready to start'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              
              {status === 'complete' && (
                <Button onClick={resetDemo} variant="outline" className="w-full">
                  <Play className="h-4 w-4 mr-2" />
                  Run Another AutoML Pipeline
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        {status === 'idle' && (
          <AutoMLConfigPanel 
            onRunAutoML={handleRunAutoML}
            isRunning={isRunning}
          />
        )}

        {status === 'running' && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12 space-y-4">
                <Loader2 className="h-16 w-16 animate-spin mx-auto text-blue-600" />
                <h3 className="text-2xl font-semibold">AutoML Pipeline Running</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Your automated machine learning pipeline is currently optimizing models and hyperparameters. 
                  This may take several minutes depending on your configuration.
                </p>
                <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                    Processing...
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {results && status === 'complete' && (
          <AutoMLConfigPanel 
            onRunAutoML={handleRunAutoML}
            isRunning={isRunning}
            results={results}
          />
        )}

        {/* Demo Info */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-blue-900">Demo Mode</h3>
                <p className="text-blue-800 text-sm">
                  This is a demonstration of the AutoML pipeline system. In production, the pipeline would 
                  connect to actual machine learning libraries and perform real model training and evaluation. 
                  The results shown here are simulated for demonstration purposes.
                </p>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    Mock Results
                  </Badge>
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    Interactive Demo
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};