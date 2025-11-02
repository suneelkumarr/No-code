import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { 
  Brain, 
  TreePine, 
  GitBranch, 
  LineChart, 
  Zap,
  Settings,
  Info,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface ModelSelectionProps {
  taskType: 'classification' | 'regression' | 'clustering';
  maxModels: number;
  onMaxModelsChange: (maxModels: number) => void;
}

interface ModelArchitecture {
  id: string;
  name: string;
  type: 'tree' | 'neural' | 'ensemble' | 'linear' | 'bayesian';
  algorithm: string;
  description: string;
  complexity: 'low' | 'medium' | 'high';
  interpretability: 'high' | 'medium' | 'low';
  trainingSpeed: 'fast' | 'medium' | 'slow';
  supportedTasks: Array<'classification' | 'regression' | 'clustering'>;
  enabled: boolean;
  hyperparameters: Record<string, any>;
}

const modelArchitectures: ModelArchitecture[] = [
  // Classification Models
  {
    id: 'random_forest_classifier',
    name: 'Random Forest Classifier',
    type: 'ensemble',
    algorithm: 'random_forest',
    description: 'Ensemble of decision trees with bootstrap aggregating for robust predictions',
    complexity: 'medium',
    interpretability: 'medium',
    trainingSpeed: 'medium',
    supportedTasks: ['classification', 'regression'],
    enabled: true,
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
    description: 'Sequential ensemble method that builds models to correct previous errors',
    complexity: 'medium',
    interpretability: 'medium',
    trainingSpeed: 'medium',
    supportedTasks: ['classification', 'regression'],
    enabled: true,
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
    description: 'Optimized gradient boosting framework with advanced regularization',
    complexity: 'high',
    interpretability: 'medium',
    trainingSpeed: 'fast',
    supportedTasks: ['classification', 'regression'],
    enabled: true,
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
    description: 'Linear model for binary and multiclass classification with probabilistic output',
    complexity: 'low',
    interpretability: 'high',
    trainingSpeed: 'fast',
    supportedTasks: ['classification'],
    enabled: true,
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
    description: 'Linear and non-linear classifier using support vectors for decision boundaries',
    complexity: 'medium',
    interpretability: 'low',
    trainingSpeed: 'slow',
    supportedTasks: ['classification'],
    enabled: false,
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
    description: 'Multi-layer perceptron with non-linear activations for complex patterns',
    complexity: 'high',
    interpretability: 'low',
    trainingSpeed: 'slow',
    supportedTasks: ['classification', 'regression'],
    enabled: false,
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
    description: 'Probabilistic classifier based on Bayes theorem with feature independence assumption',
    complexity: 'low',
    interpretability: 'high',
    trainingSpeed: 'fast',
    supportedTasks: ['classification'],
    enabled: true,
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
    description: 'Simple linear regression for continuous target prediction',
    complexity: 'low',
    interpretability: 'high',
    trainingSpeed: 'fast',
    supportedTasks: ['regression'],
    enabled: false,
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
    description: 'Regularized linear regression with L2 penalty to prevent overfitting',
    complexity: 'low',
    interpretability: 'high',
    trainingSpeed: 'fast',
    supportedTasks: ['regression'],
    enabled: false,
    hyperparameters: {
      alpha: { min: 0.001, max: 1000, default: 1.0 }
    }
  },
  {
    id: 'lasso_regression',
    name: 'Lasso Regression',
    type: 'linear',
    algorithm: 'lasso_regression',
    description: 'Regularized linear regression with L1 penalty for feature selection',
    complexity: 'low',
    interpretability: 'high',
    trainingSpeed: 'fast',
    supportedTasks: ['regression'],
    enabled: false,
    hyperparameters: {
      alpha: { min: 0.001, max: 1000, default: 1.0 },
      maxIter: { min: 100, max: 1000, default: 1000 }
    }
  },
  {
    id: 'random_forest_regressor',
    name: 'Random Forest Regressor',
    type: 'ensemble',
    algorithm: 'random_forest',
    description: 'Ensemble of decision trees for continuous target prediction',
    complexity: 'medium',
    interpretability: 'medium',
    trainingSpeed: 'medium',
    supportedTasks: ['regression'],
    enabled: false,
    hyperparameters: {
      nEstimators: { min: 10, max: 200, default: 100 },
      maxDepth: { min: 3, max: 20, default: 10 },
      minSamplesSplit: { min: 2, max: 10, default: 2 },
      minSamplesLeaf: { min: 1, max: 5, default: 1 },
      maxFeatures: ['auto', 'sqrt', 'log2', 'none']
    }
  }
];

const getModelIcon = (type: string) => {
  switch (type) {
    case 'tree': return TreePine;
    case 'neural': return Brain;
    case 'ensemble': return GitBranch;
    case 'linear': return LineChart;
    case 'bayesian': return Zap;
    default: return Settings;
  }
};

const getComplexityColor = (complexity: string) => {
  switch (complexity) {
    case 'low': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'high': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getInterpretabilityColor = (interpretability: string) => {
  switch (interpretability) {
    case 'high': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'low': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getSpeedColor = (speed: string) => {
  switch (speed) {
    case 'fast': return 'bg-green-100 text-green-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'slow': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const ModelSelection: React.FC<ModelSelectionProps> = ({
  taskType,
  maxModels,
  onMaxModelsChange
}) => {
  const [models, setModels] = useState<ModelArchitecture[]>(
    modelArchitectures.filter(model => 
      model.supportedTasks.includes(taskType)
    ).map(model => ({
      ...model,
      enabled: ['random_forest_classifier', 'gradient_boosting_classifier', 'xgboost_classifier', 'logistic_regression', 'naive_bayes'].includes(model.id) && taskType === 'classification' ||
               ['random_forest_regressor', 'linear_regression', 'ridge_regression', 'lasso_regression'].includes(model.id) && taskType === 'regression' ||
               model.supportedTasks.includes(taskType)
    }))
  );

  const toggleModel = (modelId: string) => {
    setModels(prev => prev.map(model => 
      model.id === modelId ? { ...model, enabled: !model.enabled } : model
    ));
  };

  const enableAllTaskModels = () => {
    setModels(prev => prev.map(model => 
      model.supportedTasks.includes(taskType) ? { ...model, enabled: true } : model
    ));
  };

  const disableAllModels = () => {
    setModels(prev => prev.map(model => ({ ...model, enabled: false })));
  };

  const selectedModels = models.filter(model => model.enabled);
  const enabledCount = selectedModels.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Max Models to Evaluate</Label>
          <Slider
            value={[maxModels]}
            onValueChange={([value]) => onMaxModelsChange(value)}
            max={Math.min(20, models.length)}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="text-sm text-muted-foreground">
            Will select {Math.min(maxModels, models.length)} best models for this task
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Selected Models</Label>
            <Badge variant="secondary">{enabledCount} / {models.length}</Badge>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={enableAllTaskModels}
              className="flex-1"
            >
              Enable All
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={disableAllModels}
              className="flex-1"
            >
              Disable All
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4" />
          <Label className="text-base font-semibold">
            Available Model Architectures for {taskType.charAt(0).toUpperCase() + taskType.slice(1)}
          </Label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {models.map((model) => {
            const Icon = getModelIcon(model.type);
            const isSupported = model.supportedTasks.includes(taskType);

            return (
              <Card 
                key={model.id} 
                className={`cursor-pointer transition-all ${
                  model.enabled 
                    ? 'ring-2 ring-blue-500 bg-blue-50' 
                    : isSupported 
                      ? 'hover:shadow-md' 
                      : 'opacity-50 cursor-not-allowed'
                }`}
                onClick={() => isSupported && toggleModel(model.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5" />
                      <CardTitle className="text-base">{model.name}</CardTitle>
                    </div>
                    {isSupported && (
                      <Switch
                        checked={model.enabled}
                        onCheckedChange={() => toggleModel(model.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    )}
                  </div>
                  <CardDescription className="text-sm">
                    {model.description}
                  </CardDescription>
                </CardHeader>

                {isSupported && (
                  <CardContent className="pt-0">
                    <div className="flex flex-wrap gap-1 mb-3">
                      <Badge variant="outline" className={getComplexityColor(model.complexity)}>
                        {model.complexity} complexity
                      </Badge>
                      <Badge variant="outline" className={getInterpretabilityColor(model.interpretability)}>
                        {model.interpretability} interpretability
                      </Badge>
                      <Badge variant="outline" className={getSpeedColor(model.trainingSpeed)}>
                        {model.trainingSpeed} training
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Key Hyperparameters:</Label>
                      <div className="flex flex-wrap gap-1">
                        {Object.keys(model.hyperparameters).slice(0, 3).map((param) => (
                          <Badge key={param} variant="secondary" className="text-xs">
                            {param}
                          </Badge>
                        ))}
                        {Object.keys(model.hyperparameters).length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{Object.keys(model.hyperparameters).length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    {model.enabled && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Included in AutoML search</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                )}

                {!isSupported && (
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="h-4 w-4" />
                      <span className="text-sm">Not supported for {taskType}</span>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {enabledCount > maxModels && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-yellow-800">
              <Info className="h-5 w-5" />
              <span className="font-medium">
                Warning: You have selected {enabledCount} models but set max to {maxModels}. 
                Only the top {maxModels} models will be evaluated based on expected performance.
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedModels.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Selected Model Summary</CardTitle>
            <CardDescription>
              {selectedModels.length} models will be included in the AutoML pipeline
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {selectedModels.filter(m => m.type === 'ensemble').length}
                </div>
                <div className="text-sm text-muted-foreground">Ensemble Methods</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {selectedModels.filter(m => m.type === 'linear').length}
                </div>
                <div className="text-sm text-muted-foreground">Linear Models</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {selectedModels.filter(m => m.type === 'neural').length}
                </div>
                <div className="text-sm text-muted-foreground">Neural Networks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {selectedModels.filter(m => m.type === 'bayesian').length}
                </div>
                <div className="text-sm text-muted-foreground">Bayesian Models</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};