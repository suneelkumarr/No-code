import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  TrendingUp, 
  TrendingDown,
  Users,
  DollarSign,
  Target,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  AlertTriangle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

interface AnalyticsData {
  total_subscribers: number;
  mrr: number;
  arr: number;
  churn_rate: number;
  ltv: number;
  conversion_rate: number;
  trial_conversion_rate: number;
  plan_distribution: Record<string, number>;
  monthly_growth: number;
  revenue_by_plan: Record<string, number>;
}

interface ChurnRisk {
  user_id: string;
  user_email: string;
  churn_score: number;
  risk_level: 'low' | 'medium' | 'high';
  factors: Record<string, any>;
  last_activity: string;
  subscription_age: number;
}

export function SubscriptionAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [churnRisks, setChurnRisks] = useState<ChurnRisk[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
    loadChurnRisks();
  }, [selectedPeriod]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/subscriptions/analytics?period=${selectedPeriod}`);
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadChurnRisks = async () => {
    try {
      const response = await fetch('/api/subscriptions/churn-predictions?risk_level=medium,high');
      const data = await response.json();
      setChurnRisks(data);
    } catch (error) {
      console.error('Failed to load churn predictions:', error);
    }
  };

  const refreshAnalytics = async () => {
    setRefreshing(true);
    await Promise.all([loadAnalytics(), loadChurnRisks()]);
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Subscription Analytics</h2>
          <p className="text-muted-foreground">Monitor subscription performance and revenue metrics</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="px-3 py-1 border rounded-md text-sm"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={refreshAnalytics}
            disabled={refreshing}
            className="p-2 border rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics?.mrr || 0)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              <span>+12.5% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.total_subscribers || 0}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              <span>+8.2% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(analytics?.churn_rate || 0)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
              <span>-2.1% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trial Conversion</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(analytics?.trial_conversion_rate || 0)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              <span>+5.3% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="retention">Retention</TabsTrigger>
          <TabsTrigger value="churn">Churn Risk</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Plan Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Plan Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.plan_distribution && Object.entries(analytics.plan_distribution).map(([plan, count]) => {
                    const total = Object.values(analytics.plan_distribution).reduce((a, b) => a + b, 0);
                    const percentage = ((count / total) * 100).toFixed(1);
                    
                    return (
                      <div key={plan} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="capitalize font-medium">{plan}</span>
                          <span className="text-muted-foreground">{count} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Growth Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LineChart className="h-5 w-5" />
                  <span>Growth Metrics</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Annual Recurring Revenue</p>
                    <p className="text-2xl font-bold">{formatCurrency(analytics?.arr || 0)}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Customer LTV</p>
                    <p className="text-2xl font-bold">{formatCurrency(analytics?.ltv || 0)}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Monthly Growth Rate</span>
                      <span className="font-medium text-green-600">
                        +{formatPercentage(analytics?.monthly_growth || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Trial Conversion Rate</span>
                      <span className="font-medium">
                        {formatPercentage(analytics?.trial_conversion_rate || 0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Paying Customer Rate</span>
                      <span className="font-medium">
                        {formatPercentage(((analytics?.total_subscribers || 0) / ((analytics?.total_subscribers || 0) + 100)) * 100)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Plan</CardTitle>
              <CardDescription>Monthly recurring revenue breakdown by subscription plan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics?.revenue_by_plan && Object.entries(analytics.revenue_by_plan).map(([plan, revenue]) => (
                  <div key={plan} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                      <span className="font-medium capitalize">{plan}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatCurrency(revenue)}</p>
                      <p className="text-sm text-muted-foreground">
                        {((revenue / (analytics.revenue_by_plan_free || 1)) * 100).toFixed(1)}% of total
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Retention Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">30-Day Retention</span>
                    <span className="font-medium text-green-600">94.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">90-Day Retention</span>
                    <span className="font-medium text-green-600">87.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">12-Month Retention</span>
                    <span className="font-medium">76.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Net Revenue Retention</span>
                    <span className="font-medium text-green-600">118%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cohort Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Cohort retention charts will be displayed here</p>
                  <p className="text-sm">Track customer retention over time by signup cohort</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="churn" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span>Churn Risk Assessment</span>
              </CardTitle>
              <CardDescription>Users at risk of churning based on behavioral patterns</CardDescription>
            </CardHeader>
            <CardContent>
              {churnRisks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                  <p>No high-risk users identified</p>
                  <p className="text-sm">All users show healthy engagement patterns</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {churnRisks.map((risk) => (
                    <div key={risk.user_id} className={`p-4 border rounded-lg ${getRiskLevelColor(risk.risk_level)}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium">{risk.user_email}</p>
                          <p className="text-sm text-muted-foreground">
                            Subscription age: {risk.subscription_age} days
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getRiskLevelColor(risk.risk_level)}>
                            {(risk.churn_score * 100).toFixed(0)}% Risk
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Last activity: {new Date(risk.last_activity).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Risk Factors:</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(risk.factors).map(([factor, value]) => (
                            <Badge key={factor} variant="secondary" className="text-xs">
                              {factor.replace(/_/g, ' ')}: {value}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4 pt-3 border-t">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Predicted: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <button className="text-sm text-blue-600 hover:underline">
                            Send Email
                          </button>
                          <button className="text-sm text-green-600 hover:underline">
                            Offer Discount
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}