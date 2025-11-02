import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Database,
  Zap,
  BarChart3
} from 'lucide-react';

interface MetricData {
  metric_name: string;
  metric_value: number;
  metric_metadata: any;
  timestamp: string;
}

interface SystemHealth {
  overall_status: 'healthy' | 'warning' | 'critical';
  component_health: {
    streaming_service: 'healthy' | 'warning' | 'critical';
    redis_connection: 'healthy' | 'warning' | 'critical';
    database_connection: 'healthy' | 'warning' | 'critical';
    message_queues: 'healthy' | 'warning' | 'critical';
    webSocket_server: 'healthy' | 'warning' | 'critical';
  };
  uptime: number;
  last_check: string;
}

export const MetricsPanel: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [errorLogs, setErrorLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchMetrics();
    fetchSystemHealth();
    fetchPerformanceData();
    fetchErrorLogs();

    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      fetchMetrics();
      fetchSystemHealth();
      fetchPerformanceData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/streaming/metrics/detailed');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const response = await fetch('/api/streaming/health');
      const data = await response.json();
      setSystemHealth(data);
    } catch (error) {
      console.error('Failed to fetch system health:', error);
    }
  };

  const fetchPerformanceData = async () => {
    try {
      const response = await fetch('/api/streaming/metrics/performance');
      const data = await response.json();
      setPerformanceData(data);
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
    }
  };

  const fetchErrorLogs = async () => {
    try {
      const response = await fetch('/api/streaming/logs/errors?limit=50');
      const data = await response.json();
      setErrorLogs(data);
    } catch (error) {
      console.error('Failed to fetch error logs:', error);
    }
  };

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const getTrendIcon = (value: number, threshold: number) => {
    if (value > threshold) {
      return <TrendingUp className="h-4 w-4 text-red-600" />;
    } else if (value < threshold * 0.8) {
      return <TrendingDown className="h-4 w-4 text-green-600" />;
    }
    return <Activity className="h-4 w-4 text-blue-600" />;
  };

  const groupedMetrics = metrics.reduce((acc, metric) => {
    const category = metric.metric_metadata?.category || 'other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(metric);
    return acc;
  }, {} as Record<string, MetricData[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Streaming Metrics</h2>
          <p className="text-muted-foreground">
            Real-time performance monitoring and system health
          </p>
        </div>
      </div>

      {/* System Health Overview */}
      {systemHealth && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>System Health</span>
              <Badge 
                variant={systemHealth.overall_status === 'healthy' ? 'default' : 
                        systemHealth.overall_status === 'warning' ? 'secondary' : 'destructive'}
              >
                {systemHealth.overall_status.toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription>
              Uptime: {formatUptime(systemHealth.uptime)} • 
              Last check: {new Date(systemHealth.last_check).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(systemHealth.component_health).map(([component, status]) => (
                <div key={component} className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    {getHealthIcon(status)}
                    <span className="text-sm font-medium capitalize">
                      {component.replace('_', ' ')}
                    </span>
                  </div>
                  <Badge 
                    variant={status === 'healthy' ? 'default' : 
                            status === 'warning' ? 'secondary' : 'destructive'}
                    className="text-xs"
                  >
                    {status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Metrics</TabsTrigger>
          <TabsTrigger value="errors">Error Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedMetrics.general?.map((metric) => (
              <Card key={metric.metric_name}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.metric_name}</CardTitle>
                  {getTrendIcon(metric.metric_value, metric.metric_metadata?.threshold || 100)}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {typeof metric.metric_value === 'number' 
                      ? metric.metric_value.toLocaleString()
                      : metric.metric_value
                    }
                  </div>
                  {metric.metric_metadata?.unit && (
                    <p className="text-xs text-muted-foreground">
                      {metric.metric_metadata.unit}
                    </p>
                  )}
                  <Progress 
                    value={(metric.metric_value / (metric.metric_metadata?.max || 100)) * 100} 
                    className="mt-2"
                  />
                </CardContent>
              </Card>
            ))}

            {groupedMetrics.queue?.map((metric) => (
              <Card key={metric.metric_name}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium flex items-center space-x-2">
                    <Database className="h-4 w-4" />
                    <span>{metric.metric_name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {typeof metric.metric_value === 'number' 
                      ? metric.metric_value.toLocaleString()
                      : metric.metric_value
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Queue performance metrics
                  </p>
                </CardContent>
              </Card>
            ))}

            {groupedMetrics.websocket?.map((metric) => (
              <Card key={metric.metric_name}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium flex items-center space-x-2">
                    <Zap className="h-4 w-4" />
                    <span>{metric.metric_name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {typeof metric.metric_value === 'number' 
                      ? metric.metric_value.toLocaleString()
                      : metric.metric_value
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">
                    WebSocket connection metrics
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Over Time</CardTitle>
                <CardDescription>
                  Historical performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {performanceData.map((data, index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <div className="w-20 text-sm font-medium">{data.timestamp}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{data.metric}</span>
                          <span className="text-sm font-medium">{data.value}</span>
                        </div>
                        <Progress value={(data.value / data.max) * 100} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          <div className="space-y-4">
            {Object.entries(groupedMetrics).map(([category, categoryMetrics]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>{category} Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {categoryMetrics.map((metric) => (
                      <div key={metric.metric_name} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{metric.metric_name}</div>
                          <div className="text-sm text-muted-foreground">
                            Updated: {new Date(metric.timestamp).toLocaleString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">
                            {typeof metric.metric_value === 'number' 
                              ? metric.metric_value.toLocaleString()
                              : metric.metric_value
                            }
                          </div>
                          {metric.metric_metadata?.unit && (
                            <div className="text-sm text-muted-foreground">
                              {metric.metric_metadata.unit}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="errors" className="space-y-4">
          <div className="space-y-4">
            {errorLogs.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <p className="text-muted-foreground">No recent errors</p>
                  <p className="text-sm text-muted-foreground">
                    System is running without critical errors
                  </p>
                </CardContent>
              </Card>
            ) : (
              errorLogs.map((error, index) => (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="flex items-start space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{error.error_type}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge variant="destructive" className="text-xs">
                              {error.severity}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(error.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {error.message}
                        </p>
                        {error.component && (
                          <p className="text-xs text-muted-foreground">
                            Component: {error.component}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MetricsPanel;