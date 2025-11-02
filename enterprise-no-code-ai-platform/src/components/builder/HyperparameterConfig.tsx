import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Settings, 
  Zap, 
  Search, 
  Target, 
  Clock, 
  TrendingUp,
  Info,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

interface HyperparameterConfigProps {
  optimizationMethod: 'bayesian' | 'grid' | 'random';
  taskType: 'classification' | 'regression' | 'clustering';
}

interface OptimizationPreset {
  id: string;
  name: string;
  description: string;
  iterations: number;
  timeLimit: number; // minutes
  expectedQuality: 'fast' | 'balanced' | 'thorough';
  useCase: string;
}

const optimizationPresets: OptimizationPreset[] = [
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

const getQualityColor = (quality: string) => {
  switch (quality) {
    case 'fast': return 'bg-green-100 text-green-800';
    case 'balanced': return 'bg-blue-100 text-blue-800';
    case 'thorough': return 'bg-purple-100 text-purple-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const optimizationDescriptions = {
  bayesian: {
    title: 'Bayesian Optimization',
    description: 'Uses probabilistic models to efficiently explore hyperparameter space',
    advantages: [
      'Sample efficient - finds good parameters with fewer trials',
      'Balances exploration and exploitation automatically',
      'Works well with expensive-to-evaluate models',
      'Can handle high-dimensional spaces effectively'
    ],
    bestFor: 'Complex models, expensive training, limited time budget',
    considerations: [
      'May require more initial random samples',
      'Less effective for very high-dimensional spaces (>20)',
      'Better performance with continuous parameters'
    ]
  },
  grid: {
    title: 'Grid Search',
    description: 'Exhaustively evaluates all parameter combinations in a predefined grid',
    advantages: [
      'Simple and intuitive approach',
      'Guaretes to find the best combination in the search space',
      'Reproducible results',
      'Good for small search spaces'
    ],
    bestFor: 'Small parameter spaces, baseline comparisons, understanding parameter effects',
    considerations: [
      'Computationally expensive for large parameter spaces',
      'Cannot adapt to search results',
      'May waste time on poor parameter regions'
    ]
  },
  random: {
    title: 'Random Search',
    description: 'Samples hyperparameters randomly from specified distributions',
    advantages: [
      'Faster than grid search for the same number of trials',
      'Can discover good regions more efficiently',
      'Simple to implement and understand',
      'Natural parallelization'
    ],
    bestFor: 'Large parameter spaces, quick exploration, parallel execution',
    considerations: [
      'May miss optimal combinations in sparse spaces',
      'Less reproducible than grid search',
      'Requires careful parameter distribution selection'
    ]
  }
};

export const HyperparameterConfig: React.FC<HyperparameterConfigProps> = ({
  optimizationMethod,
  taskType
}) => {
  const [selectedPreset, setSelectedPreset] = useState<string>('balanced');
  const [customIterations, setCustomIterations] = useState(150);
  const [customTimeLimit, setCustomTimeLimit] = useState(60);
  const [earlyStopping, setEarlyStopping] = useState(true);
  const [convergenceThreshold, setConvergenceThreshold] = useState(0.001);
  const [patience, setPatience] = useState(10);

  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId);
    if (presetId !== 'custom') {
      const preset = optimizationPresets.find(p => p.id === presetId);
      if (preset) {
        setCustomIterations(preset.iterations);
        setCustomTimeLimit(preset.timeLimit);
      }
    }
  };

  const getEstimatedTrials = () => {
    if (selectedPreset === 'custom') return customIterations;
    const preset = optimizationPresets.find(p => p.id === selectedPreset);
    return preset?.iterations || 100;
  };

  const getEstimatedTime = () => {
    if (selectedPreset === 'custom') return customTimeLimit;
    const preset = optimizationPresets.find(p => p.id === selectedPreset);
    return preset?.timeLimit || 60;
  };

  const getExpectedModels = () => {
    const trials = getEstimatedTrials();
    const estimatedTime = getEstimatedTime();
    
    // Rough estimation based on task type and model complexity
    let timePerModel = 30; // seconds per model evaluation
    if (taskType === 'classification') timePerModel = 45;
    if (taskType === 'regression') timePerModel = 60;
    if (taskType === 'clustering') timePerModel = 90;

    return Math.floor((estimatedTime * 60) / timePerModel);
  };

  const optimizationInfo = optimizationDescriptions[optimizationMethod];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="presets" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="presets">Quick Presets</TabsTrigger>
          <TabsTrigger value="advanced">Advanced Settings</TabsTrigger>
          <TabsTrigger value="info">Method Info</TabsTrigger>
        </TabsList>

        <TabsContent value="presets" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Optimization Presets
              </CardTitle>
              <CardDescription>
                Choose a preset based on your time constraints and quality requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {optimizationPresets.map((preset) => (
                  <Card 
                    key={preset.id}
                    className={`cursor-pointer transition-all ${
                      selectedPreset === preset.id 
                        ? 'ring-2 ring-blue-500 bg-blue-50' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => handlePresetSelect(preset.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{preset.name}</CardTitle>
                        <Badge className={getQualityColor(preset.expectedQuality)}>
                          {preset.expectedQuality}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm">
                        {preset.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Iterations:</span>
                          <span className="ml-1 font-medium">{preset.iterations}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Time:</span>
                          <span className="ml-1 font-medium">{preset.timeLimit}m</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        {preset.useCase}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expected Performance</CardTitle>
              <CardDescription>
                Estimated pipeline performance based on your current settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-blue-600">{getEstimatedTrials()}</div>
                  <div className="text-sm text-muted-foreground">Optimization Trials</div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-green-600">{getExpectedModels()}</div>
                  <div className="text-sm text-muted-foreground">Models to Evaluate</div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-purple-600">{getEstimatedTime()}m</div>
                  <div className="text-sm text-muted-foreground">Estimated Runtime</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Custom Optimization Settings
              </CardTitle>
              <CardDescription>
                Fine-tune optimization parameters for your specific needs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Optimization Iterations</Label>
                  <Slider
                    value={[customIterations]}
                    onValueChange={([value]) => setCustomIterations(value)}
                    max={500}
                    min={10}
                    step={10}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground">
                    {customIterations} iterations - More iterations may find better parameters
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Time Limit (minutes)</Label>
                  <Slider
                    value={[customTimeLimit]}
                    onValueChange={([value]) => setCustomTimeLimit(value)}
                    max={480}
                    min={5}
                    step={5}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground">
                    {customTimeLimit} minutes maximum runtime
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label className="text-base">Early Stopping</Label>
                    <p className="text-sm text-muted-foreground">
                      Stop optimization when performance improvement is minimal
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={earlyStopping}
                      onCheckedChange={setEarlyStopping}
                    />
                  </div>
                </div>

                {earlyStopping && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-2">
                    <div className="space-y-2">
                      <Label>Convergence Threshold</Label>
                      <Slider
                        value={[convergenceThreshold]}
                        onValueChange={([value]) => setConvergenceThreshold(value)}
                        max={0.01}
                        min={0.0001}
                        step={0.0001}
                        className="w-full"
                      />
                      <div className="text-sm text-muted-foreground">
                        Stop when improvement is less than {convergenceThreshold}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Patience (iterations)</Label>
                      <Input
                        type="number"
                        value={patience}
                        onChange={(e) => setPatience(parseInt(e.target.value))}
                        min={1}
                        max={50}
                      />
                      <div className="text-sm text-muted-foreground">
                        Wait {patience} iterations before stopping
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Optimization Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Method:</span>
                  <span className="ml-2">{optimizationMethod}</span>
                </div>
                <div>
                  <span className="font-medium">Iterations:</span>
                  <span className="ml-2">{selectedPreset === 'custom' ? customIterations : optimizationPresets.find(p => p.id === selectedPreset)?.iterations}</span>
                </div>
                <div>
                  <span className="font-medium">Time Limit:</span>
                  <span className="ml-2">{selectedPreset === 'custom' ? customTimeLimit : optimizationPresets.find(p => p.id === selectedPreset)?.timeLimit} minutes</span>
                </div>
                <div>
                  <span className="font-medium">Early Stopping:</span>
                  <span className="ml-2">{earlyStopping ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                {optimizationInfo.title}
              </CardTitle>
              <CardDescription>
                {optimizationInfo.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Advantages
                  </Label>
                  <ul className="mt-2 space-y-1 text-sm">
                    {optimizationInfo.advantages.map((advantage, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">•</span>
                        <span>{advantage}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-600" />
                    Best For
                  </Label>
                  <p className="mt-2 text-sm text-blue-800 bg-blue-50 p-3 rounded-lg">
                    {optimizationInfo.bestFor}
                  </p>
                </div>

                <div>
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    Considerations
                  </Label>
                  <ul className="mt-2 space-y-1 text-sm">
                    {optimizationInfo.considerations.map((consideration, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-yellow-600 mt-1">•</span>
                        <span>{consideration}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label className="text-base font-semibold">Recommendation for Your Setup</Label>
                <div className="bg-gray-50 p-4 rounded-lg text-sm">
                  {optimizationMethod === 'bayesian' && (
                    <p>
                      Bayesian optimization is recommended for your {taskType} task. 
                      It's particularly efficient for finding good hyperparameters with fewer evaluations.
                    </p>
                  )}
                  {optimizationMethod === 'grid' && (
                    <p>
                      Grid search provides comprehensive coverage of the parameter space. 
                      Good for understanding parameter effects and getting reproducible results.
                    </p>
                  )}
                  {optimizationMethod === 'random' && (
                    <p>
                      Random search offers a good balance between exploration and efficiency. 
                      It's often surprisingly effective and easy to parallelize.
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};