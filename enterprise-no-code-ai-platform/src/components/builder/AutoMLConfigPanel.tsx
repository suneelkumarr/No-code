import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { DataUpload } from './DataUpload';
import { ModelSelection } from './ModelSelection';
import { HyperparameterConfig } from './HyperparameterConfig';
import { EnsembleConfig } from './EnsembleConfig';
import { ResultsDisplay } from './ResultsDisplay';

interface AutoMLConfig {
  taskType: 'classification' | 'regression' | 'clustering';
  maxModels: number;
  maxTime: number; // in minutes
  cvFolds: number;
  optimizationMethod: 'bayesian' | 'grid' | 'random';
  optimizationIterations: number;
  preprocessing: {
    featureScaling: 'none' | 'standard' | 'minmax' | 'robust';
    handleMissing: 'drop' | 'mean' | 'median' | 'mode';
    handleCategorical: 'onehot' | 'label' | 'target';
    featureSelection?: {
      enabled: boolean;
      method: 'correlation' | 'mutual_info' | 'chi2' | 'f_test';
      threshold: number;
      maxFeatures?: number;
    };
    dimensionalityReduction?: {
      enabled: boolean;
      method: 'pca' | 'ica' | 'tsne' | 'umap';
      nComponents: number;
    };
  };
  ensemble: {
    enabled: boolean;
    method: 'voting' | 'stacking' | 'blending' | 'bagging' | 'boosting';
    maxModels: number;
    votingType?: 'hard' | 'soft';
    stackingMethod?: 'linear' | 'nonlinear';
  };
  dataset?: {
    data: number[][];
    target?: number[];
    featureNames?: string[];
    targetName?: string;
  };
}

interface AutoMLConfigPanelProps {
  onRunAutoML: (config: AutoMLConfig) => void;
  isRunning?: boolean;
  results?: any;
}

