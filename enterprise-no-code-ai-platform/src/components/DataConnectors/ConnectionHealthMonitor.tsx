import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { 
  Activity, 
  Server, 
  Wifi, 
  WifiOff, 
  AlertCircle,
  CheckCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
  Database,
  Zap,
  Monitor,
  BarChart3
} from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface HealthMetrics {
  responseTime: number;
  uptime: number;
  errorRate: number;
  queryCount: number;
  throughput: number;
  memoryUsage: number;
  connectionCount: number;
}

interface ConnectionStatus {
  id: string;
  name: string;
  type: string;
  status: 'healthy' | 'warning' | 'critical' | 'offline';
  lastCheck: string;
  responseTime: number;
  uptime: number;
  errorRate: number;
  metrics: HealthMetrics;
}

interface PerformanceTrend {
  timestamp: string;
  responseTime: number;
  throughput: number;
  errorRate: number;
}

interface ConnectionHealthMonitorProps {
  className?: string;
}

const STATUS_CONFIG = {
  healthy: { 
    color: 'bg-green-500', 
    textColor: 'text-green-800', 
    bgColor: 'bg-green-50', 
    icon: CheckCircle,
    label: 'Healthy' 
  },
  warning: { 
    color: 'bg-yellow-500', 
    textColor: 'text-yellow-800', 
    bgColor: 'bg-yellow-50', 
    icon: AlertCircle,
    label: 'Warning' 
  },
  critical: { 
    color: 'bg-red-500', 
    textColor: 'text-red-800', 
    bgColor: 'bg-red-50', 
    icon: AlertCircle,
    label: 'Critical' 
  },
  offline: { 
    color: 'bg-gray-500', 
    textColor: 'text-gray-800', 
    bgColor: 'bg-gray-50', 
    icon: WifiOff,
    label: 'Offline' 
  },
};

