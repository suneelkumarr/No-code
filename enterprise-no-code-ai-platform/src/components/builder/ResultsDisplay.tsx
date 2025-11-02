import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { 
  Trophy, 
  TrendingUp, 
  Clock, 
  Cpu, 
  Database, 
  BarChart3,
  PieChart,
  LineChart,
  Download,
  RefreshCw,
  Target,
  Zap,
  GitMerge,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

interface ModelPerformance {
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
  mse?: number;
  mae?: number;
  r2Score?: number;
  silhouette?: number;
  trainingTime: number;
  inferenceTime: number;
  modelSize: number;
}

interface CrossValidationResult {
  meanScore: number;
  stdScore: number;
  scores: number[];
  foldResults: ModelPerformance[];
  confidenceInterval: [number, number];
}

interface AutoMLResult {
  bestModel: string;
  bestPerformance: ModelPerformance;
  bestPreprocessing: any;
  ensembleModels?: string[];
  ensemblePerformance?: ModelPerformance;
  allResults: Array<{
    modelId: string;
    architecture: {
      id: string;
      name: string;
      type: string;
      algorithm: string;
    };
    performance: CrossValidationResult;
    preprocessing: any;
  }>;
  featureImportance?: Record<string, number>;
  predictionExamples?: {
    inputs: number[][];
    predictions: number[];
    actual?: number[];
  };
  metadata: {
    totalTime: number;
    modelsEvaluated: number;
    featureCount: number;
    sampleCount: number;
    taskType: string;
    timestamp: string;
  };
}

interface ResultsDisplayProps {
  results: AutoMLResult;
}

const formatNumber = (num: number, decimals: number = 3): string => {
  return num.toFixed(decimals);
};

const formatDuration = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getModelIcon = (type: string) => {
  switch (type) {
    case 'ensemble': return GitMerge;
    case 'neural': return Cpu;
    case 'tree': return BarChart3;
    case 'linear': return TrendingUp;
    case 'bayesian': return Zap;
    default: return Target;
  }
};

const getPerformanceMetricName = (taskType: string): { name: string; getValue: (perf: ModelPerformance) => number | undefined } => {
  switch (taskType) {
    case 'classification':
      return { 
        name: 'F1 Score', 
        getValue: (perf) => perf.f1Score 
      };
    case 'regression':
      return { 
        name: 'R² Score', 
        getValue: (perf) => perf.r2Score 
      };
    case 'clustering':
      return { 
        name: 'Silhouette Score', 
        getValue: (perf) => perf.silhouette 
      };
    default:
      return { 
        name: 'Score', 
        getValue: (perf) => perf.f1Score || perf.r2Score || perf.silhouette 
      };
  }
};

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results }) => {
  const [selectedModel, setSelectedModel] = useState<string>(results.bestModel);

  const primaryMetric = getPerformanceMetricName(results.metadata.taskType);
  const selectedModelResult = results.allResults.find(r => r.modelId === selectedModel) || results.allResults[0];
  
  const downloadResults = () => {
    const data = {
      ...results,
      timestamp: new Date().toISOString(),
      platform: 'Enterprise AutoML Pipeline'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automl_results_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number, taskType: string): string => {
    if (taskType === 'regression' || taskType === 'clustering') {
      return score > 0.8 ? 'text-green-600' : score > 0.6 ? 'text-yellow-600' : 'text-red-600';
    } else {
      return score > 0.9 ? 'text-green-600' : score > 0.8 ? 'text-yellow-600' : 'text-red-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Key Metrics */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-yellow-600" />
                AutoML Pipeline Complete
              </CardTitle>
              <CardDescription>
                Pipeline completed successfully in {formatDuration(results.metadata.totalTime)}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadResults}>
                <Download className="h-4 w-4 mr-2" />
                Export Results
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {formatNumber(primaryMetric.getValue(results.bestPerformance) || 0, 3)}
              </div>
              <div className="text-sm text-muted-foreground">{primaryMetric.name} (Best)</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {results.metadata.modelsEvaluated}
              </div>
              <div className="text-sm text-muted-foreground">Models Evaluated</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {formatDuration(results.metadata.totalTime)}
              </div>
              <div className="text-sm text-muted-foreground">Total Runtime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">
                {results.ensembleModels ? 'Yes' : 'No'}
              </div>
              <div className="text-sm text-muted-foreground">Ensemble Created</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="models">Model Comparison</TabsTrigger>
          <TabsTrigger value="features">Feature Analysis</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline Details</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Best Model Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-600" />
                Best Performing Model: {results.allResults.find(r => r.modelId === results.bestModel)?.architecture.name}
              </CardTitle>
              <CardDescription>
                Model performance metrics and key characteristics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {results.bestPerformance.accuracy !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {formatNumber(results.bestPerformance.accuracy, 3)}
                    </div>
                    <div className="text-sm text-muted-foreground">Accuracy</div>
                  </div>
                )}
                {results.bestPerformance.precision !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatNumber(results.bestPerformance.precision, 3)}
                    </div>
                    <div className="text-sm text-muted-foreground">Precision</div>
                  </div>
                )}
                {results.bestPerformance.recall !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {formatNumber(results.bestPerformance.recall, 3)}
                    </div>
                    <div className="text-sm text-muted-foreground">Recall</div>
                  </div>
                )}
                {results.bestPerformance.f1Score !== undefined && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {formatNumber(results.bestPerformance.f1Score, 3)}
                    </div>
                    <div className="text-sm text-muted-foreground">F1 Score</div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-xl font-semibold">
                    {formatDuration(results.bestPerformance.trainingTime)}
                  </div>
                  <div className="text-sm text-muted-foreground">Training Time</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-semibold">
                    {formatBytes(results.bestPerformance.modelSize)}
                  </div>
                  <div className="text-sm text-muted-foreground">Model Size</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-semibold">
                    {(selectedModelResult?.performance.confidenceInterval[1] - selectedModelResult?.performance.confidenceInterval[0]).toFixed(3)}
                  </div>
                  <div className="text-sm text-muted-foreground">Confidence Interval</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Ensemble Results */}
          {results.ensembleModels && results.ensemblePerformance && (
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <GitMerge className="h-5 w-5" />
                  Ensemble Model Performance
                </CardTitle>
                <CardDescription className="text-green-700">
                  Combined model performance using {results.ensembleModels.length} best models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {results.ensemblePerformance.accuracy !== undefined && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(results.ensemblePerformance.accuracy, 3)}
                      </div>
                      <div className="text-sm text-muted-foreground">Ensemble Accuracy</div>
                    </div>
                  )}
                  {results.ensemblePerformance.f1Score !== undefined && (
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatNumber(results.ensemblePerformance.f1Score, 3)}
                      </div>
                      <div className="text-sm text-muted-foreground">Ensemble F1 Score</div>
                    </div>
                  )}
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      +{formatNumber(((primaryMetric.getValue(results.ensemblePerformance) || 0) - (primaryMetric.getValue(results.bestPerformance) || 0)) * 100, 2)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Improvement</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {results.ensembleModels.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Models Combined</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Dataset Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Samples:</span>
                    <span className="font-semibold">{results.metadata.sampleCount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Features:</span>
                    <span className="font-semibold">{results.metadata.featureCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Task Type:</span>
                    <Badge variant="outline">{results.metadata.taskType}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Performance Range</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Best Score:</span>
                    <span className="font-semibold text-green-600">
                      {formatNumber(Math.max(...results.allResults.map(r => r.performance.meanScore)), 3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Worst Score:</span>
                    <span className="font-semibold text-red-600">
                      {formatNumber(Math.min(...results.allResults.map(r => r.performance.meanScore)), 3)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Score:</span>
                    <span className="font-semibold">
                      {formatNumber(results.allResults.reduce((sum, r) => sum + r.performance.meanScore, 0) / results.allResults.length, 3)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Efficiency Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Avg Training Time:</span>
                    <span className="font-semibold">
                      {formatDuration(results.allResults.reduce((sum, r) => sum + r.performance.foldResults[0]?.trainingTime || 0, 0) / results.allResults.length)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Models/Hour:</span>
                    <span className="font-semibold">
                      {Math.round((results.metadata.modelsEvaluated / (results.metadata.totalTime / 1000 / 3600)))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>CV Folds:</span>
                    <span className="font-semibold">{selectedModelResult?.performance.scores.length || 5}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Model Performance Comparison</CardTitle>
              <CardDescription>
                Compare all evaluated models and their performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.allResults
                  .sort((a, b) => b.performance.meanScore - a.performance.meanScore)
                  .map((result, index) => {
                    const Icon = getModelIcon(result.architecture.type);
                    const isSelected = result.modelId === selectedModel;
                    const score = primaryMetric.getValue(result.performance.foldResults[0]) || result.performance.meanScore;
                    
                    return (
                      <Card 
                        key={result.modelId}
                        className={`cursor-pointer transition-all ${
                          isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                        }`}
                        onClick={() => setSelectedModel(result.modelId)}
                      >
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full">
                                {index === 0 && <Trophy className="h-4 w-4 text-yellow-600" />}
                                {index > 0 && <Icon className="h-4 w-4 text-blue-600" />}
                              </div>
                              <div>
                                <div className="font-semibold">{result.architecture.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {result.architecture.algorithm} • {result.architecture.type}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`text-2xl font-bold ${getScoreColor(score, results.metadata.taskType)}`}>
                                {formatNumber(score, 3)}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                ±{formatNumber(result.performance.stdScore, 3)}
                              </div>
                            </div>
                          </div>
                          
                          {isSelected && (
                            <div className="mt-4 pt-4 border-t">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {result.performance.foldResults[0]?.accuracy !== undefined && (
                                  <div className="text-center">
                                    <div className="text-lg font-semibold">
                                      {formatNumber(result.performance.foldResults[0].accuracy, 3)}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Accuracy</div>
                                  </div>
                                )}
                                {result.performance.foldResults[0]?.precision !== undefined && (
                                  <div className="text-center">
                                    <div className="text-lg font-semibold">
                                      {formatNumber(result.performance.foldResults[0].precision, 3)}
                                    </div>
                                    <div className="text-sm text-muted-foreground">Precision</div>
                                  </div>
                                )}
                                <div className="text-center">
                                  <div className="text-lg font-semibold">
                                    {formatDuration(result.performance.foldResults[0]?.trainingTime || 0)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Training</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-lg font-semibold">
                                    {formatBytes(result.performance.foldResults[0]?.modelSize || 0)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">Size</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          {results.featureImportance ? (
            <Card>
              <CardHeader>
                <CardTitle>Feature Importance Analysis</CardTitle>
                <CardDescription>
                  Importance scores for each feature in the best performing model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(results.featureImportance)
                    .sort(([,a], [,b]) => b - a)
                    .map(([feature, importance], index) => (
                      <div key={feature} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{feature}</span>
                          <span className="text-muted-foreground">{formatNumber(importance, 3)}</span>
                        </div>
                        <Progress value={importance * 100} className="h-2" />
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Feature Importance Not Available</h3>
                  <p className="text-muted-foreground">
                    Feature importance analysis is not available for this model type or was not computed during the AutoML process.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          {results.predictionExamples ? (
            <Card>
              <CardHeader>
                <CardTitle>Prediction Examples</CardTitle>
                <CardDescription>
                  Sample predictions from the best performing model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 px-3 py-2 text-left">Sample</th>
                        {results.predictionExamples.inputs[0]?.slice(0, 5).map((_, index) => (
                          <th key={index} className="border border-gray-300 px-3 py-2 text-left">
                            Feature {index + 1}
                          </th>
                        ))}
                        <th className="border border-gray-300 px-3 py-2 text-left">Prediction</th>
                        {results.predictionExamples.actual && (
                          <th className="border border-gray-300 px-3 py-2 text-left">Actual</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {results.predictionExamples.inputs.slice(0, 10).map((inputs, rowIndex) => (
                        <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="border border-gray-300 px-3 py-2 text-sm font-medium">
                            {rowIndex + 1}
                          </td>
                          {inputs.slice(0, 5).map((value, colIndex) => (
                            <td key={colIndex} className="border border-gray-300 px-3 py-2 text-sm">
                              {formatNumber(value, 2)}
                            </td>
                          ))}
                          <td className="border border-gray-300 px-3 py-2 text-sm font-semibold">
                            {formatNumber(results.predictionExamples!.predictions[rowIndex], 3)}
                          </td>
                          {results.predictionExamples.actual && (
                            <td className="border border-gray-300 px-3 py-2 text-sm">
                              {formatNumber(results.predictionExamples.actual[rowIndex], 3)}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Prediction Examples Available</h3>
                  <p className="text-muted-foreground">
                    Prediction examples were not generated during this AutoML run.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Execution Details</CardTitle>
              <CardDescription>
                Detailed information about the AutoML pipeline execution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold">Execution Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Start Time:</span>
                      <span className="font-mono">{new Date(results.metadata.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Runtime:</span>
                      <span className="font-semibold">{formatDuration(results.metadata.totalTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Models Evaluated:</span>
                      <span className="font-semibold">{results.metadata.modelsEvaluated}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cross-Validation Folds:</span>
                      <span className="font-semibold">{selectedModelResult?.performance.scores.length || 5}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Data Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Dataset Size:</span>
                      <span className="font-semibold">{results.metadata.sampleCount.toLocaleString()} samples</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Feature Count:</span>
                      <span className="font-semibold">{results.metadata.featureCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Task Type:</span>
                      <Badge variant="outline">{results.metadata.taskType}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Preprocessing:</span>
                      <span className="font-semibold">Applied</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900">Pipeline Completed Successfully</p>
                    <p className="text-blue-800 mt-1">
                      The AutoML pipeline has completed all steps including model selection, hyperparameter optimization, 
                      cross-validation, and ensemble generation (if enabled). The best model and all results are ready for deployment.
                    </p>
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