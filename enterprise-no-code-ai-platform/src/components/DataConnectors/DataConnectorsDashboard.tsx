import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  Database, 
  Activity, 
  Server, 
  Wifi, 
  WifiOff, 
  RefreshCw,
  Plus,
  Settings,
  Monitor
} from 'lucide-react';
import { DataSourceList } from './DataSourceList';
import { DataSourceConfiguration } from './DataSourceConfiguration';
import { ConnectionHealthMonitor } from './ConnectionHealthMonitor';
import { QueryBuilder } from './QueryBuilder';
import { DataStreamManager } from './DataStreamManager';
import { FileUploadManager } from './FileUploadManager';
import { ApiConnectorConfig } from './ApiConnectorConfig';

interface DataConnectorsDashboardProps {
  className?: string;
}

interface DashboardStats {
  totalSources: number;
  activeConnections: number;
  totalQueries: number;
  avgResponseTime: number;
  errorRate: number;
}

export function DataConnectorsDashboard({ className }: DataConnectorsDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDataSource, setSelectedDataSource] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalSources: 0,
    activeConnections: 0,
    totalQueries: 0,
    avgResponseTime: 0,
    errorRate: 0,
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockStats: DashboardStats = {
      totalSources: 8,
      activeConnections: 6,
      totalQueries: 1247,
      avgResponseTime: 145,
      errorRate: 2.3,
    };
    setStats(mockStats);
  }, []);

  const refreshDashboard = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const getStatusColor = (value: number, thresholds: { good: number; warning: number }) => {
    if (value <= thresholds.good) return 'bg-green-500';
    if (value <= thresholds.warning) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      connected: { variant: 'default' as const, color: 'bg-green-100 text-green-800' },
      disconnected: { variant: 'secondary' as const, color: 'bg-gray-100 text-gray-800' },
      error: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
      testing: { variant: 'outline' as const, color: 'bg-blue-100 text-blue-800' },
    };

    const config = statusMap[status as keyof typeof statusMap] || statusMap.disconnected;
    return (
      <Badge variant={config.variant} className={config.color}>
        {status}
      </Badge>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Connectors</h1>
          <p className="text-muted-foreground">
            Manage and monitor your data source connections
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshDashboard}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setActiveTab('add-source')}>
            <Plus className="h-4 w-4 mr-2" />
            Add Data Source
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sources</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSources}</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <Wifi className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeConnections}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeConnections}/{stats.totalSources} online
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalQueries.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResponseTime}ms</div>
            <div className="flex items-center space-x-2 mt-2">
              <Progress 
                value={100 - (stats.avgResponseTime / 1000) * 100} 
                className="flex-1 h-2"
              />
              <span className="text-xs text-muted-foreground">Good</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <WifiOff className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.errorRate}%</div>
            <div className="flex items-center space-x-2 mt-2">
              <Progress 
                value={100 - stats.errorRate} 
                className={`flex-1 h-2 ${getStatusColor(stats.errorRate, { good: 2, warning: 5 })}`}
              />
              <span className="text-xs text-muted-foreground">
                {stats.errorRate < 2 ? 'Good' : stats.errorRate < 5 ? 'Warning' : 'Poor'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="configure">Configure</TabsTrigger>
          <TabsTrigger value="queries">Query Builder</TabsTrigger>
          <TabsTrigger value="streams">Streams</TabsTrigger>
          <TabsTrigger value="monitor">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Plus className="h-5 w-5 mr-2" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Common connector tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('add-source')}
                >
                  <Database className="h-4 w-4 mr-2" />
                  Add New Data Source
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('configure')}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Configure Connectors
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setActiveTab('monitor')}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  View Health Status
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Latest connector events and queries
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { time: '2 minutes ago', action: 'Query executed', source: 'PostgreSQL Main', status: 'success' },
                    { time: '5 minutes ago', action: 'Connection tested', source: 'MongoDB Analytics', status: 'success' },
                    { time: '12 minutes ago', action: 'Stream started', source: 'API - Weather Service', status: 'info' },
                    { time: '18 minutes ago', action: 'Health check failed', source: 'MySQL Backup', status: 'error' },
                    { time: '25 minutes ago', action: 'File uploaded', source: 'S3 Data Lake', status: 'success' },
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.status === 'success' ? 'bg-green-500' :
                          activity.status === 'error' ? 'bg-red-500' :
                          activity.status === 'info' ? 'bg-blue-500' : 'bg-gray-500'
                        }`} />
                        <div>
                          <p className="text-sm font-medium">{activity.action}</p>
                          <p className="text-xs text-muted-foreground">{activity.source}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sources">
          <DataSourceList 
            onSourceSelect={setSelectedDataSource}
            selectedSource={selectedDataSource}
          />
        </TabsContent>

        <TabsContent value="configure">
          <DataSourceConfiguration 
            selectedSourceId={selectedDataSource}
            onSave={() => setActiveTab('sources')}
          />
        </TabsContent>

        <TabsContent value="queries">
          <QueryBuilder dataSourceId={selectedDataSource} />
        </TabsContent>

        <TabsContent value="streams">
          <DataStreamManager dataSourceId={selectedDataSource} />
        </TabsContent>

        <TabsContent value="monitor">
          <ConnectionHealthMonitor />
        </TabsContent>
      </Tabs>
    </div>
  );
}