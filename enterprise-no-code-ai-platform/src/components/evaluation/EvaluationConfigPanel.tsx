import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import {
  Brain,
  Settings,
  CheckCircle,
  AlertTriangle,
  Info,
  Play,
  Save,
  RotateCcw,
  Zap,
  Shield,
  Eye,
  BarChart3,
  Database
} from 'lucide-react';

interface EvaluationConfig {
  modelConfig: {
    provider: string;
    modelName: string;
    apiKey?: string;
    maxTokens: number;
    temperature: number;
    batchSize: number;
  };
  benchmarkSuite: string[];
  customMetrics: {
    accuracy: boolean;
    precision: boolean;
    recall: boolean;
    f1Score: boolean;
    bleuScore: boolean;
    rougeScore: boolean;
    perplexity: boolean;
    loss: boolean;
  };
  advancedOptions: {
    enableBiasTesting: boolean;
    enableRobustnessTesting: boolean;
    enableExplainability: boolean;
    enableStressTesting: boolean;
    testDataPath: string;
    sampleSize: number;
    randomSeed: number;
  };
  biasTesting: {
    demographicGroups: string[];
    fairnessMetrics: string[];
    protectedAttributes: string[];
  };
  robustnessTesting: {
    attackTypes: string[];
    perturbationStrength: number;
    noiseLevels: number[];
    adversarialBudget: number;
  };
  explainability: {
    method: 'shap' | 'lime' | 'attention' | 'all';
    featureCount: number;
    sampleSize: number;
    backgroundSize: number;
  };
  stressTesting: {
    loadTypes: string[];
    maxConcurrentUsers: number;
    testDuration: number;
    memoryLimit: number;
    cpuLimit: number;
  };
}

interface BenchmarkDataset {
  name: string;
  task: string;
  description: string;
  selected: boolean;
}

interface EvaluationConfigPanelProps {
  onConfigChange: (config: EvaluationConfig) => void;
  onStartEvaluation: () => void;
  isRunning?: boolean;
}

