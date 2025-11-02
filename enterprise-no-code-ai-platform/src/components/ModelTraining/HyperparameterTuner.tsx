import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Zap, 
  Sliders, 
  Target, 
  Brain, 
  TrendingUp,
  Info,
  Play,
  Pause,
  RotateCcw,
  Lightbulb
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface HyperparameterConfig {
  learning_rate: number;
  batch_size: number;
  epochs: number;
  optimizer: 'Adam' | 'SGD' | 'RMSprop';
  loss_function: string;
  metrics: string[];
  scheduler?: {
    type: 'step' | 'cosine' | 'exponential' | 'reduce_on_plateau';
    step_size?: number;
    gamma?: number;
  };
  regularization?: {
    dropout_rate: number;
    weight_decay: number;
    l1_lambda: number;
    l2_lambda: number;
  };
  advanced?: {
    gradient_clipping: number;
    warmup_steps: number;
    label_smoothing: number;
    mixup_alpha: number;
  };
}

interface HyperparameterTunerProps {
  architectureType?: 'CNN' | 'RNN' | 'Transformer' | 'ResNet' | 'BERT' | 'GPT' | 'Custom';
  onConfigurationChange: (config: HyperparameterConfig) => void;
  initialConfig?: Partial<HyperparameterConfig>;
}

const OPTIMIZERS = [
  { value: 'Adam', description: 'Adaptive Moment Estimation - widely used, good default choice' },
  { value: 'SGD', description: 'Stochastic Gradient Descent - simple but effective' },
  { value: 'RMSprop', description: 'Root Mean Square Propagation - good for non-stationary objectives' }
];

const LOSS_FUNCTIONS = {
  'CNN': ['CrossEntropyLoss', 'MSELoss', 'FocalLoss'],
  'RNN': ['CrossEntropyLoss', 'MSELoss', 'BCEWithLogitsLoss'],
  'Transformer': ['CrossEntropyLoss', 'KLDivLoss', 'BCEWithLogitsLoss'],
  'ResNet': ['CrossEntropyLoss', 'MSELoss', 'FocalLoss'],
  'BERT': ['CrossEntropyLoss', 'MSELoss'],
  'GPT': ['CrossEntropyLoss', 'MSELoss'],
  'Custom': ['CrossEntropyLoss', 'MSELoss', 'BCEWithLogitsLoss', 'L1Loss', 'L2Loss']
};

const METRICS = [
  { value: 'accuracy', description: 'Classification accuracy' },
  { value: 'precision', description: 'Precision score' },
  { value: 'recall', description: 'Recall score' },
  { value: 'f1', description: 'F1 score' },
  { value: 'auc_roc', description: 'Area under ROC curve' },
  { value: 'loss', description: 'Training loss' },
  { value: 'perplexity', description: 'Perplexity (for language models)' },
  { value: 'bleu', description: 'BLEU score (for translation)' }
];

const HYPERPARAMETER_RANGES = {
  learning_rate: { min: 1e-6, max: 1e-1, default: 1e-3 },
  batch_size: { min: 8, max: 512, default: 32 },
  epochs: { min: 10, max: 500, default: 100 },
  dropout_rate: { min: 0.0, max: 0.9, default: 0.5 },
  weight_decay: { min: 0.0, max: 1e-2, default: 1e-4 },
  gradient_clipping: { min: 0.1, max: 10.0, default: 1.0 },
  warmup_steps: { min: 0, max: 10000, default: 1000 },
  label_smoothing: { min: 0.0, max: 0.5, default: 0.0 }
};

