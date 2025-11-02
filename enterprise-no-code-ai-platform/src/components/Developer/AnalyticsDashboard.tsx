/**
 * Analytics Dashboard Component
 * Comprehensive analytics and insights for API usage
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Clock,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';

interface AnalyticsData {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  errorRate: number;
  bandwidthUsed: number;
  topEndpoints: Array<{
    endpoint: string;
    method: string;
    totalRequests: number;
    averageResponseTime: number;
    errorRate: number;
    lastUsed: Date;
  }>;
  errorBreakdown: Record<string, number>;
  usageByHour: number[];
  usageByDay: number[];
}

interface AnalyticsDashboardProps {
  developerAccountId: string;
}

const timeframes = [
  { value: '1h', label: 'Last Hour' },
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' }
];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ developerAccountId }) => {
  const [timeframe, setTimeframe] = useState('24h');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChart, setActiveChart] = useState('requests');

  useEffect(() => {
    loadAnalyticsData();
  }, [developerAccountId, timeframe]);

  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      // Mock data - in real implementation, fetch from API
      const mockData: AnalyticsData = {
        totalRequests: 17760,
        successfulRequests: 17425,
        failedRequests: 335,
        averageResponseTime: 142,
        errorRate: 1.89,
        bandwidthUsed: 2.4,
        topEndpoints: [
          {
            endpoint: '/api/v1/models',
            method: 'GET',
            totalRequests: 8420,
            averageResponseTime: 95,
            errorRate: 0.8,
            lastUsed: new Date()
          },
          {
            endpoint: '/api/v1/models/{id}/predict',
            method: 'POST',
            totalRequests: 6230,
            averageResponseTime: 234,
            errorRate: 2.1,
            lastUsed: new Date()
          },
          {
            endpoint: '/api/v1/models/{id}',
            method: 'GET',
            totalRequests: 3100,
            averageResponseTime: 78,
            errorRate: 0.5,
            lastUsed: new Date()
          }
        ],
        errorBreakdown: {
          '400': 150,
          '401': 45,
          '404': 85,
          '429': 25,
          '500': 30
        },
        usageByHour: [120, 98, 76, 45, 32, 28, 35, 67, 145, 234, 312, 398, 445, 523, 487, 412, 345, 278, 234, 198, 167, 145, 134, 123],
        usageByDay: [1200, 1450, 1320, 1678, 1890, 2100, 2345, 1987, 1654, 1432, 1876, 2100, 2345, 2567, 2234, 1987, 1765, 1543, 1432, 1654, 1876, 2100, 1987, 1765, 1543, 1432, 1654, 1876, 2100, 1987]
      };
      
      setTimeout(() => {
        setAnalyticsData(mockData);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      setIsLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatBytes = (bytes: number) => {
    if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
  };

  const getErrorRateColor = (rate: number) => {
    if (rate < 1) return 'text-green-600';
    if (rate < 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getResponseTimeColor = (time: number) => {
    if (time < 100) return 'text-green-600';
    if (time < 200) return 'text-yellow-600';
    return 'text-red-600';
  };

  const SimpleChart: React.FC<{ data: number[]; color?: string; height?: number }> = ({ 
    data, 
    color = 'rgb(59, 130, 246)', 
    height = 100 
  }) => {
    const max = Math.max(...data);
    return (
      <div className="flex items-end space-x-1" style={{ height }}>
        {data.map((value, index) => (
          <div
            key={index}
            className="bg-blue-500 rounded-t-sm transition-all duration-300 hover:bg-blue-600"
            style={{
              height: `${(value / max) * 100}%`,
              width: `${100 / data.length}%`,
              minHeight: '2px'
            }}
          />
        ))}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">API Analytics</h2>
          <p className="text-muted-foreground">
            Monitor your API usage, performance, and insights
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeframes.map((tf) => (
                <SelectItem key={tf.value} value={tf.value}>
                  {tf.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={loadAnalyticsData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analyticsData.totalRequests)}</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
              +12.5% from previous period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((analyticsData.successfulRequests / analyticsData.totalRequests) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(analyticsData.successfulRequests)} successful
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getErrorRateColor(analyticsData.errorRate)}`}>
              {analyticsData.errorRate.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {formatNumber(analyticsData.failedRequests)} errors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getResponseTimeColor(analyticsData.averageResponseTime)}`}>
              {analyticsData.averageResponseTime}ms
            </div>
            <p className="text-xs text-muted-foreground">
              {formatBytes(analyticsData.bandwidthUsed * 1024 * 1024)} bandwidth
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usage Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Usage Trends</CardTitle>
              <CardDescription>
                API request volume over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeChart} onValueChange={setActiveChart}>
                <TabsList className="mb-4">
                  <TabsTrigger value="requests">Requests</TabsTrigger>
                  <TabsTrigger value="responseTime">Response Time</TabsTrigger>
                  <TabsTrigger value="errors">Errors</TabsTrigger>
                </TabsList>
                
                <TabsContent value="requests">
                  <SimpleChart 
                    data={timeframe === '24h' ? analyticsData.usageByHour : analyticsData.usageByDay} 
                    color="rgb(59, 130, 246)"
                    height={200}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>{timeframe === '24h' ? '24 hours ago' : '30 days ago'}</span>
                    <span>Now</span>
                  </div>
                </TabsContent>
                
                <TabsContent value="responseTime">
                  <SimpleChart 
                    data={analyticsData.usageByHour.map(() => Math.random() * 300 + 50)}
                    color="rgb(34, 197, 94)"
                    height={200}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>24 hours ago</span>
                    <span>Now</span>
                  </div>
                </TabsContent>
                
                <TabsContent value="errors">
                  <SimpleChart 
                    data={analyticsData.usageByHour.map(() => Math.random() * 50)}
                    color="rgb(239, 68, 68)"
                    height={200}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>24 hours ago</span>
                    <span>Now</span>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Error Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Error Breakdown</CardTitle>
            <CardDescription>
              Distribution of error codes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(analyticsData.errorBreakdown).map(([statusCode, count]) => (
                <div key={statusCode} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={parseInt(statusCode) >= 500 ? 'destructive' : 'secondary'}
                    >
                      {statusCode}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{count}</span>
                    <span className="text-xs text-muted-foreground">
                      ({((count / analyticsData.failedRequests) * 100).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Endpoints */}
      <Card>
        <CardHeader>
          <CardTitle>Top Endpoints</CardTitle>
          <CardDescription>
            Most frequently accessed API endpoints
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyticsData.topEndpoints.map((endpoint, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-medium text-muted-foreground">
                    #{index + 1}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{endpoint.method}</Badge>
                      <code className="text-sm font-mono">{endpoint.endpoint}</code>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatNumber(endpoint.totalRequests)} requests
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="text-center">
                    <p className="font-medium">{endpoint.averageResponseTime}ms</p>
                    <p className="text-muted-foreground">Avg Time</p>
                  </div>
                  <div className="text-center">
                    <p className={`font-medium ${getErrorRateColor(endpoint.errorRate)}`}>
                      {endpoint.errorRate.toFixed(1)}%
                    </p>
                    <p className="text-muted-foreground">Error Rate</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">
                      {endpoint.lastUsed.toLocaleTimeString()}
                    </p>
                    <p className="text-muted-foreground">Last Used</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;
