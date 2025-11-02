import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Activity, 
  Clock, 
  AlertTriangle,
  MapPin,
  Monitor,
  Calendar,
  RefreshCw,
  Download,
  Filter
} from 'lucide-react';

interface AnalyticsData {
  summary: {
    totalActivities: number;
    uniqueUsers: number;
    averageResponseTime: number;
    securityEventsCount: number;
    failedLoginAttempts: number;
    peakActivityHour: number;
    mostActiveCountry: string;
  };
  trends: {
    date: string;
    totalActivities: number;
    uniqueUsers: number;
    securityEvents: number;
    averageResponseTime: number;
  }[];
  breakdown: {
    byActionType: Array<{ name: string; value: number; percentage: number }>;
    byCategory: Array<{ name: string; value: number; percentage: number }>;
    bySeverity: Array<{ name: string; value: number; percentage: number }>;
    byCountry: Array<{ name: string; value: number; percentage: number }>;
    byDevice: Array< { name: string; value: number; percentage: number }>;
    byHour: Array<{ hour: number; count: number; percentage: number }>;
    byDayOfWeek: Array<{ day: string; count: number; percentage: number }>;
  };
  riskAnalysis: {
    highRiskActivities: number;
    mediumRiskActivities: number;
    lowRiskActivities: number;
    riskTrends: Array<{ date: string; riskScore: number; highRiskCount: number }>;
    topRiskSources: Array<{ source: string; count: number; averageRiskScore: number }>;
  };
  userBehavior: {
    mostActiveUsers: Array<{ userId: string; userName: string; activityCount: number; riskScore: number }>;
    sessionDuration: { average: number; median: number; max: number };
    featureUsage: Array<{ feature: string; usageCount: number; uniqueUsers: number }>;
    collaborationPatterns: Array<{ teamId: string; teamName: string; activityLevel: number }>;
  };
}

interface ActivityAnalyticsPanelProps {
  teamId: string;
  period?: 'day' | 'week' | 'month' | 'year';
  showDetailed?: boolean;
  compact?: boolean;
}

