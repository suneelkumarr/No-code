import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { Badge } from '../ui/badge';
import { 
  Settings, 
  Brain, 
  Layers, 
  Zap, 
  Database,
  Play,
  ArrowRight,
  Info,
  AlertTriangle
} from 'lucide-react';
import { TransferLearningConfig, TrainingConfig, DatasetConfig, FreezeStrategy } from '../../types';

interface TransferLearningConfigProps {
  onSubmit: (config: TransferLearningConfig) => void;
  onCancel: () => void;
  initialConfig?: Partial<TransferLearningConfig>;
}

const TransferLearningConfig: React.FC<TransferLearningConfigProps> = ({
  onSubmit,
  onCancel,
  initialConfig = {}
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const [config, setConfig] = useState<TransferLearningConfig>({
    baseModel: initialConfig.baseModel || '',
    modelType: initialConfig.modelType || 'text',
    task: initialConfig.task || 'classification',
    datasetConfig: initialConfig.datasetConfig || {
      name: '',
      trainSplit: 80,
      validationSplit: 15,
      testSplit: 5,
      preprocessing: {
        text: {
          tokenizer: 'bert-base-uncased',
          maxLength: 512,
          lowerCase: true
        },
        normalization: 'standard'
      },
      augmentation: {},
      format: 'json'
    },
    trainingConfig: initialConfig.trainingConfig || {
      epochs: 10,
      batchSize: 32,
      learningRate: 0.0001,
      optimizer: 'adam',
      scheduler: 'cosine',
      lossFunction: 'cross_entropy',
      metrics: ['accuracy'],
      earlyStopping: {
        patience: 3,
        minDelta: 0.001,
        restoreBestWeights: true
      }
    },
    freezeStrategy: initialConfig.freezeStrategy || {
      strategy: 'progressive',
      layers: []
    },
    progressiveLearning: initialConfig.progressiveLearning || {
      enabled: true,
      stages: [
        {
          name: 'Stage 1 - Classifier Only',
          epochs: 5,
          unfreezePercentage: 25,
          learningRate: 0.0001,
          trainableLayers: ['classifier']
        },
        {
          name: 'Stage 2 - Partial Unfreezing',
          epochs: 5,
          unfreezePercentage: 50,
          learningRate: 0.00005,
          trainableLayers: ['encoder.layer.10', 'encoder.layer.11', 'classifier']
        }
      ],
      automaticScheduling: true
    },
    knowledgeDistillation: initialConfig.knowledgeDistillation || {
      enabled: false,
      teacherModel: '',
      temperature: 4.0,
      alpha: 0.7,
      hardLabelWeight: 0.3,
      softLabelWeight: 0.7
    }
  });

  const modelOptions = {
    text: [
      { value: 'bert-base-uncased', label: 'BERT Base', size: '440MB' },
      { value: 'roberta-base', label: 'RoBERTa Base', size: '500MB' },
      { value: 'distilbert-base-uncased', label: 'DistilBERT', size: '255MB' },
      { value: 'albert-base-v2', label: 'ALBERT Base', size: '230MB' }
    ],
    image: [
      { value: 'resnet50', label: 'ResNet-50', size: '100MB' },
      { value: 'efficientnet-b0', label: 'EfficientNet-B0', size: '30MB' },
      { value: 'vit-base-patch16-224', label: 'Vision Transformer Base', size: '350MB' }
    ],
    audio: [
      { value: 'facebook/wav2vec2-base-960h', label: 'Wav2Vec2 Base', size: '360MB' },
      { value: 'openai/whisper-small', label: 'Whisper Small', size: '240MB' }
    ]
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit(config);
  };

  const updateConfig = (path: string, value: any) => {
    setConfig(prev => {
      const keys = path.split('.');
      const newConfig = { ...prev };
      let current: any = newConfig;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="baseModel">Base Model</Label>
              <Select
                value={config.baseModel}
                onValueChange={(value) => updateConfig('baseModel', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a pre-trained model" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(modelOptions).map(([type, models]) => (
                    <div key={type}>
                      <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase">
                        {type} Models
                      </div>
                      {models.map((model) => (
                        <SelectItem key={model.value} value={model.value}>
                          <div className="flex items-center justify-between w-full">
                            <span>{model.label}</span>
                            <Badge variant="secondary" className="ml-2">
                              {model.size}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="modelType">Model Type</Label>
                <Select
                  value={config.modelType}
                  onValueChange={(value: any) => updateConfig('modelType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                    <SelectItem value="multimodal">Multimodal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="task">Task</Label>
                <Select
                  value={config.task}
                  onValueChange={(value: any) => updateConfig('task', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="classification">Classification</SelectItem>
                    <SelectItem value="regression">Regression</SelectItem>
                    <SelectItem value="generation">Generation</SelectItem>
                    <SelectItem value="embedding">Embedding</SelectItem>
                    <SelectItem value="detection">Detection</SelectItem>
                    <SelectItem value="segmentation">Segmentation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="datasetName">Dataset Name</Label>
              <Input
                id="datasetName"
                value={config.datasetConfig.name}
                onChange={(e) => updateConfig('datasetConfig.name', e.target.value)}
                placeholder="Enter dataset name"
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Train Split (%)</Label>
                <Input
                  type="number"
                  value={config.datasetConfig.trainSplit}
                  onChange={(e) => updateConfig('datasetConfig.trainSplit', Number(e.target.value))}
                  min="50"
                  max="90"
                />
              </div>
              <div>
                <Label>Validation Split (%)</Label>
                <Input
                  type="number"
                  value={config.datasetConfig.validationSplit}
                  onChange={(e) => updateConfig('datasetConfig.validationSplit', Number(e.target.value))}
                  min="5"
                  max="30"
                />
              </div>
              <div>
                <Label>Test Split (%)</Label>
                <Input
                  type="number"
                  value={config.datasetConfig.testSplit}
                  onChange={(e) => updateConfig('datasetConfig.testSplit', Number(e.target.value))}
                  min="5"
                  max="20"
                />
              </div>
            </div>

            <div>
              <Label>Data Format</Label>
              <Select
                value={config.datasetConfig.format}
                onValueChange={(value: any) => updateConfig('datasetConfig.format', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="image-folder">Image Folder</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="bg-blue-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900">Data Preprocessing</h4>
                    <p className="text-sm text-blue-700">
                      Automatic preprocessing will be applied based on your model type and data format.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Epochs</Label>
                <Input
                  type="number"
                  value={config.trainingConfig.epochs}
                  onChange={(e) => updateConfig('trainingConfig.epochs', Number(e.target.value))}
                  min="1"
                  max="100"
                />
              </div>
              <div>
                <Label>Batch Size</Label>
                <Input
                  type="number"
                  value={config.trainingConfig.batchSize}
                  onChange={(e) => updateConfig('trainingConfig.batchSize', Number(e.target.value))}
                  min="8"
                  max="256"
                />
              </div>
            </div>

            <div>
              <Label>Learning Rate: {config.trainingConfig.learningRate}</Label>
              <Slider
                value={[config.trainingConfig.learningRate]}
                onValueChange={([value]) => updateConfig('trainingConfig.learningRate', value)}
                min={0.00001}
                max={0.01}
                step={0.00001}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Optimizer</Label>
                <Select
                  value={config.trainingConfig.optimizer}
                  onValueChange={(value: any) => updateConfig('trainingConfig.optimizer', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="adam">Adam</SelectItem>
                    <SelectItem value="sgd">SGD</SelectItem>
                    <SelectItem value="adamw">AdamW</SelectItem>
                    <SelectItem value="rmsprop">RMSprop</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Scheduler</Label>
                <Select
                  value={config.trainingConfig.scheduler}
                  onValueChange={(value: any) => updateConfig('trainingConfig.scheduler', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="step">Step</SelectItem>
                    <SelectItem value="exponential">Exponential</SelectItem>
                    <SelectItem value="cosine">Cosine</SelectItem>
                    <SelectItem value="plateau">Plateau</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Early Stopping Patience</Label>
              <Input
                type="number"
                value={config.trainingConfig.earlyStopping.patience}
                onChange={(e) => updateConfig('trainingConfig.earlyStopping.patience', Number(e.target.value))}
                min="1"
                max="20"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Layers className="w-5 h-5" />
                <h3 className="text-lg font-semibold">Layer Freezing Strategy</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label>Freezing Strategy</Label>
                  <Select
                    value={config.freezeStrategy.strategy}
                    onValueChange={(value: any) => updateConfig('freezeStrategy.strategy', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Freezing</SelectItem>
                      <SelectItem value="all">Freeze All Layers</SelectItem>
                      <SelectItem value="partial">Partial Freezing</SelectItem>
                      <SelectItem value="progressive">Progressive Unfreezing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Card className="bg-green-50">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <Zap className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-900">Progressive Learning</h4>
                        <p className="text-sm text-green-700">
                          Gradually unfreeze layers during training to improve performance.
                        </p>
                        <div className="mt-2">
                          <Switch
                            checked={config.progressiveLearning.enabled}
                            onCheckedChange={(checked) => updateConfig('progressiveLearning.enabled', checked)}
                          />
                          <Label className="ml-2">Enable Progressive Learning</Label>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-5 h-5" />
                <h3 className="text-lg font-semibold">Knowledge Distillation</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={config.knowledgeDistillation.enabled}
                    onCheckedChange={(checked) => updateConfig('knowledgeDistillation.enabled', checked)}
                  />
                  <Label>Enable Knowledge Distillation</Label>
                </div>

                {config.knowledgeDistillation.enabled && (
                  <div className="space-y-4 pl-6 border-l-2 border-blue-200">
                    <div>
                      <Label htmlFor="teacherModel">Teacher Model</Label>
                      <Input
                        id="teacherModel"
                        value={config.knowledgeDistillation.teacherModel}
                        onChange={(e) => updateConfig('knowledgeDistillation.teacherModel', e.target.value)}
                        placeholder="Enter teacher model name"
                      />
                    </div>

                    <div>
                      <Label>Temperature: {config.knowledgeDistillation.temperature}</Label>
                      <Slider
                        value={[config.knowledgeDistillation.temperature]}
                        onValueChange={([value]) => updateConfig('knowledgeDistillation.temperature', value)}
                        min={1}
                        max={10}
                        step={0.5}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label>Alpha (Loss Balance): {config.knowledgeDistillation.alpha}</Label>
                      <Slider
                        value={[config.knowledgeDistillation.alpha]}
                        onValueChange={([value]) => updateConfig('knowledgeDistillation.alpha', value)}
                        min={0}
                        max={1}
                        step={0.1}
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Model & Task Selection';
      case 2: return 'Dataset Configuration';
      case 3: return 'Training Parameters';
      case 4: return 'Layer Freezing';
      case 5: return 'Advanced Options';
      default: return '';
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return config.baseModel && config.datasetConfig.name;
      case 2: return config.datasetConfig.trainSplit + config.datasetConfig.validationSplit + config.datasetConfig.testSplit === 100;
      case 3: return true;
      case 4: return true;
      case 5: return true;
      default: return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Transfer Learning Configuration
              </CardTitle>
              <CardDescription>
                Step {currentStep} of {totalSteps}: {getStepTitle()}
              </CardDescription>
            </div>
            <div className="text-sm text-gray-500">
              {Math.round((currentStep / totalSteps) * 100)}% Complete
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </CardHeader>
        
        <CardContent>
          {renderStepContent()}
          
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 1}
            >
              Previous
            </Button>
            
            {currentStep < totalSteps ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center gap-2"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!canProceed()}
                className="flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Training
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TransferLearningConfig;