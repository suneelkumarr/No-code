import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, PieChart, Pie, Cell } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Star,
  Target,
  Award,
  AlertCircle,
  CheckCircle,
  BarChart3
} from 'lucide-react';

interface CompetitorData {
  id: number;
  competitor_name: string;
  market_share_percentage: number;
  total_products: number;
  average_price: number;
  customer_rating_average: number;
  review_count: number;
  fulfillment_speed_score: number;
  product_quality_score: number;
  customer_service_score: number;
  sales_volume: number;
  sales_value: number;
  competitive_advantages: string[];
  competitive_disadvantages: string[];
  market_positioning: {
    segment: string;
    price_position: string;
    quality_position: string;
  };
}

interface CompetitiveAnalysisViewProps {
  categoryId?: number;
  competitorIds?: number[];
}

export const CompetitiveAnalysisView: React.FC<CompetitiveAnalysisViewProps> = ({
  categoryId,
  competitorIds
}) => {
  const [competitorData, setCompetitorData] = useState<CompetitorData[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompetitiveData();
  }, [categoryId, competitorIds]);

  const fetchCompetitiveData = async () => {
    setLoading(true);
    try {
      // Mock competitive analysis data
      const mockData: CompetitorData[] = [
        {
          id: 1,
          competitor_name: 'TechGiant Corp',
          market_share_percentage: 28.5,
          total_products: 1250,
          average_price: 299.99,
          customer_rating_average: 4.3,
          review_count: 15670,
          fulfillment_speed_score: 85,
          product_quality_score: 82,
          customer_service_score: 78,
          sales_volume: 45600,
          sales_value: 13680000,
          competitive_advantages: ['Brand recognition', 'Wide product range', 'Fast shipping'],
          competitive_disadvantages: ['Higher prices', 'Limited customization'],
          market_positioning: {
            segment: 'Premium',
            price_position: 'High',
            quality_position: 'High'
          }
        },
        {
          id: 2,
          competitor_name: 'BudgetTech Solutions',
          market_share_percentage: 18.2,
          total_products: 890,
          average_price: 149.99,
          customer_rating_average: 4.1,
          review_count: 8930,
          fulfillment_speed_score: 72,
          product_quality_score: 75,
          customer_service_score: 80,
          sales_volume: 32100,
          sales_value: 4815000,
          competitive_advantages: ['Competitive pricing', 'Good customer service', 'Regular promotions'],
          competitive_disadvantages: ['Limited product range', 'Slower shipping', 'Lower quality perception'],
          market_positioning: {
            segment: 'Value',
            price_position: 'Low',
            quality_position: 'Medium'
          }
        },
        {
          id: 3,
          competitor_name: 'MidRange Electronics',
          market_share_percentage: 22.8,
          total_products: 1100,
          average_price: 199.99,
          customer_rating_average: 4.4,
          review_count: 12450,
          fulfillment_speed_score: 88,
          product_quality_score: 85,
          customer_service_score: 83,
          sales_volume: 38900,
          sales_value: 7781000,
          competitive_advantages: ['Balanced pricing', 'Good quality', 'Fast fulfillment', 'Strong customer service'],
          competitive_disadvantages: ['Limited brand awareness', 'Smaller marketing budget'],
          market_positioning: {
            segment: 'Mainstream',
            price_position: 'Medium',
            quality_position: 'High'
          }
        },
        {
          id: 4,
          competitor_name: 'Premium Tech House',
          market_share_percentage: 12.1,
          total_products: 650,
          average_price: 449.99,
          customer_rating_average: 4.6,
          review_count: 5620,
          fulfillment_speed_score: 92,
          product_quality_score: 94,
          customer_service_score: 89,
          sales_volume: 12300,
          sales_value: 5537700,
          competitive_advantages: ['Premium quality', 'Excellent customer service', 'Luxury positioning'],
          competitive_disadvantages: ['Very high prices', 'Narrow product range', 'Limited market size'],
          market_positioning: {
            segment: 'Luxury',
            price_position: 'Very High',
            quality_position: 'Very High'
          }
        },
        {
          id: 5,
          competitor_name: 'Discount Electronics',
          market_share_percentage: 18.4,
          total_products: 2100,
          average_price: 89.99,
          customer_rating_average: 3.8,
          review_count: 9870,
          fulfillment_speed_score: 65,
          product_quality_score: 68,
          customer_service_score: 72,
          sales_volume: 67800,
          sales_value: 6100200,
          competitive_advantages: ['Very low prices', 'Huge inventory', 'Frequent sales'],
          competitive_disadvantages: ['Poor quality', 'Bad customer service', 'Slow shipping', 'Many negative reviews'],
          market_positioning: {
            segment: 'Budget',
            price_position: 'Very Low',
            quality_position: 'Low'
          }
        }
      ];

      setCompetitorData(mockData);
    } catch (error) {
      console.error('Failed to fetch competitive data:', error);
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

  const getPerformanceBadge = (score: number) => {
    if (score >= 85) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>;
    if (score >= 75) return <Badge className="bg-blue-100 text-blue-800">Good</Badge>;
    if (score >= 65) return <Badge className="bg-yellow-100 text-yellow-800">Average</Badge>;
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>;
  };

  const getMarketPositionColor = (position: string) => {
    switch (position.toLowerCase()) {
      case 'premium':
      case 'luxury':
        return 'text-purple-600';
      case 'high':
        return 'text-blue-600';
      case 'medium':
        return 'text-green-600';
      case 'low':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  // Calculate aggregated metrics
  const totalMarketShare = competitorData.reduce((sum, comp) => sum + comp.market_share_percentage, 0);
  const avgRating = competitorData.reduce((sum, comp) => sum + comp.customer_rating_average, 0) / competitorData.length;
  const avgPrice = competitorData.reduce((sum, comp) => sum + comp.average_price, 0) / competitorData.length;
  const marketLeader = competitorData.reduce((leader, comp) => 
    comp.market_share_percentage > (leader?.market_share_percentage || 0) ? comp : leader
  );

  // Prepare data for charts
  const marketShareData = competitorData.map(comp => ({
    name: comp.competitor_name,
    share: comp.market_share_percentage,
    sales: comp.sales_value
  }));

  const performanceData = competitorData.map(comp => ({
    competitor: comp.competitor_name,
    fulfillment: comp.fulfillment_speed_score,
    quality: comp.product_quality_score,
    service: comp.customer_service_score,
    rating: comp.customer_rating_average * 20 // Scale to 100
  }));

  const priceVolumeData = competitorData.map(comp => ({
    name: comp.competitor_name,
    price: comp.average_price,
    volume: comp.sales_volume,
    marketShare: comp.market_share_percentage
  }));

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{totalMarketShare.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Total Market Share</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Award className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold">{marketLeader?.competitor_name}</div>
                <div className="text-sm text-gray-600">Market Leader</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{avgRating.toFixed(1)}</div>
                <div className="text-sm text-gray-600">Avg Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{formatCurrency(avgPrice)}</div>
                <div className="text-sm text-gray-600">Avg Price</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Market Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance Analysis</TabsTrigger>
          <TabsTrigger value="positioning">Market Positioning</TabsTrigger>
          <TabsTrigger value="competitive">Competitive Intelligence</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Market Share Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Market Share Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={marketShareData}
                        dataKey="share"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, share }) => `${name}: ${share}%`}
                      >
                        {marketShareData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => [`${value}%`, 'Market Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Revenue by Competitor */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={marketShareData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        fontSize={12}
                      />
                      <YAxis 
                        tickFormatter={(value) => formatCurrency(value)}
                        fontSize={12}
                      />
                      <Tooltip 
                        formatter={(value: any) => [formatCurrency(value), 'Revenue']}
                      />
                      <Bar dataKey="sales" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Competitor Details Table */}
          <Card>
            <CardHeader>
              <CardTitle>Competitor Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Competitor</th>
                      <th className="text-right py-3 px-4">Market Share</th>
                      <th className="text-right py-3 px-4">Products</th>
                      <th className="text-right py-3 px-4">Avg Price</th>
                      <th className="text-center py-3 px-4">Rating</th>
                      <th className="text-right py-3 px-4">Reviews</th>
                      <th className="text-center py-3 px-4">Position</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competitorData.map((comp) => (
                      <tr key={comp.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="font-medium">{comp.competitor_name}</div>
                          <div className="text-sm text-gray-600">{comp.market_positioning.segment}</div>
                        </td>
                        <td className="text-right py-3 px-4">
                          <div className="font-semibold">{comp.market_share_percentage}%</div>
                        </td>
                        <td className="text-right py-3 px-4">
                          {comp.total_products.toLocaleString()}
                        </td>
                        <td className="text-right py-3 px-4">
                          {formatCurrency(comp.average_price)}
                        </td>
                        <td className="text-center py-3 px-4">
                          <div className="flex items-center justify-center space-x-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="font-medium">{comp.customer_rating_average}</span>
                          </div>
                        </td>
                        <td className="text-right py-3 px-4">
                          {comp.review_count.toLocaleString()}
                        </td>
                        <td className="text-center py-3 px-4">
                          <Badge variant="outline">
                            {comp.market_positioning.segment}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Radar Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Comparison Radar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={performanceData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="competitor" />
                      <PolarRadiusAxis angle={0} domain={[0, 100]} />
                      <Radar
                        name="Fulfillment Speed"
                        dataKey="fulfillment"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.1}
                      />
                      <Radar
                        name="Product Quality"
                        dataKey="quality"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.1}
                      />
                      <Radar
                        name="Customer Service"
                        dataKey="service"
                        stroke="#f59e0b"
                        fill="#f59e0b"
                        fillOpacity={0.1}
                      />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Performance Scores */}
            <Card>
              <CardHeader>
                <CardTitle>Detailed Performance Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {competitorData.map((comp) => (
                    <div key={comp.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold">{comp.competitor_name}</h3>
                        <Badge variant="outline">{comp.market_positioning.segment}</Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Fulfillment</div>
                          <div className="flex items-center justify-center space-x-1">
                            <span className="font-semibold">{comp.fulfillment_speed_score}</span>
                            {getPerformanceBadge(comp.fulfillment_speed_score)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Quality</div>
                          <div className="flex items-center justify-center space-x-1">
                            <span className="font-semibold">{comp.product_quality_score}</span>
                            {getPerformanceBadge(comp.product_quality_score)}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-gray-600">Service</div>
                          <div className="flex items-center justify-center space-x-1">
                            <span className="font-semibold">{comp.customer_service_score}</span>
                            {getPerformanceBadge(comp.customer_service_score)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Fulfillment Speed</span>
                            <span>{comp.fulfillment_speed_score}/100</span>
                          </div>
                          <Progress value={comp.fulfillment_speed_score} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Product Quality</span>
                            <span>{comp.product_quality_score}/100</span>
                          </div>
                          <Progress value={comp.product_quality_score} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Customer Service</span>
                            <span>{comp.customer_service_score}/100</span>
                          </div>
                          <Progress value={comp.customer_service_score} className="h-2" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="positioning" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Price vs Volume Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priceVolumeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      yAxisId="left"
                      orientation="left"
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <YAxis 
                      yAxisId="right"
                      orientation="right"
                      tickFormatter={(value) => `${value/1000}K`}
                    />
                    <Tooltip 
                      formatter={(value: any, name: string) => [
                        name === 'price' ? formatCurrency(value) : `${(value/1000).toFixed(1)}K`,
                        name === 'price' ? 'Average Price' : 'Sales Volume'
                      ]}
                    />
                    <Bar yAxisId="left" dataKey="price" fill="#3b82f6" name="price" />
                    <Bar yAxisId="right" dataKey="volume" fill="#10b981" name="volume" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Market Positioning Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Price Positioning</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {competitorData
                    .sort((a, b) => b.average_price - a.average_price)
                    .map((comp) => (
                      <div key={comp.id} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{comp.competitor_name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32">
                            <Progress 
                              value={(comp.average_price / Math.max(...competitorData.map(c => c.average_price))) * 100} 
                              className="h-2" 
                            />
                          </div>
                          <span className={`text-sm font-medium ${getMarketPositionColor(comp.market_positioning.price_position)}`}>
                            {formatCurrency(comp.average_price)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Quality Perception</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {competitorData
                    .sort((a, b) => b.product_quality_score - a.product_quality_score)
                    .map((comp) => (
                      <div key={comp.id} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{comp.competitor_name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32">
                            <Progress value={comp.product_quality_score} className="h-2" />
                          </div>
                          <span className={`text-sm font-medium ${getMarketPositionColor(comp.market_positioning.quality_position)}`}>
                            {comp.product_quality_score}/100
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="competitive" className="space-y-6">
          {competitorData.map((comp) => (
            <Card key={comp.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{comp.competitor_name}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{comp.market_positioning.segment}</Badge>
                    <Badge className="bg-blue-100 text-blue-800">
                      {comp.market_share_percentage}% market share
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3 text-green-600">Competitive Advantages</h4>
                    <div className="space-y-2">
                      {comp.competitive_advantages.map((advantage, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{advantage}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3 text-red-600">Competitive Disadvantages</h4>
                    <div className="space-y-2">
                      {comp.competitive_disadvantages.map((disadvantage, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-red-500" />
                          <span className="text-sm">{disadvantage}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 grid grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(comp.sales_value)}
                    </div>
                    <div className="text-sm text-gray-600">Total Revenue</div>
                  </div>
                  
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-bold text-green-600">
                      {(comp.sales_volume / 1000).toFixed(1)}K
                    </div>
                    <div className="text-sm text-gray-600">Units Sold</div>
                  </div>
                  
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <div className="text-lg font-bold text-yellow-600">
                      {comp.customer_rating_average}
                    </div>
                    <div className="text-sm text-gray-600">Avg Rating</div>
                  </div>
                  
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-bold text-purple-600">
                      {(comp.customer_rating_average * comp.review_count / 1000).toFixed(1)}K
                    </div>
                    <div className="text-sm text-gray-600">Quality Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
};