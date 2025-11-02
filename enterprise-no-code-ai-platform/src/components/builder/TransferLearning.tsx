import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  Brain, 
  Plus, 
  Settings, 
  BarChart3, 
  Database,
  AlertCircle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import TransferLearningDashboard from './TransferLearningDashboard';
import TransferLearningConfig from './TransferLearningConfig';
import TrainingProgressView from './TrainingProgress';
import ModelComparison from './ModelComparison';
import DatasetPreprocessing from './DatasetPreprocessing';
import { 
  TransferLearningConfig as ConfigType, 
  TrainingProgress as ProgressType, 
  PerformanceComparison,
  ModelMetrics 
} from '../../types';

const TransferLearning: React.FC = () => {
  const [activeView, setActiveView] = useState<'dashboard' | 'config' | 'progress' | 'comparison' | 'datasets'>('dashboard');
  const [activeConfig, setActiveConfig] = useState<ConfigType | null>(null);
  const [trainingProgress, setTrainingProgress] = useState<{[key: string]: ProgressType}>({});
  const [performanceComparison, setPerformanceComparison] = useState<PerformanceComparison | null>(null);
  const [isTraining, setIsTraining] = useState(false);

  const handleStartTraining = async (config: ConfigType) => {
    setActiveConfig(config);
    setIsTraining(true);
    setActiveView('progress');
    
    // Simulate training start
    console.log('Starting transfer learning with config:', config);
    
    // In a real implementation, this would call the backend service
    try {
      // const response = await fetch('/api/transfer-learning/start', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(config)
      // });
      // const result = await response.json();
      
      // Simulate initial progress
      const trainingId = `training_${Date.now()}`;
      const initialProgress: ProgressType = {
        status: 'initializing',
        currentEpoch: 0,
        totalEpochs: config.trainingConfig.epochs,
        currentBatch: 0,
        totalBatches: 0,
        metrics: [],
        bestMetrics: {
          epoch: 0,
          trainLoss: 0,
          valLoss: 0,
          metrics: {},
          learningRate: config.trainingConfig.learningRate,
          gradNorm: 0,
          timeElapsed: 0
        },
        timeElapsed: 0,
        estimatedTimeRemaining: 0,
        memoryUsage: 0,
        gpuMemoryUsage: 0
      };
      
      setTrainingProgress(prev => ({
        ...prev,
        [trainingId]: initialProgress
      }));
      
    } catch (error) {
      console.error('Failed to start training:', error);
    }
  };

  const handleStopTraining = (trainingId: string) => {
    // In real implementation, call backend to stop training
    setIsTraining(false);
    
    setTrainingProgress(prev => ({
      ...prev,
      [trainingId]: {
        ...prev[trainingId],
        status: 'paused'
      }
    }));
  };

  const handlePauseTraining = (trainingId: string) => {
    setTrainingProgress(prev => ({
      ...prev,
      [trainingId]: {
        ...prev[trainingId],
        status: 'paused'
      }
    }));
  };

  const handleResumeTraining = (trainingId: string) => {
    setTrainingProgress(prev => ({
      ...prev,
      [trainingId]: {
        ...prev[trainingId],
        status: 'training'
      }
    }));
  };

  const handleViewComparison = (baselineModel: string, trainingId: string) => {
    // Generate sample comparison data
    const sampleComparison: PerformanceComparison = {
      baseline: {
        epoch: 10,
        trainLoss: 0.4523,
        valLoss: 0.4891,
        metrics: {
          accuracy: 0.8734,
          precision: 0.8623,
          recall: 0.8512,
          f1: 0.8567
        },
        learningRate: 0.0001,
        gradNorm: 1.234,
        timeElapsed: 1800
      },
      transferLearning: {
        epoch: 15,
        trainLoss: 0.3211,
        valLoss: 0.3456,
        metrics: {
          accuracy: 0.9123,
          precision: 0.9012,
          recall: 0.8901,
          f1: 0.8956
        },
        learningRate: 0.00005,
        gradNorm: 0.987,
        timeElapsed: 2100
      },
      improvements: [
        {
          metric: 'accuracy',
          improvement: 0.0389,
          percentage: 4.45
        },
        {
          metric: 'precision',
          improvement: 0.0389,
          percentage: 4.51
        },
        {
          metric: 'recall',
          improvement: 0.0389,
          percentage: 4.57
        },
        {
          metric: 'f1',
          improvement: 0.0389,
          percentage: 4.54
        }
      ],
      significance: {
        test: 't-test',
        pValue: 0.032,
        significant: true
      }
    };
    
    setPerformanceComparison(sampleComparison);
    setActiveView('comparison');
  };

  const getTrainingStats = () => {
    const sessions = Object.values(trainingProgress);
    const activeSessions = sessions.filter(s => s.status === 'training' || s.status === 'preprocessing');
    const completedSessions = sessions.filter(s => s.status === 'complete');
    const errorSessions = sessions.filter(s => s.status === 'error');
    
    return {
      active: activeSessions.length,
      completed: completedSessions.length,
      errors: errorSessions.length,
      total: sessions.length
    };
  };

  const renderMainContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <TransferLearningDashboard
            onStartTraining={handleStartTraining}
            onStopTraining={(id) => {
              handleStopTraining(id);
              setActiveView('progress');
            }}
            onCompareModels={handleViewComparison}
          />
        );
        
      case 'config':
        return (
          <TransferLearningConfig
            onSubmit={handleStartTraining}
            onCancel={() => setActiveView('dashboard')}
            initialConfig={activeConfig || undefined}
          />
        );
        
      case 'progress':
        const firstTrainingId = Object.keys(trainingProgress)[0];
        if (!firstTrainingId) {
          return (
            <div className="text-center py-12">
              <Brain className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">No Active Training</h3>
              <p className="text-gray-600 mb-4">Start a training session to view progress</p>
              <Button onClick={() => setActiveView('dashboard')}>
                Go to Dashboard
              </Button>
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Training Progress</h2>
              <Button 
                variant="outline" 
                onClick={() => setActiveView('dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
            
            <TrainingProgressView
              trainingId={firstTrainingId}
              progress={trainingProgress[firstTrainingId]}
              onPause={() => handlePauseTraining(firstTrainingId)}
              onResume={() => handleResumeTraining(firstTrainingId)}
              onStop={() => handleStopTraining(firstTrainingId)}
              onDownloadModel={() => console.log('Download model')}
              onViewLogs={() => console.log('View logs')}
              isPaused={trainingProgress[firstTrainingId].status === 'paused'}
            />
          </div>
        );
        
      case 'comparison':
        if (!performanceComparison) {
          return (
            <div className="text-center py-12">
              <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">No Comparison Data</h3>
              <p className="text-gray-600 mb-4">Complete training sessions to compare performance</p>
              <Button onClick={() => setActiveView('dashboard')}>
                Back to Dashboard
              </Button>
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Model Comparison</h2>
              <Button 
                variant="outline" 
                onClick={() => setActiveView('dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
            
            <ModelComparison
              comparison={performanceComparison}
              onDownloadReport={() => console.log('Download report')}
              onExportModels={() => console.log('Export models')}
            />
          </div>
        );
        
      case 'datasets':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Dataset Management</h2>
              <Button 
                variant="outline" 
                onClick={() => setActiveView('dashboard')}
              >
                Back to Dashboard
              </Button>
            </div>
            
            <DatasetPreprocessing
              datasetConfig={{
                name: 'Sample Dataset',
                trainSplit: 80,
                validationSplit: 15,
                testSplit: 5,
                preprocessing: {
                  text: {
                    tokenizer: 'bert-base-uncased',
                    maxLength: 512,
                    lowerCase: true
                  }
                },
                augmentation: {},
                format: 'json'
              }}
              onConfigChange={(config) => console.log('Config changed:', config)}
              onStartPreprocessing={() => console.log('Start preprocessing')}
              onUploadDataset={(files) => console.log('Upload files:', files)}
            />
          </div>
        );
        
      default:
        return null;
    }
  };

  const stats = getTrainingStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Transfer Learning</h1>
                <p className="text-gray-600">Build custom models with pre-trained foundations</p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              {/* Training Stats */}
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.active}</div>
                  <div className="text-xs text-gray-600">Active</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                  <div className="text-xs text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{stats.errors}</div>
                  <div className="text-xs text-gray-600">Errors</div>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setActiveView('config')}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Training
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => setActiveView('datasets')}
                  className="flex items-center gap-2"
                >
                  <Database className="w-4 h-4" />
                  Datasets
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      {isTraining && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-blue-600 animate-pulse" />
                <span className="text-blue-900 font-medium">
                  Training session in progress
                </span>
                <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                  Active
                </Badge>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveView('progress')}
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="w-4 h-4" />
                  View Progress
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {renderMainContent()}
      </main>
    </div>
  );
};

export default TransferLearning;