export const HyperparameterTuner: React.FC<HyperparameterTunerProps> = ({
  architectureType = 'Custom',
  onConfigurationChange,
  initialConfig
}) => {
  const [config, setConfig] = useState<HyperparameterConfig>({
    learning_rate: HYPERPARAMETER_RANGES.learning_rate.default,
    batch_size: HYPERPARAMETER_RANGES.batch_size.default,
    epochs: HYPERPARAMETER_RANGES.epochs.default,
    optimizer: 'Adam',
    loss_function: LOSS_FUNCTIONS[architectureType]?.[0] || 'CrossEntropyLoss',
    metrics: ['accuracy'],
    scheduler: {
      type: 'reduce_on_plateau',
      step_size: 10,
      gamma: 0.1
    },
    regularization: {
      dropout_rate: HYPERPARAMETER_RANGES.dropout_rate.default,
      weight_decay: HYPERPARAMETER_RANGES.weight_decay.default,
      l1_lambda: 0.0,
      l2_lambda: 0.0
    },
    advanced: {
      gradient_clipping: HYPERPARAMETER_RANGES.gradient_clipping.default,
      warmup_steps: HYPERPARAMETER_RANGES.warmup_steps.default,
      label_smoothing: HYPERPARAMETER_RANGES.label_smoothing.default,
      mixup_alpha: 0.0
    },
    ...initialConfig
  });

  const [optunaConfig, setOptunaConfig] = useState({
    enabled: false,
    n_trials: 20,
    optimization_metric: 'accuracy',
    direction: 'maximize',
    timeout: 3600, // 1 hour
    sampler: 'TPE',
    pruner: 'MedianPruner'
  });

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResults, setOptimizationResults] = useState<any[]>([]);

  useEffect(() => {
    onConfigurationChange(config);
  }, [config, onConfigurationChange]);

  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleNestedConfigChange = (parent: string, key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent as keyof HyperparameterConfig] as any,
        [key]: value
      }
    }));
  };

  const handleMetricToggle = (metric: string) => {
    setConfig(prev => ({
      ...prev,
      metrics: prev.metrics.includes(metric)
        ? prev.metrics.filter(m => m !== metric)
        : [...prev.metrics, metric]
    }));
  };

  const resetToDefaults = () => {
    setConfig({
      learning_rate: HYPERPARAMETER_RANGES.learning_rate.default,
      batch_size: HYPERPARAMETER_RANGES.batch_size.default,
      epochs: HYPERPARAMETER_RANGES.epochs.default,
      optimizer: 'Adam',
      loss_function: LOSS_FUNCTIONS[architectureType]?.[0] || 'CrossEntropyLoss',
      metrics: ['accuracy'],
      scheduler: {
        type: 'reduce_on_plateau',
        step_size: 10,
        gamma: 0.1
      },
      regularization: {
        dropout_rate: HYPERPARAMETER_RANGES.dropout_rate.default,
        weight_decay: HYPERPARAMETER_RANGES.weight_decay.default,
        l1_lambda: 0.0,
        l2_lambda: 0.0
      },
      advanced: {
        gradient_clipping: HYPERPARAMETER_RANGES.gradient_clipping.default,
        warmup_steps: HYPERPARAMETER_RANGES.warmup_steps.default,
        label_smoothing: HYPERPARAMETER_RANGES.label_smoothing.default,
        mixup_alpha: 0.0
      }
    });
  };

  const startOptimization = async () => {
    setIsOptimizing(true);
    setOptimizationResults([]);

    try {
      const response = await fetch('/api/training/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base_config: config,
          optuna_config: optunaConfig,
          architecture_type: architectureType
        })
      });

      if (!response.ok) throw new Error('Optimization failed');

      const results = await response.json();
      setOptimizationResults(results.trials || []);
      
      // Update config with best parameters
      if (results.best_params) {
        setConfig(prev => ({ ...prev, ...results.best_params }));
        toast({
          title: "Optimization complete",
          description: `Best accuracy: ${results.best_score?.toFixed(4) || 'N/A'}`,
        });
      }

    } catch (error) {
      console.error('Optimization error:', error);
      toast({
        title: "Optimization failed",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  const applySuggestion = (suggestion: any) => {
    setConfig(prev => ({ ...prev, ...suggestion }));
    toast({
      title: "Suggestion applied",
      description: "Hyperparameters updated based on best practices",
    });
  };

  const getParameterSuggestion = (param: string) => {
    const suggestions: Record<string, any> = {
      learning_rate: architectureType === 'CNN' ? 1e-3 : 2e-5,
      batch_size: architectureType === 'Transformer' ? 16 : 32,
      dropout_rate: architectureType === 'Transformer' ? 0.1 : 0.5,
      optimizer: architectureType === 'Transformer' ? 'Adam' : 'Adam'
    };
    return suggestions[param];
  };

  return (
    <div className="space-y-6">
      {/* Main Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Hyperparameter Configuration</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="regularization">Regularization</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
              <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Learning Rate */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Learning Rate</Label>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleConfigChange('learning_rate', getParameterSuggestion('learning_rate'))}
                    >
                      <Lightbulb className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Slider
                      value={[Math.log10(config.learning_rate)]}
                      min={Math.log10(HYPERPARAMETER_RANGES.learning_rate.min)}
                      max={Math.log10(HYPERPARAMETER_RANGES.learning_rate.max)}
                      step={0.1}
                      onValueChange={(values) => {
                        const logValue = values[0];
                        const actualValue = Math.pow(10, logValue);
                        handleConfigChange('learning_rate', actualValue);
                      }}
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{HYPERPARAMETER_RANGES.learning_rate.min}</span>
                      <span className="font-medium">{config.learning_rate.toExponential(2)}</span>
                      <span>{HYPERPARAMETER_RANGES.learning_rate.max}</span>
                    </div>
                  </div>
                </div>

                {/* Batch Size */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Batch Size</Label>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleConfigChange('batch_size', getParameterSuggestion('batch_size'))}
                    >
                      <Lightbulb className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Slider
                      value={[config.batch_size]}
                      min={HYPERPARAMETER_RANGES.batch_size.min}
                      max={HYPERPARAMETER_RANGES.batch_size.max}
                      step={8}
                      onValueChange={(values) => handleConfigChange('batch_size', values[0])}
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{HYPERPARAMETER_RANGES.batch_size.min}</span>
                      <span className="font-medium">{config.batch_size}</span>
                      <span>{HYPERPARAMETER_RANGES.batch_size.max}</span>
                    </div>
                  </div>
                </div>

                {/* Epochs */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Epochs</Label>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleConfigChange('epochs', 100)}
                    >
                      <Lightbulb className="w-3 h-3" />
                    </Button>
                  </div>
                  <Input
                    type="number"
                    min={HYPERPARAMETER_RANGES.epochs.min}
                    max={HYPERPARAMETER_RANGES.epochs.max}
                    value={config.epochs}
                    onChange={(e) => handleConfigChange('epochs', parseInt(e.target.value))}
                  />
                </div>

                {/* Optimizer */}
                <div className="space-y-2">
                  <Label>Optimizer</Label>
                  <Select value={config.optimizer} onValueChange={(value) => handleConfigChange('optimizer', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OPTIMIZERS.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div>
                            <div className="font-medium">{opt.value}</div>
                            <div className="text-xs text-gray-500">{opt.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Loss Function */}
                <div className="space-y-2">
                  <Label>Loss Function</Label>
                  <Select value={config.loss_function} onValueChange={(value) => handleConfigChange('loss_function', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LOSS_FUNCTIONS[architectureType]?.map(loss => (
                        <SelectItem key={loss} value={loss}>{loss}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Scheduler Type */}
                <div className="space-y-2">
                  <Label>Learning Rate Scheduler</Label>
                  <Select 
                    value={config.scheduler?.type} 
                    onValueChange={(value) => handleNestedConfigChange('scheduler', 'type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="step">Step Decay</SelectItem>
                      <SelectItem value="cosine">Cosine Annealing</SelectItem>
                      <SelectItem value="exponential">Exponential Decay</SelectItem>
                      <SelectItem value="reduce_on_plateau">Reduce on Plateau</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Metrics Selection */}
              <div className="space-y-3">
                <Label>Evaluation Metrics</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {METRICS.map(metric => (
                    <div key={metric.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={metric.value}
                        checked={config.metrics.includes(metric.value)}
                        onChange={() => handleMetricToggle(metric.value)}
                        className="rounded"
                      />
                      <Label htmlFor={metric.value} className="text-sm">
                        {metric.value}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="regularization" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Dropout Rate */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Dropout Rate</Label>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleNestedConfigChange('regularization', 'dropout_rate', getParameterSuggestion('dropout_rate'))}
                    >
                      <Lightbulb className="w-3 h-3" />
                    </Button>
                  </div>
                  <Slider
                    value={[config.regularization?.dropout_rate || 0.5]}
                    min={HYPERPARAMETER_RANGES.dropout_rate.min}
                    max={HYPERPARAMETER_RANGES.dropout_rate.max}
                    step={0.05}
                    onValueChange={(values) => handleNestedConfigChange('regularization', 'dropout_rate', values[0])}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0</span>
                    <span className="font-medium">{config.regularization?.dropout_rate?.toFixed(2)}</span>
                    <span>1</span>
                  </div>
                </div>

                {/* Weight Decay */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Weight Decay</Label>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleNestedConfigChange('regularization', 'weight_decay', 1e-4)}
                    >
                      <Lightbulb className="w-3 h-3" />
                    </Button>
                  </div>
                  <Slider
                    value={[config.regularization?.weight_decay ? -Math.log10(config.regularization.weight_decay) : 4]}
                    min={0}
                    max={6}
                    step={0.1}
                    onValueChange={(values) => {
                      const logValue = values[0];
                      const actualValue = logValue === 6 ? 0 : Math.pow(10, -logValue);
                      handleNestedConfigChange('regularization', 'weight_decay', actualValue);
                    }}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0</span>
                    <span className="font-medium">{config.regularization?.weight_decay?.toExponential(1)}</span>
                    <span>1e-6</span>
                  </div>
                </div>

                {/* L1 Lambda */}
                <div className="space-y-2">
                  <Label>L1 Regularization (λ)</Label>
                  <Input
                    type="number"
                    step="any"
                    min="0"
                    max="1"
                    value={config.regularization?.l1_lambda || 0}
                    onChange={(e) => handleNestedConfigChange('regularization', 'l1_lambda', parseFloat(e.target.value))}
                  />
                </div>

                {/* L2 Lambda */}
                <div className="space-y-2">
                  <Label>L2 Regularization (λ)</Label>
                  <Input
                    type="number"
                    step="any"
                    min="0"
                    max="1"
                    value={config.regularization?.l2_lambda || 0}
                    onChange={(e) => handleNestedConfigChange('regularization', 'l2_lambda', parseFloat(e.target.value))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Gradient Clipping */}
                <div className="space-y-3">
                  <Label>Gradient Clipping</Label>
                  <Slider
                    value={[config.advanced?.gradient_clipping || 1.0]}
                    min={HYPERPARAMETER_RANGES.gradient_clipping.min}
                    max={HYPERPARAMETER_RANGES.gradient_clipping.max}
                    step={0.1}
                    onValueChange={(values) => handleNestedConfigChange('advanced', 'gradient_clipping', values[0])}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{HYPERPARAMETER_RANGES.gradient_clipping.min}</span>
                    <span className="font-medium">{config.advanced?.gradient_clipping?.toFixed(1)}</span>
                    <span>{HYPERPARAMETER_RANGES.gradient_clipping.max}</span>
                  </div>
                </div>

                {/* Warmup Steps */}
                <div className="space-y-2">
                  <Label>Warmup Steps</Label>
                  <Input
                    type="number"
                    min={HYPERPARAMETER_RANGES.warmup_steps.min}
                    max={HYPERPARAMETER_RANGES.warmup_steps.max}
                    value={config.advanced?.warmup_steps || 0}
                    onChange={(e) => handleNestedConfigChange('advanced', 'warmup_steps', parseInt(e.target.value))}
                  />
                </div>

                {/* Label Smoothing */}
                <div className="space-y-3">
                  <Label>Label Smoothing</Label>
                  <Slider
                    value={[config.advanced?.label_smoothing || 0]}
                    min={HYPERPARAMETER_RANGES.label_smoothing.min}
                    max={HYPERPARAMETER_RANGES.label_smoothing.max}
                    step={0.05}
                    onValueChange={(values) => handleNestedConfigChange('advanced', 'label_smoothing', values[0])}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0</span>
                    <span className="font-medium">{config.advanced?.label_smoothing?.toFixed(2)}</span>
                    <span>0.5</span>
                  </div>
                </div>

                {/* Mixup Alpha */}
                <div className="space-y-3">
                  <Label>Mixup Alpha</Label>
                  <Slider
                    value={[config.advanced?.mixup_alpha || 0]}
                    min={0}
                    max={1}
                    step={0.1}
                    onValueChange={(values) => handleNestedConfigChange('advanced', 'mixup_alpha', values[0])}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0 (disabled)</span>
                    <span className="font-medium">{config.advanced?.mixup_alpha?.toFixed(1)}</span>
                    <span>1</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="suggestions" className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">AI-Powered Suggestions</h4>
                  <Badge variant="outline">Beta</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h5 className="font-medium mb-2 flex items-center space-x-2">
                      <Brain className="w-4 h-4" />
                      <span>Architecture-Specific</span>
                    </h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Optimized hyperparameters for {architectureType} models
                    </p>
                    <div className="space-y-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="w-full"
                        onClick={() => applySuggestion({
                          learning_rate: getParameterSuggestion('learning_rate'),
                          optimizer: getParameterSuggestion('optimizer')
                        })}
                      >
                        Apply {architectureType} Defaults
                      </Button>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h5 className="font-medium mb-2 flex items-center space-x-2">
                      <Target className="w-4 h-4" />
                      <span>Optuna Optimization</span>
                    </h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Automatically find the best hyperparameters
                    </p>
                    <div className="space-y-2">
                      <Button 
                        size="sm" 
                        className="w-full"
                        onClick={startOptimization}
                        disabled={isOptimizing}
                      >
                        {isOptimizing ? (
                          <>
                            <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                            Optimizing...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 mr-2" />
                            Start Optimization
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                </div>

                {/* Optuna Configuration */}
                <Card className="p-4">
                  <h5 className="font-medium mb-3">Optuna Configuration</h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm">Number of Trials</Label>
                      <Input
                        type="number"
                        min="5"
                        max="100"
                        value={optunaConfig.n_trials}
                        onChange={(e) => setOptunaConfig(prev => ({ ...prev, n_trials: parseInt(e.target.value) }))}
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Optimization Metric</Label>
                      <Select value={optunaConfig.optimization_metric} onValueChange={(value) => 
                        setOptunaConfig(prev => ({ ...prev, optimization_metric: value }))
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="accuracy">Accuracy</SelectItem>
                          <SelectItem value="f1">F1 Score</SelectItem>
                          <SelectItem value="loss">Loss</SelectItem>
                          <SelectItem value="perplexity">Perplexity</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm">Timeout (minutes)</Label>
                      <Input
                        type="number"
                        min="10"
                        max="360"
                        value={Math.floor(optunaConfig.timeout / 60)}
                        onChange={(e) => setOptunaConfig(prev => ({ ...prev, timeout: parseInt(e.target.value) * 60 }))}
                      />
                    </div>
                  </div>
                </Card>

                {/* Optimization Results */}
                {optimizationResults.length > 0 && (
                  <Card className="p-4">
                    <h5 className="font-medium mb-3 flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>Optimization Results</span>
                    </h5>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {optimizationResults.slice(0, 10).map((trial, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded text-sm">
                          <span>Trial {trial.number}</span>
                          <Badge variant={index === 0 ? 'default' : 'secondary'}>
                            {trial.value?.toFixed(4) || 'N/A'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Button variant="outline" onClick={resetToDefaults}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset to Defaults
              </Button>
            </div>
            
            <Button onClick={() => onConfigurationChange(config)}>
              Apply Configuration
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};