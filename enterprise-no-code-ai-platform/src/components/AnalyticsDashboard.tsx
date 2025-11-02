import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  BarChart3, 
  Settings,
  RefreshCw,
  Eye,
  Brain,
  Database,
  Zap,
  Target,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  ModelAlert,
  ModelPerformanceMetrics,
  DataDriftMetrics,
  CostMetrics,
  UserInteractionMetrics,
  MonitoringDashboard,
  RetrainingTrigger
} from '@/types';

interface AnalyticsDashboardProps {
  teamId?: string;
  modelId?: string;
  className?: string;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  teamId = 'default-team',
  modelId,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);
  const [selectedModel, setSelectedModel] = useState(modelId || 'all');
  
  // Mock data - in real implementation, this would come from API
  const [alerts] = useState<ModelAlert[]>([
    {
      id: '1',
      modelId: 'model-1',
      alertType: 'performance_degradation',
      severity: 'high',
      message: 'Model accuracy dropped below threshold',
      details: { accuracy: 0.72, threshold: 0.8 },
      resolved: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30)
    },
    {
      id: '2',
      modelId: 'model-2',
      alertType: 'data_drift',
      severity: 'medium',
      message: 'Data distribution changed significantly',
      details: { driftScore: 0.15, pValue: 0.02 },
      resolved: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 120)
    }
  ]);

  const [performanceMetrics] = useState<ModelPerformanceMetrics[]>([
    {
      id: '1',
      modelId: 'model-1',
      accuracy: 0.89,
      precision: 0.87,
      recall: 0.91,
      f1Score: 0.89,
      predictionCount: 1250,
      measurementWindow: 60,
      recordedAt: new Date()
    }
  ]);

  const [driftMetrics] = useState<DataDriftMetrics[]>([
    {
      id: '1',
      modelId: 'model-1',
      pValue: 0.15,
      isDrift: false,
      driftScore: 0.08,
      sampleSize: 1000,
      baselineSize: 5000,
      detectedAt: new Date()
    }
  ]);

  const [costMetrics] = useState<CostMetrics>({
    totalCost: 245.67,
    costPerRequest: 0.034,
    costPerToken: 0.0002,
    monthlyBudget: 500,
    budgetUtilization: 49.1,
    costTrends: [
      { date: new Date(Date.now() - 86400000 * 6), cost: 45.2 },
      { date: new Date(Date.now() - 86400000 * 5), cost: 38.7 },
      { date: new Date(Date.now() - 86400000 * 4), cost: 52.1 },
      { date: new Date(Date.now() - 86400000 * 3), cost: 41.9 },
      { date: new Date(Date.now() - 86400000 * 2), cost: 48.3 },
      { date: new Date(Date.now() - 86400000 * 1), cost: 19.37 }
    ],
    optimizationSuggestions: [
      'Consider batching smaller requests to reduce overhead',
      'Use a more cost-effective model for simple tasks'
    ]
  });

  const [interactionMetrics] = useState<UserInteractionMetrics>({
    totalInteractions: 3247,
    successRate: 0.94,
    averageResponseTime: 235,
    userSatisfaction: 0.87,
    feedback: {
      positive: 1245,
      neutral: 287,
      negative: 156
    },
    commonIssues: [
      'Slow response time for complex queries',
      'Occasional timeouts during peak usage'
    ]
  });

  const [retrainingTriggers] = useState<RetrainingTrigger[]>([
    {
      id: '1',
      modelId: 'model-1',
      reason: 'Significant data drift detected',
      priority: 'high',
      triggeredAt: new Date(Date.now() - 1000 * 60 * 45),
      processed: false,
      status: 'pending'
    }
  ]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'performance_degradation': return <TrendingDown className="h-4 w-4" />;
      case 'data_drift': return <Database className="h-4 w-4" />;
      case 'high_error_rate': return <AlertTriangle className="h-4 w-4" />;
      case 'cost_threshold': return <DollarSign className="h-4 w-4" />;
      case 'retraining_needed': return <RefreshCw className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Model Analytics</h1>
          <p className="text-gray-600">Real-time monitoring and insights for your AI models</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="realtime"
              checked={realTimeEnabled}
              onCheckedChange={setRealTimeEnabled}
            />
            <Label htmlFor="realtime">Real-time</Label>
          </div>
          <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Alerts Overview */}
      {alerts.length > 0 && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{alerts.filter(a => !a.resolved).length} active alerts</strong> - 
            {alerts.filter(a => !a.resolved).length === 1 
              ? ' requires attention' 
              : ' require attention'
            }
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="drift">Data Drift</TabsTrigger>
          <TabsTrigger value="costs">Costs</TabsTrigger>
          <TabsTrigger value="users">User Analytics</TabsTrigger>
          <TabsTrigger value="retraining">Retraining</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Key Metrics Cards */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{alerts.filter(a => !a.resolved).length}</div>
                <p className="text-xs text-gray-600">
                  {alerts.filter(a => !a.resolved).length === 0 ? 'All clear' : 'Need attention'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
                <Target className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {performanceMetrics[0]?.accuracy ? formatPercentage(performanceMetrics[0].accuracy) : 'N/A'}
                </div>
                <div className="flex items-center space-x-1 text-xs text-gray-600">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span>+2.3% from last period</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
                <DollarSign className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(costMetrics.totalCost)}</div>
                <p className="text-xs text-gray-600">
                  Budget: {formatCurrency(costMetrics.monthlyBudget || 0)}
                </p>
                <Progress 
                  value={costMetrics.budgetUtilization} 
                  className="mt-2 h-2"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">User Satisfaction</CardTitle>
                <Users className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatPercentage(interactionMetrics.userSatisfaction)}
                </div>
                <p className="text-xs text-gray-600">
                  {interactionMetrics.totalInteractions} interactions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>Latest model performance alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <div className={`w-2 h-2 rounded-full ${getSeverityColor(alert.severity)}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <Badge variant={alert.resolved ? "secondary" : "destructive"}>
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600">
                        {alert.alertType.replace('_', ' ')} • {alert.modelId}
                      </p>
                    </div>
                    <div className="text-xs text-gray-500">
                      {Math.floor((Date.now() - alert.createdAt.getTime()) / (1000 * 60))}m ago
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Performance Metrics</CardTitle>
                <CardDescription>Real-time accuracy and performance tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceMetrics.map((metric) => (
                    <div key={metric.id} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Accuracy</span>
                        <span className="text-sm text-gray-600">
                          {formatPercentage(metric.accuracy || 0)}
                        </span>
                      </div>
                      <Progress value={(metric.accuracy || 0) * 100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Precision</span>
                        <span className="text-sm text-gray-600">
                          {formatPercentage(metric.precision || 0)}
                        </span>
                      </div>
                      <Progress value={(metric.precision || 0) * 100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Recall</span>
                        <span className="text-sm text-gray-600">
                          {formatPercentage(metric.recall || 0)}
                        </span>
                      </div>
                      <Progress value={(metric.recall || 0) * 100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">F1 Score</span>
                        <span className="text-sm text-gray-600">
                          {formatPercentage(metric.f1Score || 0)}
                        </span>
                      </div>
                      <Progress value={(metric.f1Score || 0) * 100} className="h-2" />
                      
                      <div className="pt-2 text-xs text-gray-600">
                        Predictions in last {metric.measurementWindow} minutes: {metric.predictionCount}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance History</CardTitle>
                <CardDescription>Historical performance trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                  <div className="text-center text-gray-500">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>Performance chart would be rendered here</p>
                    <p className="text-sm">Using Chart.js or Recharts</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Data Drift Tab */}
        <TabsContent value="drift" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Drift Detection</CardTitle>
                <CardDescription>Monitor distribution changes in input data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {driftMetrics.map((drift) => (
                    <div key={drift.id} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Drift Status</span>
                        <Badge variant={drift.isDrift ? "destructive" : "secondary"}>
                          {drift.isDrift ? "Drift Detected" : "No Drift"}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Drift Score</span>
                        <span className="text-sm text-gray-600">{drift.driftScore.toFixed(3)}</span>
                      </div>
                      <Progress value={drift.driftScore * 100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">P-Value</span>
                        <span className="text-sm text-gray-600">{drift.pValue.toFixed(4)}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs text-gray-600 pt-2">
                        <div>
                          <span className="font-medium">Sample Size:</span> {drift.sampleSize}
                        </div>
                        <div>
                          <span className="font-medium">Baseline:</span> {drift.baselineSize}
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        Detected: {drift.detectedAt.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Feature Importance</CardTitle>
                <CardDescription>Current feature importance scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {driftMetrics[0]?.featureImportance && Object.entries(driftMetrics[0].featureImportance).map(([feature, importance]) => (
                    <div key={feature} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{feature}</span>
                        <span className="text-sm text-gray-600">{(importance * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={importance * 100} className="h-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Costs Tab */}
        <TabsContent value="costs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Cost Overview</CardTitle>
                <CardDescription>AI usage costs and budget tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">{formatCurrency(costMetrics.totalCost)}</div>
                      <div className="text-sm text-gray-600">Total Cost</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{formatCurrency(costMetrics.costPerRequest)}</div>
                      <div className="text-sm text-gray-600">Per Request</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Budget Utilization</span>
                      <span>{costMetrics.budgetUtilization?.toFixed(1)}%</span>
                    </div>
                    <Progress value={costMetrics.budgetUtilization || 0} className="h-2" />
                  </div>
                  
                  <div className="pt-2">
                    <div className="text-sm font-medium mb-2">Optimization Suggestions</div>
                    <div className="space-y-1">
                      {costMetrics.optimizationSuggestions.map((suggestion, index) => (
                        <div key={index} className="text-xs text-gray-600 flex items-start">
                          <Zap className="h-3 w-3 mr-1 mt-0.5 text-yellow-500" />
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost Trends</CardTitle>
                <CardDescription>Daily cost breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                  <div className="text-center text-gray-500">
                    <TrendingUp className="h-12 w-12 mx-auto mb-2" />
                    <p>Cost trend chart would be rendered here</p>
                    <p className="text-sm">Daily spending over time</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* User Analytics Tab */}
        <TabsContent value="users" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>User Interactions</CardTitle>
                <CardDescription>User engagement and satisfaction metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold">{interactionMetrics.totalInteractions}</div>
                      <div className="text-sm text-gray-600">Total Interactions</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{formatPercentage(interactionMetrics.successRate)}</div>
                      <div className="text-sm text-gray-600">Success Rate</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Average Response Time</span>
                      <span>{formatDuration(interactionMetrics.averageResponseTime)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>User Satisfaction</span>
                      <span>{formatPercentage(interactionMetrics.userSatisfaction)}</span>
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <div className="text-sm font-medium mb-2">Feedback Breakdown</div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-green-600">Positive</span>
                        <span>{interactionMetrics.feedback.positive}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-yellow-600">Neutral</span>
                        <span>{interactionMetrics.feedback.neutral}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-red-600">Negative</span>
                        <span>{interactionMetrics.feedback.negative}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Common Issues</CardTitle>
                <CardDescription>Frequently reported user problems</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {interactionMetrics.commonIssues.map((issue, index) => (
                    <div key={index} className="flex items-start space-x-3 p-2 bg-red-50 rounded-lg">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-red-800">{issue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Retraining Tab */}
        <TabsContent value="retraining" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Automated Retraining Triggers</CardTitle>
              <CardDescription>Models requiring retraining based on performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {retrainingTriggers.map((trigger) => (
                  <div key={trigger.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <div className={`w-3 h-3 rounded-full ${
                      trigger.priority === 'high' ? 'bg-red-500' :
                      trigger.priority === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{trigger.reason}</p>
                        <Badge variant={
                          trigger.priority === 'high' ? 'destructive' :
                          trigger.priority === 'medium' ? 'default' : 'secondary'
                        }>
                          {trigger.priority} priority
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">Model: {trigger.modelId}</p>
                      <p className="text-xs text-gray-500">
                        Triggered: {trigger.triggeredAt.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {trigger.status === 'pending' && (
                        <Button size="sm" variant="outline">
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Start Training
                        </Button>
                      )}
                      {trigger.status === 'processing' && (
                        <div className="flex items-center text-blue-600">
                          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                          <span className="text-sm">Training...</span>
                        </div>
                      )}
                      {trigger.status === 'completed' && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {trigger.status === 'failed' && (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  </div>
                ))}
                
                {retrainingTriggers.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                    <p>No retraining triggers at this time</p>
                    <p className="text-sm">All models are performing within acceptable ranges</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;