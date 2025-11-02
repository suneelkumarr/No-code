import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-picker';
import { DateRange } from 'react-day-picker';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  ShoppingCart, 
  DollarSign, 
  Target,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  AlertTriangle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { KPICard } from './charts/KPICard';
import { RevenueTrendChart } from './charts/RevenueTrendChart';
import { ConversionFunnelChart } from './charts/ConversionFunnelChart';
import { GeographicHeatmap } from './charts/GeographicHeatmap';
import { SellerPerformanceTable } from './SellerPerformanceTable';
import { BuyerSegmentationPanel } from './BuyerSegmentationPanel';
import { MarketTrendsView } from './MarketTrendsView';
import { PricingOptimizationPanel } from './PricingOptimizationPanel';
import { DemandForecastChart } from './DemandForecastChart';
import { ABTestDashboard } from './ABTestDashboard';
import { CompetitiveAnalysisView } from './CompetitiveAnalysisView';
import { SeasonalTrendsChart } from './SeasonalTrendsChart';
import { CustomReportBuilder } from './CustomReportBuilder';
import { RealtimeActivityFeed } from './RealtimeActivityFeed';

interface MarketplaceAnalyticsProps {
  userId?: number;
  sellerId?: number;
  showAll?: boolean;
}

export const MarketplaceAnalyticsDashboard: React.FC<MarketplaceAnalyticsProps> = ({
  userId,
  sellerId,
  showAll = false
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    to: new Date()
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [realtimeData, setRealtimeData] = useState<any>(null);
  const [kpiData, setKpiData] = useState<any>({});

  const refreshData = async () => {
    setRefreshing(true);
    try {
      // Simulate API calls - replace with actual service calls
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data for demonstration
      setKpiData({
        totalRevenue: 1245000,
        totalOrders: 3240,
        averageOrderValue: 384.26,
        conversionRate: 3.2,
        repeatCustomerRate: 45.8,
        customerSatisfaction: 4.6,
        marketShare: 12.4,
        inventoryTurnover: 8.2
      });

      setRealtimeData({
        currentVisitors: 1247,
        ordersToday: 89,
        revenueToday: 34120,
        conversionRate: 2.8,
        topProducts: [
          { id: 1, name: 'Premium Headphones', views: 234, purchases: 23 },
          { id: 2, name: 'Wireless Mouse', views: 189, purchases: 18 },
          { id: 3, name: 'Gaming Keyboard', views: 156, purchases: 15 }
        ],
        geographicData: [
          { country: 'United States', visitors: 342, orders: 12 },
          { country: 'Canada', visitors: 123, orders: 8 },
          { country: 'United Kingdom', visitors: 98, orders: 6 }
        ]
      });
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [dateRange, selectedCategory]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Marketplace Analytics</h1>
            <p className="text-gray-600 mt-1">
              Comprehensive insights and performance tracking
            </p>
          </div>
          <div className="flex items-center gap-4">
            <DatePickerWithRange
              date={dateRange}
              onDateChange={setDateRange}
            />
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="electronics">Electronics</SelectItem>
                <SelectItem value="clothing">Clothing</SelectItem>
                <SelectItem value="books">Books</SelectItem>
                <SelectItem value="home">Home & Garden</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={refreshData} 
              disabled={refreshing}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Real-time Status Bar */}
        {realtimeData && (
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium">Live</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Current Visitors: </span>
                    <span className="font-semibold">{realtimeData.currentVisitors.toLocaleString()}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Orders Today: </span>
                    <span className="font-semibold text-green-600">{realtimeData.ordersToday}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Revenue Today: </span>
                    <span className="font-semibold text-blue-600">{formatCurrency(realtimeData.revenueToday)}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Conversion Rate: </span>
                    <span className="font-semibold text-purple-600">{formatPercentage(realtimeData.conversionRate)}</span>
                  </div>
                </div>
                <RealtimeActivityFeed />
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="seller">Seller Analytics</TabsTrigger>
            <TabsTrigger value="buyer">Buyer Insights</TabsTrigger>
            <TabsTrigger value="trends">Market Trends</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
            <TabsTrigger value="ab-testing">A/B Testing</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* KPI Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard
                title="Total Revenue"
                value={formatCurrency(kpiData.totalRevenue || 0)}
                change={+12.5}
                icon={<DollarSign className="h-4 w-4" />}
                trend="up"
              />
              <KPICard
                title="Total Orders"
                value={(kpiData.totalOrders || 0).toLocaleString()}
                change={+8.2}
                icon={<ShoppingCart className="h-4 w-4" />}
                trend="up"
              />
              <KPICard
                title="Average Order Value"
                value={formatCurrency(kpiData.averageOrderValue || 0)}
                change={-2.1}
                icon={<Target className="h-4 w-4" />}
                trend="down"
              />
              <KPICard
                title="Conversion Rate"
                value={formatPercentage(kpiData.conversionRate || 0)}
                change={+0.3}
                icon={<TrendingUp className="h-4 w-4" />}
                trend="up"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <RevenueTrendChart 
                    dateRange={dateRange}
                    category={selectedCategory}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel</CardTitle>
                </CardHeader>
                <CardContent>
                  <ConversionFunnelChart 
                    dateRange={dateRange}
                    category={selectedCategory}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Geographic Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <GeographicHeatmap 
                    data={realtimeData?.geographicData || []}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Repeat Customer Rate</span>
                    <span className="font-semibold">{formatPercentage(kpiData.repeatCustomerRate || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Customer Satisfaction</span>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold">{(kpiData.customerSatisfaction || 0).toFixed(1)}</span>
                      <span className="text-yellow-500">★</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Market Share</span>
                    <span className="font-semibold text-blue-600">{formatPercentage(kpiData.marketShare || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Inventory Turnover</span>
                    <span className="font-semibold">{(kpiData.inventoryTurnover || 0).toFixed(1)}x</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="seller" className="space-y-6">
            <SellerPerformanceTable 
              sellerId={sellerId}
              dateRange={dateRange}
              category={selectedCategory}
            />
          </TabsContent>

          <TabsContent value="buyer" className="space-y-6">
            <BuyerSegmentationPanel 
              dateRange={dateRange}
              category={selectedCategory}
            />
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <MarketTrendsView 
              dateRange={dateRange}
              category={selectedCategory}
            />
          </TabsContent>

          <TabsContent value="pricing" className="space-y-6">
            <PricingOptimizationPanel 
              sellerId={sellerId}
              dateRange={dateRange}
              category={selectedCategory}
            />
          </TabsContent>

          <TabsContent value="forecasting" className="space-y-6">
            <DemandForecastChart 
              productId={undefined}
              categoryId={undefined}
              forecastPeriod="1month"
            />
          </TabsContent>

          <TabsContent value="ab-testing" className="space-y-6">
            <ABTestDashboard 
              featureType="all"
            />
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <CustomReportBuilder 
              userId={userId}
              reportType="comprehensive"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};