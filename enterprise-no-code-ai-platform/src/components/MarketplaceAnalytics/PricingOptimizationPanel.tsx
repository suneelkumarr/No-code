import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Zap,
  Eye,
  ShoppingCart,
  Users
} from 'lucide-react';
import { DateRange } from 'react-day-picker';

interface PricingOptimization {
  id: number;
  product_id: number;
  product_name: string;
  seller_name: string;
  current_price: number;
  recommended_price: number;
  price_range_min: number;
  price_range_max: number;
  price_elasticity: number;
  competitor_price_avg: number;
  competitor_price_min: number;
  competitor_price_max: number;
  demand_sensitivity_score: number;
  profitability_impact: number;
  recommendation_confidence: number;
  recommendation_reason: string;
  projected_revenue_change: number;
  projected_volume_change: number;
  status: 'pending' | 'approved' | 'rejected' | 'implemented';
  created_at: string;
}

interface PricingOptimizationPanelProps {
  sellerId?: number;
  dateRange?: DateRange;
  category?: string;
}

export const PricingOptimizationPanel: React.FC<PricingOptimizationPanelProps> = ({
  sellerId,
  dateRange,
  category
}) => {
  const [optimizations, setOptimizations] = useState<PricingOptimization[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPricingOptimizations();
  }, [sellerId, dateRange, category, filterStatus]);

  const fetchPricingOptimizations = async () => {
    setLoading(true);
    try {
      // Mock pricing optimization data
      const mockOptimizations: PricingOptimization[] = [
        {
          id: 1,
          product_id: 101,
          product_name: 'Premium Wireless Headphones',
          seller_name: 'TechStore Pro',
          current_price: 199.99,
          recommended_price: 219.99,
          price_range_min: 189.99,
          price_range_max: 239.99,
          price_elasticity: -1.2,
          competitor_price_avg: 225.50,
          competitor_price_min: 199.99,
          competitor_price_max: 249.99,
          demand_sensitivity_score: 6.8,
          profitability_impact: 12.5,
          recommendation_confidence: 87,
          recommendation_reason: 'Price significantly below market - increase recommended',
          projected_revenue_change: 15.2,
          projected_volume_change: -8,
          status: 'pending',
          created_at: '2024-01-15T10:30:00Z'
        },
        {
          id: 2,
          product_id: 102,
          product_name: 'Gaming Mechanical Keyboard',
          seller_name: 'Gaming Central',
          current_price: 129.99,
          recommended_price: 119.99,
          price_range_min: 109.99,
          price_range_max: 139.99,
          price_elasticity: -0.8,
          competitor_price_avg: 115.00,
          competitor_price_min: 99.99,
          competitor_price_max: 149.99,
          demand_sensitivity_score: 4.2,
          profitability_impact: -5.8,
          recommendation_confidence: 92,
          recommendation_reason: 'Price above market average - decrease recommended',
          projected_revenue_change: 8.3,
          projected_volume_change: 18,
          status: 'approved',
          created_at: '2024-01-14T14:20:00Z'
        },
        {
          id: 3,
          product_id: 103,
          product_name: 'Smartphone Case',
          seller_name: 'Mobile Accessories',
          current_price: 29.99,
          recommended_price: 32.99,
          price_range_min: 24.99,
          price_range_max: 39.99,
          price_elasticity: -2.1,
          competitor_price_avg: 31.50,
          competitor_price_min: 19.99,
          competitor_price_max: 44.99,
          demand_sensitivity_score: 8.9,
          profitability_impact: 18.2,
          recommendation_confidence: 78,
          recommendation_reason: 'Room for price increase with strong demand',
          projected_revenue_change: 22.1,
          projected_volume_change: -5,
          status: 'implemented',
          created_at: '2024-01-13T09:15:00Z'
        },
        {
          id: 4,
          product_id: 104,
          product_name: 'Bluetooth Speaker',
          seller_name: 'Audio Pro',
          current_price: 79.99,
          recommended_price: 84.99,
          price_range_min: 69.99,
          price_range_max: 99.99,
          price_elasticity: -1.5,
          competitor_price_avg: 82.30,
          competitor_price_min: 59.99,
          competitor_price_max: 119.99,
          demand_sensitivity_score: 5.7,
          profitability_impact: 8.9,
          recommendation_confidence: 85,
          recommendation_reason: 'Price competitive but room for optimization',
          projected_revenue_change: 11.4,
          projected_volume_change: -2,
          status: 'pending',
          created_at: '2024-01-12T16:45:00Z'
        },
        {
          id: 5,
          product_id: 105,
          product_name: 'USB-C Cable',
          seller_name: 'Tech Essentials',
          current_price: 19.99,
          recommended_price: 17.99,
          price_range_min: 14.99,
          price_range_max: 24.99,
          price_elasticity: -0.4,
          competitor_price_avg: 18.50,
          competitor_price_min: 12.99,
          competitor_price_max: 29.99,
          demand_sensitivity_score: 3.1,
          profitability_impact: -12.3,
          recommendation_confidence: 71,
          recommendation_reason: 'High competition - price reduction recommended',
          projected_revenue_change: -3.8,
          projected_volume_change: 25,
          status: 'rejected',
          created_at: '2024-01-11T11:20:00Z'
        }
      ];

      let filteredOptimizations = mockOptimizations;
      
      if (filterStatus !== 'all') {
        filteredOptimizations = mockOptimizations.filter(opt => opt.status === filterStatus);
      }

      setOptimizations(filteredOptimizations);
    } catch (error) {
      console.error('Failed to fetch pricing optimizations:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'implemented':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-blue-100 text-blue-800">Approved</Badge>;
      case 'implemented':
        return <Badge className="bg-green-100 text-green-800">Implemented</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600';
    if (confidence >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const updateOptimizationStatus = async (id: number, status: string) => {
    setOptimizations(prev => 
      prev.map(opt => 
        opt.id === id ? { ...opt, status: status as any } : opt
      )
    );
  };

  // Calculate summary metrics
  const totalOptimizations = optimizations.length;
  const avgConfidence = optimizations.reduce((sum, opt) => sum + opt.recommendation_confidence, 0) / totalOptimizations;
  const avgRevenueImpact = optimizations.reduce((sum, opt) => sum + opt.projected_revenue_change, 0) / totalOptimizations;
  const pendingCount = optimizations.filter(opt => opt.status === 'pending').length;
  const implementedCount = optimizations.filter(opt => opt.status === 'implemented').length;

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
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{totalOptimizations}</div>
                <div className="text-sm text-gray-600">Total Optimizations</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold">{avgConfidence.toFixed(0)}%</div>
                <div className="text-sm text-gray-600">Avg Confidence</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{formatPercentage(avgRevenueImpact)}</div>
                <div className="text-sm text-gray-600">Avg Revenue Impact</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <div className="text-2xl font-bold">{pendingCount}</div>
                <div className="text-sm text-gray-600">Pending Review</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{implementedCount}</div>
                <div className="text-sm text-gray-600">Implemented</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="competitive">Competitive Analysis</TabsTrigger>
          <TabsTrigger value="impact">Impact Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Pricing Optimization Opportunities</CardTitle>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="implemented">Implemented</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {optimizations.map((optimization) => (
                  <div key={optimization.id} className="p-6 border rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(optimization.status)}
                        <div>
                          <h3 className="font-semibold text-lg">{optimization.product_name}</h3>
                          <p className="text-sm text-gray-600">{optimization.seller_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {getStatusBadge(optimization.status)}
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Confidence</div>
                          <div className={`font-semibold ${getConfidenceColor(optimization.recommendation_confidence)}`}>
                            {optimization.recommendation_confidence}%
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">Current Price</div>
                        <div className="text-xl font-bold">{formatCurrency(optimization.current_price)}</div>
                      </div>
                      
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm text-gray-600">Recommended Price</div>
                        <div className="text-xl font-bold text-blue-600">
                          {formatCurrency(optimization.recommended_price)}
                        </div>
                      </div>
                      
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-sm text-gray-600">Revenue Impact</div>
                        <div className={`text-xl font-bold ${
                          optimization.projected_revenue_change > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatPercentage(optimization.projected_revenue_change)}
                        </div>
                      </div>
                      
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-sm text-gray-600">Volume Impact</div>
                        <div className={`text-xl font-bold ${
                          optimization.projected_volume_change > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatPercentage(optimization.projected_volume_change)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-1">Price Range</div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm">{formatCurrency(optimization.price_range_min)}</span>
                        <div className="flex-1">
                          <Progress 
                            value={
                              ((optimization.recommended_price - optimization.price_range_min) / 
                               (optimization.price_range_max - optimization.price_range_min)) * 100
                            } 
                            className="h-2"
                          />
                        </div>
                        <span className="text-sm">{formatCurrency(optimization.price_range_max)}</span>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="text-sm text-gray-600 mb-1">Recommendation Reason</div>
                      <p className="text-sm">{optimization.recommendation_reason}</p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Elasticity: </span>
                          <span className="font-medium">{optimization.price_elasticity}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Sensitivity: </span>
                          <span className="font-medium">{optimization.demand_sensitivity_score}/10</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Profit Impact: </span>
                          <span className={`font-medium ${
                            optimization.profitability_impact > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatPercentage(optimization.profitability_impact)}
                          </span>
                        </div>
                      </div>
                      
                      {optimization.status === 'pending' && (
                        <div className="flex items-center space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateOptimizationStatus(optimization.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateOptimizationStatus(optimization.id, 'rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">High Confidence Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimizations
                    .filter(opt => opt.recommendation_confidence >= 85)
                    .sort((a, b) => b.projected_revenue_change - a.projected_revenue_change)
                    .slice(0, 5)
                    .map(opt => (
                      <div key={opt.id} className="p-3 border rounded-lg">
                        <div className="font-medium">{opt.product_name}</div>
                        <div className="text-sm text-gray-600">{opt.seller_name}</div>
                        <div className="flex justify-between mt-2 text-sm">
                          <span>Revenue Impact:</span>
                          <span className="font-semibold text-green-600">
                            {formatPercentage(opt.projected_revenue_change)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-yellow-600">Medium Risk Adjustments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimizations
                    .filter(opt => opt.recommendation_confidence >= 70 && opt.recommendation_confidence < 85)
                    .sort((a, b) => Math.abs(a.projected_revenue_change) - Math.abs(b.projected_revenue_change))
                    .slice(0, 5)
                    .map(opt => (
                      <div key={opt.id} className="p-3 border rounded-lg">
                        <div className="font-medium">{opt.product_name}</div>
                        <div className="text-sm text-gray-600">{opt.seller_name}</div>
                        <div className="flex justify-between mt-2 text-sm">
                          <span>Confidence:</span>
                          <span className="font-semibold">{opt.recommendation_confidence}%</span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">High Risk Warnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimizations
                    .filter(opt => opt.recommendation_confidence < 70)
                    .sort((a, b) => a.recommendation_confidence - b.recommendation_confidence)
                    .slice(0, 5)
                    .map(opt => (
                      <div key={opt.id} className="p-3 border rounded-lg">
                        <div className="font-medium">{opt.product_name}</div>
                        <div className="text-sm text-gray-600">{opt.seller_name}</div>
                        <div className="flex justify-between mt-2 text-sm">
                          <span>Confidence:</span>
                          <span className="font-semibold text-red-600">
                            {opt.recommendation_confidence}%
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
          <Card>
            <CardHeader>
              <CardTitle>Competitive Price Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {optimizations.map(opt => (
                  <div key={opt.id} className="p-4 border rounded-lg">
                    <h3 className="font-semibold mb-3">{opt.product_name}</h3>
                    
                    <div className="grid grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Your Price</div>
                        <div className="text-lg font-bold">{formatCurrency(opt.current_price)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Recommended</div>
                        <div className="text-lg font-bold text-blue-600">
                          {formatCurrency(opt.recommended_price)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Market Avg</div>
                        <div className="text-lg font-bold text-gray-600">
                          {formatCurrency(opt.competitor_price_avg)}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-gray-600">Market Range</div>
                        <div className="text-sm text-gray-600">
                          {formatCurrency(opt.competitor_price_min)} - {formatCurrency(opt.competitor_price_max)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <span className="text-gray-600">Position: </span>
                        <span className={
                          opt.current_price < opt.competitor_price_avg ? 'text-green-600' :
                          opt.current_price > opt.competitor_price_avg ? 'text-red-600' : 'text-gray-600'
                        }>
                          {opt.current_price < opt.competitor_price_avg ? 'Below Market' :
                           opt.current_price > opt.competitor_price_avg ? 'Above Market' : 'At Market'}
                        </span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-600">Price Elasticity: </span>
                        <span className="font-medium">{opt.price_elasticity}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impact" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Impact Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimizations
                    .sort((a, b) => b.projected_revenue_change - a.projected_revenue_change)
                    .map(opt => (
                      <div key={opt.id} className="flex items-center justify-between">
                        <span className="text-sm">{opt.product_name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32">
                            <Progress 
                              value={Math.min(Math.abs(opt.projected_revenue_change) * 2, 100)} 
                              className="h-2"
                            />
                          </div>
                          <span className={`text-sm font-medium w-16 text-right ${
                            opt.projected_revenue_change > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatPercentage(opt.projected_revenue_change)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Volume Impact Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {optimizations
                    .sort((a, b) => Math.abs(b.projected_volume_change) - Math.abs(a.projected_volume_change))
                    .map(opt => (
                      <div key={opt.id} className="flex items-center justify-between">
                        <span className="text-sm">{opt.product_name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32">
                            <Progress 
                              value={Math.min(Math.abs(opt.projected_volume_change) * 2, 100)} 
                              className="h-2"
                            />
                          </div>
                          <span className={`text-sm font-medium w-16 text-right ${
                            opt.projected_volume_change > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatPercentage(opt.projected_volume_change)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Implementation Status */}
          <Card>
            <CardHeader>
              <CardTitle>Implementation Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Pending Review</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={(pendingCount / totalOptimizations) * 100} className="w-32 h-2" />
                    <span className="text-sm font-medium">{pendingCount}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Approved</span>
                  <div className="flex items-center space-x-2">
                    <Progress 
                      value={(optimizations.filter(opt => opt.status === 'approved').length / totalOptimizations) * 100} 
                      className="w-32 h-2" 
                    />
                    <span className="text-sm font-medium">
                      {optimizations.filter(opt => opt.status === 'approved').length}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Implemented</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={(implementedCount / totalOptimizations) * 100} className="w-32 h-2" />
                    <span className="text-sm font-medium">{implementedCount}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Rejected</span>
                  <div className="flex items-center space-x-2">
                    <Progress 
                      value={(optimizations.filter(opt => opt.status === 'rejected').length / totalOptimizations) * 100} 
                      className="w-32 h-2" 
                    />
                    <span className="text-sm font-medium">
                      {optimizations.filter(opt => opt.status === 'rejected').length}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};