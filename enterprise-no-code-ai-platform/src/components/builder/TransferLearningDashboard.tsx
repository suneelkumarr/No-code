import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Brain, 
  Upload, 
  Settings, 
  Play, 
  Pause, 
  Stop, 
  BarChart3, 
  Zap, 
  Database,
  Layers,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { TransferLearningConfig, TrainingProgress, TransferLearningModel, ModelMetrics } from '../../types';

interface TransferLearningDashboardProps {
  onStartTraining: (config: TransferLearningConfig) => void;
  onStopTraining: (trainingId: string) => void;
  onCompareModels: (trainingId: string, baselineModel: string) => void;
}

const TransferLearningDashboard: React.FC<TransferLearningDashboardProps> = ({
  onStartTraining,
  onStopTraining,
  onCompareModels
}) => {
  const [activeTab, setActiveTab] = useState('models');
  const [trainingSessions, setTrainingSessions] = useState<{[key: string]: TrainingProgress}>({});
  const [completedModels, setCompletedModels] = useState<TransferLearningModel[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const availableModels = [
    {
      category: 'Text Classification',
      models: [
        { id: 'bert-base-uncased', name: 'BERT Base', size: '440MB', accuracy: 0.91 },
        { id: 'roberta-base', name: 'RoBERTa Base', size: '500MB', accuracy: 0.92 },
        { id: 'distilbert-base-uncased', name: 'DistilBERT', size: '255MB', accuracy: 0.90 }
      ]
    },
    {
      category: 'Image Classification',
      models: [
        { id: 'resnet50', name: 'ResNet-50', size: '100MB', accuracy: 0.94 },
        { id: 'efficientnet-b0', name: 'EfficientNet-B0', size: '30MB', accuracy: 0.93 },
        { id: 'vit-base-patch16-224', name: 'Vision Transformer Base', size: '350MB', accuracy: 0.95 }
      ]
    },
    {
      category: 'Text Generation',
      models: [
        { id: 'gpt2', name: 'GPT-2', size: '1.5GB', accuracy: 0.87 },
        { id: 'facebook/opt-125m', name: 'OPT-125M', size: '500MB', accuracy: 0.85 }
      ]
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'training':
      case 'preprocessing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'paused':
        return <Pause className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-100 text-green-800';
      case 'training':
      case 'preprocessing':
        return 'bg-blue-100 text-blue-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStartQuickTraining = (modelId: string) => {
    const quickConfig: TransferLearningConfig = {
      baseModel: modelId,
      modelType: 'text',
      task: 'classification',
      datasetConfig: {
        name: 'Quick Dataset',
        trainSplit: 0.8,
        validationSplit: 0.15,
        testSplit: 0.05,
        preprocessing: {
          text: {
            tokenizer: 'bert-base-uncased',
            maxLength: 512,
            lowerCase: true
          }
        },
        augmentation: {},
        format: 'json'
      },
      trainingConfig: {
        epochs: 10,
        batchSize: 32,
        learningRate: 0.0001,
        optimizer: 'adam',
        scheduler: 'cosine',
        lossFunction: 'cross_entropy',
        metrics: ['accuracy', 'precision', 'recall'],
        earlyStopping: {
          patience: 3,
          minDelta: 0.001,
          restoreBestWeights: true
        }
      },
      freezeStrategy: {
        strategy: 'progressive',
        layers: []
      },
      progressiveLearning: {
        enabled: true,
        stages: [
          { name: 'Stage 1', epochs: 5, unfreezePercentage: 25, learningRate: 0.0001, trainableLayers: ['classifier'] },
          { name: 'Stage 2', epochs: 5, unfreezePercentage: 50, learningRate: 0.00005, trainableLayers: ['encoder.layer.10', 'encoder.layer.11', 'classifier'] }
        ],
        automaticScheduling: true
      },
      knowledgeDistillation: {
        enabled: false,
        teacherModel: '',
        temperature: 4.0,
        alpha: 0.7,
        hardLabelWeight: 0.3,
        softLabelWeight: 0.7
      }
    };

    onStartTraining(quickConfig);
    
    // Add to training sessions
    const trainingId = `training_${Date.now()}`;
    setTrainingSessions(prev => ({
      ...prev,
      [trainingId]: {
        status: 'initializing',
        currentEpoch: 0,
        totalEpochs: quickConfig.trainingConfig.epochs,
        currentBatch: 0,
        totalBatches: 0,
        metrics: [],
        bestMetrics: {
          epoch: 0,
          trainLoss: 0,
          valLoss: 0,
          metrics: {},
          learningRate: 0,
          gradNorm: 0,
          timeElapsed: 0
        },
        timeElapsed: 0,
        estimatedTimeRemaining: 0,
        memoryUsage: 0
      }
    }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Brain className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Transfer Learning</h1>
        </div>
        <p className="text-gray-600">
          Build custom models using pre-trained models and your datasets with progressive fine-tuning.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Models
          </TabsTrigger>
          <TabsTrigger value="training" className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            Training
          </TabsTrigger>
          <TabsTrigger value="datasets" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Datasets
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-6">
          <div className="grid gap-6">
            {availableModels.map((category) => (
              <Card key={category.category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="w-5 h-5" />
                    {category.category}
                  </CardTitle>
                  <CardDescription>
                    Pre-trained models available for transfer learning
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {category.models.map((model) => (
                      <Card key={model.id} className="border hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-semibold text-lg">{model.name}</h3>
                            <Badge variant="secondary">{model.accuracy * 100}%</Badge>
                          </div>
                          <div className="space-y-2 mb-4">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Size:</span>
                              <span>{model.size}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Accuracy:</span>
                              <span>{(model.accuracy * 100).toFixed(1)}%</span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => handleStartQuickTraining(model.id)}
                            >
                              <Zap className="w-4 h-4 mr-2" />
                              Quick Train
                            </Button>
                            <Button variant="outline" size="sm">
                              <Settings className="w-4 h-4 mr-2" />
                              Configure
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="training" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Training Sessions</CardTitle>
              <CardDescription>Monitor and manage your transfer learning training</CardDescription>
            </CardHeader>
            <CardContent>
              {Object.keys(trainingSessions).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Play className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No active training sessions</p>
                  <p className="text-sm">Start training by selecting a model above</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(trainingSessions).map(([id, progress]) => (
                    <Card key={id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(progress.status)}
                            <div>
                              <h3 className="font-semibold">Training Session {id}</h3>
                              <p className="text-sm text-gray-600">
                                Epoch {progress.currentEpoch} of {progress.totalEpochs}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(progress.status)}>
                              {progress.status}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onStopTraining(id)}
                            >
                              <Stop className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{progress.currentEpoch} / {progress.totalEpochs}</span>
                            </div>
                            <Progress 
                              value={(progress.currentEpoch / progress.totalEpochs) * 100} 
                              className="h-2"
                            />
                          </div>
                          
                          {progress.metrics.length > 0 && (
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <span className="text-gray-600">Train Loss</span>
                                <p className="font-mono">
                                  {progress.metrics[progress.metrics.length - 1].trainLoss.toFixed(4)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-600">Val Loss</span>
                                <p className="font-mono">
                                  {progress.metrics[progress.metrics.length - 1].valLoss.toFixed(4)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-600">Accuracy</span>
                                <p className="font-mono">
                                  {((progress.metrics[progress.metrics.length - 1].metrics.accuracy || 0) * 100).toFixed(1)}%
                                </p>
                              </div>
                            </div>
                          )}
                          
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>Memory: {progress.memoryUsage}MB</span>
                            <span>Time: {Math.floor(progress.timeElapsed / 60000)}m {Math.floor((progress.timeElapsed % 60000) / 1000)}s</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="datasets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Management</CardTitle>
              <CardDescription>Upload and manage your training datasets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">Upload Dataset</h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop your dataset files or click to browse
                </p>
                <Button>
                  <Upload className="w-4 h-4 mr-2" />
                  Choose Files
                </Button>
                <div className="mt-4 text-sm text-gray-500">
                  Supported formats: JSON, CSV, Image folders, ZIP
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Training Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Models Trained</span>
                    <span className="font-semibold">{completedModels.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Training</span>
                    <span className="font-semibold">{Object.keys(trainingSessions).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Training Time (hours)</span>
                    <span className="font-semibold">12.5</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Average Accuracy</span>
                    <span className="font-semibold">92.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Best Model</span>
                    <span className="font-semibold">DistilBERT</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Compute Cost</span>
                    <span className="font-semibold">$3.45</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TransferLearningDashboard;