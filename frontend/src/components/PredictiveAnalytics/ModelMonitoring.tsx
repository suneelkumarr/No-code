import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Settings,
  RefreshCw,
  BarChart3,
  Brain,
  Clock,
  Target
} from 'lucide-react';

interface ModelMonitoringProps {}

interface ModelPerformance {
  id: number;
  modelName: string;
  modelType: string;
  version: string;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  aucRoc: number;
  lastEvaluation: string;
  predictionsToday: number;
  driftMetrics: {
    accuracyDrift: number;
    precisionDrift: number;
    recallDrift: number;
  };
  healthScore: number;
  needsRetraining: boolean;
  performanceTrend: Array<{date: string, accuracy: number}>;
  recommendation: string;
}

const ModelMonitoring: React.FC<ModelMonitoringProps> = () => {
  const [models, setModels] = useState<ModelPerformance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<ModelPerformance | null>(null);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    loadModelPerformance();
  }, [timeRange]);

  const loadModelPerformance = async () => {
    try {
      // Simulate API call to load model performance data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: ModelPerformance[] = [
        {
          id: 1,
          modelName: 'Customer Churn Predictor',
          modelType: 'churn_prediction',
          version: '1.2.3',
          status: 'good',
          accuracy: 84.7,
          precision: 82.3,
          recall: 87.1,
          f1Score: 84.6,
          aucRoc: 91.2,
          lastEvaluation: '2024-11-01T10:30:00Z',
          predictionsToday: 1247,
          driftMetrics: {
            accuracyDrift: -0.02,
            precisionDrift: 0.01,
            recallDrift: -0.03
          },
          healthScore: 87,
          needsRetraining: false,
          performanceTrend: [
            {date: '2024-10-25', accuracy: 86.2},
            {date: '2024-10-26', accuracy: 85.8},
            {date: '2024-10-27', accuracy: 85.1},
            {date: '2024-10-28', accuracy: 84.9},
            {date: '2024-10-29', accuracy: 84.7},
            {date: '2024-10-30', accuracy: 85.2},
            {date: '2024-11-01', accuracy: 84.7}
          ],
          recommendation: 'Model performance is stable, continue monitoring'
        },
        {
          id: 2,
          modelName: 'Demand Forecasting Engine',
          modelType: 'demand_forecasting',
          version: '2.1.4',
          status: 'excellent',
          accuracy: 89.2,
          precision: 91.5,
          recall: 87.8,
          f1Score: 89.6,
          aucRoc: 94.1,
          lastEvaluation: '2024-11-01T09:15:00Z',
          predictionsToday: 234,
          driftMetrics: {
            accuracyDrift: 0.01,
            precisionDrift: 0.02,
            recallDrift: 0.00
          },
          healthScore: 92,
          needsRetraining: false,
          performanceTrend: [
            {date: '2024-10-25', accuracy: 88.9},
            {date: '2024-10-26', accuracy: 89.1},
            {date: '2024-10-27', accuracy: 89.3},
            {date: '2024-10-28', accuracy: 89.0},
            {date: '2024-10-29', accuracy: 89.4},
            {date: '2024-10-30', accuracy: 89.2},
            {date: '2024-11-01', accuracy: 89.2}
          ],
          recommendation: 'Excellent performance, model is performing as expected'
        },
        {
          id: 3,
          modelName: 'Customer Lifetime Value',
          modelType: 'clv_prediction',
          version: '1.5.2',
          status: 'warning',
          accuracy: 78.5,
          precision: 75.2,
          recall: 82.1,
          f1Score: 78.5,
          aucRoc: 85.3,
          lastEvaluation: '2024-11-01T08:45:00Z',
          predictionsToday: 892,
          driftMetrics: {
            accuracyDrift: -0.05,
            precisionDrift: -0.03,
            recallDrift: -0.07
          },
          healthScore: 72,
          needsRetraining: true,
          performanceTrend: [
            {date: '2024-10-25', accuracy: 82.1},
            {date: '2024-10-26', accuracy: 81.5},
            {date: '2024-10-27', accuracy: 80.8},
            {date: '2024-10-28', accuracy: 79.9},
            {date: '2024-10-29', accuracy: 79.2},
            {date: '2024-10-30', accuracy: 78.7},
            {date: '2024-11-01', accuracy: 78.5}
          ],
          recommendation: 'Performance degradation detected, consider retraining with recent data'
        },
        {
          id: 4,
          modelName: 'Fraud Detection System',
          modelType: 'fraud_detection',
          version: '3.0.1',
          status: 'excellent',
          accuracy: 92.1,
          precision: 94.3,
          recall: 89.7,
          f1Score: 91.9,
          aucRoc: 95.6,
          lastEvaluation: '2024-11-01T11:20:00Z',
          predictionsToday: 5621,
          driftMetrics: {
            accuracyDrift: 0.00,
            precisionDrift: 0.01,
            recallDrift: -0.01
          },
          healthScore: 94,
          needsRetraining: false,
          performanceTrend: [
            {date: '2024-10-25', accuracy: 92.3},
            {date: '2024-10-26', accuracy: 92.0},
            {date: '2024-10-27', accuracy: 92.2},
            {date: '2024-10-28', accuracy: 92.1},
            {date: '2024-10-29', accuracy: 92.4},
            {date: '2024-10-30', accuracy: 92.1},
            {date: '2024-11-01', accuracy: 92.1}
          ],
          recommendation: 'Excellent performance, maintaining high detection accuracy'
        },
        {
          id: 5,
          modelName: 'Recommendation Engine',
          modelType: 'recommendation_engine',
          version: '2.3.0',
          status: 'good',
          accuracy: 81.7,
          precision: 83.2,
          recall: 79.8,
          f1Score: 81.4,
          aucRoc: 87.9,
          lastEvaluation: '2024-11-01T07:30:00Z',
          predictionsToday: 3456,
          driftMetrics: {
            accuracyDrift: -0.01,
            precisionDrift: 0.00,
            recallDrift: -0.02
          },
          healthScore: 85,
          needsRetraining: false,
          performanceTrend: [
            {date: '2024-10-25', accuracy: 82.1},
            {date: '2024-10-26', accuracy: 81.9},
            {date: '2024-10-27', accuracy: 81.5},
            {date: '2024-10-28', accuracy: 81.8},
            {date: '2024-10-29', accuracy: 81.6},
            {date: '2024-10-30', accuracy: 81.9},
            {date: '2024-11-01', accuracy: 81.7}
          ],
          recommendation: 'Good performance, slight precision drift observed'
        }
      ];

      setModels(mockData);
      setSelectedModel(mockData[0]);
    } catch (error) {
      console.error('Failed to load model performance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'excellent': return 'default';
      case 'good': return 'secondary';
      case 'warning': return 'default';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getDriftColor = (drift: number) => {
    const absDrift = Math.abs(drift);
    if (absDrift < 0.02) return 'text-green-600';
    if (absDrift < 0.05) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const runHealthCheck = () => {
    setIsLoading(true);
    loadModelPerformance();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const excellentModels = models.filter(m => m.status === 'excellent').length;
  const warningModels = models.filter(m => m.status === 'warning').length;
  const criticalModels = models.filter(m => m.status === 'critical').length;
  const needsRetrainingCount = models.filter(m => m.needsRetraining).length;
  const totalPredictionsToday = models.reduce((sum, m) => sum + m.predictionsToday, 0);
  const avgHealthScore = models.reduce((sum, m) => sum + m.healthScore, 0) / models.length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Model Monitoring</h2>
          <p className="text-gray-600 mt-1">Track ML model performance and detect drift</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <Button onClick={runHealthCheck}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Excellent Models</p>
                <p className="text-2xl font-bold text-green-600">{excellentModels}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Warning Models</p>
                <p className="text-2xl font-bold text-yellow-600">{warningModels}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Needs Retraining</p>
                <p className="text-2xl font-bold text-red-600">{needsRetrainingCount}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Settings className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Predictions</p>
                <p className="text-2xl font-bold text-blue-600">{totalPredictionsToday.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Health Score</p>
                <p className={`text-2xl font-bold ${avgHealthScore >= 80 ? 'text-green-600' : avgHealthScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {avgHealthScore.toFixed(0)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Models Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Models Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            {models.map((model) => (
              <div
                key={model.id}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedModel(model)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Brain className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{model.modelName}</h3>
                      <p className="text-sm text-gray-500">
                        {model.modelType} • v{model.version}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant={getStatusBadgeVariant(model.status)}>
                      {model.status.toUpperCase()}
                    </Badge>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">{model.accuracy.toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">Accuracy</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-3">
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{model.accuracy.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{model.precision.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">Precision</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{model.recall.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">Recall</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">{model.healthScore}</div>
                    <div className="text-xs text-gray-500">Health Score</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">Predictions Today</span>
                    <span className="text-xs font-medium">{model.predictionsToday.toLocaleString()}</span>
                  </div>
                  <Progress value={model.healthScore} className="h-2" />
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>Last evaluated: {formatTime(model.lastEvaluation)}</span>
                    {model.needsRetraining && (
                      <Badge variant="destructive" className="text-xs">
                        Needs Retraining
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Model Analysis */}
      {selectedModel && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">Accuracy</span>
                    <span className="text-sm font-bold">{selectedModel.accuracy.toFixed(1)}%</span>
                  </div>
                  <Progress value={selectedModel.accuracy} className="h-3" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">Precision</span>
                    <span className="text-sm font-bold">{selectedModel.precision.toFixed(1)}%</span>
                  </div>
                  <Progress value={selectedModel.precision} className="h-3" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">Recall</span>
                    <span className="text-sm font-bold">{selectedModel.recall.toFixed(1)}%</span>
                  </div>
                  <Progress value={selectedModel.recall} className="h-3" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">F1 Score</span>
                    <span className="text-sm font-bold">{selectedModel.f1Score.toFixed(1)}%</span>
                  </div>
                  <Progress value={selectedModel.f1Score} className="h-3" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-600">AUC ROC</span>
                    <span className="text-sm font-bold">{selectedModel.aucRoc.toFixed(1)}%</span>
                  </div>
                  <Progress value={selectedModel.aucRoc} className="h-3" />
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-gray-900 mb-3">Model Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Model Name:</span>
                      <span className="font-medium">{selectedModel.modelName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Version:</span>
                      <span className="font-medium">{selectedModel.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Model Type:</span>
                      <span className="font-medium capitalize">{selectedModel.modelType.replace('_', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Predictions Today:</span>
                      <span className="font-medium">{selectedModel.predictionsToday.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Evaluation:</span>
                      <span className="font-medium">{formatTime(selectedModel.lastEvaluation)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Drift Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Performance Drift</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Accuracy Drift</span>
                      <div className="flex items-center space-x-2">
                        {selectedModel.driftMetrics.accuracyDrift >= 0 ? 
                          <TrendingUp className="w-4 h-4 text-green-600" /> : 
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        }
                        <span className={`text-sm font-medium ${getDriftColor(selectedModel.driftMetrics.accuracyDrift)}`}>
                          {(selectedModel.driftMetrics.accuracyDrift * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Precision Drift</span>
                      <div className="flex items-center space-x-2">
                        {selectedModel.driftMetrics.precisionDrift >= 0 ? 
                          <TrendingUp className="w-4 h-4 text-green-600" /> : 
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        }
                        <span className={`text-sm font-medium ${getDriftColor(selectedModel.driftMetrics.precisionDrift)}`}>
                          {(selectedModel.driftMetrics.precisionDrift * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Recall Drift</span>
                      <div className="flex items-center space-x-2">
                        {selectedModel.driftMetrics.recallDrift >= 0 ? 
                          <TrendingUp className="w-4 h-4 text-green-600" /> : 
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        }
                        <span className={`text-sm font-medium ${getDriftColor(selectedModel.driftMetrics.recallDrift)}`}>
                          {(selectedModel.driftMetrics.recallDrift * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Health Score</h4>
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${selectedModel.healthScore >= 80 ? 'text-green-600' : selectedModel.healthScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {selectedModel.healthScore}
                    </div>
                    <div className="text-sm text-gray-500">out of 100</div>
                    <Progress value={selectedModel.healthScore} className="mt-3 h-3" />
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recent Performance Trend</h4>
                  <div className="space-y-2">
                    {selectedModel.performanceTrend.slice(-5).map((point, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{new Date(point.date).toLocaleDateString()}</span>
                        <span className="font-medium">{point.accuracy.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Recommendation</h4>
                  <div className={`p-3 rounded-lg text-sm ${
                    selectedModel.needsRetraining ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'
                  }`}>
                    {selectedModel.recommendation}
                  </div>
                </div>

                {selectedModel.needsRetraining && (
                  <Button className="w-full">
                    <Target className="w-4 h-4 mr-2" />
                    Schedule Retraining
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ModelMonitoring;