export function ConnectionHealthMonitor({ className }: ConnectionHealthMonitorProps) {
  const [connections, setConnections] = useState<ConnectionStatus[]>([]);
  const [performanceTrends, setPerformanceTrends] = useState<PerformanceTrend[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState(30); // seconds

  // Mock data
  useEffect(() => {
    const mockConnections: ConnectionStatus[] = [
      {
        id: '1',
        name: 'Production PostgreSQL',
        type: 'postgresql',
        status: 'healthy',
        lastCheck: new Date().toISOString(),
        responseTime: 145,
        uptime: 99.8,
        errorRate: 0.2,
        metrics: {
          responseTime: 145,
          uptime: 99.8,
          errorRate: 0.2,
          queryCount: 1247,
          throughput: 89.3,
          memoryUsage: 45.2,
          connectionCount: 12,
        },
      },
      {
        id: '2',
        name: 'Analytics MongoDB',
        type: 'mongodb',
        status: 'warning',
        lastCheck: new Date(Date.now() - 300000).toISOString(),
        responseTime: 387,
        uptime: 98.1,
        errorRate: 2.1,
        metrics: {
          responseTime: 387,
          uptime: 98.1,
          errorRate: 2.1,
          queryCount: 234,
          throughput: 12.7,
          memoryUsage: 72.8,
          connectionCount: 8,
        },
      },
      {
        id: '3',
        name: 'Backup MySQL',
        type: 'mysql',
        status: 'offline',
        lastCheck: new Date(Date.now() - 900000).toISOString(),
        responseTime: 0,
        uptime: 0,
        errorRate: 100,
        metrics: {
          responseTime: 0,
          uptime: 0,
          errorRate: 100,
          queryCount: 0,
          throughput: 0,
          memoryUsage: 0,
          connectionCount: 0,
        },
      },
      {
        id: '4',
        name: 'Weather API',
        type: 'api_rest',
        status: 'healthy',
        lastCheck: new Date().toISOString(),
        responseTime: 234,
        uptime: 99.5,
        errorRate: 0.5,
        metrics: {
          responseTime: 234,
          uptime: 99.5,
          errorRate: 0.5,
          queryCount: 89,
          throughput: 2.1,
          memoryUsage: 0,
          connectionCount: 0,
        },
      },
    ];

    setConnections(mockConnections);

    // Generate performance trends
    const trends: PerformanceTrend[] = [];
    for (let i = 23; i >= 0; i--) {
      trends.push({
        timestamp: new Date(Date.now() - i * 60 * 60 * 1000).toISOString(),
        responseTime: Math.floor(Math.random() * 200) + 100,
        throughput: Math.floor(Math.random() * 100) + 20,
        errorRate: Math.random() * 5,
      });
    }
    setPerformanceTrends(trends);
  }, []);

  const refreshHealthChecks = async () => {
    setIsRefreshing(true);
    
    // Simulate API call to refresh health checks
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setConnections(prev => prev.map(conn => ({
      ...conn,
      lastCheck: new Date().toISOString(),
      responseTime: Math.floor(Math.random() * 300) + 50,
      uptime: Math.random() * 10 + 90,
      errorRate: Math.random() * 3,
    })));
    
    setIsRefreshing(false);
  };

  const formatUptime = (uptime: number) => {
    return `${uptime.toFixed(1)}%`;
  };

  const formatResponseTime = (time: number) => {
    if (time === 0) return 'N/A';
    return `${time}ms`;
  };

  const getResponseTimeTrend = (current: number, previous: number) => {
    if (previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    if (Math.abs(change) < 1) return null;
    return change > 0 ? 'up' : 'down';
  };

  const getStatusColor = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    return config ? config.color : 'bg-gray-500';
  };

  const getStatusLabel = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    return config ? config.label : status;
  };

  const getStatusIcon = (status: string) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
    const IconComponent = config ? config.icon : Wifi;
    return IconComponent;
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getRefreshIntervalText = () => {
    return refreshInterval < 60 
      ? `${refreshInterval}s` 
      : `${Math.floor(refreshInterval / 60)}m ${refreshInterval % 60}s`;
  };

  const calculateOverallHealth = () => {
    const total = connections.length;
    const healthy = connections.filter(c => c.status === 'healthy').length;
    const warning = connections.filter(c => c.status === 'warning').length;
    const critical = connections.filter(c => c.status === 'critical').length;
    const offline = connections.filter(c => c.status === 'offline').length;

    return { total, healthy, warning, critical, offline };
  };

  const overallHealth = calculateOverallHealth();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Connection Health Monitor</h2>
          <p className="text-muted-foreground">
            Real-time monitoring of your data source connections
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            Auto-refresh: {getRefreshIntervalText()}
          </Badge>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={refreshHealthChecks}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh All
          </Button>
        </div>
      </div>

      {/* Health Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Connections</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallHealth.total}</div>
            <p className="text-xs text-muted-foreground">
              {overallHealth.healthy} healthy, {overallHealth.warning + overallHealth.critical + overallHealth.offline} issues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(connections.reduce((acc, conn) => acc + conn.responseTime, 0) / connections.length || 0)}ms
            </div>
            <p className="text-xs text-muted-foreground">
              Across all active connections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Uptime</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatUptime(connections.reduce((acc, conn) => acc + conn.uptime, 0) / connections.length || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(connections.reduce((acc, conn) => acc + conn.errorRate, 0) / connections.length || 0).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall system health
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Connection Status Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {connections.map((connection) => {
          const StatusIcon = getStatusIcon(connection.status);
          const statusConfig = STATUS_CONFIG[connection.status];
          
          return (
            <Card 
              key={connection.id}
              className={`cursor-pointer transition-colors ${
                selectedConnection === connection.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedConnection(
                selectedConnection === connection.id ? null : connection.id
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{connection.name}</CardTitle>
                  <StatusIcon className={`h-5 w-5 ${statusConfig.textColor}`} />
                </div>
                <CardDescription className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {connection.type}
                  </Badge>
                  <Badge className={`text-xs ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                    {getStatusLabel(connection.status)}
                  </Badge>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Response Time */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Response Time</span>
                    <span className="font-medium">{formatResponseTime(connection.responseTime)}</span>
                  </div>
                  <Progress 
                    value={Math.min((300 - connection.responseTime) / 300 * 100, 100)} 
                    className="h-2"
                  />
                </div>

                {/* Uptime */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Uptime</span>
                    <span className="font-medium">{formatUptime(connection.uptime)}</span>
                  </div>
                  <Progress value={connection.uptime} className="h-2" />
                </div>

                {/* Error Rate */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Error Rate</span>
                    <span className="font-medium">{connection.errorRate.toFixed(1)}%</span>
                  </div>
                  <Progress 
                    value={Math.max(100 - connection.errorRate, 0)} 
                    className={`h-2 ${connection.errorRate > 5 ? 'bg-red-500' : connection.errorRate > 2 ? 'bg-yellow-500' : 'bg-green-500'}`}
                  />
                </div>

                {/* Last Check */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Last Check</span>
                  <span>{formatTimestamp(connection.lastCheck)}</span>
                </div>

                {/* Expanded Details */}
                {selectedConnection === connection.id && (
                  <div className="mt-4 pt-4 border-t space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-muted-foreground">Query Count</span>
                        <div className="font-medium">{connection.metrics.queryCount.toLocaleString()}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Throughput</span>
                        <div className="font-medium">{connection.metrics.throughput.toFixed(1)}/min</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Connections</span>
                        <div className="font-medium">{connection.metrics.connectionCount}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Memory</span>
                        <div className="font-medium">{connection.metrics.memoryUsage.toFixed(1)}%</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Performance Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Performance Trends (24h)
          </CardTitle>
          <CardDescription>
            Response time and throughput trends across all connections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Response Time Chart */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Response Time Trend</h4>
              <div className="space-y-2">
                {performanceTrends.slice(-8).map((trend, index) => (
                  <div key={index} className="flex items-center space-x-2 text-xs">
                    <div className="w-16 text-muted-foreground">
                      {new Date(trend.timestamp).toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                    <div className="flex-1 flex items-center space-x-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(trend.responseTime / 4, 100)}%` }}
                        />
                      </div>
                      <span className="font-medium w-12">{trend.responseTime}ms</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Throughput Chart */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Throughput Trend</h4>
              <div className="space-y-2">
                {performanceTrends.slice(-8).map((trend, index) => (
                  <div key={index} className="flex items-center space-x-2 text-xs">
                    <div className="w-16 text-muted-foreground">
                      {new Date(trend.timestamp).toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                    <div className="flex-1 flex items-center space-x-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${Math.min(trend.throughput, 100)}%` }}
                        />
                      </div>
                      <span className="font-medium w-12">{trend.throughput}/min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Status Table */}
      <Card>
        <CardHeader>
          <CardTitle>Connection Status Details</CardTitle>
          <CardDescription>
            Comprehensive view of all connection health metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Connection</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Response Time</TableHead>
                  <TableHead>Uptime</TableHead>
                  <TableHead>Error Rate</TableHead>
                  <TableHead>Queries</TableHead>
                  <TableHead>Throughput</TableHead>
                  <TableHead>Last Check</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {connections.map((connection) => {
                  const StatusIcon = getStatusIcon(connection.status);
                  const statusConfig = STATUS_CONFIG[connection.status];
                  
                  return (
                    <TableRow key={connection.id}>
                      <TableCell className="font-medium">
                        <div className="space-y-1">
                          <div>{connection.name}</div>
                          <Badge variant="outline" className="text-xs">
                            {connection.type}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <StatusIcon className={`h-4 w-4 ${statusConfig.textColor}`} />
                          <Badge className={`${statusConfig.bgColor} ${statusConfig.textColor}`}>
                            {getStatusLabel(connection.status)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{formatResponseTime(connection.responseTime)}</div>
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-blue-500 h-1 rounded-full"
                              style={{ width: `${Math.min((500 - connection.responseTime) / 5, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{formatUptime(connection.uptime)}</div>
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-green-500 h-1 rounded-full"
                              style={{ width: `${connection.uptime}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{connection.errorRate.toFixed(1)}%</div>
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div 
                              className={`h-1 rounded-full ${
                                connection.errorRate > 5 ? 'bg-red-500' : 
                                connection.errorRate > 2 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(connection.errorRate * 10, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{connection.metrics.queryCount.toLocaleString()}</TableCell>
                      <TableCell>{connection.metrics.throughput.toFixed(1)}/min</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatTimestamp(connection.lastCheck)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}