import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DatasetUpload } from './DatasetUpload';
import { ArchitectureSelector } from './ArchitectureSelector';
import { HyperparameterTuner } from './HyperparameterTuner';
import { TrainingProgress } from './TrainingProgress';
import { CheckpointManager } from './CheckpointManager';
import { DistributedTraining } from './DistributedTraining';
import { ArchitectureVisualization } from './ArchitectureVisualization';
import { 
  Upload, 
  Network, 
  Settings, 
  Play, 
  Pause, 
  BarChart3, 
  Save,
  Layers,
  Cpu,
  AlertCircle
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export interface ModelConfig {
  dataset?: {
    name: string;
    type: 'image' | 'text' | 'tabular' | 'audio';
    size: number;
    path: string;
    validation_split: number;
    preprocessing?: any;
  };
  architecture?: {
    type: 'CNN' | 'RNN' | 'Transformer' | 'ResNet' | 'BERT' | 'GPT' | 'Custom';
    framework: 'pytorch' | 'tensorflow' | 'transformers';
    layers: any[];
    parameters: Record<string, any>;
  };
  hyperparameters?: {
    learning_rate: number;
    batch_size: number;
    epochs: number;
    optimizer: 'Adam' | 'SGD' | 'RMSprop';
    loss_function: string;
    metrics: string[];
    [key: string]: any;
  };
  distributed?: {
    enabled: boolean;
    strategy: 'data_parallel' | 'model_parallel' | 'pipeline_parallel';
    num_gpus: number;
    num_nodes: number;
  };
}

export const ModelTrainingDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dataset');
  const [modelConfig, setModelConfig] = useState<ModelConfig>({});
  const [trainingStatus, setTrainingStatus] = useState<'idle' | 'preparing' | 'training' | 'completed' | 'error'>('idle');
  const [trainingJobId, setTrainingJobId] = useState<string | null>(null);
  const [trainingMetrics, setTrainingMetrics] = useState<any>(null);

  // Check for distributed training support
  const checkDistributedSupport = useCallback(async () => {
    try {
      const response = await fetch('/api/training/distributed-support');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Failed to check distributed support:', error);
      return { supported: false, gpus: 0, nodes: 1 };
    }
  }, []);

  // Handle dataset upload completion
  const handleDatasetUpload = useCallback((datasetInfo: any) => {
    setModelConfig(prev => ({
      ...prev,
      dataset: datasetInfo
    }));
    toast({
      title: "Dataset uploaded successfully",
      description: `Dataset "${datasetInfo.name}" is ready for training`,
    });
    setActiveTab('architecture');
  }, []);

  // Handle architecture selection
  const handleArchitectureSelect = useCallback((architecture: any) => {
    setModelConfig(prev => ({
      ...prev,
      architecture
    }));
    toast({
      title: "Architecture selected",
      description: `${architecture.type} architecture configured`,
    });
    setActiveTab('hyperparameters');
  }, []);

  // Handle hyperparameter configuration
  const handleHyperparametersSet = useCallback((hyperparameters: any) => {
    setModelConfig(prev => ({
      ...prev,
      hyperparameters
    }));
    toast({
      title: "Hyperparameters configured",
      description: "Ready to start training",
    });
  }, []);

  // Start training
  const startTraining = useCallback(async () => {
    if (!modelConfig.dataset || !modelConfig.architecture || !modelConfig.hyperparameters) {
      toast({
        title: "Configuration incomplete",
        description: "Please complete all configuration steps before training",
        variant: "destructive"
      });
      return;
    }

    setTrainingStatus('preparing');
    
    try {
      const response = await fetch('/api/training/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(modelConfig)
      });

      if (!response.ok) throw new Error('Failed to start training');

      const data = await response.json();
      setTrainingJobId(data.jobId);
      setTrainingStatus('training');
      
      toast({
        title: "Training started",
        description: "Model training is now in progress",
      });

    } catch (error) {
      console.error('Training start error:', error);
      setTrainingStatus('error');
      toast({
        title: "Training failed to start",
        description: "Please check your configuration and try again",
        variant: "destructive"
      });
    }
  }, [modelConfig]);

  // Pause/Resume training
  const toggleTraining = useCallback(async () => {
    if (!trainingJobId) return;

    try {
      const action = trainingStatus === 'training' ? 'pause' : 'resume';
      const response = await fetch(`/api/training/${trainingJobId}/${action}`, {
        method: 'POST'
      });
      
      if (!response.ok) throw new Error(`Failed to ${action} training`);
      
      setTrainingStatus(action === 'pause' ? 'idle' : 'training');
      
    } catch (error) {
      console.error(`Training ${trainingStatus} error:`, error);
      toast({
        title: `Failed to ${trainingStatus} training`,
        description: "Please try again",
        variant: "destructive"
      });
    }
  }, [trainingJobId, trainingStatus]);

  // Save configuration
  const saveConfiguration = useCallback(async () => {
    try {
      const response = await fetch('/api/training/configurations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Model Config ${new Date().toISOString()}`,
          config: modelConfig
        })
      });

      if (!response.ok) throw new Error('Failed to save configuration');

      toast({
        title: "Configuration saved",
        description: "Your model configuration has been saved",
      });

    } catch (error) {
      console.error('Save configuration error:', error);
      toast({
        title: "Failed to save configuration",
        description: "Please try again",
        variant: "destructive"
      });
    }
  }, [modelConfig]);

  const isReadyToTrain = modelConfig.dataset && modelConfig.architecture && modelConfig.hyperparameters;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Model Training</h1>
            <p className="text-gray-600 mt-1">
              Train custom models with distributed computing and real-time monitoring
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Badge variant={trainingStatus === 'training' ? 'default' : 'secondary'}>
              {trainingStatus === 'training' && <Play className="w-3 h-3 mr-1" />}
              {trainingStatus.charAt(0).toUpperCase() + trainingStatus.slice(1)}
            </Badge>
            
            <Button 
              variant="outline" 
              onClick={saveConfiguration}
              disabled={!isReadyToTrain}
            >
              <Save className="w-4 h-4 mr-2" />
              Save Config
            </Button>
          </div>
        </div>

        {/* Main Training Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Layers className="w-5 h-5" />
              <span>Training Pipeline</span>
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="dataset" className="flex items-center space-x-1">
                  <Upload className="w-4 h-4" />
                  <span>Dataset</span>
                </TabsTrigger>
                <TabsTrigger value="architecture" className="flex items-center space-x-1">
                  <Network className="w-4 h-4" />
                  <span>Architecture</span>
                </TabsTrigger>
                <TabsTrigger value="hyperparameters" className="flex items-center space-x-1">
                  <Settings className="w-4 h-4" />
                  <span>Parameters</span>
                </TabsTrigger>
                <TabsTrigger value="visualization" className="flex items-center space-x-1">
                  <Layers className="w-4 h-4" />
                  <span>Preview</span>
                </TabsTrigger>
                <TabsTrigger value="distributed" className="flex items-center space-x-1">
                  <Cpu className="w-4 h-4" />
                  <span>Distributed</span>
                </TabsTrigger>
                <TabsTrigger value="progress" className="flex items-center space-x-1">
                  <BarChart3 className="w-4 h-4" />
                  <span>Progress</span>
                </TabsTrigger>
              </TabsList>

              <div className="mt-6">
                <TabsContent value="dataset" className="space-y-4">
                  <DatasetUpload onUploadComplete={handleDatasetUpload} />
                </TabsContent>

                <TabsContent value="architecture" className="space-y-4">
                  <ArchitectureSelector 
                    datasetType={modelConfig.dataset?.type}
                    onSelect={handleArchitectureSelect}
                    selectedArchitecture={modelConfig.architecture}
                  />
                </TabsContent>

                <TabsContent value="hyperparameters" className="space-y-4">
                  <HyperparameterTuner
                    architectureType={modelConfig.architecture?.type}
                    onConfigurationChange={handleHyperparametersSet}
                    initialConfig={modelConfig.hyperparameters}
                  />
                </TabsContent>

                <TabsContent value="visualization" className="space-y-4">
                  <ArchitectureVisualization 
                    config={modelConfig}
                    trainingJobId={trainingJobId}
                  />
                </TabsContent>

                <TabsContent value="distributed" className="space-y-4">
                  <DistributedTraining
                    onConfigChange={(distributedConfig) => 
                      setModelConfig(prev => ({ ...prev, distributed: distributedConfig }))
                    }
                    currentConfig={modelConfig.distributed}
                  />
                </TabsContent>

                <TabsContent value="progress" className="space-y-4">
                  <TrainingProgress
                    jobId={trainingJobId}
                    status={trainingStatus}
                    onMetricsUpdate={setTrainingMetrics}
                  />
                </TabsContent>
              </div>
            </Tabs>

            {/* Training Controls */}
            <div className="flex justify-between items-center mt-6 pt-6 border-t">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                {trainingStatus === 'error' && (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span>Training failed. Check logs for details.</span>
                  </>
                )}
              </div>

              <div className="flex space-x-3">
                {trainingJobId && (
                  <Button 
                    variant="outline" 
                    onClick={toggleTraining}
                    disabled={trainingStatus === 'error'}
                  >
                    {trainingStatus === 'training' ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Resume
                      </>
                    )}
                  </Button>
                )}

                <Button 
                  onClick={startTraining}
                  disabled={!isReadyToTrain || trainingStatus === 'training'}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Training
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">
                {modelConfig.dataset?.size?.toLocaleString() || 0}
              </div>
              <div className="text-sm text-gray-600">Training Samples</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">
                {modelConfig.architecture?.parameters ? 
                  Object.keys(modelConfig.architecture.parameters).length : 0
                }
              </div>
              <div className="text-sm text-gray-600">Config Parameters</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">
                {modelConfig.distributed?.num_gpus || 1}
              </div>
              <div className="text-sm text-gray-600">GPUs Used</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">
                {trainingMetrics?.current_epoch || 0}/
                {modelConfig.hyperparameters?.epochs || 0}
              </div>
              <div className="text-sm text-gray-600">Epoch Progress</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};