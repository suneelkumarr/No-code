import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Users, 
  Download, 
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Filter,
  Eye,
  Target,
  Activity,
  Zap
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface WorkflowAnalyticsProps {
  workflowId: string;
  className?: string;
}

// Sample analytics data
const SAMPLE_ANALYTICS = {
  overview: {
    totalExecutions: 1247,
    successfulExecutions: 1156,
    failedExecutions: 91,
    averageDuration: 142.5,
    successRate: 0.927,
    totalUsers: 45,
    dailyExecutions: 89,
    weeklyGrowth: 0.12
  },
  timeSeriesData: [
    { date: '2024-01-01', executions: 45, success: 42, failure: 3, avgDuration: 135 },
    { date: '2024-01-02', executions: 52, success: 48, failure: 4, avgDuration: 128 },
    { date: '2024-01-03', executions: 48, success: 45, failure: 3, avgDuration: 142 },
    { date: '2024-01-04', executions: 61, success: 58, failure: 3, avgDuration: 138 },
    { date: '2024-01-05', executions: 55, success: 51, failure: 4, avgDuration: 145 },
    { date: '2024-01-06', executions: 67, success: 63, failure: 4, avgDuration: 140 },
    { date: '2024-01-07', executions: 58, success: 54, failure: 4, avgDuration: 152 }
  ],
  nodeUsage: [
    { nodeName: 'HTTP Request', nodeType: 'api', category: 'api', usageCount: 892, avgDuration: 2.3, errorRate: 0.05 },
    { nodeName: 'Database Query', nodeType: 'database', category: 'database', usageCount: 634, avgDuration: 0.8, errorRate: 0.02 },
    { nodeName: 'Send Email', nodeType: 'communication', category: 'communication', usageCount: 456, avgDuration: 1.2, errorRate: 0.08 },
    { nodeName: 'Condition', nodeType: 'logic', category: 'logic', usageCount: 378, avgDuration: 0.1, errorRate: 0.01 },
    { nodeName: 'Webhook Trigger', nodeType: 'trigger', category: 'trigger', usageCount: 234, avgDuration: 0.05, errorRate: 0.0 }
  ],
  performanceMetrics: {
    peakExecutionTime: '2024-01-06T14:30:00Z',
    peakDuration: 234.5,
    slowestNode: 'Image Processing',
    fastestNode: 'Condition Check',
    mostErrorProneNode: 'External API Call',
    totalCpuTime: 1247.6,
    totalMemoryUsage: 234.7
  },
  triggerTypes: [
    { type: 'webhook', count: 567, percentage: 0.455 },
    { type: 'manual', count: 345, percentage: 0.277 },
    { type: 'cron', count: 234, percentage: 0.188 },
    { type: 'event', count: 101, percentage: 0.081 }
  ]
};

