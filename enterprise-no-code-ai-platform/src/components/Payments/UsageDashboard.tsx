import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Activity, 
  Database, 
  Users, 
  Zap, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart
} from 'lucide-react';

interface UsageMetric {
  id: string;
  name: string;
  description: string;
  current: number;
  limit: number;
  unit: string;
  icon: React.ReactNode;
  trend: number; // percentage change from last period
  cost: number; // current period cost
}

interface UsageRecord {
  id: string;
  date: string;
  metric: string;
  quantity: number;
  cost: number;
  description: string;
}

interface BillingPeriod {
  start: string;
  end: string;
  nextBilling: string;
  estimatedCost: number;
}

const UsageDashboard: React.FC = () => {
  const [usageMetrics, setUsageMetrics] = useState<UsageMetric[]>([]);
  const [usageRecords, setUsageRecords] = useState<UsageRecord[]>([]);
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('current');

  useEffect(() => {
    fetchUsageData();
  }, [dateRange]);

  const fetchUsageData = async () => {
    try {
      setLoading(true);
      
      // Mock API data
      const mockMetrics: UsageMetric[] = [
        {
          id: 'api_calls',
          name: 'API Calls',
          description: 'Total API requests made this period',
          current: 145000,
          limit: 500000,
          unit: 'calls',
          icon: <Zap className="h-5 w-5" />,
          trend: 12.5,
          cost: 29.00
        },
        {
          id: 'storage',
          name: 'Storage',
          description: 'Data storage usage',
          current: 67.5,
          limit: 500,
          unit: 'GB',
          icon: <Database className="h-5 w-5" />,
          trend: -5.2,
          cost: 6.75
        },
        {
          id: 'active_users',
          name: 'Active Users',
          description: 'Monthly active users',
          current: 15,
          limit: 25,
          unit: 'users',
          icon: <Users className="h-5 w-5" />,
          trend: 8.3,
          cost: 15.00
        },
        {
          id: 'projects',
          name: 'Projects',
          description: 'Active projects',
          current: 8,
          limit: 10,
          unit: 'projects',
          icon: <Activity className="h-5 w-5" />,
          trend: 0,
          cost: 0
        }
      ];

      const mockRecords: UsageRecord[] = [
        {
          id: '1',
          date: '2025-11-01',
          metric: 'API Calls',
          quantity: 1250,
          cost: 2.50,
          description: 'Model inference requests'
        },
        {
          id: '2',
          date: '2025-11-01',
          metric: 'Storage',
          quantity: 0.5,
          cost: 0.05,
          description: 'File uploads and downloads'
        },
        {
          id: '3',
          date: '2025-10-31',
          metric: 'API Calls',
          quantity: 980,
          cost: 1.96,
          description: 'Data processing operations'
        },
        {
          id: '4',
          date: '2025-10-31',
          metric: 'Active Users',
          quantity: 1,
          cost: 1.00,
          description: 'User login and activity'
        }
      ];

      const mockBillingPeriod: BillingPeriod = {
        start: '2025-10-01',
        end: '2025-10-31',
        nextBilling: '2025-11-01',
        estimatedCost: 50.75
      };

      setUsageMetrics(mockMetrics);
      setUsageRecords(mockRecords);
      setBillingPeriod(mockBillingPeriod);
    } catch (error) {
      console.error('Failed to fetch usage data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUsagePercentage = (current: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getLimitWarning = (metric: UsageMetric) => {
    const percentage = getUsagePercentage(metric.current, metric.limit);
    if (percentage >= 90) {
      return (
        <div className="flex items-center space-x-1 text-red-600">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm">接近限制</span>
        </div>
      );
    }
    if (percentage >= 75) {
      return (
        <div className="flex items-center space-x-1 text-yellow-600">
          <AlertTriangle className="h-4 w-4" />
          <span className="text-sm">使用量较高</span>
        </div>
      );
    }
    return (
      <div className="flex items-center space-x-1 text-green-600">
        <CheckCircle className="h-4 w-4" />
        <span className="text-sm">使用正常</span>
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const totalEstimatedCost = usageMetrics.reduce((sum, metric) => sum + metric.cost, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Usage Dashboard</h2>
          <p className="text-muted-foreground">Monitor your usage and costs for this billing period</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Calendar className="mr-2 h-4 w-4" />
            {billingPeriod?.start && formatDate(billingPeriod.start)} - {billingPeriod?.end && formatDate(billingPeriod.end)}
          </Button>
        </div>
      </div>

      {/* Billing Period Overview */}
      {billingPeriod && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Current Billing Period
            </CardTitle>
            <CardDescription>
              Next billing date: {formatDate(billingPeriod.nextBilling)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">Period Start</p>
                <p className="text-lg font-semibold">{formatDate(billingPeriod.start)}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Period End</p>
                <p className="text-lg font-semibold">{formatDate(billingPeriod.end)}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Estimated Cost</p>
                <p className="text-lg font-semibold text-primary">${billingPeriod.estimatedCost.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="metrics">Detailed Metrics</TabsTrigger>
          <TabsTrigger value="records">Usage Records</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Usage Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {usageMetrics.map((metric) => (
              <Card key={metric.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                  {metric.icon}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {metric.limit === -1 
                      ? metric.current.toLocaleString()
                      : `${metric.current.toLocaleString()} / ${metric.limit.toLocaleString()}`
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">{metric.unit}</p>
                  
                  {metric.limit !== -1 && (
                    <div className="mt-2">
                      <Progress value={getUsagePercentage(metric.current, metric.limit)} className="h-2" />
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-1">
                      {getTrendIcon(metric.trend)}
                      <span className="text-xs text-muted-foreground">
                        {metric.trend > 0 ? '+' : ''}{metric.trend}% from last period
                      </span>
                    </div>
                    <span className="text-xs font-medium">${metric.cost.toFixed(2)}</span>
                  </div>
                  
                  {getLimitWarning(metric)}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Usage Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Alerts & Recommendations</CardTitle>
              <CardDescription>
                Recommendations based on your current usage patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {usageMetrics.map((metric) => {
                const percentage = getUsagePercentage(metric.current, metric.limit);
                
                if (percentage >= 75) {
                  return (
                    <div key={metric.id} className="flex items-start space-x-3 p-3 border rounded-lg bg-yellow-50">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div className="flex-1">
                        <h4 className="font-medium text-yellow-800">
                          {metric.name} Usage Alert
                        </h4>
                        <p className="text-sm text-yellow-700">
                          You've used {percentage.toFixed(1)}% of your {metric.name.toLowerCase()} limit. 
                          {percentage >= 90 
                            ? 'Consider upgrading your plan to avoid service interruption.'
                            : 'Consider optimizing your usage or upgrading your plan.'
                          }
                        </p>
                        <Button size="sm" variant="outline" className="mt-2">
                          Upgrade Plan
                        </Button>
                      </div>
                    </div>
                  );
                }
                return null;
              })}
              
              {/* Cost optimization suggestions */}
              <div className="flex items-start space-x-3 p-3 border rounded-lg bg-green-50">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-green-800">Cost Optimization</h4>
                  <p className="text-sm text-green-700">
                    Your current usage is well-optimized. You're saving approximately $15.20 
                    compared to similar usage patterns.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cost Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Cost Breakdown
              </CardTitle>
              <CardDescription>
                Your estimated costs by usage type for this period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usageMetrics.map((metric) => (
                  <div key={metric.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {metric.icon}
                      <div>
                        <p className="text-sm font-medium">{metric.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {metric.current.toLocaleString()} {metric.unit}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${metric.cost.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {((metric.cost / totalEstimatedCost) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                ))}
                
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">Total Estimated Cost</p>
                    <p className="text-lg font-bold text-primary">${totalEstimatedCost.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <div className="space-y-6">
            {usageMetrics.map((metric) => (
              <Card key={metric.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {metric.icon}
                      <CardTitle>{metric.name}</CardTitle>
                    </div>
                    <Badge variant="outline">
                      ${metric.cost.toFixed(2)} this period
                    </Badge>
                  </div>
                  <CardDescription>{metric.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm font-medium">Current Usage</p>
                        <p className="text-2xl font-bold">
                          {metric.current.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">{metric.unit}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Limit</p>
                        <p className="text-2xl font-bold">
                          {metric.limit === -1 ? 'Unlimited' : metric.limit.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">{metric.unit}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Usage Rate</p>
                        <p className={`text-2xl font-bold ${getUsageColor(getUsagePercentage(metric.current, metric.limit))}`}>
                          {getUsagePercentage(metric.current, metric.limit).toFixed(1)}%
                        </p>
                        <p className="text-xs text-muted-foreground">of limit</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Trend</p>
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(metric.trend)}
                          <span className="text-2xl font-bold">
                            {metric.trend > 0 ? '+' : ''}{metric.trend.toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">vs last period</p>
                      </div>
                    </div>
                    
                    {metric.limit !== -1 && (
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Usage Progress</span>
                          <span>{getUsagePercentage(metric.current, metric.limit).toFixed(1)}%</span>
                        </div>
                        <Progress value={getUsagePercentage(metric.current, metric.limit)} className="h-3" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="records" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Usage Records</CardTitle>
              <CardDescription>
                Detailed record of your usage activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usageRecords.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No usage records found for this period
                  </div>
                ) : (
                  usageRecords.map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <Activity className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{record.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {record.metric} • {formatDate(record.date)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{record.quantity} units</p>
                        <p className="text-xs text-muted-foreground">${record.cost.toFixed(2)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Usage Forecasting
              </CardTitle>
              <CardDescription>
                Predicted usage and costs based on current trends
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4">Next 30 Days Forecast</h4>
                  <div className="space-y-3">
                    {usageMetrics.map((metric) => {
                      const projected = metric.current * 1.1; // Mock 10% increase
                      const projectedCost = metric.cost * 1.1;
                      
                      return (
                        <div key={metric.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            {metric.icon}
                            <div>
                              <p className="text-sm font-medium">{metric.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Current: {metric.current.toLocaleString()} → Projected: {projected.toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">
                              ${metric.cost.toFixed(2)} → ${projectedCost.toFixed(2)}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              +10%
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">Projected Monthly Cost</p>
                    <p className="text-xl font-bold text-primary">
                      ${(totalEstimatedCost * 1.1).toFixed(2)}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Based on current usage trends (+10% growth)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UsageDashboard;