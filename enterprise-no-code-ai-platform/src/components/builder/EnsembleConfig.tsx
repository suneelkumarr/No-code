import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';
import { 
  Users, 
  GitMerge, 
  TrendingUp, 
  Shield, 
  Zap,
  Settings,
  Info,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface EnsembleConfigProps {
  config: {
    enabled: boolean;
    method: 'voting' | 'stacking' | 'blending' | 'bagging' | 'boosting';
    maxModels: number;
    votingType?: 'hard' | 'soft';
    stackingMethod?: 'linear' | 'nonlinear';
  };
  onChange: (config: any) => void;
}

interface EnsembleMethod {
  id: string;
  name: string;
  description: string;
  type: 'parallel' | 'sequential';
  difficulty: 'easy' | 'medium' | 'hard';
  performance: 'low' | 'medium' | 'high';
  interpretability: 'high' | 'medium' | 'low';
  computational: 'low' | 'medium' | 'high';
  advantages: string[];
  disadvantages: string[];
  bestFor: string[];
}

const ensembleMethods: EnsembleMethod[] = [
  {
    id: 'voting',
    name: 'Voting Ensemble',
    description: 'Combines predictions from multiple models using majority vote or averaging',
    type: 'parallel',
    difficulty: 'easy',
    performance: 'medium',
    interpretability: 'high',
    computational: 'low',
    advantages: [
      'Simple and fast to implement',
      'No additional training required',
      'Good baseline ensemble method',
      'Works well with diverse models'
    ],
    disadvantages: [
      'May not capture complex interactions',
      'Equal weight to all models',
      'Limited by individual model performance'
    ],
    bestFor: ['Quick ensemble creation', 'Diverse model types', 'Real-time prediction']
  },
  {
    id: 'stacking',
    name: 'Stacking Ensemble',
    description: 'Uses a meta-learner to combine predictions from base models',
    type: 'parallel',
    difficulty: 'medium',
    performance: 'high',
    interpretability: 'low',
    computational: 'medium',
    advantages: [
      'Can learn optimal combination weights',
      'Captures complex model interactions',
      'Often achieves best performance',
      'Flexible with meta-learner choice'
    ],
    disadvantages: [
      'Risk of overfitting to training data',
      'More complex to implement',
      'Requires careful cross-validation'
    ],
    bestFor: ['Maximum performance', 'Complex patterns', 'Competition models']
  },
  {
    id: 'blending',
    name: 'Blending Ensemble',
    description: 'Similar to stacking but uses a held-out validation set for meta-learner training',
    type: 'parallel',
    difficulty: 'medium',
    performance: 'high',
    interpretability: 'medium',
    computational: 'medium',
    advantages: [
      'Reduces overfitting compared to stacking',
      'Uses fresh validation data',
      'Good performance with less complexity',
      'More robust than stacking'
    ],
    disadvantages: [
      'Requires additional data split',
      'May waste training data',
      'More complex than voting'
    ],
    bestFor: ['Medium-sized datasets', 'Reduced overfitting', 'Robust predictions']
  },
  {
    id: 'bagging',
    name: 'Bagging (Bootstrap Aggregating)',
    description: 'Trains multiple models on bootstrap samples and averages predictions',
    type: 'parallel',
    difficulty: 'medium',
    performance: 'high',
    interpretability: 'medium',
    computational: 'high',
    advantages: [
      'Reduces variance significantly',
      'Works well with unstable models',
      'Parallel training possible',
      'Built-in cross-validation'
    ],
    disadvantages: [
      'Computationally expensive',
      'May not improve stable models',
      'Requires multiple model training'
    ],
    bestFor: ['High variance models', 'Large datasets', 'Robust predictions']
  },
  {
    id: 'boosting',
    name: 'Boosting Ensemble',
    description: 'Sequentially trains models to correct errors of previous models',
    type: 'sequential',
    difficulty: 'hard',
    performance: 'high',
    interpretability: 'medium',
    computational: 'high',
    advantages: [
      'Often achieves state-of-the-art performance',
      'Reduces both bias and variance',
      'Focuses on hard-to-predict samples',
      'Good with weak learners'
    ],
    disadvantages: [
      'Sequential training (slower)',
      'Risk of overfitting with noisy data',
      'Sensitive to hyperparameters',
      'Less parallelization'
    ],
    bestFor: ['Maximum accuracy', 'Complex patterns', 'Weak model improvement']
  }
];

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'easy': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'hard': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getPerformanceColor = (performance: string) => {
  switch (performance) {
    case 'low': return 'bg-red-100 text-red-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'high': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const EnsembleConfig: React.FC<EnsembleConfigProps> = ({ config, onChange }) => {
  const [selectedMethod, setSelectedMethod] = useState<string>(config.method);
  const updateConfig = (updates: any) => {
    onChange({ ...config, ...updates });
  };

  const selectedMethodData = ensembleMethods.find(m => m.id === selectedMethod);

  const getExpectedImprovement = () => {
    switch (selectedMethod) {
      case 'voting':
        return '5-15%';
      case 'stacking':
        return '10-25%';
      case 'blending':
        return '8-20%';
      case 'bagging':
        return '15-30%';
      case 'boosting':
        return '20-40%';
      default:
        return '10-20%';
    }
  };

  const getEstimatedTime = () => {
    switch (selectedMethod) {
      case 'voting':
        return 'Fast (< 1 min)';
      case 'stacking':
        return 'Medium (5-15 min)';
      case 'blending':
        return 'Medium (5-10 min)';
      case 'bagging':
        return 'Slow (15-30 min)';
      case 'boosting':
        return 'Very Slow (30-60 min)';
      default:
        return 'Medium (5-15 min)';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitMerge className="h-5 w-5" />
            Ensemble Generation
          </CardTitle>
          <CardDescription>
            Configure automatic ensemble creation to combine multiple models for better performance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-base font-semibold">Enable Ensemble Generation</Label>
              <p className="text-sm text-muted-foreground">
                Automatically create ensembles from the best performing models
              </p>
            </div>
            <Switch 
              checked={config.enabled}
              onCheckedChange={(enabled) => updateConfig({ enabled })}
            />
          </div>

          {config.enabled && (
            <>
              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Maximum Models in Ensemble</Label>
                  <Slider
                    value={[config.maxModels]}
                    onValueChange={([value]) => updateConfig({ maxModels: value })}
                    max={10}
                    min={2}
                    step={1}
                    className="w-full"
                  />
                  <div className="text-sm text-muted-foreground">
                    Will use top {config.maxModels} performing models for ensemble
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">{getExpectedImprovement()}</div>
                    <div className="text-sm text-muted-foreground">Expected Improvement</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{getEstimatedTime()}</div>
                    <div className="text-sm text-muted-foreground">Additional Time</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {config.enabled && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Ensemble Method Selection
            </CardTitle>
            <CardDescription>
              Choose the ensemble technique that best fits your needs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ensembleMethods.map((method) => (
                <Card 
                  key={method.id}
                  className={`cursor-pointer transition-all ${
                    selectedMethod === method.id 
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => {
                    setSelectedMethod(method.id);
                    updateConfig({ method: method.id });
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{method.name}</CardTitle>
                      <Badge className={getDifficultyColor(method.difficulty)}>
                        {method.difficulty}
                      </Badge>
                    </div>
                    <CardDescription className="text-sm">
                      {method.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex flex-wrap gap-1 mb-3">
                      <Badge variant="outline" className={getPerformanceColor(method.performance)}>
                        {method.performance} performance
                      </Badge>
                      <Badge variant="outline">
                        {method.type} training
                      </Badge>
                    </div>

                    {selectedMethod === method.id && (
                      <div className="mt-3 pt-3 border-t space-y-3">
                        <div>
                          <Label className="text-sm font-medium">Advantages:</Label>
                          <ul className="mt-1 text-xs space-y-1">
                            {method.advantages.slice(0, 2).map((advantage, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <CheckCircle className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                <span>{advantage}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Best For:</Label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {method.bestFor.map((useCase, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {useCase}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {config.enabled && selectedMethodData && (
        <Card>
          <CardHeader>
            <CardTitle>Method-Specific Configuration</CardTitle>
            <CardDescription>
              Fine-tune parameters for the selected ensemble method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedMethod === 'voting' && (
              <div className="space-y-2">
                <Label>Voting Type</Label>
                <Select 
                  value={config.votingType || 'soft'} 
                  onValueChange={(value: any) => updateConfig({ votingType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="soft">Soft Voting (Probabilities)</SelectItem>
                    <SelectItem value="hard">Hard Voting (Majority Class)</SelectItem>
                  </SelectContent>
                </Select>
                <div className="text-sm text-muted-foreground">
                  Soft voting uses predicted probabilities, hard voting uses class labels
                </div>
              </div>
            )}

            {selectedMethod === 'stacking' && (
              <div className="space-y-2">
                <Label>Meta-learner Method</Label>
                <Select 
                  value={config.stackingMethod || 'linear'} 
                  onValueChange={(value: any) => updateConfig({ stackingMethod: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linear">Linear Regression</SelectItem>
                    <SelectItem value="nonlinear">Random Forest</SelectItem>
                  </SelectContent>
                </Select>
                <div className="text-sm text-muted-foreground">
                  Linear is more interpretable, non-linear may capture complex patterns
                </div>
              </div>
            )}

            {selectedMethod === 'bagging' && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900">Bagging Configuration</p>
                    <p className="text-blue-800 mt-1">
                      Bagging will train {config.maxModels} models on bootstrap samples 
                      and average their predictions. This provides variance reduction 
                      and improved stability.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedMethod === 'boosting' && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-900">Boosting Considerations</p>
                    <p className="text-yellow-800 mt-1">
                      Boosting trains models sequentially and can be prone to overfitting. 
                      Consider using early stopping and monitoring validation performance.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {config.enabled && (
        <Card>
          <CardHeader>
            <CardTitle>Ensemble Summary</CardTitle>
            <CardDescription>
              Current ensemble configuration overview
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {config.maxModels}
                </div>
                <div className="text-sm text-muted-foreground">Models in Ensemble</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600 capitalize">
                  {config.method}
                </div>
                <div className="text-sm text-muted-foreground">Method Type</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {selectedMethodData?.type}
                </div>
                <div className="text-sm text-muted-foreground">Training Pattern</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {getExpectedImprovement()}
                </div>
                <div className="text-sm text-muted-foreground">Expected Gain</div>
              </div>
            </div>

            {selectedMethodData && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Expected Benefits:</h4>
                <ul className="text-sm space-y-1">
                  {selectedMethodData.advantages.slice(0, 3).map((advantage, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <TrendingUp className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{advantage}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};