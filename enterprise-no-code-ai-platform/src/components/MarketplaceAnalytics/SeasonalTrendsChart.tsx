import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ReferenceLine } from 'recharts';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Snowflake, 
  Sun, 
  Leaf,
  Zap,
  ShoppingBag,
  Target
} from 'lucide-react';

interface SeasonalTrend {
  year: number;
  season_type: 'spring' | 'summer' | 'fall' | 'winter' | 'holiday' | 'back_to_school';
  demand_multiplier: number;
  sales_multiplier: number;
  price_adjustment_factor: number;
  trend_strength: number;
  category_performance: Record<string, {
    demand_change: number;
    sales_change: number;
    price_trend: number;
  }>;
}

interface SeasonalTrendsChartProps {
  categoryId?: number;
  productId?: number;
  years?: number[];
}

export const SeasonalTrendsChart: React.FC<SeasonalTrendsChartProps> = ({
  categoryId,
  productId,
  years = [2023, 2024]
}) => {
  const [seasonalData, setSeasonalData] = useState<SeasonalTrend[]>([]);
  const [selectedYear, setSelectedYear] = useState(years[years.length - 1]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSeason, setSelectedSeason] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSeasonalTrends();
  }, [categoryId, productId, selectedYear, selectedSeason]);

  const fetchSeasonalTrends = async () => {
    setLoading(true);
    try {
      // Mock seasonal trend data
      const mockData: SeasonalTrend[] = [
        {
          year: 2024,
          season_type: 'spring',
          demand_multiplier: 1.15,
          sales_multiplier: 1.08,
          price_adjustment_factor: 1.02,
          trend_strength: 78.5,
          category_performance: {
            'Electronics': { demand_change: 12.5, sales_change: 8.3, price_trend: 1.5 },
            'Clothing': { demand_change: 28.7, sales_change: 32.1, price_trend: -2.1 },
            'Home & Garden': { demand_change: 45.2, sales_change: 41.8, price_trend: 3.2 },
            'Sports': { demand_change: 18.9, sales_change: 15.6, price_trend: 0.8 }
          }
        },
        {
          year: 2024,
          season_type: 'summer',
          demand_multiplier: 1.32,
          sales_multiplier: 1.25,
          price_adjustment_factor: 1.08,
          trend_strength: 85.2,
          category_performance: {
            'Electronics': { demand_change: 8.9, sales_change: 12.4, price_trend: 2.1 },
            'Clothing': { demand_change: 35.4, sales_change: 38.7, price_trend: -1.8 },
            'Home & Garden': { demand_change: 18.3, sales_change: 21.5, price_trend: 1.2 },
            'Sports': { demand_change: 52.8, sales_change: 48.9, price_trend: 4.5 }
          }
        },
        {
          year: 2024,
          season_type: 'fall',
          demand_multiplier: 1.45,
          sales_multiplier: 1.38,
          price_adjustment_factor: 1.05,
          trend_strength: 82.1,
          category_performance: {
            'Electronics': { demand_change: 25.6, sales_change: 28.9, price_trend: 1.8 },
            'Clothing': { demand_change: 42.1, sales_change: 45.3, price_trend: -0.5 },
            'Home & Garden': { demand_change: 12.7, sales_change: 15.2, price_trend: 2.8 },
            'Sports': { demand_change: 8.4, sales_change: 6.9, price_trend: 1.1 }
          }
        },
        {
          year: 2024,
          season_type: 'winter',
          demand_multiplier: 1.18,
          sales_multiplier: 1.22,
          price_adjustment_factor: 1.12,
          trend_strength: 76.3,
          category_performance: {
            'Electronics': { demand_change: 32.8, sales_change: 36.4, price_trend: 3.2 },
            'Clothing': { demand_change: 28.5, sales_change: 31.7, price_trend: -1.2 },
            'Home & Garden': { demand_change: 15.9, sales_change: 18.6, price_trend: 4.1 },
            'Sports': { demand_change: -5.2, sales_change: -3.8, price_trend: 0.5 }
          }
        },
        {
          year: 2024,
          season_type: 'holiday',
          demand_multiplier: 1.68,
          sales_multiplier: 1.72,
          price_adjustment_factor: 1.15,
          trend_strength: 91.7,
          category_performance: {
            'Electronics': { demand_change: 45.2, sales_change: 48.9, price_trend: 5.8 },
            'Clothing': { demand_change: 62.8, sales_change: 65.4, price_trend: -3.2 },
            'Home & Garden': { demand_change: 38.6, sales_change: 42.1, price_trend: 6.2 },
            'Sports': { demand_change: 22.4, sales_change: 25.8, price_trend: 2.1 }
          }
        },
        {
          year: 2024,
          season_type: 'back_to_school',
          demand_multiplier: 1.28,
          sales_multiplier: 1.31,
          price_adjustment_factor: 1.03,
          trend_strength: 88.4,
          category_performance: {
            'Electronics': { demand_change: 38.7, sales_change: 41.2, price_trend: 2.8 },
            'Clothing': { demand_change: 52.3, sales_change: 55.8, price_trend: -1.5 },
            'Home & Garden': { demand_change: 8.9, sales_change: 11.4, price_trend: 1.2 },
            'Sports': { demand_change: -2.1, sales_change: -0.8, price_trend: 0.8 }
          }
        }
      ];

      let filteredData = mockData;
      
      if (selectedSeason !== 'all') {
        filteredData = mockData.filter(data => data.season_type === selectedSeason);
      }

      setSeasonalData(filteredData);
    } catch (error) {
      console.error('Failed to fetch seasonal trends:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeasonIcon = (season: string) => {
    switch (season) {
      case 'spring':
        return <Leaf className="h-5 w-5 text-green-600" />;
      case 'summer':
        return <Sun className="h-5 w-5 text-yellow-600" />;
      case 'fall':
        return <Leaf className="h-5 w-5 text-orange-600" />;
      case 'winter':
        return <Snowflake className="h-5 w-5 text-blue-600" />;
      case 'holiday':
        return <Zap className="h-5 w-5 text-red-600" />;
      case 'back_to_school':
        return <Target className="h-5 w-5 text-purple-600" />;
      default:
        return <Calendar className="h-5 w-5 text-gray-600" />;
    }
  };

  const formatMultiplier = (value: number) => {
    return `${value > 0 ? '+' : ''}${((value - 1) * 100).toFixed(1)}%`;
  };

  const getSeasonColor = (season: string) => {
    const colors = {
      'spring': '#10b981',
      'summer': '#f59e0b',
      'fall': '#f97316',
      'winter': '#3b82f6',
      'holiday': '#ef4444',
      'back_to_school': '#8b5cf6'
    };
    return colors[season as keyof typeof colors] || '#6b7280';
  };

  // Prepare chart data
  const demandTrendData = seasonalData.map(data => ({
    season: data.season_type,
    demand: data.demand_multiplier,
    sales: data.sales_multiplier,
    price: data.price_adjustment_factor,
    strength: data.trend_strength
  }));

  const categorySeasonData = seasonalData.flatMap(season =>
    Object.entries(season.category_performance).map(([category, perf]) => ({
      season: season.season_type,
      category,
      demand_change: perf.demand_change,
      sales_change: perf.sales_change,
      price_trend: perf.price_trend
    }))
  );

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
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">+{(seasonalData.reduce((sum, data) => sum + (data.demand_multiplier - 1), 0) / seasonalData.length * 100).toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Avg Demand Increase</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">+{(seasonalData.reduce((sum, data) => sum + (data.sales_multiplier - 1), 0) / seasonalData.length * 100).toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Avg Sales Increase</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{(seasonalData.reduce((sum, data) => sum + data.trend_strength, 0) / seasonalData.length).toFixed(0)}%</div>
                <div className="text-sm text-gray-600">Avg Trend Strength</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Seasonal Overview</TabsTrigger>
          <TabsTrigger value="demand">Demand Patterns</TabsTrigger>
          <TabsTrigger value="categories">Category Analysis</TabsTrigger>
          <TabsTrigger value="planning">Planning Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Seasonal Demand Trends</CardTitle>
                  <Select value={selectedSeason} onValueChange={setSelectedSeason}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Seasons</SelectItem>
                      <SelectItem value="spring">Spring</SelectItem>
                      <SelectItem value="summer">Summer</SelectItem>
                      <SelectItem value="fall">Fall</SelectItem>
                      <SelectItem value="winter">Winter</SelectItem>
                      <SelectItem value="holiday">Holiday</SelectItem>
                      <SelectItem value="back_to_school">Back to School</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={demandTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="season" />
                      <YAxis tickFormatter={(value) => `${((value - 1) * 100).toFixed(0)}%`} />
                      <Tooltip 
                        formatter={(value: any, name: string) => [
                          formatMultiplier(value),
                          name === 'demand' ? 'Demand Multiplier' :
                          name === 'sales' ? 'Sales Multiplier' :
                          name === 'price' ? 'Price Factor' : name
                        ]}
                      />
                      <Line
                        type="monotone"
                        dataKey="demand"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: '#10b981', r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: '#3b82f6', r: 6 }}
                      />
                      <ReferenceLine y={1} stroke="#666" strokeDasharray="5 5" label="Baseline" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Seasonal Performance by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categorySeasonData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="season"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: any) => [`${value > 0 ? '+' : ''}${value.toFixed(1)}%`, 'Demand Change']}
                      />
                      <Bar dataKey="demand_change" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Seasonal Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {seasonalData.map((season) => (
              <Card key={season.season_type} className="relative overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    {getSeasonIcon(season.season_type)}
                    <span className="font-semibold capitalize">{season.season_type}</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Demand:</span>
                      <span className={`font-medium ${season.demand_multiplier > 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatMultiplier(season.demand_multiplier)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Sales:</span>
                      <span className={`font-medium ${season.sales_multiplier > 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatMultiplier(season.sales_multiplier)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Price:</span>
                      <span className={`font-medium ${season.price_adjustment_factor > 1 ? 'text-blue-600' : 'text-orange-600'}`}>
                        {formatMultiplier(season.price_adjustment_factor)}
                      </span>
                    </div>
                    
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span>Strength</span>
                        <span>{season.trend_strength.toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{ 
                            width: `${season.trend_strength}%`,
                            backgroundColor: getSeasonColor(season.season_type)
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                
                <div 
                  className="absolute bottom-0 left-0 right-0 h-1"
                  style={{ backgroundColor: getSeasonColor(season.season_type) }}
                />
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="demand" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Demand Forecast by Season</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={demandTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="season" />
                    <YAxis tickFormatter={(value) => `${((value - 1) * 100).toFixed(0)}%`} />
                    <Tooltip 
                      formatter={(value: any) => [formatMultiplier(value), 'Demand Increase']}
                    />
                    <Area
                      type="monotone"
                      dataKey="demand"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.3}
                    />
                    <ReferenceLine y={1} stroke="#666" strokeDasharray="5 5" label="Baseline" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {['Electronics', 'Clothing', 'Home & Garden', 'Sports'].map(category => {
              const categoryData = categorySeasonData.filter(data => data.category === category);
              
              return (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle>{category} Seasonality</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="season" />
                          <YAxis tickFormatter={(value) => `${value > 0 ? '+' : ''}${value}%`} />
                          <Tooltip 
                            formatter={(value: any) => [`${value > 0 ? '+' : ''}${value.toFixed(1)}%`, 'Demand Change']}
                          />
                          <Bar dataKey="demand_change" fill={getSeasonColor('spring')} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      {categoryData.map(season => (
                        <div key={season.season} className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            {getSeasonIcon(season.season)}
                            <span className="capitalize">{season.season}</span>
                          </div>
                          <span className={`font-medium ${season.demand_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {season.demand_change > 0 ? '+' : ''}{season.demand_change.toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="planning" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">High Demand Seasons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {seasonalData
                    .filter(season => season.demand_multiplier > 1.3)
                    .sort((a, b) => b.demand_multiplier - a.demand_multiplier)
                    .map(season => (
                      <div key={season.season_type} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          {getSeasonIcon(season.season_type)}
                          <span className="font-medium capitalize">{season.season_type}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-green-600">
                            {formatMultiplier(season.demand_multiplier)}
                          </div>
                          <div className="text-xs text-gray-600">demand increase</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Price Optimization Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {seasonalData
                    .filter(season => season.price_adjustment_factor > 1.1)
                    .sort((a, b) => b.price_adjustment_factor - a.price_adjustment_factor)
                    .map(season => (
                      <div key={season.season_type} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          {getSeasonIcon(season.season_type)}
                          <span className="font-medium capitalize">{season.season_type}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-blue-600">
                            {formatMultiplier(season.price_adjustment_factor)}
                          </div>
                          <div className="text-xs text-gray-600">price increase opportunity</div>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-purple-600">Planning Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="font-medium mb-1">Inventory Planning</div>
                    <div className="text-gray-600">
                      Increase inventory by 30-50% for holiday season, 20-30% for back-to-school
                    </div>
                  </div>
                  
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="font-medium mb-1">Marketing Campaigns</div>
                    <div className="text-gray-600">
                      Launch promotional campaigns 4-6 weeks before peak seasons
                    </div>
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="font-medium mb-1">Pricing Strategy</div>
                    <div className="text-gray-600">
                      Implement dynamic pricing during high-demand periods
                    </div>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <div className="font-medium mb-1">Supply Chain</div>
                    <div className="text-gray-600">
                      Ensure additional supplier capacity for seasonal peaks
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