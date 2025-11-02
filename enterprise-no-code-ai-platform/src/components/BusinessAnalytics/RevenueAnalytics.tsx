import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  Calendar,
  Calculator,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

interface RevenueData {
  date: string;
  mrr: number;
  arr: number;
  new_revenue: number;
  expansion_revenue: number;
  contraction_revenue: number;
  churned_revenue: number;
  net_revenue: number;
  gross_revenue: number;
  net_dollar_retention: number;
  customer_count: number;
  new_customers: number;
  churned_customers: number;
  average_revenue_per_user: number;
  average_revenue_per_account: number;
}

interface RevenueAnalyticsProps {
  timeRange?: '7d' | '30d' | '90d' | '1y';
  onTimeRangeChange?: (range: string) => void;
}

const RevenueAnalytics: React.FC<RevenueAnalyticsProps> = ({ 
  timeRange = '30d',
  onTimeRangeChange 
}) => {
  const [revenueData, setRevenueData] = useState<RevenueData | null>(null);
  const [revenueHistory, setRevenueHistory] = useState<RevenueData[]>([]);
  const [revenueProjections, setRevenueProjections] = useState<any[]>([]);
  const [growthRates, setGrowthRates] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [selectedView, setSelectedView] = useState<'overview' | 'trends' | 'projections' | 'cohorts'>('overview');

  useEffect(() => {
    fetchRevenueData();
  }, [timeRange]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API calls
      const mockCurrent: RevenueData = {
        date: new Date().toISOString().split('T')[0],
        mrr: 127500,
        arr: 1530000,
        new_revenue: 18500,
        expansion_revenue: 3200,
        contraction_revenue: 800,
        churned_revenue: 1200,
        net_revenue: 19700,
        gross_revenue: 21700,
        net_dollar_retention: 115.5,
        customer_count: 1250,
        new_customers: 45,
        churned_customers: 8,
        average_revenue_per_user: 102,
        average_revenue_per_account: 1224
      };

      const mockHistory: RevenueData[] = [
        { date: '2025-10-01', mrr: 118200, arr: 1418400, new_revenue: 15200, expansion_revenue: 2800, contraction_revenue: 600, churned_revenue: 900, net_revenue: 17400, gross_revenue: 18000, net_dollar_retention: 112.3, customer_count: 1180, new_customers: 42, churned_customers: 7, average_revenue_per_user: 100, average_revenue_per_account: 1202 },
        { date: '2025-10-02', mrr: 119500, arr: 1434000, new_revenue: 16800, expansion_revenue: 2900, contraction_revenue: 650, churned_revenue: 950, net_revenue: 19100, gross_revenue: 19700, net_dollar_retention: 113.1, customer_count: 1195, new_customers: 44, churned_customers: 6, average_revenue_per_user: 100, average_revenue_per_account: 1200 },
        { date: '2025-10-03', mrr: 120800, arr: 1449600, new_revenue: 17200, expansion_revenue: 3000, contraction_revenue: 700, churned_revenue: 1000, net_revenue: 19500, gross_revenue: 20200, net_dollar_retention: 114.2, customer_count: 1210, new_customers: 46, churned_customers: 5, average_revenue_per_user: 100, average_revenue_per_account: 1198 },
        { date: '2025-10-04', mrr: 122100, arr: 1465200, new_revenue: 17600, expansion_revenue: 3100, contraction_revenue: 750, churned_revenue: 1050, net_revenue: 19900, gross_revenue: 20700, net_dollar_retention: 114.8, customer_count: 1225, new_customers: 48, churned_customers: 4, average_revenue_per_user: 100, average_revenue_per_account: 1196 },
        { date: '2025-10-05', mrr: 123400, arr: 1480800, new_revenue: 17900, expansion_revenue: 3200, contraction_revenue: 800, churned_revenue: 1100, net_revenue: 20100, gross_revenue: 21100, net_dollar_retention: 115.1, customer_count: 1240, new_customers: 50, churned_customers: 3, average_revenue_per_user: 100, average_revenue_per_account: 1194 },
        { date: '2025-10-06', mrr: 124700, arr: 1496400, new_revenue: 18200, expansion_revenue: 3300, contraction_revenue: 850, churned_revenue: 1150, net_revenue: 20400, gross_revenue: 21500, net_dollar_retention: 115.3, customer_count: 1255, new_customers: 52, churned_customers: 2, average_revenue_per_user: 99, average_revenue_per_account: 1193 },
        { date: '2025-10-07', mrr: 126000, arr: 1512000, new_revenue: 18400, expansion_revenue: 3350, contraction_revenue: 875, churned_revenue: 1175, net_revenue: 20700, gross_revenue: 21750, net_dollar_retention: 115.4, customer_count: 1270, new_customers: 54, churned_customers: 1, average_revenue_per_user: 99, average_revenue_per_account: 1191 }
      ];

      const mockProjections = [
        { period: '1 month ahead', projected_mrr: 135000, projected_arr: 1620000, confidence_interval: { lower: 128000, upper: 142000 } },
        { period: '2 months ahead', projected_mrr: 143000, projected_arr: 1716000, confidence_interval: { lower: 135000, upper: 151000 } },
        { period: '3 months ahead', projected_mrr: 152000, projected_arr: 1824000, confidence_interval: { lower: 143000, upper: 161000 } },
        { period: '6 months ahead', projected_mrr: 175000, projected_arr: 2100000, confidence_interval: { lower: 164000, upper: 186000 } },
        { period: '12 months ahead', projected_mrr: 220000, projected_arr: 2640000, confidence_interval: { lower: 205000, upper: 235000 } }
      ];

      const mockGrowthRates = {
        mrr_growth_rate: 7.9,
        arr_growth_rate: 7.9,
        new_customer_growth_rate: 28.6,
        net_revenue_growth_rate: 19.0
      };

      setRevenueData(mockCurrent);
      setRevenueHistory(mockHistory);
      setRevenueProjections(mockProjections);
      setGrowthRates(mockGrowthRates);
    } catch (error) {
      console.error('Error fetching revenue data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getGrowthIcon = (rate: number) => {
    if (rate > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (rate < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <div className="h-4 w-4" />;
  };

  const getGrowthColor = (rate: number) => {
    if (rate > 10) return 'text-green-600';
    if (rate > 0) return 'text-green-500';
    if (rate < -10) return 'text-red-600';
    if (rate < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  const getRetentionColor = (retention: number) => {
    if (retention >= 120) return 'text-green-600';
    if (retention >= 100) return 'text-blue-600';
    if (retention >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading revenue analytics...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Revenue Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive revenue tracking and forecasting
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={onTimeRangeChange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
              <SelectItem value="90d">90 Days</SelectItem>
              <SelectItem value="1y">1 Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="projections">Projections</TabsTrigger>
          <TabsTrigger value="cohorts">Cohorts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Cards */}
          {revenueData && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(revenueData.mrr)}</div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    {getGrowthIcon(growthRates.mrr_growth_rate)}
                    <span className={getGrowthColor(growthRates.mrr_growth_rate)}>
                      {formatPercentage(growthRates.mrr_growth_rate)} vs last period
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Annual Recurring Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(revenueData.arr)}</div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    {getGrowthIcon(growthRates.arr_growth_rate)}
                    <span className={getGrowthColor(growthRates.arr_growth_rate)}>
                      {formatPercentage(growthRates.arr_growth_rate)} vs last period
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Dollar Retention</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${getRetentionColor(revenueData.net_dollar_retention)}`}>
                    {revenueData.net_dollar_retention.toFixed(1)}%
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span>Healthy expansion</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Revenue (MTD)</CardTitle>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(revenueData.new_revenue)}
                  </div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span>{revenueData.new_customers} new customers</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Revenue Breakdown */}
          {revenueData && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Composition</CardTitle>
                  <CardDescription>Breakdown of revenue sources</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm">New Revenue</span>
                      </div>
                      <div className="text-sm font-medium">{formatCurrency(revenueData.new_revenue)}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm">Expansion Revenue</span>
                      </div>
                      <div className="text-sm font-medium">{formatCurrency(revenueData.expansion_revenue)}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm">Contraction Revenue</span>
                      </div>
                      <div className="text-sm font-medium text-red-500">-{formatCurrency(revenueData.contraction_revenue)}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-sm">Churned Revenue</span>
                      </div>
                      <div className="text-sm font-medium text-red-500">-{formatCurrency(revenueData.churned_revenue)}</div>
                    </div>
                    <hr className="my-2" />
                    <div className="flex items-center justify-between font-semibold">
                      <span>Net Revenue</span>
                      <span className="text-green-600">{formatCurrency(revenueData.net_revenue)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Customer Metrics</CardTitle>
                  <CardDescription>Customer acquisition and retention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Customers</span>
                      <span className="text-sm font-medium">{revenueData.customer_count.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">New Customers (MTD)</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-green-600">+{revenueData.new_customers}</span>
                        <Badge variant="secondary" className="text-xs">
                          {formatPercentage(growthRates.new_customer_growth_rate)}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Churned Customers</span>
                      <span className="text-sm font-medium text-red-500">-{revenueData.churned_customers}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">ARPU</span>
                      <span className="text-sm font-medium">{formatCurrency(revenueData.average_revenue_per_user)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">ARPA</span>
                      <span className="text-sm font-medium">{formatCurrency(revenueData.average_revenue_per_account)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
              <CardDescription>Historical MRR and revenue growth over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {revenueHistory.map((data, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium">
                        {new Date(data.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm">
                        <div className="font-medium">{formatCurrency(data.mrr)} MRR</div>
                        <div className="text-muted-foreground">
                          {formatCurrency(data.new_revenue)} new revenue
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${getRetentionColor(data.net_dollar_retention)}`}>
                        {data.net_dollar_retention.toFixed(1)}% NDR
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {data.customer_count} customers
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projections" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Projections</CardTitle>
              <CardDescription>AI-powered revenue forecasting based on historical trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {revenueProjections.map((projection, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{projection.period}</h4>
                      <Badge variant="outline">Forecast</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Projected MRR</div>
                        <div className="text-xl font-bold">{formatCurrency(projection.projected_mrr)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Projected ARR</div>
                        <div className="text-xl font-bold">{formatCurrency(projection.projected_arr)}</div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="text-xs text-muted-foreground mb-1">Confidence Interval</div>
                      <div className="flex items-center space-x-2">
                        <div className="text-sm">{formatCurrency(projection.confidence_interval.lower)}</div>
                        <div className="flex-1">
                          <Progress value={65} className="h-2" />
                        </div>
                        <div className="text-sm">{formatCurrency(projection.confidence_interval.upper)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cohorts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Cohorts</CardTitle>
              <CardDescription>Customer revenue analysis by acquisition cohort</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <PieChart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Cohort analysis coming soon</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Analyze customer revenue patterns by signup cohort
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RevenueAnalytics;