import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  Zap,
  Target,
  Globe,
  Users,
  Database,
  Download
} from 'lucide-react';

const AnalyticsDashboard: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('executions');

  const mockAnalyticsData = {
    summary: {
      totalExecutions: 1247,
      successRate: 94.2,
      avgExecutionTime: 1.8,
      totalDataProcessed: 2.4,
      activeConnections: 23,
      topConnections: [
        { name: 'Salesforce Lead Sync', executions: 342, successRate: 98.5 },
        { name: 'Google Sheets Backup', executions: 289, successRate: 96.2 },
        { name: 'Slack Notifications', executions: 198, successRate: 99.1 },
        { name: 'Email Campaign Manager', executions: 156, successRate: 92.3 },
        { name: 'Team Dashboard Sync', executions: 134, successRate: 94.8 }
      ]
    },
    executionsByDay: [
      { date: '2024-01-26', executions: 156, success: 148, failed: 8 },
      { date: '2024-01-27', executions: 178, success: 169, failed: 9 },
      { date: '2024-01-28', executions: 142, success: 134, failed: 8 },
      { date: '2024-01-29', executions: 167, success: 159, failed: 8 },
      { date: '2024-01-30', executions: 189, success: 179, failed: 10 },
      { date: '2024-01-31', executions: 203, success: 192, failed: 11 },
      { date: '2024-02-01', executions: 212, success: 198, failed: 14 }
    ],
    executionTimeByService: [
      { service: 'Salesforce', avgTime: 1.2, totalExecutions: 342 },
      { service: 'Google Sheets', avgTime: 2.1, totalExecutions: 289 },
      { service: 'Slack', avgTime: 0.8, totalExecutions: 198 },
      { service: 'Mailchimp', avgTime: 3.2, totalExecutions: 156 },
      { service: 'HubSpot', avgTime: 2.8, totalExecutions: 134 }
    ],
    errorAnalysis: [
      { type: 'Connection Timeout', count: 23, percentage: 41.1 },
      { type: 'Rate Limit Exceeded', count: 15, percentage: 26.8 },
      { type: 'Authentication Failed', count: 8, percentage: 14.3 },
      { type: 'Data Validation Error', count: 6, percentage: 10.7 },
      { type: 'Server Error', count: 4, percentage: 7.1 }
    ],
    performanceMetrics: {
      peakExecutionTime: '2024-02-01T14:30:00Z',
      slowestConnection: 'Email Campaign Manager (5.2s)',
      fastestConnection: 'Slack Notifications (0.3s)',
      mostActiveHour: '14:00 - 15:00',
      avgDailyExecutions: 178
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [dateRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    setTimeout(() => {
      setAnalyticsData(mockAnalyticsData);
      setLoading(false);
    }, 1000);
  };

  const formatBytes = (bytes: number) => {
    const gb = bytes;
    return `${gb.toFixed(1)} GB`;
  };

  const formatSeconds = (seconds: number) => {
    if (seconds < 1) return `${(seconds * 1000).toFixed(0)}ms`;
    return `${seconds.toFixed(1)}s`;
  };

  const getSuccessRateColor = (rate: number) => {
    if (rate >= 95) return 'text-green-600';
    if (rate >= 90) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Integration Analytics</CardTitle>
              <CardDescription className="text-lg">
                Comprehensive insights into your integration performance and usage
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Select value={dateRange} onValueChange={setDateRange}>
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
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button onClick={loadAnalytics}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{analyticsData.summary.totalExecutions.toLocaleString()}</p>
                <p className="text-sm text-gray-600">Total Executions</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+12% from last week</span>
                </div>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-2xl font-bold ${getSuccessRateColor(analyticsData.summary.successRate)}`}>
                  {analyticsData.summary.successRate}%
                </p>
                <p className="text-sm text-gray-600">Success Rate</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+2.1% improvement</span>
                </div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{formatSeconds(analyticsData.summary.avgExecutionTime)}</p>
                <p className="text-sm text-gray-600">Avg Execution Time</p>
                <div className="flex items-center mt-1">
                  <TrendingDown className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">-0.3s faster</span>
                </div>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{formatBytes(analyticsData.summary.totalDataProcessed)}</p>
                <p className="text-sm text-gray-600">Data Processed</p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                  <span className="text-xs text-green-600">+18% increase</span>
                </div>
              </div>
              <Database className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="errors">Error Analysis</TabsTrigger>
          <TabsTrigger value="connections">Top Connections</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Executions Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Executions Trend</CardTitle>
                <CardDescription>Daily execution count over the last 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.executionsByDay.map((day: any, index: number) => (
                    <div key={day.date} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-16 text-sm text-gray-600">
                          {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${(day.executions / 250) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium">{day.executions}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                          <span>{day.success}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <XCircle className="h-3 w-3 text-red-600" />
                          <span>{day.failed}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Highlights</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Peak Execution Time</p>
                    <p className="text-xs text-gray-600">
                      {new Date(analyticsData.performanceMetrics.peakExecutionTime).toLocaleString()}
                    </p>
                  </div>
                  <Clock className="h-4 w-4 text-orange-600" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Slowest Connection</p>
                    <p className="text-xs text-gray-600">{analyticsData.performanceMetrics.slowestConnection}</p>
                  </div>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Fastest Connection</p>
                    <p className="text-xs text-gray-600">{analyticsData.performanceMetrics.fastestConnection}</p>
                  </div>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Most Active Hour</p>
                    <p className="text-xs text-gray-600">{analyticsData.performanceMetrics.mostActiveHour}</p>
                  </div>
                  <Activity className="h-4 w-4 text-blue-600" />
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium">Avg Daily Executions</p>
                    <p className="text-xs text-gray-600">{analyticsData.performanceMetrics.avgDailyExecutions} per day</p>
                  </div>
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Execution Time by Service</CardTitle>
              <CardDescription>Average execution time and volume by service</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.executionTimeByService.map((service: any, index: number) => (
                  <div key={service.service} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{service.service}</p>
                        <p className="text-sm text-gray-600">{service.totalExecutions} executions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatSeconds(service.avgTime)}</p>
                      <p className="text-sm text-gray-600">avg time</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Error Analysis</CardTitle>
              <CardDescription>Breakdown of error types and frequencies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.errorAnalysis.map((error: any, index: number) => (
                  <div key={error.type} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <XCircle className="h-4 w-4 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium">{error.type}</p>
                        <p className="text-sm text-gray-600">{error.count} occurrences</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{error.percentage}%</p>
                      <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-red-600 h-2 rounded-full" 
                          style={{ width: `${error.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Connections</CardTitle>
              <CardDescription>Connections ranked by execution volume and success rate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.summary.topConnections.map((connection: any, index: number) => (
                  <div key={connection.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{connection.name}</p>
                        <p className="text-sm text-gray-600">{connection.executions} total executions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <Badge className={getSuccessRateColor(connection.successRate)}>
                          {connection.successRate}% success
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;