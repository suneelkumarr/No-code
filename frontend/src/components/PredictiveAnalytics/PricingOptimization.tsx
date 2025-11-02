import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  Search,
  Filter,
  Download,
  RefreshCw,
  Target,
  Zap
} from 'lucide-react';

interface PricingOptimizationProps {}

interface PricingRecommendation {
  productId: string;
  productName: string;
  category: string;
  currentPrice: number;
  optimalPrice: number;
  priceElasticity: number;
  demandAtOptimalPrice: number;
  revenueOptimizationScore: number;
  competitiveAnalysis: {
    averageCompetitorPrice: number;
    pricePosition: 'premium' | 'competitive' | 'value';
    competitivenessScore: number;
  };
  sensitivityAnalysis: {
    priceIncrease10Percent: {
      demandChange: number;
      revenueChange: number;
    };
    priceDecrease10Percent: {
      demandChange: number;
      revenueChange: number;
    };
  };
  marketConditions: {
    demandTrend: string;
    competitionIntensity: string;
    marketGrowth: number;
  };
}

const PricingOptimization: React.FC<PricingOptimizationProps> = () => {
  const [recommendations, setRecommendations] = useState<PricingRecommendation[]>([]);
  const [filteredRecommendations, setFilteredRecommendations] = useState<PricingRecommendation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [positionFilter, setPositionFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<PricingRecommendation | null>(null);

  useEffect(() => {
    loadPricingRecommendations();
  }, []);

  useEffect(() => {
    filterRecommendations();
  }, [recommendations, searchTerm, categoryFilter, positionFilter]);

  const loadPricingRecommendations = async () => {
    try {
      // Simulate API call to load pricing recommendations
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: PricingRecommendation[] = [
        {
          productId: 'prod_001',
          productName: 'Premium Wireless Headphones',
          category: 'Electronics',
          currentPrice: 299.99,
          optimalPrice: 279.99,
          priceElasticity: -1.2,
          demandAtOptimalPrice: 1245,
          revenueOptimizationScore: 0.89,
          competitiveAnalysis: {
            averageCompetitorPrice: 289.99,
            pricePosition: 'competitive',
            competitivenessScore: 0.15
          },
          sensitivityAnalysis: {
            priceIncrease10Percent: {
              demandChange: -0.12,
              revenueChange: 14560
            },
            priceDecrease10Percent: {
              demandChange: 0.12,
              revenueChange: -8760
            }
          },
          marketConditions: {
            demandTrend: 'growing',
            competitionIntensity: 'moderate',
            marketGrowth: 0.08
          }
        },
        {
          productId: 'prod_002',
          productName: 'Organic Protein Powder',
          category: 'Health & Fitness',
          currentPrice: 49.99,
          optimalPrice: 54.99,
          priceElasticity: -0.8,
          demandAtOptimalPrice: 856,
          revenueOptimizationScore: 0.92,
          competitiveAnalysis: {
            averageCompetitorPrice: 52.99,
            pricePosition: 'value',
            competitivenessScore: 0.08
          },
          sensitivityAnalysis: {
            priceIncrease10Percent: {
              demandChange: -0.08,
              revenueChange: 9840
            },
            priceDecrease10Percent: {
              demandChange: 0.08,
              revenueChange: -3240
            }
          },
          marketConditions: {
            demandTrend: 'stable',
            competitionIntensity: 'high',
            marketGrowth: 0.05
          }
        },
        {
          productId: 'prod_003',
          productName: 'Smart Home Security Camera',
          category: 'Smart Home',
          currentPrice: 149.99,
          optimalPrice: 164.99,
          priceElasticity: -1.5,
          demandAtOptimalPrice: 743,
          revenueOptimizationScore: 0.85,
          competitiveAnalysis: {
            averageCompetitorPrice: 159.99,
            pricePosition: 'competitive',
            competitivenessScore: 0.12
          },
          sensitivityAnalysis: {
            priceIncrease10Percent: {
              demandChange: -0.15,
              revenueChange: 18200
            },
            priceDecrease10Percent: {
              demandChange: 0.15,
              revenueChange: -11200
            }
          },
          marketConditions: {
            demandTrend: 'growing',
            competitionIntensity: 'moderate',
            marketGrowth: 0.12
          }
        },
        {
          productId: 'prod_004',
          productName: 'Luxury Kitchen Blender',
          category: 'Kitchen',
          currentPrice: 399.99,
          optimalPrice: 379.99,
          priceElasticity: -0.9,
          demandAtOptimalPrice: 312,
          revenueOptimizationScore: 0.87,
          competitiveAnalysis: {
            averageCompetitorPrice: 389.99,
            pricePosition: 'premium',
            competitivenessScore: 0.18
          },
          sensitivityAnalysis: {
            priceIncrease10Percent: {
              demandChange: -0.09,
              revenueChange: 8760
            },
            priceDecrease10Percent: {
              demandChange: 0.09,
              revenueChange: -5640
            }
          },
          marketConditions: {
            demandTrend: 'declining',
            competitionIntensity: 'high',
            marketGrowth: -0.02
          }
        },
        {
          productId: 'prod_005',
          productName: 'Ergonomic Office Chair',
          category: 'Office',
          currentPrice: 249.99,
          optimalPrice: 234.99,
          priceElasticity: -1.1,
          demandAtOptimalPrice: 567,
          revenueOptimizationScore: 0.91,
          competitiveAnalysis: {
            averageCompetitorPrice: 239.99,
            pricePosition: 'competitive',
            competitivenessScore: 0.10
          },
          sensitivityAnalysis: {
            priceIncrease10Percent: {
              demandChange: -0.11,
              revenueChange: 12340
            },
            priceDecrease10Percent: {
              demandChange: 0.11,
              revenueChange: -7890
            }
          },
          marketConditions: {
            demandTrend: 'growing',
            competitionIntensity: 'low',
            marketGrowth: 0.15
          }
        }
      ];

      setRecommendations(mockData);
      setSelectedProduct(mockData[0]);
    } catch (error) {
      console.error('Failed to load pricing recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterRecommendations = () => {
    let filtered = recommendations;

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.productId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    if (positionFilter !== 'all') {
      filtered = filtered.filter(product => product.competitiveAnalysis.pricePosition === positionFilter);
    }

    setFilteredRecommendations(filtered);
  };

  const getCategories = () => {
    const categories = [...new Set(recommendations.map(p => p.category))];
    return categories;
  };

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'premium': return 'text-purple-600';
      case 'competitive': return 'text-blue-600';
      case 'value': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getPriceChange = (current: number, optimal: number) => {
    const change = ((optimal - current) / current) * 100;
    return change;
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredRecommendations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pricing_optimization_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewAnalysis = () => {
    setIsLoading(true);
    loadPricingRecommendations();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const avgRevenueOptimization = recommendations.reduce((sum, p) => sum + p.revenueOptimizationScore, 0) / recommendations.length;
  const premiumCount = recommendations.filter(p => p.competitiveAnalysis.pricePosition === 'premium').length;
  const competitiveCount = recommendations.filter(p => p.competitiveAnalysis.pricePosition === 'competitive').length;
  const valueCount = recommendations.filter(p => p.competitiveAnalysis.pricePosition === 'value').length;
  const totalCurrentRevenue = recommendations.reduce((sum, p) => sum + (p.currentPrice * p.demandAtOptimalPrice), 0);
  const totalOptimalRevenue = recommendations.reduce((sum, p) => sum + (p.optimalPrice * p.demandAtOptimalPrice), 0);

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pricing Optimization</h2>
          <p className="text-gray-600 mt-1">Optimize prices using demand elasticity modeling</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewAnalysis}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Run Optimization
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Revenue Score</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatPercentage(avgRevenueOptimization)}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Premium Position</p>
                <p className="text-2xl font-bold text-purple-600">{premiumCount}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Competitive</p>
                <p className="text-2xl font-bold text-blue-600">{competitiveCount}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Value Position</p>
                <p className="text-2xl font-bold text-green-600">{valueCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Potential Revenue Gain</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatPercentage((totalOptimalRevenue - totalCurrentRevenue) / totalCurrentRevenue)}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Categories</option>
                {getCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Positions</option>
                <option value="premium">Premium</option>
                <option value="competitive">Competitive</option>
                <option value="value">Value</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Pricing Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredRecommendations.map((product) => {
              const priceChange = getPriceChange(product.currentPrice, product.optimalPrice);
              return (
                <div
                  key={product.productId}
                  className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                  onClick={() => setSelectedProduct(product)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{product.productName}</h3>
                      <p className="text-sm text-gray-500">{product.category}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline" className={getPositionColor(product.competitiveAnalysis.pricePosition)}>
                        {product.competitiveAnalysis.pricePosition.toUpperCase()}
                      </Badge>
                      <div className="text-sm text-gray-500 mt-1">ID: {product.productId}</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-gray-500">Current Price</div>
                        <div className="text-lg font-bold text-gray-900">
                          {formatCurrency(product.currentPrice)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Optimal Price</div>
                        <div className="text-lg font-bold text-green-600">
                          {formatCurrency(product.optimalPrice)}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Price Change</span>
                      <span className={`text-sm font-medium ${
                        priceChange > 0 ? 'text-green-600' : priceChange < 0 ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {priceChange > 0 ? '+' : ''}{priceChange.toFixed(1)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Elasticity: </span>
                        <span className="font-medium">{product.priceElasticity.toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Expected Demand: </span>
                        <span className="font-medium">{product.demandAtOptimalPrice.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Revenue Optimization</span>
                      <span className="text-sm font-bold text-purple-600">
                        {formatPercentage(product.revenueOptimizationScore)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Product Details */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedProduct ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedProduct.productName}</h3>
                  <p className="text-gray-600">{selectedProduct.category}</p>
                  <p className="text-sm text-gray-500">ID: {selectedProduct.productId}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Price Optimization</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(selectedProduct.currentPrice)}
                        </div>
                        <div className="text-sm text-gray-500">Current Price</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {formatCurrency(selectedProduct.optimalPrice)}
                        </div>
                        <div className="text-sm text-gray-500">Optimal Price</div>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-600">
                        {getPriceChange(selectedProduct.currentPrice, selectedProduct.optimalPrice) > 0 ? '+' : ''}
                        {getPriceChange(selectedProduct.currentPrice, selectedProduct.optimalPrice).toFixed(1)}%
                      </div>
                      <div className="text-sm text-gray-500">Recommended Price Change</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Demand Analysis</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Price Elasticity:</span>
                      <span className="text-sm font-medium">{selectedProduct.priceElasticity.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Expected Demand at Optimal Price:</span>
                      <span className="text-sm font-medium">{selectedProduct.demandAtOptimalPrice.toLocaleString()} units</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Revenue Optimization Score:</span>
                      <span className="text-sm font-medium text-purple-600">
                        {formatPercentage(selectedProduct.revenueOptimizationScore)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Competitive Analysis</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Average Competitor Price:</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(selectedProduct.competitiveAnalysis.averageCompetitorPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Price Position:</span>
                      <Badge variant="outline" className={getPositionColor(selectedProduct.competitiveAnalysis.pricePosition)}>
                        {selectedProduct.competitiveAnalysis.pricePosition.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Competitiveness Score:</span>
                      <span className="text-sm font-medium">
                        {formatPercentage(selectedProduct.competitiveAnalysis.competitivenessScore)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Sensitivity Analysis</h4>
                  <div className="space-y-4">
                    <div className="bg-red-50 p-3 rounded-lg">
                      <div className="text-sm font-medium text-red-800 mb-2">10% Price Increase</div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-red-600">Demand Change:</span>
                          <span className="font-medium">{formatPercentage(selectedProduct.sensitivityAnalysis.priceIncrease10Percent.demandChange)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-red-600">Revenue Change:</span>
                          <span className="font-medium">
                            {formatCurrency(selectedProduct.sensitivityAnalysis.priceIncrease10Percent.revenueChange)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-sm font-medium text-blue-800 mb-2">10% Price Decrease</div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-blue-600">Demand Change:</span>
                          <span className="font-medium">{formatPercentage(selectedProduct.sensitivityAnalysis.priceDecrease10Percent.demandChange)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-blue-600">Revenue Change:</span>
                          <span className="font-medium">
                            {formatCurrency(selectedProduct.sensitivityAnalysis.priceDecrease10Percent.revenueChange)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Market Conditions</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Demand Trend:</span>
                      <span className="text-sm font-medium capitalize">{selectedProduct.marketConditions.demandTrend}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Competition Intensity:</span>
                      <span className="text-sm font-medium capitalize">{selectedProduct.marketConditions.competitionIntensity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Market Growth:</span>
                      <span className="text-sm font-medium">
                        {formatPercentage(selectedProduct.marketConditions.marketGrowth)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button className="w-full">
                  <Target className="w-4 h-4 mr-2" />
                  Implement Recommended Price
                </Button>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a product to view detailed pricing analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PricingOptimization;