export const AutoMLConfigPanel: React.FC<AutoMLConfigPanelProps> = ({
  onRunAutoML,
  isRunning = false,
  results
}) => {
  const [config, setConfig] = useState<AutoMLConfig>({
    taskType: 'classification',
    maxModels: 10,
    maxTime: 60,
    cvFolds: 5,
    optimizationMethod: 'bayesian',
    optimizationIterations: 100,
    preprocessing: {
      featureScaling: 'standard',
      handleMissing: 'mean',
      handleCategorical: 'onehot',
      featureSelection: {
        enabled: false,
        method: 'correlation',
        threshold: 0.1,
        maxFeatures: 50
      },
      dimensionalityReduction: {
        enabled: false,
        method: 'pca',
        nComponents: 10
      }
    },
    ensemble: {
      enabled: false,
      method: 'voting',
      maxModels: 5,
      votingType: 'soft'
    }
  });

  const updateConfig = (updates: Partial<AutoMLConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const updatePreprocessing = (updates: any) => {
    setConfig(prev => ({
      ...prev,
      preprocessing: { ...prev.preprocessing, ...updates }
    }));
  };

  const updateEnsemble = (updates: any) => {
    setConfig(prev => ({
      ...prev,
      ensemble: { ...prev.ensemble, ...updates }
    }));
  };

  const handleRunAutoML = () => {
    if (!config.dataset) {
      alert('Please upload a dataset first');
      return;
    }
    onRunAutoML(config);
  };

  const estimatedTime = Math.ceil((config.maxModels * config.optimizationIterations * config.cvFolds * 0.1) / 60);

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">AutoML Pipeline Configuration</h1>
        <p className="text-muted-foreground">
          Configure your automated machine learning pipeline for optimal model selection and optimization
        </p>
      </div>

      <Tabs defaultValue="data" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="hyperparams">Hyperparams</TabsTrigger>
          <TabsTrigger value="preprocessing">Preprocessing</TabsTrigger>
          <TabsTrigger value="ensemble">Ensemble</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dataset Configuration</CardTitle>
              <CardDescription>
                Upload your dataset and configure the learning task
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Task Type</Label>
                  <Select 
                    value={config.taskType} 
                    onValueChange={(value: any) => updateConfig({ taskType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="classification">Classification</SelectItem>
                      <SelectItem value="regression">Regression</SelectItem>
                      <SelectItem value="clustering">Clustering</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Cross-Validation Folds</Label>
                  <Select 
                    value={config.cvFolds.toString()} 
                    onValueChange={(value) => updateConfig({ cvFolds: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3-Fold CV</SelectItem>
                      <SelectItem value="5">5-Fold CV</SelectItem>
                      <SelectItem value="10">10-Fold CV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <DataUpload 
                onDataLoaded={(dataset) => updateConfig({ dataset })}
                taskType={config.taskType}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Model Architecture Selection</CardTitle>
              <CardDescription>
                Configure which model types to consider in the AutoML search
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ModelSelection 
                taskType={config.taskType}
                maxModels={config.maxModels}
                onMaxModelsChange={(maxModels) => updateConfig({ maxModels })}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hyperparams" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hyperparameter Optimization</CardTitle>
              <CardDescription>
                Configure the optimization strategy and search parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Optimization Method</Label>
                  <Select 
                    value={config.optimizationMethod} 
                    onValueChange={(value: any) => updateConfig({ optimizationMethod: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bayesian">Bayesian Optimization</SelectItem>
                      <SelectItem value="grid">Grid Search</SelectItem>
                      <SelectItem value="random">Random Search</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Max Time (minutes)</Label>
                  <Input
                    type="number"
                    value={config.maxTime}
                    onChange={(e) => updateConfig({ maxTime: parseInt(e.target.value) })}
                    min={1}
                    max={480}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Optimization Iterations: {config.optimizationIterations}</Label>
                <Slider
                  value={[config.optimizationIterations]}
                  onValueChange={([value]) => updateConfig({ optimizationIterations: value })}
                  max={500}
                  min={10}
                  step={10}
                  className="w-full"
                />
                <div className="text-sm text-muted-foreground">
                  More iterations may find better parameters but will take longer
                </div>
              </div>

              <HyperparameterConfig 
                optimizationMethod={config.optimizationMethod}
                taskType={config.taskType}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preprocessing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feature Engineering & Preprocessing</CardTitle>
              <CardDescription>
                Configure automated feature engineering and data preprocessing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Feature Scaling</Label>
                  <Select 
                    value={config.preprocessing.featureScaling} 
                    onValueChange={(value: any) => updatePreprocessing({ featureScaling: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="standard">Standard Scaler</SelectItem>
                      <SelectItem value="minmax">Min-Max Scaler</SelectItem>
                      <SelectItem value="robust">Robust Scaler</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Missing Value Handling</Label>
                  <Select 
                    value={config.preprocessing.handleMissing} 
                    onValueChange={(value: any) => updatePreprocessing({ handleMissing: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="drop">Drop Rows</SelectItem>
                      <SelectItem value="mean">Fill Mean</SelectItem>
                      <SelectItem value="median">Fill Median</SelectItem>
                      <SelectItem value="mode">Fill Mode</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Feature Selection</Label>
                  <Switch 
                    checked={config.preprocessing.featureSelection?.enabled || false}
                    onCheckedChange={(enabled) => updatePreprocessing({
                      featureSelection: { 
                        ...config.preprocessing.featureSelection, 
                        enabled 
                      }
                    })}
                  />
                </div>
                
                {config.preprocessing.featureSelection?.enabled && (
                  <div className="grid grid-cols-3 gap-4 pl-4 border-l-2">
                    <div className="space-y-2">
                      <Label>Selection Method</Label>
                      <Select 
                        value={config.preprocessing.featureSelection.method} 
                        onValueChange={(value: any) => updatePreprocessing({
                          featureSelection: { 
                            ...config.preprocessing.featureSelection, 
                            method: value 
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="correlation">Correlation</SelectItem>
                          <SelectItem value="mutual_info">Mutual Information</SelectItem>
                          <SelectItem value="chi2">Chi-Square</SelectItem>
                          <SelectItem value="f_test">F-Test</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Threshold: {config.preprocessing.featureSelection.threshold}</Label>
                      <Slider
                        value={[config.preprocessing.featureSelection.threshold]}
                        onValueChange={([value]) => updatePreprocessing({
                          featureSelection: { 
                            ...config.preprocessing.featureSelection, 
                            threshold: value 
                          }
                        })}
                        max={1}
                        min={0.01}
                        step={0.01}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Max Features</Label>
                      <Input
                        type="number"
                        value={config.preprocessing.featureSelection.maxFeatures}
                        onChange={(e) => updatePreprocessing({
                          featureSelection: { 
                            ...config.preprocessing.featureSelection, 
                            maxFeatures: parseInt(e.target.value) 
                          }
                        })}
                        min={1}
                        max={1000}
                      />
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Dimensionality Reduction</Label>
                  <Switch 
                    checked={config.preprocessing.dimensionalityReduction?.enabled || false}
                    onCheckedChange={(enabled) => updatePreprocessing({
                      dimensionalityReduction: { 
                        ...config.preprocessing.dimensionalityReduction, 
                        enabled 
                      }
                    })}
                  />
                </div>
                
                {config.preprocessing.dimensionalityReduction?.enabled && (
                  <div className="grid grid-cols-2 gap-4 pl-4 border-l-2">
                    <div className="space-y-2">
                      <Label>Reduction Method</Label>
                      <Select 
                        value={config.preprocessing.dimensionalityReduction.method} 
                        onValueChange={(value: any) => updatePreprocessing({
                          dimensionalityReduction: { 
                            ...config.preprocessing.dimensionalityReduction, 
                            method: value 
                          }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pca">PCA</SelectItem>
                          <SelectItem value="ica">ICA</SelectItem>
                          <SelectItem value="tsne">t-SNE</SelectItem>
                          <SelectItem value="umap">UMAP</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Components: {config.preprocessing.dimensionalityReduction.nComponents}</Label>
                      <Slider
                        value={[config.preprocessing.dimensionalityReduction.nComponents]}
                        onValueChange={([value]) => updatePreprocessing({
                          dimensionalityReduction: { 
                            ...config.preprocessing.dimensionalityReduction, 
                            nComponents: value 
                          }
                        })}
                        max={50}
                        min={2}
                        step={1}
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ensemble" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ensemble Configuration</CardTitle>
              <CardDescription>
                Configure automated ensemble generation for improved performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnsembleConfig 
                config={config.ensemble}
                onChange={updateEnsemble}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AutoML Pipeline Execution</CardTitle>
              <CardDescription>
                Configure and run your automated machine learning pipeline
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {results ? (
                <ResultsDisplay results={results} />
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-blue-600">{config.maxModels}</div>
                      <div className="text-sm text-muted-foreground">Models to Evaluate</div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-green-600">{config.optimizationIterations}</div>
                      <div className="text-sm text-muted-foreground">Optimization Iterations</div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-2xl font-bold text-purple-600">{estimatedTime}m</div>
                      <div className="text-sm text-muted-foreground">Estimated Runtime</div>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">Ready to Execute</h3>
                      <p className="text-sm text-muted-foreground">
                        All configurations are set. Click below to start the AutoML pipeline.
                      </p>
                    </div>
                    <Button 
                      onClick={handleRunAutoML}
                      disabled={isRunning || !config.dataset}
                      className="px-8"
                    >
                      {isRunning ? 'Running AutoML...' : 'Start AutoML Pipeline'}
                    </Button>
                  </div>

                  {!config.dataset && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-yellow-800">
                        ⚠️ Please upload a dataset before running AutoML
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {config.dataset && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Dataset Summary
              <Badge variant="secondary">{config.taskType}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{config.dataset.data.length}</div>
                <div className="text-sm text-muted-foreground">Samples</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{config.dataset.data[0]?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Features</div>
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {config.dataset.target ? [...new Set(config.dataset.target)].length : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">
                  {config.taskType === 'classification' ? 'Classes' : 'Target Range'}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold">✓</div>
                <div className="text-sm text-muted-foreground">Ready</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};