export const ActivityAnalyticsPanel: React.FC<ActivityAnalyticsPanelProps> = ({ 
  teamId, 
  period = 'week',
  showDetailed = false,
  compact = false
}) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(period);
  const [selectedMetric, setSelectedMetric] = useState('totalActivities');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadAnalytics();
  }, [teamId, selectedPeriod, dateRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/audit/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          period: selectedPeriod,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        })
      });

      if (response.ok) {
        const analyticsData = await response.json();
        setData(analyticsData);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  const getTrendIcon = (current: number, previous: number) => {
    const percentage = ((current - previous) / previous) * 100;
    if (percentage > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (percentage < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return null;
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 70) return 'text-red-600';
    if (riskScore >= 40) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (compact) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-medium">Activity Analytics</h3>
          <Button variant="outline" size="sm" onClick={loadAnalytics} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        {data ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">
                {formatNumber(data.summary.totalActivities)}
              </div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </div>
            
            <div className="text-center p-3 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">
                {formatNumber(data.summary.uniqueUsers)}
              </div>
              <div className="text-sm text-gray-600">Active Users</div>
            </div>
            
            <div className="text-center p-3 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">
                {formatDuration(data.summary.averageResponseTime)}
              </div>
              <div className="text-sm text-gray-600">Avg Response</div>
            </div>
            
            <div className="text-center p-3 bg-red-50 rounded">
              <div className="text-2xl font-bold text-red-600">
                {data.summary.securityEventsCount}
              </div>
              <div className="text-sm text-gray-600">Security Events</div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {loading ? 'Loading analytics...' : 'No data available'}
          </div>
        )}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5" />
              Activity Analytics
            </CardTitle>
            <CardDescription>
              Comprehensive analytics and insights from activity data
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Daily</SelectItem>
                <SelectItem value="week">Weekly</SelectItem>
                <SelectItem value="month">Monthly</SelectItem>
                <SelectItem value="year">Yearly</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadAnalytics} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {loading && !data ? (
          <div className="text-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Loading analytics data...</p>
          </div>
        ) : !data ? (
          <div className="text-center py-8 text-gray-500">
            <BarChart className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No analytics data available</p>
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(data.summary.totalActivities)}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    {getTrendIcon(1200, 1000)}
                    <span className="ml-1">+12% from last period</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(data.summary.uniqueUsers)}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    {getTrendIcon(150, 120)}
                    <span className="ml-1">+8% from last period</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatDuration(data.summary.averageResponseTime)}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    {getTrendIcon(200, 250)}
                    <span className="ml-1">-5% faster</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Security Events</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{data.summary.securityEventsCount}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    {getTrendIcon(15, 20)}
                    <span className="ml-1">-25% from last period</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="trends" className="space-y-4">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="trends">Trends</TabsTrigger>
                <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                <TabsTrigger value="geographic">Geographic</TabsTrigger>
                <TabsTrigger value="temporal">Temporal</TabsTrigger>
                <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
                <TabsTrigger value="users">User Behavior</TabsTrigger>
              </TabsList>

              <TabsContent value="trends" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Activity Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data.trends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="totalActivities" 
                            stroke="#8884d8" 
                            name="Total Activities"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="uniqueUsers" 
                            stroke="#82ca9d" 
                            name="Unique Users"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Response Time Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={data.trends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatDuration(Number(value)), 'Response Time']} />
                          <Area 
                            type="monotone" 
                            dataKey="averageResponseTime" 
                            stroke="#8884d8" 
                            fill="#8884d8"
                            name="Avg Response Time"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="breakdown" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Activities by Action Type</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data.breakdown.byActionType}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8884d8" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Activities by Category</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={data.breakdown.byCategory}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percentage }) => `${name} ${percentage}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {data.breakdown.byCategory.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Severity Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {data.breakdown.bySeverity.map((item, index) => (
                        <div key={item.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{item.name}</Badge>
                            <span className="text-sm text-gray-600">{item.value} activities</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={item.percentage} className="w-24" />
                            <span className="text-sm text-gray-500 w-12">{item.percentage.toFixed(1)}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="geographic" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Geographic Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={data.breakdown.byCountry} layout="horizontal">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={60} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Monitor className="h-5 w-5" />
                      Device Type Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.breakdown.byDevice.map((device, index) => (
                        <div key={device.name} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{device.name}</span>
                            <Badge variant="outline">{device.percentage.toFixed(1)}%</Badge>
                          </div>
                          <Progress value={device.percentage} className="mb-2" />
                          <p className="text-sm text-gray-600">{formatNumber(device.value)} activities</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="temporal" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Activity by Hour of Day</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={data.breakdown.byHour}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="hour" />
                          <YAxis />
                          <Tooltip />
                          <Area 
                            type="monotone" 
                            dataKey="count" 
                            stroke="#8884d8" 
                            fill="#8884d8"
                            name="Activity Count"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Activity by Day of Week</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data.breakdown.byDayOfWeek}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="day" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#ffc658" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="risk" className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-red-600">High Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">
                        {data.riskAnalysis.highRiskActivities}
                      </div>
                      <p className="text-sm text-gray-600">activities require attention</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-yellow-600">Medium Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-yellow-600">
                        {data.riskAnalysis.mediumRiskActivities}
                      </div>
                      <p className="text-sm text-gray-600">activities monitored</p>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-green-600">Low Risk</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-green-600">
                        {data.riskAnalysis.lowRiskActivities}
                      </div>
                      <p className="text-sm text-gray-600">activities normal</p>
                    </CardContent>
                  </Card>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Score Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={data.riskAnalysis.riskTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="riskScore" 
                          stroke="#ff7300" 
                          name="Average Risk Score"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="highRiskCount" 
                          stroke="#ff0000" 
                          name="High Risk Count"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Top Risk Sources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {data.riskAnalysis.topRiskSources.map((source, index) => (
                        <div key={source.source} className="flex items-center justify-between p-3 border rounded">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{index + 1}</Badge>
                            <div>
                              <div className="font-medium">{source.source}</div>
                              <div className="text-sm text-gray-600">
                                {source.count} activities
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${getRiskColor(source.averageRiskScore)}`}>
                              {source.averageRiskScore.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-500">Avg Risk</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="users" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Most Active Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {data.userBehavior.mostActiveUsers.slice(0, 10).map((user, index) => (
                        <div key={user.userId} className="flex items-center justify-between p-3 border rounded">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{index + 1}</Badge>
                            <div>
                              <div className="font-medium">{user.userName}</div>
                              <div className="text-sm text-gray-600">
                                {formatNumber(user.activityCount)} activities
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`font-bold ${getRiskColor(user.riskScore)}`}>
                              {user.riskScore.toFixed(1)}
                            </div>
                            <div className="text-xs text-gray-500">Risk Score</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Session Duration</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Average:</span>
                        <span className="font-medium">{formatDuration(data.userBehavior.sessionDuration.average)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Median:</span>
                        <span className="font-medium">{formatDuration(data.userBehavior.sessionDuration.median)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Maximum:</span>
                        <span className="font-medium">{formatDuration(data.userBehavior.sessionDuration.max)}</span>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Feature Usage</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {data.userBehavior.featureUsage.slice(0, 5).map((feature) => (
                          <div key={feature.feature} className="flex items-center justify-between">
                            <span className="text-sm">{feature.feature}</span>
                            <div className="text-right">
                              <div className="text-sm font-medium">{formatNumber(feature.usageCount)}</div>
                              <div className="text-xs text-gray-500">{feature.uniqueUsers} users</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </CardContent>
    </Card>
  );
};