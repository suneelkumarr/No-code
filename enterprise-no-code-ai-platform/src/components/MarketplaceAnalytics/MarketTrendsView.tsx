import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Zap,
  Calendar,
  Globe,
  Users,
  DollarSign,
  Package,
  Target
} from 'lucide-react';
import { DateRange } from 'react-day-picker';

interface MarketTrend {
  date: string;
  category: string;
  sales_volume: number;
  sales_value: number;
  demand_index: number;
  supply_index: number;
  price_trend: 'increasing' | 'decreasing' | 'stable';
  growth_rate: number;
  market_opportunity_score: number;
}

interface MarketTrendsViewProps {
  dateRange?: DateRange;
  category?: string;
}

export const MarketTrendsView: React.FC<MarketTrendsViewProps> = ({
  dateRange,
  category
}) => {
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarketTrends();
  }, [dateRange, category, selectedCategory]);

  const fetchMarketTrends = async () => {
    setLoading(true);
    try {
      // Mock market trend data
      const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'];
      const mockTrends: MarketTrend[] = [];
      
      const startDate = dateRange?.from || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      const endDate = dateRange?.to || new Date();
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 7)) {
        categories.forEach(cat => {
          const baseVolume = 50000 + Math.random() * 30000;
          const baseValue = 1000000 + Math.random() * 500000;
          const trend = Math.sin(d.getTime() / (30 * 24 * 60 * 60 * 1000)) * 0.2; // Monthly trend
          const seasonalFactor = Math.sin(d.getTime() / (7 * 24 * 60 * 60 * 1000)) * 0.1; // Weekly pattern
          
          mockTrends.push({
            date: d.toISOString().split('T')[0],
            category: cat,
            sales_volume: Math.max(0, baseVolume * (1 + trend + seasonalFactor)),
            sales_value: Math.max(0, baseValue * (1 + trend + seasonalFactor)),
            demand_index: 50 + Math.sin(d.getTime() / (14 * 24 * 60 * 60 * 1000)) * 30 + (Math.random() - 0.5) * 20,
            supply_index: 50 + Math.cos(d.getTime() / (21 * 24 * 60 * 60 * 1000)) * 25 + (Math.random() - 0.5) * 15,
            price_trend: Math.random() > 0.6 ? 'increasing' : Math.random() > 0.3 ? 'stable' : 'decreasing',
            growth_rate: (Math.random() - 0.3) * 20,
            market_opportunity_score: 30 + Math.random() * 50
          });
        });
      }
      
      const filteredTrends = selectedCategory === 'all' 
        ? mockTrends 
        : mockTrends.filter(t => t.category.toLowerCase() === selectedCategory.toLowerCase());
        
      setTrends(filteredTrends);
    } catch (error) {
      console.error('Failed to fetch market trends:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(0);
  };

  const getTrendIcon = (trend: string, growthRate: number) => {
    if (trend === 'increasing' && growthRate > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (trend === 'decreasing' && growthRate < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <BarChart3 className="h-4 w-4 text-gray-500" />;
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-green-600';
      case 'decreasing': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getOpportunityBadge = (score: number) => {
    if (score >= 70) return <Badge className="bg-green-100 text-green-800">High Opportunity</Badge>;
    if (score >= 40) return <Badge className="bg-yellow-100 text-yellow-800">Medium Opportunity</Badge>;
    return <Badge className="bg-red-100 text-red-800">Low Opportunity</Badge>;
  };

  // Calculate aggregated metrics
  const totalSalesValue = trends.reduce((sum, t) => sum + t.sales_value, 0);
  const totalSalesVolume = trends.reduce((sum, t) => sum + t.sales_volume, 0);
  const avgDemandIndex = trends.reduce((sum, t) => sum + t.demand_index, 0) / trends.length;
  const avgSupplyIndex = trends.reduce((sum, t) => sum + t.supply_index, 0) / trends.length;
  const avgGrowthRate = trends.reduce((sum, t) => sum + t.growth_rate, 0) / trends.length;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{formatCurrency(totalSalesValue)}</div>
                <div className="text-sm text-gray-600">Total Sales Value</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{formatNumber(totalSalesVolume)}</div>
                <div className="text-sm text-gray-600">Total Volume</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{avgGrowthRate.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Avg Growth Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-orange-600" />
              <div>
                <div className="text-2xl font-bold">{avgDemandIndex.toFixed(0)}</div>
                <div className="text-sm text-gray-600">Demand Index</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demand-supply">Demand & Supply</TabsTrigger>
          <TabsTrigger value="growth">Growth Analysis</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="seasonal">Seasonal Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales Value Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        stroke="#666"
                        fontSize={12}
                      />
                      <YAxis 
                        tickFormatter={formatCurrency}
                        stroke="#666"
                        fontSize={12}
                        width={80}
                      />
                      <Tooltip
                        formatter={(value: any) => [formatCurrency(value), 'Sales Value']}
                        labelFormatter={(label) => new Date(label).toLocaleDateString()}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales_value"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Sales Volume Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis 
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        stroke="#666"
                        fontSize={12}
                      />
                      <YAxis 
                        tickFormatter={formatNumber}
                        stroke="#666"
                        fontSize={12}
                        width={80}
                      />
                      <Tooltip
                        formatter={(value: any) => [formatNumber(value), 'Volume']}
                        labelFormatter={(label) => new Date(label).toLocaleDateString()}
                      />
                      <Area
                        type="monotone"
                        dataKey="sales_volume"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Category Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'].map(cat => {
                  const catTrends = trends.filter(t => t.category === cat);
                  const catSales = catTrends.reduce((sum, t) => sum + t.sales_value, 0);
                  const catGrowth = catTrends.reduce((sum, t) => sum + t.growth_rate, 0) / catTrends.length;
                  
                  return (
                    <div key={cat} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{cat}</h3>
                        {getTrendIcon('stable', catGrowth)}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Sales Value</span>
                          <span className="font-medium">{formatCurrency(catSales)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Growth Rate</span>
                          <span className={`font-medium ${getTrendColor('stable')}`}>
                            {catGrowth > 0 ? '+' : ''}{catGrowth.toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Demand Index</span>
                          <span className="font-medium">
                            {(catTrends.reduce((sum, t) => sum + t.demand_index, 0) / catTrends.length).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="demand-supply" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Demand vs Supply Index</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        `${value.toFixed(1)}`,
                        name === 'demand_index' ? 'Demand Index' : 'Supply Index'
                      ]}
                    />
                    <ReferenceLine y={50} stroke="#666" strokeDasharray="5 5" label="Equilibrium" />
                    <Line
                      type="monotone"
                      dataKey="demand_index"
                      stroke="#2563eb"
                      strokeWidth={2}
                      name="demand_index"
                    />
                    <Line
                      type="monotone"
                      dataKey="supply_index"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="supply_index"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{avgDemandIndex.toFixed(0)}</div>
                  <div className="text-sm text-gray-600">Avg Demand</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{avgSupplyIndex.toFixed(0)}</div>
                  <div className="text-sm text-gray-600">Avg Supply</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">
                    {(avgDemandIndex - avgSupplyIndex > 0 ? '+' : '')}{(avgDemandIndex - avgSupplyIndex).toFixed(0)}
                  </div>
                  <div className="text-sm text-gray-600">Demand Gap</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Growth Rate Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                      />
                      <YAxis tickFormatter={(value) => `${value}%`} />
                      <Tooltip
                        formatter={(value: any) => [`${value.toFixed(1)}%`, 'Growth Rate']}
                      />
                      <Area
                        type="monotone"
                        dataKey="growth_rate"
                        stroke="#8b5cf6"
                        fill="#8b5cf6"
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Growth Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'].map(cat => {
                    const catTrends = trends.filter(t => t.category === cat);
                    const avgGrowth = catTrends.reduce((sum, t) => sum + t.growth_rate, 0) / catTrends.length;
                    const isPositive = avgGrowth > 0;
                    
                    return (
                      <div key={cat} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getTrendIcon(isPositive ? 'increasing' : 'decreasing', avgGrowth)}
                          <span className="font-medium">{cat}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="w-32">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Growth</span>
                              <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                                {isPositive ? '+' : ''}{avgGrowth.toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  isPositive ? 'bg-green-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${Math.min(Math.abs(avgGrowth) * 5, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Market Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trends
                  .filter(t => t.market_opportunity_score >= 60)
                  .sort((a, b) => b.market_opportunity_score - a.market_opportunity_score)
                  .slice(0, 10)
                  .map((trend, index) => (
                    <div key={`${trend.date}-${trend.category}`} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-gray-400">#{index + 1}</div>
                        <div>
                          <div className="font-semibold">{trend.category}</div>
                          <div className="text-sm text-gray-600">
                            {new Date(trend.date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Opportunity Score</div>
                          <div className="font-semibold">{trend.market_opportunity_score.toFixed(0)}</div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Growth Rate</div>
                          <div className={`font-semibold ${getTrendColor(trend.price_trend)}`}>
                            {trend.growth_rate > 0 ? '+' : ''}{trend.growth_rate.toFixed(1)}%
                          </div>
                        </div>
                        
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Demand Gap</div>
                          <div className="font-semibold text-blue-600">
                            {(trend.demand_index - trend.supply_index).toFixed(0)}
                          </div>
                        </div>
                        
                        {getOpportunityBadge(trend.market_opportunity_score)}
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seasonal" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Seasonal Patterns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        typeof value === 'number' ? value.toFixed(1) : value,
                        name.replace('_', ' ').toUpperCase()
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="sales_value"
                      stroke="#2563eb"
                      strokeWidth={2}
                      name="sales_value"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-6 grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Zap className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="font-semibold">Peak Season</div>
                  <div className="text-sm text-gray-600">Nov - Dec</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="font-semibold">High Season</div>
                  <div className="text-sm text-gray-600">Sep - Oct</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                  <div className="font-semibold">Steady Period</div>
                  <div className="text-sm text-gray-600">Mar - Aug</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <Globe className="h-8 w-8 mx-auto mb-2 text-red-600" />
                  <div className="font-semibold">Low Season</div>
                  <div className="text-sm text-gray-600">Jan - Feb</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};