import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

interface MonitoringMetric {
  id: string;
  model_deployment_id: string;
  monitoring_type: string;
  metric_name: string;
  current_value: number;
  baseline_value: number;
  threshold_value: number;
  status: 'normal' | 'warning' | 'critical';
  alert_triggered: boolean;
  measured_at: string;
  metadata?: any;
}

interface DeploymentMetrics {
  deploymentId: string;
  deploymentName: string;
  environment: string;
  metrics: MonitoringMetric[];
  health: 'healthy' | 'warning' | 'critical';
  lastUpdate: string;
}

export const ModelMonitoring: React.FC = () => {
  const [deployments, setDeployments] = useState<DeploymentMetrics[]>([]);
  const [selectedDeployment, setSelectedDeployment] = useState<string>('');
  const [monitoringTypes, setMonitoringTypes] = useState<string[]>(['performance_drift', 'data_drift']);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds

  useEffect(() => {
    loadDeployments();
    
    let interval: NodeJS.Timeout;
    if (autoRefresh) {
      interval = setInterval(loadDeployments, refreshInterval * 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, refreshInterval]);

  const loadDeployments = async () => {
    try {
      const response = await fetch('/api/models/deployments/with-metrics');
      const data = await response.json();
      setDeployments(data);
      
      if (!selectedDeployment && data.length > 0) {
        setSelectedDeployment(data[0].deploymentId);
      }
    } catch (error) {
      console.error('Failed to load deployments:', error);
    }
  };

  const handleRefresh = async () => {
    await loadDeployments();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getMonitoringTypeColor = (type: string) => {
    switch (type) {
      case 'performance_drift':
        return 'bg-blue-100 text-blue-800';
      case 'data_drift':
        return 'bg-purple-100 text-purple-800';
      case 'concept_drift':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const selectedDeploymentData = deployments.find(d => d.deploymentId === selectedDeployment);
  const criticalAlerts = deployments.filter(d => d.health === 'critical').length;
  const warningAlerts = deployments.filter(d => d.health === 'warning').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Model Monitoring</h2>
          <p className="text-gray-600">Monitor model performance, drift, and health in production</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label>Auto Refresh</Label>
            <Select value={refreshInterval.toString()} onValueChange={(value) => setRefreshInterval(parseInt(value))}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15s</SelectItem>
                <SelectItem value="30">30s</SelectItem>
                <SelectItem value="60">1m</SelectItem>
                <SelectItem value="300">5m</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={handleRefresh}>
            Refresh Now
          </Button>
        </div>
      </div>

      {/* Alert Summary */}
      {(criticalAlerts > 0 || warningAlerts > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">{criticalAlerts}</div>
                  <div className="text-sm text-red-600">Critical Alerts</div>
                </div>
                <div className="text-red-600">🚨</div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-yellow-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{warningAlerts}</div>
                  <div className="text-sm text-yellow-600">Warning Alerts</div>
                </div>
                <div className="text-yellow-600">⚠️</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {deployments.filter(d => d.health === 'healthy').length}
                  </div>
                  <div className="text-sm text-green-600">Healthy Models</div>
                </div>
                <div className="text-green-600">✅</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Deployment List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Deployments</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                {deployments.map((deployment) => (
                  <div
                    key={deployment.deploymentId}
                    className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                      selectedDeployment === deployment.deploymentId ? 'bg-blue-50' : ''
                    }`}
                    onClick={() => setSelectedDeployment(deployment.deploymentId)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-sm">{deployment.deploymentName}</h4>
                      <Badge className={getStatusColor(deployment.health)}>
                        {deployment.health}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600">
                      <div>{deployment.environment}</div>
                      <div>Last: {new Date(deployment.lastUpdate).toLocaleTimeString()}</div>
                    </div>
                    <div className="mt-1 flex space-x-1">
                      {deployment.metrics.slice(0, 3).map((metric) => (
                        <Badge
                          key={metric.id}
                          className={`text-xs ${getMonitoringTypeColor(metric.monitoring_type)}`}
                        >
                          {metric.metric_name}
                        </Badge>
                      ))}
                      {deployment.metrics.length > 3 && (
                        <Badge className="text-xs" variant="outline">
                          +{deployment.metrics.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                {deployments.length === 0 && (
                  <div className="p-8 text-center text-gray-500">
                    No deployments with monitoring found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Monitoring Dashboard */}
        <div className="lg:col-span-3">
          {selectedDeploymentData ? (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="metrics">Metrics</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
                <TabsTrigger value="drift">Drift Detection</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <DeploymentOverview deployment={selectedDeploymentData} />
              </TabsContent>

              <TabsContent value="metrics" className="space-y-4">
                <MetricsDashboard deployment={selectedDeploymentData} />
              </TabsContent>

              <TabsContent value="alerts" className="space-y-4">
                <AlertsPanel deployment={selectedDeploymentData} />
              </TabsContent>

              <TabsContent value="drift" className="space-y-4">
                <DriftDetectionPanel deployment={selectedDeploymentData} />
              </TabsContent>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <p className="text-gray-500">Select a deployment to view monitoring data</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

interface DeploymentOverviewProps {
  deployment: DeploymentMetrics;
}

const DeploymentOverview: React.FC<DeploymentOverviewProps> = ({ deployment }) => {
  const activeAlerts = deployment.metrics.filter(m => m.alert_triggered).length;
  const avgMetricValue = deployment.metrics.reduce((sum, m) => sum + m.current_value, 0) / deployment.metrics.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{deployment.metrics.length}</div>
            <div className="text-sm text-gray-600">Active Metrics</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{activeAlerts}</div>
            <div className="text-sm text-gray-600">Active Alerts</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{avgMetricValue.toFixed(2)}</div>
            <div className="text-sm text-gray-600">Avg Metric Value</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{deployment.environment}</div>
            <div className="text-sm text-gray-600">Environment</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {deployment.metrics.slice(0, 10).map((metric) => (
              <div key={metric.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center space-x-3">
                  <Badge className={getMonitoringTypeColor(metric.monitoring_type)}>
                    {metric.monitoring_type}
                  </Badge>
                  <span className="font-medium">{metric.metric_name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-mono">{metric.current_value.toFixed(3)}</span>
                  <Badge className={getStatusColor(metric.status)}>
                    {metric.status}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    {new Date(metric.measured_at).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface MetricsDashboardProps {
  deployment: DeploymentMetrics;
}

const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ deployment }) => {
  const metricsByType = deployment.metrics.reduce((acc, metric) => {
    if (!acc[metric.monitoring_type]) {
      acc[metric.monitoring_type] = [];
    }
    acc[metric.monitoring_type].push(metric);
    return acc;
  }, {} as Record<string, MonitoringMetric[]>);

  return (
    <div className="space-y-6">
      {Object.entries(metricsByType).map(([type, metrics]) => (
        <Card key={type}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Badge className={getMonitoringTypeColor(type)}>
                {type}
              </Badge>
              <span>Metrics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {metrics.map((metric) => (
                <div key={metric.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{metric.metric_name}</h4>
                    <Badge className={getStatusColor(metric.status)}>
                      {metric.status}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Current</span>
                      <span className="font-mono">{metric.current_value.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Baseline</span>
                      <span className="font-mono">{metric.baseline_value.toFixed(3)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Threshold</span>
                      <span className="font-mono">{metric.threshold_value.toFixed(3)}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Updated: {new Date(metric.measured_at).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

interface AlertsPanelProps {
  deployment: DeploymentMetrics;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ deployment }) => {
  const alertMetrics = deployment.metrics.filter(m => m.alert_triggered);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Active Alerts ({alertMetrics.length})</CardTitle>
          <CardDescription>
            Metrics that have triggered alerts and require attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alertMetrics.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No active alerts
              </div>
            ) : (
              alertMetrics.map((metric) => (
                <div key={metric.id} className="p-4 border border-red-200 bg-red-50 rounded">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-red-600">🚨</span>
                      <h4 className="font-medium">{metric.metric_name}</h4>
                      <Badge className={getStatusColor(metric.status)}>
                        {metric.status}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm">
                      Dismiss
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Current:</span>
                      <span className="ml-2 font-mono">{metric.current_value.toFixed(3)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Threshold:</span>
                      <span className="ml-2 font-mono">{metric.threshold_value.toFixed(3)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Triggered:</span>
                      <span className="ml-2">{new Date(metric.measured_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface DriftDetectionPanelProps {
  deployment: DeploymentMetrics;
}

const DriftDetectionPanel: React.FC<DriftDetectionPanelProps> = ({ deployment }) => {
  const driftMetrics = deployment.metrics.filter(m => 
    m.monitoring_type.includes('drift')
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Drift Detection</CardTitle>
          <CardDescription>
            Monitor for data and concept drift in model inputs and predictions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {driftMetrics.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No drift monitoring enabled for this deployment
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {driftMetrics.map((metric) => (
                  <div key={metric.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Badge className={getMonitoringTypeColor(metric.monitoring_type)}>
                          {metric.monitoring_type}
                        </Badge>
                        <h4 className="font-medium">{metric.metric_name}</h4>
                      </div>
                      <Badge className={getStatusColor(metric.status)}>
                        {metric.status}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Current Drift Score</span>
                        <span className="font-mono font-bold">{metric.current_value.toFixed(3)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Baseline Score</span>
                        <span className="font-mono">{metric.baseline_value.toFixed(3)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Drift Threshold</span>
                        <span className="font-mono">{metric.threshold_value.toFixed(3)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            metric.status === 'critical' ? 'bg-red-500' :
                            metric.status === 'warning' ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(metric.current_value * 100, 100)}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500">
                        Last measured: {new Date(metric.measured_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

function getStatusColor(status: string): string {
  switch (status) {
    case 'normal':
    case 'healthy':
      return 'bg-green-100 text-green-800';
    case 'warning':
      return 'bg-yellow-100 text-yellow-800';
    case 'critical':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function getMonitoringTypeColor(type: string): string {
  switch (type) {
    case 'performance_drift':
      return 'bg-blue-100 text-blue-800';
    case 'data_drift':
      return 'bg-purple-100 text-purple-800';
    case 'concept_drift':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}