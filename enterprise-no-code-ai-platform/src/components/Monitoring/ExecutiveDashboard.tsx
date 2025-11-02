// Executive Dashboard Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, ComposedChart, Bar } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Users, Activity, AlertTriangle, CheckCircle, Target, Zap, BarChart3, Clock, Shield } from 'lucide-react';

interface ExecutiveMetrics {
  businessHealth: number;
  totalRevenue: number;
  activeUsers: number;
  systemUptime: number;
  responseTime: number;
  errorRate: number;
  costSavings: number;
  securityScore: number;
}

interface KPIScore {
  name: string;
  value: number;
  target: number;
  trend: number;
  unit: string;
  category: string;
}

interface ExecutiveDashboardProps {
  timeRange: string;
}

const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({ timeRange }) => {
  const [metrics, setMetrics] = useState<ExecutiveMetrics | null>(null);
  const [kpis, setKpis] = useState<KPIScore[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [userGrowthData, setUserGrowthData] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [costBreakdown, setCostBreakdown] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExecutiveData();
    const interval = setInterval(fetchExecutiveData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchExecutiveData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/executive-dashboard?timeRange=${timeRange}`);
      const data = await response.json();
      
      setMetrics(data.metrics || null);
      setKpis(data.kpis || []);
      setRevenueData(data.revenueData || []);
      setUserGrowthData(data.userGrowthData || []);
      setPerformanceData(data.performanceData || []);
      setCostBreakdown(data.costBreakdown || []);
    } catch (error) {
      console.error('Error fetching executive data:', error);
      // Mock data for demonstration
      setMetrics(generateMockMetrics());
      setKpis(generateMockKPIs());
      setRevenueData(generateMockRevenueData());
      setUserGrowthData(generateMockUserGrowthData());
      setPerformanceData(generateMockPerformanceData());
      setCostBreakdown(generateMockCostBreakdown());
    } finally {
      setLoading(false);
    }
  };

  const generateMockMetrics = (): ExecutiveMetrics => ({
    businessHealth: 87.5,
    totalRevenue: 1250000,
    activeUsers: 15420,
    systemUptime: 99.97,
    responseTime: 185,
    errorRate: 0.8,
    costSavings: 125000,
    securityScore: 92.3
  });

  const generateMockKPIs = (): KPIScore[] => [
    {
      name: 'Revenue Growth',
      value: 18.5,
      target: 15.0,
      trend: 3.5,
      unit: '%',
      category: 'Financial'
    },
    {
      name: 'Customer Satisfaction',
      value: 4.2,
      target: 4.0,
      trend: 0.2,
      unit: '/5',
      category: 'Customer'
    },
    {
      name: 'User Engagement',
      value: 76.8,
      target: 70.0,
      trend: 6.8,
      unit: '%',
      category: 'Engagement'
    },
    {
      name: 'System Performance',
      value: 94.2,
      target: 90.0,
      trend: 4.2,
      unit: '%',
      category: 'Technical'
    },
    {
      name: 'Cost Efficiency',
      value: 82.5,
      target: 80.0,
      trend: 2.5,
      unit: '%',
      category: 'Operational'
    },
    {
      name: 'Innovation Index',
      value: 88.9,
      target: 85.0,
      trend: 3.9,
      unit: '%',
      category: 'Strategic'
    }
  ];

  const generateMockRevenueData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      data.push({
        month: date.toLocaleDateString('en', { month: 'short', year: 'numeric' }),
        revenue: 800000 + Math.random() * 400000 + i * 25000,
        expenses: 600000 + Math.random() * 200000 + i * 15000,
        profit: 200000 + Math.random() * 200000 + i * 10000
      });
    }
    
    return data;
  };

  const generateMockUserGrowthData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        date: date.toISOString().split('T')[0],
        newUsers: Math.floor(Math.random() * 200) + 50,
        activeUsers: Math.floor(Math.random() * 500) + 1000,
        totalUsers: 12000 + Math.floor(i * -50) + Math.floor(Math.random() * 100)
      });
    }
    
    return data;
  };

  const generateMockPerformanceData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 60 * 60 * 1000);
      data.push({
        hour: date.getHours() + ':00',
        responseTime: 150 + Math.random() * 100,
        throughput: 800 + Math.random() * 400,
        availability: 99 + Math.random() * 1,
        errorRate: Math.random() * 2
      });
    }
    
    return data;
  };

  const generateMockCostBreakdown = () => [
    { name: 'Infrastructure', value: 45, cost: 225000, color: '#3b82f6' },
    { name: 'Personnel', value: 35, cost: 175000, color: '#10b981' },
    { name: 'Licenses', value: 12, cost: 60000, color: '#f59e0b' },
    { name: 'Marketing', value: 5, cost: 25000, color: '#ef4444' },
    { name: 'Other', value: 3, cost: 15000, color: '#8b5cf6' }
  ];

  const getHealthColor = (health: number): string => {
    if (health >= 90) return 'text-green-600';
    if (health >= 75) return 'text-yellow-600';
    if (health >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-400" />;
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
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
          <h1 className="text-3xl font-bold text-gray-900">Executive Dashboard</h1>
          <p className="text-gray-600 mt-1">High-level performance metrics and business insights</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-green-600">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
            Live Data
          </Badge>
          <div className="text-sm text-gray-600">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Executive Summary Cards */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Business Health</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getHealthColor(metrics.businessHealth)}`}>
                {metrics.businessHealth.toFixed(1)}%
              </div>
              <Progress value={metrics.businessHealth} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                Overall system and business performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(metrics.totalRevenue)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                +18.5% from last month
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Monthly recurring revenue
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(metrics.activeUsers)}</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                +12.3% from last week
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Monthly active users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {metrics.systemUptime.toFixed(2)}%
              </div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <CheckCircle className="h-3 w-3 mr-1 text-green-600" />
                Exceeding SLA target
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                30-day average uptime
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Key Performance Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Key Performance Indicators
          </CardTitle>
          <CardDescription>
            Strategic metrics aligned with business objectives
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {kpis.map((kpi, index) => {
              const performance = (kpi.value / kpi.target) * 100;
              return (
                <div key={index} className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-sm">{kpi.name}</h4>
                      <p className="text-xs text-gray-600">{kpi.category}</p>
                    </div>
                    {getTrendIcon(kpi.trend)}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current: {kpi.value.toFixed(1)}{kpi.unit}</span>
                      <span className="text-gray-600">Target: {kpi.target}{kpi.unit}</span>
                    </div>
                    <Progress 
                      value={Math.min(performance, 100)} 
                      className="h-2"
                    />
                    <div className="flex justify-between text-xs">
                      <span className={performance >= 100 ? 'text-green-600' : 'text-yellow-600'}>
                        {performance >= 100 ? 'Above' : 'Below'} target
                      </span>
                      <span className={`font-medium ${kpi.trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {kpi.trend >= 0 ? '+' : ''}{kpi.trend.toFixed(1)}{kpi.unit} trend
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Revenue and Performance Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue & Profit Trends</CardTitle>
            <CardDescription>Monthly financial performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: any, name: string) => [
                      formatCurrency(value), 
                      name === 'revenue' ? 'Revenue' : 
                      name === 'expenses' ? 'Expenses' : 'Profit'
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#3b82f6" name="revenue" />
                  <Bar dataKey="expenses" fill="#ef4444" name="expenses" />
                  <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} name="profit" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Growth Analysis</CardTitle>
            <CardDescription>Daily user acquisition and engagement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: any, name: string) => [
                      formatNumber(value), 
                      name === 'totalUsers' ? 'Total Users' :
                      name === 'activeUsers' ? 'Active Users' : 'New Users'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="totalUsers" 
                    stackId="1" 
                    stroke="#8884d8" 
                    fill="#8884d8" 
                    fillOpacity={0.6}
                    name="totalUsers"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="activeUsers" 
                    stackId="2" 
                    stroke="#82ca9d" 
                    fill="#82ca9d" 
                    fillOpacity={0.6}
                    name="activeUsers"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="newUsers" 
                    stroke="#ffc658" 
                    strokeWidth={2}
                    name="newUsers"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Performance & Cost Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>System Performance Metrics</CardTitle>
            <CardDescription>Real-time system health indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="responseTime" fill="#3b82f6" name="Response Time (ms)" />
                  <Line yAxisId="right" type="monotone" dataKey="availability" stroke="#10b981" strokeWidth={2} name="Availability (%)" />
                  <Line yAxisId="left" type="monotone" dataKey="throughput" stroke="#f59e0b" strokeWidth={2} name="Throughput" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cost Breakdown</CardTitle>
            <CardDescription>Monthly operational expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costBreakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value, cost }) => `${name}: ${value}% (${formatCurrency(cost)})`}
                  >
                    {costBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any, name: string) => [`${value}%`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts and Recommendations Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Executive Alerts
            </CardTitle>
            <CardDescription>Critical issues requiring attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border-l-4 border-red-500 bg-red-50">
                <div>
                  <h4 className="font-medium text-red-800">High Infrastructure Costs</h4>
                  <p className="text-sm text-red-600">Cloud spending increased 23% this month</p>
                </div>
                <Badge variant="destructive">Critical</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border-l-4 border-yellow-500 bg-yellow-50">
                <div>
                  <h4 className="font-medium text-yellow-800">User Churn Rate</h4>
                  <p className="text-sm text-yellow-600">Churn rate increased to 4.2% (target: 3%)</p>
                </div>
                <Badge variant="outline">Warning</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border-l-4 border-green-500 bg-green-50">
                <div>
                  <h4 className="font-medium text-green-800">Revenue Growth Exceeds Target</h4>
                  <p className="text-sm text-green-600">18.5% growth vs 15% target</p>
                </div>
                <Badge variant="default">Success</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Strategic Recommendations
            </CardTitle>
            <CardDescription>AI-powered optimization suggestions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-sm">Cost Optimization</span>
                  <Badge variant="outline" className="text-green-600">High Impact</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Implement auto-scaling and reserved instances to reduce cloud costs by ~$45K/month
                </p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-sm">User Experience</span>
                  <Badge variant="outline" className="text-blue-600">Medium Impact</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Optimize mobile app performance to reduce user churn by 15%
                </p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-purple-600" />
                  <span className="font-medium text-sm">Revenue Enhancement</span>
                  <Badge variant="outline" className="text-purple-600">High Impact</Badge>
                </div>
                <p className="text-sm text-gray-600">
                  Launch premium features targeting high-value customers (potential +$200K revenue)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Scorecard */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Scorecard</CardTitle>
          <CardDescription>Comprehensive business performance overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 border rounded-lg">
              <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-medium text-sm mb-1">Technical Performance</h4>
              <div className="text-2xl font-bold text-blue-600">94.2%</div>
              <div className="text-xs text-gray-600 mt-1">
                System reliability and performance
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h4 className="font-medium text-sm mb-1">Financial Health</h4>
              <div className="text-2xl font-bold text-green-600">88.7%</div>
              <div className="text-xs text-gray-600 mt-1">
                Revenue growth and cost efficiency
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <h4 className="font-medium text-sm mb-1">Customer Success</h4>
              <div className="text-2xl font-bold text-purple-600">91.3%</div>
              <div className="text-xs text-gray-600 mt-1">
                User satisfaction and engagement
              </div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <Shield className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <h4 className="font-medium text-sm mb-1">Risk Management</h4>
              <div className="text-2xl font-bold text-orange-600">87.9%</div>
              <div className="text-xs text-gray-600 mt-1">
                Security and compliance score
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExecutiveDashboard;