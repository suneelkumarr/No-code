import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target, 
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Pause,
  Play,
  Zap,
  BarChart3
} from 'lucide-react';
import { ABTestStore } from '../../stores/abTestStore';
import { 
  Experiment, 
  RealTimeMetrics, 
  ExperimentAlert,
  VariantMetrics
} from '../../types/abTesting';

interface RealTimeMonitorProps {
  experimentId: string;
  experiment: Experiment;
  className?: string;
}

interface MetricUpdate {
  timestamp: Date;
  variantId: string;
  metricName: string;
  value: number;
  change: number;
  changePercent: number;
}

interface AlertUpdate {
  id: string;
  type: 'new' | 'update' | 'resolved';
  alert: ExperimentAlert;
}

export const RealTimeMonitor: React.FC<RealTimeMonitorProps> = ({
  experimentId,
  experiment,
  className = ''
}) => {
  const [realTimeMetrics, setRealTimeMetrics] = useState<RealTimeMetrics | null>(null);
  const [recentUpdates, setRecentUpdates] = useState<MetricUpdate[]>([]);
  const [alerts, setAlerts] = useState<ExperimentAlert[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [updateCount, setUpdateCount] = useState(0);
  const webSocketRef = useRef<WebSocket | null>(null);
  const updateIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    loadInitialData();
    
    if (isMonitoring) {
      startMonitoring();
    }

    return () => {
      stopMonitoring();
    };
  }, [experimentId, isMonitoring]);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      // Load real-time metrics
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success) {
        setRealTimeMetrics(metricsResult.data);
      }

      // Load alerts
      const alertsResult = await abTestStore.getAlerts(experimentId);
      if (alertsResult.success) {
        setAlerts(alertsResult.data || []);
      }

      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load initial monitoring data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startMonitoring = () => {
    // Set up periodic polling
    updateIntervalRef.current = setInterval(() => {
      if (!isLoading) {
        updateMetrics();
      }
    }, 5000); // Update every 5 seconds

    // Set up WebSocket connection
    try {
      const ws = abTestStore.connectWebSocket(experimentId, handleWebSocketMessage);
      if (ws) {
        webSocketRef.current = ws;
      }
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  };

  const stopMonitoring = () => {
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }

    if (webSocketRef.current) {
      webSocketRef.current.close();
      webSocketRef.current = null;
    }
  };

  const handleWebSocketMessage = (data: any) => {
    switch (data.type) {
      case 'metric_update':
        handleMetricUpdate(data.payload);
        break;
      case 'alert':
        handleAlertUpdate(data.payload);
        break;
      case 'experiment_status':
        handleExperimentStatusUpdate(data.payload);
        break;
      default:
        console.log('Unknown WebSocket message type:', data.type);
    }
  };

  const handleMetricUpdate = (payload: any) => {
    const update: MetricUpdate = {
      timestamp: new Date(payload.timestamp),
      variantId: payload.variantId,
      metricName: payload.metricName,
      value: payload.value,
      change: payload.change || 0,
      changePercent: payload.changePercent || 0,
    };

    setRecentUpdates(prev => [update, ...prev.slice(0, 9)]); // Keep last 10 updates
    setUpdateCount(prev => prev + 1);
    
    // Update real-time metrics if it matches current experiment
    if (payload.experimentId === experimentId) {
      updateMetrics(); // Trigger full refresh
    }
  };

  const handleAlertUpdate = (payload: any) => {
    if (payload.type === 'new') {
      setAlerts(prev => [payload.alert, ...prev]);
    } else if (payload.type === 'resolved') {
      setAlerts(prev => prev.map(alert => 
        alert.id === payload.alertId ? { ...alert, isResolved: true } : alert
      ));
    }
  };

  const handleExperimentStatusUpdate = (payload: any) => {
    if (payload.status === 'completed' || payload.status === 'stopped') {
      setIsMonitoring(false);
      stopMonitoring();
    }
  };

  const updateMetrics = async () => {
    try {
      const metricsResult = await abTestStore.getRealTimeMetrics(experimentId);
      if (metricsResult.success) {
        setRealTimeMetrics(metricsResult.data);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Failed to update metrics:', error);
    }
  };

  const getVariantTrend = (current: number, previous: number) => {
    if (previous === 0) return 'neutral';
    const change = ((current - previous) / previous) * 100;
    if (Math.abs(change) < 1) return 'neutral';
    return change > 0 ? 'up' : 'down';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getVariantPerformanceColor = (metrics: VariantMetrics, index: number) => {
    if (metrics.conversionRate > 0.15) return 'border-green-200 bg-green-50';
    if (metrics.conversionRate < 0.05) return 'border-red-200 bg-red-50';
    return 'border-blue-200 bg-blue-50';
  };

  const calculateExperimentProgress = () => {
    if (!realTimeMetrics || !experiment.startDate) return 0;
    
    const totalSessions = realTimeMetrics.variants.reduce((sum, v) => sum + v.totalSessions, 0);
    const progress = (totalSessions / experiment.minimumSampleSize) * 100;
    return Math.min(100, progress);
  };

  const hasWinner = () => {
    if (!realTimeMetrics || realTimeMetrics.variants.length < 2) return false;
    
    const control = realTimeMetrics.variants.find(v => v.variantName.toLowerCase().includes('control'));
    const treatments = realTimeMetrics.variants.filter(v => !v.variantName.toLowerCase().includes('control'));
    
    if (!control || treatments.length === 0) return false;
    
    const bestTreatment = treatments.reduce((best, current) => 
      current.conversionRate > best.conversionRate ? current : best
    );
    
    return bestTreatment.conversionRate > control.conversionRate * 1.1; // 10% improvement threshold
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Monitoring Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Real-Time Monitoring
              </CardTitle>
              <CardDescription>
                Live tracking of experiment performance and metrics
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                Updates: {updateCount}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMonitoring(!isMonitoring)}
                disabled={isLoading}
              >
                {isMonitoring ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={updateMetrics}
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {realTimeMetrics?.variants.reduce((sum, v) => sum + v.totalSessions, 0) || 0}
              </div>
              <div className="text-sm text-gray-600">Active Sessions</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {realTimeMetrics?.variants.reduce((sum, v) => sum + v.conversions, 0) || 0}
              </div>
              <div className="text-sm text-gray-600">Total Conversions</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {calculateExperimentProgress().toFixed(0)}%
              </div>
              <div className="text-sm text-gray-600">Progress to Goal</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {lastUpdate ? lastUpdate.toLocaleTimeString() : 'Never'}
              </div>
              <div className="text-sm text-gray-600">Last Update</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Metrics */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Live Variant Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {realTimeMetrics?.variants.map((metrics, index) => (
                <div 
                  key={metrics.variantId} 
                  className={`border rounded-lg p-4 ${getVariantPerformanceColor(metrics, index)}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{metrics.variantName}</span>
                      {metrics.variantName.toLowerCase().includes('control') && (
                        <Badge variant="outline" className="text-xs">Control</Badge>
                      )}
                      {hasWinner() && index === 0 && (
                        <Badge className="text-xs bg-green-100 text-green-800">Leading</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">
                        {(metrics.conversionRate * 100).toFixed(1)}%
                      </span>
                      {getTrendIcon('up')}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500">Sessions</div>
                      <div className="font-medium">{metrics.totalSessions}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Conversions</div>
                      <div className="font-medium">{metrics.conversions}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Performance</div>
                      <div className="font-medium">{metrics.avgPerformance.toFixed(0)}ms</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Engagement</div>
                      <div className="font-medium">{metrics.avgEngagement.toFixed(1)}</div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Conversion Rate</span>
                      <span>{(metrics.conversionRate * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={metrics.conversionRate * 100} className="h-2" />
                  </div>
                </div>
              ))}

              {!realTimeMetrics && !isLoading && (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No real-time data available</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Updates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Recent Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentUpdates.length > 0 ? (
                  recentUpdates.map((update, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">{update.metricName}</span>
                        <span className="text-gray-500">{update.variantId}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{update.value.toFixed(2)}</span>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(update.change > 0 ? 'up' : update.change < 0 ? 'down' : 'neutral')}
                          <span className="text-xs text-gray-500">
                            {update.changePercent > 0 ? '+' : ''}{update.changePercent.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No recent updates
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts and Status */}
        <div className="space-y-4">
          {/* Experiment Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Experiment Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge 
                  variant={experiment.status === 'running' ? 'default' : 'secondary'}
                  className="flex items-center gap-1"
                >
                  {experiment.status === 'running' && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>}
                  {experiment.status.toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Duration:</span>
                  <span className="font-medium">
                    {experiment.startDate ? 
                      Math.ceil((new Date().getTime() - experiment.startDate.getTime()) / (1000 * 60 * 60 * 24)) 
                      : 0
                    } days
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Progress:</span>
                  <span className="font-medium">{calculateExperimentProgress().toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Allocation:</span>
                  <span className="font-medium">{experiment.allocationStrategy.type}</span>
                </div>
              </div>

              {calculateExperimentProgress() >= 100 && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Experiment has reached minimum sample size
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Active Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.filter(alert => !alert.isResolved).length > 0 ? (
                alerts.filter(alert => !alert.isResolved).slice(0, 5).map((alert) => (
                  <Alert key={alert.id} className={getAlertSeverityColor(alert.severity)}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="font-medium text-sm">{alert.title}</div>
                      <div className="text-xs mt-1">{alert.message}</div>
                      <div className="text-xs mt-1 opacity-70">
                        {new Date(alert.createdAt).toLocaleTimeString()}
                      </div>
                    </AlertDescription>
                  </Alert>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <div className="text-sm">No active alerts</div>
                </div>
              )}

              {alerts.filter(alert => !alert.isResolved).length > 0 && (
                <Button variant="outline" size="sm" className="w-full">
                  View All Alerts
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Performance Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Key Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total Participants</span>
                  <span className="font-medium">
                    {realTimeMetrics?.variants.reduce((sum, v) => sum + v.totalUsers, 0) || 0}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Overall Conversion Rate</span>
                  <span className="font-medium">
                    {realTimeMetrics ? 
                      ((realTimeMetrics.variants.reduce((sum, v) => sum + v.conversions, 0) / 
                        realTimeMetrics.variants.reduce((sum, v) => sum + v.totalSessions, 0)) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Avg Session Duration</span>
                  <span className="font-medium">
                    {realTimeMetrics ? 
                      (realTimeMetrics.variants.reduce((sum, v) => sum + v.avgEngagement, 0) / realTimeMetrics.variants.length).toFixed(1)
                      : 0}s
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Summary */}
      {realTimeMetrics && hasWinner() && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <div>
                <div className="font-medium text-green-800">
                  Potential Winner Detected
                </div>
                <div className="text-sm text-green-600">
                  One variant is showing significantly better performance. Monitor for statistical significance.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};