const EvaluationConfigPanel: React.FC<EvaluationConfigPanelProps> = ({
  onConfigChange,
  onStartEvaluation,
  isRunning = false
}) => {
  const [config, setConfig] = useState<EvaluationConfig>({
    modelConfig: {
      provider: 'openai',
      modelName: 'gpt-3.5-turbo',
      maxTokens: 1000,
      temperature: 0.7,
      batchSize: 32
    },
    benchmarkSuite: ['GLUE', 'SuperGLUE'],
    customMetrics: {
      accuracy: true,
      precision: true,
      recall: true,
      f1Score: true,
      bleuScore: false,
      rougeScore: false,
      perplexity: false,
      loss: true
    },
    advancedOptions: {
      enableBiasTesting: true,
      enableRobustnessTesting: true,
      enableExplainability: true,
      enableStressTesting: true,
      testDataPath: '',
      sampleSize: 1000,
      randomSeed: 42
    },
    biasTesting: {
      demographicGroups: ['gender', 'race', 'age'],
      fairnessMetrics: ['demographic_parity', 'equalized_odds'],
      protectedAttributes: ['gender', 'race', 'age', 'religion']
    },
    robustnessTesting: {
      attackTypes: ['fgsm', 'pgd', 'cw'],
      perturbationStrength: 0.1,
      noiseLevels: [0.01, 0.05, 0.1],
      adversarialBudget: 0.5
    },
    explainability: {
      method: 'all',
      featureCount: 20,
      sampleSize: 100,
      backgroundSize: 100
    },
    stressTesting: {
      loadTypes: ['cpu', 'memory', 'concurrent'],
      maxConcurrentUsers: 100,
      testDuration: 300,
      memoryLimit: 2048,
      cpuLimit: 80
    }
  });

  const [availableBenchmarks] = useState<BenchmarkDataset[]>([
    { name: 'ImageNet', task: 'image-classification', description: 'Large-scale visual recognition benchmark', selected: false },
    { name: 'GLUE', task: 'natural-language-understanding', description: 'General Language Understanding Evaluation', selected: true },
    { name: 'SuperGLUE', task: 'natural-language-understanding', description: 'Stickier benchmark for language understanding', selected: true },
    { name: 'MMLU', task: 'multiple-choice-question-answering', description: 'Massive Multitask Language Understanding', selected: false },
    { name: 'HellaSwag', task: 'commonsense-reasoning', description: 'Commonsense reasoning benchmark', selected: false },
    { name: 'WMT14', task: 'machine-translation', description: 'Workshop on Machine Translation evaluation', selected: false },
    { name: 'SQuAD', task: 'question-answering', description: 'Stanford Question Answering Dataset', selected: false },
    { name: 'CoNLL', task: 'named-entity-recognition', description: 'Named entity recognition benchmark', selected: false }
  ]);

  const updateConfig = (updates: Partial<EvaluationConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    onConfigChange(newConfig);
  };

  const updateModelConfig = (updates: Partial<EvaluationConfig['modelConfig']>) => {
    updateConfig({
      modelConfig: { ...config.modelConfig, ...updates }
    });
  };

  const updateAdvancedOptions = (updates: Partial<EvaluationConfig['advancedOptions']>) => {
    updateConfig({
      advancedOptions: { ...config.advancedOptions, ...updates }
    });
  };

  const updateBenchmarkSuite = (benchmarkName: string, selected: boolean) => {
    let newSuite = [...config.benchmarkSuite];
    if (selected && !newSuite.includes(benchmarkName)) {
      newSuite.push(benchmarkName);
    } else if (!selected) {
      newSuite = newSuite.filter(name => name !== benchmarkName);
    }
    updateConfig({ benchmarkSuite: newSuite });
  };

  const resetConfig = () => {
    // Reset to defaults
    const defaultConfig: EvaluationConfig = {
      modelConfig: {
        provider: 'openai',
        modelName: 'gpt-3.5-turbo',
        maxTokens: 1000,
        temperature: 0.7,
        batchSize: 32
      },
      benchmarkSuite: ['GLUE', 'SuperGLUE'],
      customMetrics: {
        accuracy: true,
        precision: true,
        recall: true,
        f1Score: true,
        bleuScore: false,
        rougeScore: false,
        perplexity: false,
        loss: true
      },
      advancedOptions: {
        enableBiasTesting: true,
        enableRobustnessTesting: true,
        enableExplainability: true,
        enableStressTesting: true,
        testDataPath: '',
        sampleSize: 1000,
        randomSeed: 42
      },
      biasTesting: {
        demographicGroups: ['gender', 'race', 'age'],
        fairnessMetrics: ['demographic_parity', 'equalized_odds'],
        protectedAttributes: ['gender', 'race', 'age', 'religion']
      },
      robustnessTesting: {
        attackTypes: ['fgsm', 'pgd', 'cw'],
        perturbationStrength: 0.1,
        noiseLevels: [0.01, 0.05, 0.1],
        adversarialBudget: 0.5
      },
      explainability: {
        method: 'all',
        featureCount: 20,
        sampleSize: 100,
        backgroundSize: 100
      },
      stressTesting: {
        loadTypes: ['cpu', 'memory', 'concurrent'],
        maxConcurrentUsers: 100,
        testDuration: 300,
        memoryLimit: 2048,
        cpuLimit: 80
      }
    };
    setConfig(defaultConfig);
    onConfigChange(defaultConfig);
  };

  const getConfigSummary = () => {
    const selectedBenchmarks = availableBenchmarks.filter(b => config.benchmarkSuite.includes(b.name)).length;
    const enabledTests = [
      config.advancedOptions.enableBiasTesting,
      config.advancedOptions.enableRobustnessTesting,
      config.advancedOptions.enableExplainability,
      config.advancedOptions.enableStressTesting
    ].filter(Boolean).length;

    return {
      selectedBenchmarks,
      enabledTests,
      totalEstimatedTime: config.advancedOptions.enableStressTesting ? '45-60 min' : '20-30 min'
    };
  };

  const summary = getConfigSummary();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Model Evaluation Configuration</h1>
          <p className="text-muted-foreground">
            Configure comprehensive evaluation parameters for your AI model
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            onClick={resetConfig}
            disabled={isRunning}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button 
            onClick={onStartEvaluation}
            disabled={isRunning}
            className="bg-green-600 hover:bg-green-700"
          >
            {isRunning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Running...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Start Evaluation
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Configuration Summary */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <Info className="h-5 w-5" />
            <span>Configuration Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{summary.selectedBenchmarks}</p>
              <p className="text-sm text-blue-700">Benchmarks Selected</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{summary.enabledTests}</p>
              <p className="text-sm text-blue-700">Advanced Tests Enabled</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{summary.totalEstimatedTime}</p>
              <p className="text-sm text-blue-700">Estimated Duration</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Configuration Tabs */}
      <Tabs defaultValue="model" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="model">Model</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="bias">Bias</TabsTrigger>
          <TabsTrigger value="robustness">Robustness</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        {/* Model Configuration Tab */}
        <TabsContent value="model" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5" />
                <span>Model Configuration</span>
              </CardTitle>
              <CardDescription>
                Configure your AI model parameters and provider settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="provider">Provider</Label>
                  <Select 
                    value={config.modelConfig.provider} 
                    onValueChange={(value) => updateModelConfig({ provider: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                      <SelectItem value="huggingface">HuggingFace</SelectItem>
                      <SelectItem value="custom">Custom Model</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="modelName">Model Name</Label>
                  <Input
                    id="modelName"
                    value={config.modelConfig.modelName}
                    onChange={(e) => updateModelConfig({ modelName: e.target.value })}
                    placeholder="e.g., gpt-3.5-turbo"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxTokens">Max Tokens</Label>
                  <Input
                    id="maxTokens"
                    type="number"
                    value={config.modelConfig.maxTokens}
                    onChange={(e) => updateModelConfig({ maxTokens: parseInt(e.target.value) || 1000 })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature</Label>
                  <div className="space-y-2">
                    <Slider
                      value={[config.modelConfig.temperature]}
                      onValueChange={(value) => updateModelConfig({ temperature: value[0] })}
                      max={2}
                      min={0}
                      step={0.1}
                      className="w-full"
                    />
                    <p className="text-sm text-muted-foreground">{config.modelConfig.temperature}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="batchSize">Batch Size</Label>
                  <Input
                    id="batchSize"
                    type="number"
                    value={config.modelConfig.batchSize}
                    onChange={(e) => updateModelConfig({ batchSize: parseInt(e.target.value) || 32 })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key (Optional)</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={config.modelConfig.apiKey || ''}
                    onChange={(e) => updateModelConfig({ apiKey: e.target.value })}
                    placeholder="Leave blank to use environment variable"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Benchmarks Tab */}
        <TabsContent value="benchmarks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Standard Benchmarks</span>
              </CardTitle>
              <CardDescription>
                Select benchmark datasets for comprehensive evaluation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableBenchmarks.map((benchmark) => (
                  <div key={benchmark.name} className="flex items-start space-x-3 p-4 border rounded-lg">
                    <Checkbox
                      checked={config.benchmarkSuite.includes(benchmark.name)}
                      onCheckedChange={(checked) => updateBenchmarkSuite(benchmark.name, checked as boolean)}
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{benchmark.name}</h4>
                        <Badge variant="secondary">{benchmark.task}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{benchmark.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Custom Metrics</span>
              </CardTitle>
              <CardDescription>
                Select which evaluation metrics to calculate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(config.customMetrics).map(([metric, enabled]) => (
                  <div key={metric} className="flex items-center space-x-2">
                    <Checkbox
                      checked={enabled}
                      onCheckedChange={(checked) => 
                        updateConfig({
                          customMetrics: {
                            ...config.customMetrics,
                            [metric]: checked as boolean
                          }
                        })
                      }
                    />
                    <Label className="text-sm capitalize">
                      {metric.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bias Testing Tab */}
        <TabsContent value="bias" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Bias & Fairness Testing</span>
              </CardTitle>
              <CardDescription>
                Configure bias detection and fairness evaluation parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Bias Testing</Label>
                  <p className="text-sm text-muted-foreground">
                    Run comprehensive bias analysis across demographic groups
                  </p>
                </div>
                <Switch
                  checked={config.advancedOptions.enableBiasTesting}
                  onCheckedChange={(checked) => updateAdvancedOptions({ enableBiasTesting: checked })}
                />
              </div>

              {config.advancedOptions.enableBiasTesting && (
                <div className="space-y-4">
                  <Separator />
                  
                  <div className="space-y-2">
                    <Label>Demographic Groups</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {['gender', 'race', 'age', 'religion', 'education', 'income'].map((group) => (
                        <div key={group} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.biasTesting.demographicGroups.includes(group)}
                            onCheckedChange={(checked) => {
                              const groups = checked 
                                ? [...config.biasTesting.demographicGroups, group]
                                : config.biasTesting.demographicGroups.filter(g => g !== group);
                              updateConfig({
                                biasTesting: { ...config.biasTesting, demographicGroups: groups }
                              });
                            }}
                          />
                          <Label className="text-sm capitalize">{group}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Fairness Metrics</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {['demographic_parity', 'equalized_odds', 'calibration', 'individual_fairness'].map((metric) => (
                        <div key={metric} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.biasTesting.fairnessMetrics.includes(metric)}
                            onCheckedChange={(checked) => {
                              const metrics = checked 
                                ? [...config.biasTesting.fairnessMetrics, metric]
                                : config.biasTesting.fairnessMetrics.filter(m => m !== metric);
                              updateConfig({
                                biasTesting: { ...config.biasTesting, fairnessMetrics: metrics }
                              });
                            }}
                          />
                          <Label className="text-sm capitalize">
                            {metric.replace(/_/g, ' ')}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Robustness Testing Tab */}
        <TabsContent value="robustness" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Robustness Testing</span>
              </CardTitle>
              <CardDescription>
                Configure adversarial and robustness evaluation parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable Robustness Testing</Label>
                  <p className="text-sm text-muted-foreground">
                    Test model performance under adversarial conditions
                  </p>
                </div>
                <Switch
                  checked={config.advancedOptions.enableRobustnessTesting}
                  onCheckedChange={(checked) => updateAdvancedOptions({ enableRobustnessTesting: checked })}
                />
              </div>

              {config.advancedOptions.enableRobustnessTesting && (
                <div className="space-y-4">
                  <Separator />
                  
                  <div className="space-y-2">
                    <Label>Attack Types</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {['fgsm', 'pgd', 'cw', 'deepfool', 'boundary'].map((attack) => (
                        <div key={attack} className="flex items-center space-x-2">
                          <Checkbox
                            checked={config.robustnessTesting.attackTypes.includes(attack)}
                            onCheckedChange={(checked) => {
                              const attacks = checked 
                                ? [...config.robustnessTesting.attackTypes, attack]
                                : config.robustnessTesting.attackTypes.filter(a => a !== attack);
                              updateConfig({
                                robustnessTesting: { ...config.robustnessTesting, attackTypes: attacks }
                              });
                            }}
                          />
                          <Label className="text-sm uppercase">{attack}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Perturbation Strength</Label>
                    <div className="space-y-2">
                      <Slider
                        value={[config.robustnessTesting.perturbationStrength]}
                        onValueChange={(value) => updateConfig({
                          robustnessTesting: { ...config.robustnessTesting, perturbationStrength: value[0] }
                        })}
                        max={1}
                        min={0.01}
                        step={0.01}
                        className="w-full"
                      />
                      <p className="text-sm text-muted-foreground">
                        {config.robustnessTesting.perturbationStrength.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Adversarial Budget</Label>
                    <div className="space-y-2">
                      <Slider
                        value={[config.robustnessTesting.adversarialBudget]}
                        onValueChange={(value) => updateConfig({
                          robustnessTesting: { ...config.robustnessTesting, adversarialBudget: value[0] }
                        })}
                        max={1}
                        min={0.1}
                        step={0.05}
                        className="w-full"
                      />
                      <p className="text-sm text-muted-foreground">
                        {config.robustnessTesting.adversarialBudget.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="h-5 w-5" />
                <span>Explainability & Stress Testing</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Explainability */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Explainability</Label>
                    <p className="text-sm text-muted-foreground">
                      Generate SHAP and LIME explanations for model predictions
                    </p>
                  </div>
                  <Switch
                    checked={config.advancedOptions.enableExplainability}
                    onCheckedChange={(checked) => updateAdvancedOptions({ enableExplainability: checked })}
                  />
                </div>

                {config.advancedOptions.enableExplainability && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Explanation Method</Label>
                      <Select 
                        value={config.explainability.method} 
                        onValueChange={(value: any) => updateConfig({
                          explainability: { ...config.explainability, method: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="shap">SHAP</SelectItem>
                          <SelectItem value="lime">LIME</SelectItem>
                          <SelectItem value="attention">Attention Weights</SelectItem>
                          <SelectItem value="all">All Methods</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Feature Count</Label>
                      <Input
                        type="number"
                        value={config.explainability.featureCount}
                        onChange={(e) => updateConfig({
                          explainability: { ...config.explainability, featureCount: parseInt(e.target.value) || 20 }
                        })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Stress Testing */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Enable Stress Testing</Label>
                    <p className="text-sm text-muted-foreground">
                      Test model performance under high load and edge cases
                    </p>
                  </div>
                  <Switch
                    checked={config.advancedOptions.enableStressTesting}
                    onCheckedChange={(checked) => updateAdvancedOptions({ enableStressTesting: checked })}
                  />
                </div>

                {config.advancedOptions.enableStressTesting && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Max Concurrent Users</Label>
                      <Input
                        type="number"
                        value={config.stressTesting.maxConcurrentUsers}
                        onChange={(e) => updateConfig({
                          stressTesting: { ...config.stressTesting, maxConcurrentUsers: parseInt(e.target.value) || 100 }
                        })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Test Duration (seconds)</Label>
                      <Input
                        type="number"
                        value={config.stressTesting.testDuration}
                        onChange={(e) => updateConfig({
                          stressTesting: { ...config.stressTesting, testDuration: parseInt(e.target.value) || 300 }
                        })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Memory Limit (MB)</Label>
                      <Input
                        type="number"
                        value={config.stressTesting.memoryLimit}
                        onChange={(e) => updateConfig({
                          stressTesting: { ...config.stressTesting, memoryLimit: parseInt(e.target.value) || 2048 }
                        })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>CPU Limit (%)</Label>
                      <Input
                        type="number"
                        value={config.stressTesting.cpuLimit}
                        onChange={(e) => updateConfig({
                          stressTesting: { ...config.stressTesting, cpuLimit: parseInt(e.target.value) || 80 }
                        })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* General Options */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="testDataPath">Test Data Path (Optional)</Label>
                  <Input
                    id="testDataPath"
                    value={config.advancedOptions.testDataPath}
                    onChange={(e) => updateAdvancedOptions({ testDataPath: e.target.value })}
                    placeholder="/path/to/test/dataset"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sampleSize">Sample Size</Label>
                    <Input
                      id="sampleSize"
                      type="number"
                      value={config.advancedOptions.sampleSize}
                      onChange={(e) => updateAdvancedOptions({ sampleSize: parseInt(e.target.value) || 1000 })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="randomSeed">Random Seed</Label>
                    <Input
                      id="randomSeed"
                      type="number"
                      value={config.advancedOptions.randomSeed}
                      onChange={(e) => updateAdvancedOptions({ randomSeed: parseInt(e.target.value) || 42 })}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EvaluationConfigPanel;