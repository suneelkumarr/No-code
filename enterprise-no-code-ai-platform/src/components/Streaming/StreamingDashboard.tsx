import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Play, 
  Pause, 
  Settings, 
  Activity, 
  Database, 
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Network
} from 'lucide-react';
import { StreamingManager } from './StreamingManager';
import { QueueMonitor } from './QueueMonitor';
import { AnalyticsWindow } from './AnalyticsWindow';
import { MetricsPanel } from './MetricsPanel';
import { RealTimeChart } from './RealTimeChart';

interface StreamingMetrics {
  active_subscriptions: number;
  active_connections: number;
  queue_count: number;
  total_messages_processed: number;
  error_rate: number;
  average_latency: number;
  throughput: number;
  backpressure_events: number;
}

interface QueueStats {
  queue_id: string;
  queue_name: string;
  waiting_jobs: number;
  active_jobs: number;
  completed_jobs: number;
  error_rate: number;
}

export const StreamingDashboard: React.FC = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [metrics, setMetrics] = useState<StreamingMetrics | null>(null);
  const [queueStats, setQueueStats] = useState<QueueStats[]>([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [refreshInterval, setRefreshInterval] = useState(5000);

  const fetchMetrics = useCallback(async () => {
    try {
      const response = await fetch('/api/streaming/metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  }, []);

  const fetchQueueStats = useCallback(async () => {
    try {
      const response = await fetch('/api/streaming/queues/stats');
      const data = await response.json();
      setQueueStats(data);
    } catch (error) {
      console.error('Failed to fetch queue stats:', error);
    }
  }, []);

  useEffect(() => {
    if (isStreaming) {
      fetchMetrics();
      fetchQueueStats();
      
      const interval = setInterval(() => {
        fetchMetrics();
        fetchQueueStats();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [isStreaming, fetchMetrics, fetchQueueStats, refreshInterval]);

  const handleStartStreaming = async () => {
    try {
      await fetch('/api/streaming/start', { method: 'POST' });
      setIsStreaming(true);
    } catch (error) {
      console.error('Failed to start streaming:', error);
    }
  };

  const handleStopStreaming = async () => {
    try {
      await fetch('/api/streaming/stop', { method: 'POST' });
      setIsStreaming(false);
    } catch (error) {
      console.error('Failed to stop streaming:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Real-Time Streaming</h1>
          <p className="text-muted-foreground">
            Monitor and manage real-time data streaming infrastructure
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={isStreaming ? "destructive" : "default"}
            onClick={isStreaming ? handleStopStreaming : handleStartStreaming}
            className="flex items-center space-x-2"
          >
            {isStreaming ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isStreaming ? 'Stop Streaming' : 'Start Streaming'}</span>
          </Button>
          <Button variant="outline" onClick={() => setSelectedTab('settings')}>
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Network className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.active_subscriptions || 0}</div>
            <p className="text-xs text-muted-foreground">
              {metrics?.active_connections || 0} active connections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Processed</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.total_messages_processed?.toLocaleString() || 0}</div>
            <div className="flex items-center space-x-2 mt-1">
              <Badge variant="outline" className="text-xs">
                {metrics?.throughput?.toFixed(1) || 0}/s
              </Badge>
              <span className="text-xs text-muted-foreground">throughput</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((metrics?.error_rate || 0) * 100).toFixed(2)}%
            </div>
            <Progress 
              value={(metrics?.error_rate || 0) * 100} 
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Latency</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.average_latency?.toFixed(1) || 0}ms</div>
            <p className="text-xs text-muted-foreground">
              Average processing time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="queues">Message Queues</TabsTrigger>
          <TabsTrigger value="analytics">Analytics Windows</TabsTrigger>
          <TabsTrigger value="metrics">Detailed Metrics</TabsTrigger>
          <TabsTrigger value="manager">Stream Manager</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Processing</CardTitle>
                <CardDescription>
                  Live data processing metrics and throughput
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RealTimeChart />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Queue Status</CardTitle>
                <CardDescription>
                  Current status of all message queues
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {queueStats.map((queue) => (
                  <div key={queue.queue_id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Database className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{queue.queue_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {queue.active_jobs} active, {queue.waiting_jobs} waiting
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={queue.error_rate > 0.05 ? "destructive" : "secondary"}
                        className="text-xs"
                      >
                        {(queue.error_rate * 100).toFixed(1)}% error
                      </Badge>
                      {getStatusIcon(queue.error_rate > 0.05 ? 'error' : 'healthy')}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="queues">
          <QueueMonitor />
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsWindow />
        </TabsContent>

        <TabsContent value="metrics">
          <MetricsPanel />
        </TabsContent>

        <TabsContent value="manager">
          <StreamingManager />
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Streaming Settings</CardTitle>
              <CardDescription>
                Configure global streaming parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Refresh Interval (seconds)</label>
                <select 
                  value={refreshInterval / 1000}
                  onChange={(e) => setRefreshInterval(parseInt(e.target.value) * 1000)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value={1}>1 second</option>
                  <option value={5}>5 seconds</option>
                  <option value={10}>10 seconds</option>
                  <option value={30}>30 seconds</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Default Protocol</label>
                <select className="w-full px-3 py-2 border rounded-md">
                  <option value="websocket">WebSocket</option>
                  <option value="sse">Server-Sent Events</option>
                  <option value="http-stream">HTTP Streaming</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Max Concurrent Connections</label>
                <input 
                  type="number" 
                  defaultValue={1000}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>

              <Button className="w-full">Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StreamingDashboard;