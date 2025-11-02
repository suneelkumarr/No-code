// Monitoring Dashboard - Main Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import SystemMetricsPanel from './SystemMetricsPanel';
import APMPanel from './APMPanel';
import UserBehaviorPanel from './UserBehaviorPanel';
import AlertsPanel from './AlertsPanel';
import CustomMetricsPanel from './CustomMetricsPanel';
import RecommendationsPanel from './RecommendationsPanel';
import CapacityPlanningPanel from './CapacityPlanningPanel';
import BenchmarkingPanel from './BenchmarkingPanel';
import ExecutiveDashboard from './ExecutiveDashboard';
import { Monitor, TrendingUp, Users, AlertTriangle, Zap, Brain, BarChart3, Target } from 'lucide-react';

interface DashboardMetrics {
  systemHealth: number;
  activeUsers: number;
  responseTime: number;
  errorRate: number;
  alertsCount: number;
  lastUpdated: string;
}

const MonitoringDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('1 hour');
  const [dashboardType, setDashboardType] = useState('overview');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  useEffect(() => {
    fetchDashboardMetrics();
    const interval = setInterval(fetchDashboardMetrics, refreshInterval);
    return () => clearInterval(interval);
  }, [timeRange, refreshInterval]);

  const fetchDashboardMetrics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/dashboard-summary?timeRange=${timeRange}`);
      const data = await response.json();
      
      setMetrics({
        systemHealth: calculateSystemHealth(data),
        activeUsers: data.activeUsers || 0,
        responseTime: data.avgResponseTime || 0,
        errorRate: data.errorRate || 0,
        alertsCount: data.alertsCount || 0,
        lastUpdated: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSystemHealth = (data: any): number => {
    const cpuHealth = Math.max(0, 100 - (data.avgCpuUsage || 0));
    const memoryHealth = Math.max(0, 100 - (data.avgMemoryUsage || 0));
    const responseTimeHealth = Math.max(0, 100 - Math.min((data.avgResponseTime || 0) / 10, 100));
    const errorHealth = Math.max(0, 100 - (data.errorRate || 0) * 10);
    
    return Math.round((cpuHealth + memoryHealth + responseTimeHealth + errorHealth) / 4);
  };

  const getSystemHealthColor = (health: number): string => {
    if (health >= 90) return 'text-green-600';
    if (health >= 70) return 'text-yellow-600';
    if (health >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const getErrorRateColor = (rate: number): string => {
    if (rate < 1) return 'text-green-600';
    if (rate < 5) return 'text-yellow-600';
    if (rate < 10) return 'text-orange-600';
    return 'text-red-600';
  };

  const refreshNow = () => {
    fetchDashboardMetrics();
  };

  if (loading && !metrics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Performance Monitoring</h1>
          <p className="text-gray-600 mt-1">Real-time system performance and application monitoring</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={refreshInterval.toString()} onValueChange={(value) => setRefreshInterval(parseInt(value))}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Refresh Rate" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10000">10 seconds</SelectItem>
              <SelectItem value="30000">30 seconds</SelectItem>
              <SelectItem value="60000">1 minute</SelectItem>
              <SelectItem value="300000">5 minutes</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1 hour">1 hour</SelectItem>
              <SelectItem value="6 hours">6 hours</SelectItem>
              <SelectItem value="24 hours">24 hours</SelectItem>
              <SelectItem value="7 days">7 days</SelectItem>
              <SelectItem value="30 days">30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={refreshNow} variant="outline">
            <Monitor className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getSystemHealthColor(metrics.systemHealth)}`}>
                {metrics.systemHealth}%
              </div>
              <p className="text-xs text-muted-foreground">
                Overall system performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.activeUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                In the last hour
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(metrics.responseTime)}ms</div>
              <p className="text-xs text-muted-foreground">
                Across all services
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getErrorRateColor(metrics.errorRate)}`}>
                {metrics.errorRate.toFixed(2)}%
              </div>
              <p className="text-xs text-muted-foreground">
                HTTP errors
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.alertsCount}</div>
              <p className="text-xs text-muted-foreground">
                Require attention
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Dashboard Tabs */}
      <Tabs value={dashboardType} onValueChange={setDashboardType} className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="executive">Executive</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="apm">APM</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="custom">Metrics</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SystemMetricsPanel timeRange={timeRange} />
            <APMPanel timeRange={timeRange} />
            <UserBehaviorPanel timeRange={timeRange} />
            <AlertsPanel timeRange={timeRange} />
          </div>
        </TabsContent>

        <TabsContent value="executive" className="space-y-4">
          <ExecutiveDashboard timeRange={timeRange} />
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <SystemMetricsPanel timeRange={timeRange} detailed />
        </TabsContent>

        <TabsContent value="apm" className="space-y-4">
          <APMPanel timeRange={timeRange} detailed />
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <UserBehaviorPanel timeRange={timeRange} detailed />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <AlertsPanel timeRange={timeRange} detailed />
        </TabsContent>

        <TabsContent value="custom" className="space-y-4">
          <CustomMetricsPanel timeRange={timeRange} />
          <RecommendationsPanel timeRange={timeRange} />
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CapacityPlanningPanel timeRange={timeRange} />
            <BenchmarkingPanel timeRange={timeRange} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Status Bar */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="text-green-600 border-green-600">
            System Online
          </Badge>
          <span className="text-sm text-gray-600">
            Last updated: {metrics?.lastUpdated ? new Date(metrics.lastUpdated).toLocaleTimeString() : 'Never'}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live Monitoring Active</span>
        </div>
      </div>
    </div>
  );
};

export default MonitoringDashboard;