export const WorkflowAnalytics: React.FC<WorkflowAnalyticsProps> = ({
  workflowId,
  className
}) => {
  const [analytics, setAnalytics] = useState(SAMPLE_ANALYTICS);
  const [timeRange, setTimeRange] = useState('7d');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const exportData = () => {
    const data = {
      workflowId,
      timeRange,
      analytics,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow_${workflowId}_analytics_${timeRange}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  };

  const formatPercentage = (value: number) => {
    return `${Math.round(value * 100)}%`;
  };

  return (
    <div className={cn("space-y-6 p-4 bg-white", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Analytics</h2>
          <p className="text-sm text-gray-600">Performance metrics and insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            disabled={isLoading}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="nodes">Node Analysis</TabsTrigger>
          <TabsTrigger value="triggers">Trigger Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Activity className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Executions</p>
                    <p className="text-xl font-semibold">{analytics.overview.totalExecutions}</p>
                    <p className="text-xs text-green-600">
                      +{formatPercentage(analytics.overview.weeklyGrowth)} this week
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Success Rate</p>
                    <p className="text-xl font-semibold">
                      {formatPercentage(analytics.overview.successRate)}
                    </p>
                    <Progress value={analytics.overview.successRate * 100} className="h-1 mt-1" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Clock className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avg Duration</p>
                    <p className="text-xl font-semibold">
                      {formatDuration(analytics.overview.averageDuration)}
                    </p>
                    <p className="text-xs text-gray-500">per execution</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Users className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Active Users</p>
                    <p className="text-xl font-semibold">{analytics.overview.totalUsers}</p>
                    <p className="text-xs text-gray-500">this period</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Execution Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Execution Trends</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.timeSeriesData.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium">
                        {new Date(day.date).toLocaleDateString()}
                      </div>
                      <Badge variant="outline">{day.executions} executions</Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span>{day.success}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <XCircle className="h-3 w-3 text-red-500" />
                        <span>{day.failure}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-gray-500">
                        <Clock className="h-3 w-3" />
                        <span>{formatDuration(day.avgDuration)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Daily Average</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {analytics.overview.dailyExecutions}
                  </div>
                  <p className="text-sm text-gray-600">executions per day</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Peak Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {analytics.performanceMetrics.peakDuration}s
                  </div>
                  <p className="text-sm text-gray-600">longest execution</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Error Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600 mb-2">
                    {formatPercentage(1 - analytics.overview.successRate)}
                  </div>
                  <p className="text-sm text-gray-600">of all executions</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total CPU Time</span>
                  <span className="text-sm">{analytics.performanceMetrics.totalCpuTime}ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Memory Usage</span>
                  <span className="text-sm">{analytics.performanceMetrics.totalMemoryUsage}MB</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Peak Duration</span>
                  <span className="text-sm">{analytics.performanceMetrics.peakDuration}s</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Peak Time</span>
                  <span className="text-sm">
                    {new Date(analytics.performanceMetrics.peakExecutionTime).toLocaleTimeString()}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Node Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Fastest Node</span>
                  <Badge variant="outline">{analytics.performanceMetrics.fastestNode}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Slowest Node</span>
                  <Badge variant="outline">{analytics.performanceMetrics.slowestNode}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Most Error-Prone</span>
                  <Badge variant="destructive">{analytics.performanceMetrics.mostErrorProneNode}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                  <p>Performance chart visualization</p>
                  <p className="text-sm">Chart.js or similar integration needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="nodes" className="space-y-6">
          {/* Node Usage Analysis */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Node Usage Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.nodeUsage.map((node, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{node.nodeName}</h4>
                        <p className="text-sm text-gray-600">{node.category} • {node.nodeType}</p>
                      </div>
                      <Badge variant="outline">{node.usageCount} uses</Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Duration</p>
                        <p className="font-medium">{formatDuration(node.avgDuration)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Error Rate</p>
                        <p className={cn(
                          "font-medium",
                          node.errorRate > 0.05 ? "text-red-600" : 
                          node.errorRate > 0.02 ? "text-yellow-600" : "text-green-600"
                        )}>
                          {formatPercentage(node.errorRate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Reliability</p>
                        <p className="font-medium">
                          {formatPercentage(1 - node.errorRate)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>Usage Frequency</span>
                        <span>{node.usageCount} times</span>
                      </div>
                      <Progress 
                        value={(node.usageCount / Math.max(...analytics.nodeUsage.map(n => n.usageCount))) * 100} 
                        className="h-1" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="triggers" className="space-y-6">
          {/* Trigger Type Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Trigger Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analytics.triggerTypes.map((trigger, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{trigger.type}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{trigger.count}</span>
                        <Badge variant="outline">{formatPercentage(trigger.percentage)}</Badge>
                      </div>
                    </div>
                    <Progress value={trigger.percentage * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trigger Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 border rounded-lg">
                  <Zap className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                  <h4 className="font-medium">Most Used Trigger</h4>
                  <p className="text-2xl font-bold text-blue-600">Webhook</p>
                  <p className="text-sm text-gray-600">567 executions</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Fastest Trigger</span>
                    <Badge variant="outline">Manual</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Most Reliable</span>
                    <Badge variant="outline">Cron</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Highest Volume</span>
                    <Badge variant="outline">Webhook</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trigger Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Trigger Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <Calendar className="h-8 w-8 mx-auto mb-2" />
                  <p>Trigger timeline visualization</p>
                  <p className="text-sm">Calendar heatmap integration needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};