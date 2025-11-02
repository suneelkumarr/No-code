import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  Activity,
  Users,
  Database,
  Globe,
  Settings,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Download,
  RefreshCw,
  Calendar,
  Clock,
  Monitor
} from 'lucide-react';
import { TenantUsage, TenantAnalytics } from '../../types/multiTenant';

interface TenantUsageAnalyticsProps {
  tenantId: string;
  tenantName?: string;
}

const TenantUsageAnalytics: React.FC<TenantUsageAnalyticsProps> = ({ tenantId, tenantName = 'Tenant' }) => {
  const [loading, setLoading] = useState(true);
  const [usage, setUsage] = useState<TenantUsage | null>(null);
  const [analytics, setAnalytics] = useState<TenantAnalytics | null>(null);
  const [dateRange, setDateRange] = useState('30d');
  const [refreshInterval, setRefreshInterval] = useState(0);

  useEffect(() => {
    loadAnalyticsData();
    
    if (refreshInterval > 0) {
      const interval = setInterval(loadAnalyticsData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [tenantId, dateRange, refreshInterval]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      // In a real implementation, this would call the API
      // const [usageResponse, analyticsResponse] = await Promise.all([
      //   multiTenantAPI.getTenantUsage(tenantId, dateRange),
      //   multiTenantAPI.getTenantAnalytics(tenantId, dateRange)
      // ]);
      // setUsage(usageResponse.data);
      // setAnalytics(analyticsResponse.data);

      // Mock data for demonstration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUsage({
        tenantId,
        timestamp: new Date(),
        storage: {
          current: 45.2,
          limit: 100,
          percentage: 45.2,
          trend: 'increasing'
        },
        apiCalls: {
          current: 12450,
          limit: 50000,
          percentage: 24.9,
          trend: 'increasing'
        },
        users: {
          current: 127,
          limit: 200,
          percentage: 63.5,
          trend: 'stable'
        },
        billing: {
          amount: 299,
          currency: 'USD',
          period: 'monthly',
          lastCharge: new Date()
        }
      });

      setAnalytics({
        tenantId,
        period: dateRange,
        metrics: {
          activeUsers: 127,
          apiUsage: 12450,
          storageUsed: 45.2,
          workflows: 23,
          models: 8,
          revenue: 299
        },
        trends: {
          users: [120, 125, 127, 130, 127, 135, 127],
          apiCalls: [10000, 11000, 11500, 12000, 12450, 12800, 12450],
          storage: [40, 42, 43, 44, 45, 46, 45.2],
          revenue: [299, 299, 299, 299, 299, 299, 299]
        },
        growth: {
          userGrowth: 5.8,
          usageGrowth: 12.5,
          revenueGrowth: 0
        }
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    // In a real implementation, this would trigger a download
    const data = {
      tenantId,
      dateRange,
      usage,
      analytics,
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tenant-${tenantId}-analytics-${dateRange}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getUsageColor = (percentage: number): string => {
    if (percentage >= 90) return '#ef4444'; // Red
    if (percentage >= 75) return '#f59e0b'; // Orange
    if (percentage >= 50) return '#3b82f6'; // Blue
    return '#10b981'; // Green
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'decreasing':
        return <TrendingDown className="h-4 w-4 text-green-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const prepareChartData = () => {
    if (!analytics?.trends) return [];

    const dates = ['7d ago', '6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Today'];
    
    return dates.map((date, index) => ({
      date,
      users: analytics.trends.users[index] || 0,
      apiCalls: analytics.trends.apiCalls[index] || 0,
      storage: analytics.trends.storage[index] || 0,
      revenue: analytics.trends.revenue[index] || 0
    }));
  };

  const pieChartData = [
    { name: 'Used', value: usage?.storage.current || 0, color: '#3b82f6' },
    { name: 'Available', value: (usage?.storage.limit || 100) - (usage?.storage.current || 0), color: '#e5e7eb' }
  ];

  if (loading && !usage) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usage Analytics</h1>
          <p className="text-gray-600">{tenantName} • Last {dateRange}</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Select value={refreshInterval.toString()} onValueChange={(value) => setRefreshInterval(parseInt(value))}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Manual</SelectItem>
              <SelectItem value="30000">30 seconds</SelectItem>
              <SelectItem value="60000">1 minute</SelectItem>
              <SelectItem value="300000">5 minutes</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={loadAnalyticsData} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Usage</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usage?.storage.current.toFixed(1)} GB</div>
            <div className="flex items-center space-x-2 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full" 
                  style={{ 
                    width: `${usage?.storage.percentage}%`,
                    backgroundColor: getUsageColor(usage?.storage.percentage || 0)
                  }}
                />
              </div>
              {getTrendIcon(usage?.storage.trend || 'stable')}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {usage?.storage.percentage.toFixed(1)}% of {usage?.storage.limit} GB
            </p>
            {usage && usage.storage.percentage >= 90 && (
              <div className="flex items-center mt-2 text-red-600">
                <AlertTriangle className="h-3 w-3 mr-1" />
                <span className="text-xs">Near limit</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Calls</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usage?.apiCalls.current.toLocaleString()}</div>
            <div className="flex items-center space-x-2 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full" 
                  style={{ 
                    width: `${usage?.apiCalls.percentage}%`,
                    backgroundColor: getUsageColor(usage?.apiCalls.percentage || 0)
                  }}
                />
              </div>
              {getTrendIcon(usage?.apiCalls.trend || 'stable')}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {usage?.apiCalls.percentage.toFixed(1)}% of {usage?.apiCalls.limit.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usage?.users.current}</div>
            <div className="flex items-center space-x-2 mt-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full" 
                  style={{ 
                    width: `${usage?.users.percentage}%`,
                    backgroundColor: getUsageColor(usage?.users.percentage || 0)
                  }}
                />
              </div>
              {getTrendIcon(usage?.users.trend || 'stable')}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {usage?.users.percentage.toFixed(1)}% of {usage?.users.limit} users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${usage?.billing.amount}</div>
            <div className="flex items-center space-x-2 mt-2">
              <Badge variant="secondary">USD</Badge>
              <span className="text-xs text-muted-foreground">Monthly</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Last charge: {usage?.billing.lastCharge.toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Growth Metrics */}
      {analytics?.growth && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">User Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">{analytics.growth.userGrowth.toFixed(1)}%</span>
                {analytics.growth.userGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">vs previous period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Usage Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">{analytics.growth.usageGrowth.toFixed(1)}%</span>
                {analytics.growth.usageGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">vs previous period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Revenue Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">{analytics.growth.revenueGrowth.toFixed(1)}%</span>
                {analytics.growth.revenueGrowth >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">vs previous period</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>User Activity Trend</CardTitle>
                <CardDescription>Active users over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={prepareChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="users" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>API Usage Trend</CardTitle>
                <CardDescription>API calls over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={prepareChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="apiCalls" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Storage Growth</CardTitle>
              <CardDescription>Storage usage growth over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={prepareChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="storage" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Storage Distribution</CardTitle>
                <CardDescription>Used vs available storage</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Distribution</CardTitle>
                <CardDescription>Breakdown by resource type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[
                    { name: 'Storage', value: usage?.storage.percentage || 0 },
                    { name: 'API Calls', value: usage?.apiCalls.percentage || 0 },
                    { name: 'Users', value: usage?.users.percentage || 0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Peak Usage Hours</CardTitle>
                <CardDescription>API calls by hour of day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { hour: '9:00 AM', calls: 2450, percentage: 95 },
                    { hour: '10:00 AM', calls: 2380, percentage: 92 },
                    { hour: '11:00 AM', calls: 2100, percentage: 81 },
                    { hour: '2:00 PM', calls: 1950, percentage: 76 },
                    { hour: '3:00 PM', calls: 1800, percentage: 70 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-medium">{item.hour}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{item.calls.toLocaleString()}</span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-blue-600" 
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Summary</CardTitle>
                <CardDescription>Current resource status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Workflows</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">23 / 50</span>
                      <Badge variant="outline">46%</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Models</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">8 / 20</span>
                      <Badge variant="outline">40%</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Custom Domains</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">2 / 5</span>
                      <Badge variant="outline">40%</Badge>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Data Retention</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">180 / 365 days</span>
                      <Badge variant="outline">49%</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TenantUsageAnalytics;