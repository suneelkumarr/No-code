import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TestTube, 
  Play, 
  Pause, 
  StopCircle, 
  TrendingUp, 
  TrendingDown,
  Users,
  Target,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  Clock,
  Zap
} from 'lucide-react';

interface ABTest {
  id: number;
  test_name: string;
  test_description: string;
  feature_type: 'search_algorithm' | 'recommendations' | 'pricing' | 'ui_layout' | 'promotions';
  start_date: string;
  end_date?: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  variants: {
    name: string;
    traffic_allocation: number;
    conversions: number;
    visitors: number;
    conversion_rate: number;
    confidence_level?: number;
    p_value?: number;
    is_significant: boolean;
  }[];
  success_metrics: string[];
  sample_size_needed: number;
  current_sample_size: number;
  statistical_significance: number;
  business_impact?: number;
}

interface ABTestDashboardProps {
  featureType?: 'all' | 'search_algorithm' | 'recommendations' | 'pricing' | 'ui_layout' | 'promotions';
}

export const ABTestDashboard: React.FC<ABTestDashboardProps> = ({
  featureType = 'all'
}) => {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedFeatureType, setSelectedFeatureType] = useState(featureType);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchABTests();
  }, [selectedFeatureType]);

  const fetchABTests = async () => {
    setLoading(true);
    try {
      // Mock A/B test data
      const mockTests: ABTest[] = [
        {
          id: 1,
          test_name: 'Enhanced Search Algorithm',
          test_description: 'Testing new search relevance algorithm vs current implementation',
          feature_type: 'search_algorithm',
          start_date: '2024-01-10T00:00:00Z',
          end_date: '2024-02-10T00:00:00Z',
          status: 'running',
          variants: [
            {
              name: 'Control',
              traffic_allocation: 50,
              conversions: 1247,
              visitors: 12450,
              conversion_rate: 10.02,
              is_significant: false
            },
            {
              name: 'Variant A',
              traffic_allocation: 50,
              conversions: 1389,
              visitors: 12380,
              conversion_rate: 11.22,
              confidence_level: 92.3,
              p_value: 0.045,
              is_significant: true
            }
          ],
          success_metrics: ['conversion_rate', 'bounce_rate', 'search_satisfaction'],
          sample_size_needed: 25000,
          current_sample_size: 24830,
          statistical_significance: 92.3,
          business_impact: 15.2
        },
        {
          id: 2,
          test_name: 'Personalized Product Recommendations',
          test_description: 'AI-powered recommendations vs collaborative filtering',
          feature_type: 'recommendations',
          start_date: '2024-01-05T00:00:00Z',
          end_date: '2024-02-05T00:00:00Z',
          status: 'completed',
          variants: [
            {
              name: 'Control',
              traffic_allocation: 50,
              conversions: 2156,
              visitors: 18420,
              conversion_rate: 11.70,
              confidence_level: 95.8,
              p_value: 0.012,
              is_significant: true
            },
            {
              name: 'Variant A',
              traffic_allocation: 50,
              conversions: 2456,
              visitors: 18650,
              conversion_rate: 13.17,
              confidence_level: 95.8,
              p_value: 0.012,
              is_significant: true
            }
          ],
          success_metrics: ['click_through_rate', 'conversion_rate', 'average_order_value'],
          sample_size_needed: 35000,
          current_sample_size: 37070,
          statistical_significance: 95.8,
          business_impact: 22.4
        },
        {
          id: 3,
          test_name: 'Dynamic Pricing Display',
          test_description: 'Testing price prominence and format for better conversion',
          feature_type: 'pricing',
          start_date: '2024-01-15T00:00:00Z',
          status: 'running',
          variants: [
            {
              name: 'Control',
              traffic_allocation: 33.3,
              conversions: 567,
              visitors: 8900,
              conversion_rate: 6.37,
              is_significant: false
            },
            {
              name: 'Variant A',
              traffic_allocation: 33.3,
              conversions: 623,
              visitors: 8920,
              conversion_rate: 6.98,
              confidence_level: 78.2,
              p_value: 0.125,
              is_significant: false
            },
            {
              name: 'Variant B',
              traffic_allocation: 33.4,
              conversions: 598,
              visitors: 8940,
              conversion_rate: 6.69,
              is_significant: false
            }
          ],
          success_metrics: ['conversion_rate', 'cart_abandonment_rate'],
          sample_size_needed: 15000,
          current_sample_size: 26760,
          statistical_significance: 78.2,
          business_impact: 8.9
        },
        {
          id: 4,
          test_name: 'Checkout Flow Optimization',
          test_description: 'Simplified single-page checkout vs multi-step process',
          feature_type: 'ui_layout',
          start_date: '2023-12-20T00:00:00Z',
          end_date: '2024-01-20T00:00:00Z',
          status: 'completed',
          variants: [
            {
              name: 'Control',
              traffic_allocation: 50,
              conversions: 1834,
              visitors: 15200,
              conversion_rate: 12.07,
              confidence_level: 94.2,
              p_value: 0.023,
              is_significant: true
            },
            {
              name: 'Variant A',
              traffic_allocation: 50,
              conversions: 2067,
              visitors: 15150,
              conversion_rate: 13.64,
              confidence_level: 94.2,
              p_value: 0.023,
              is_significant: true
            }
          ],
          success_metrics: ['completion_rate', 'conversion_rate', 'average_completion_time'],
          sample_size_needed: 30000,
          current_sample_size: 30350,
          statistical_significance: 94.2,
          business_impact: 18.7
        },
        {
          id: 5,
          test_name: 'Flash Sale Promotion Design',
          test_description: 'Different urgency indicators and countdown timers',
          feature_type: 'promotions',
          start_date: '2024-01-08T00:00:00Z',
          status: 'paused',
          variants: [
            {
              name: 'Control',
              traffic_allocation: 50,
              conversions: 432,
              visitors: 5600,
              conversion_rate: 7.71,
              is_significant: false
            },
            {
              name: 'Variant A',
              traffic_allocation: 50,
              conversions: 456,
              visitors: 5580,
              conversion_rate: 8.17,
              confidence_level: 65.4,
              p_value: 0.234,
              is_significant: false
            }
          ],
          success_metrics: ['conversion_rate', 'revenue_per_visitor'],
          sample_size_needed: 12000,
          current_sample_size: 11180,
          statistical_significance: 65.4,
          business_impact: 6.2
        }
      ];

      let filteredTests = mockTests;
      
      if (selectedFeatureType !== 'all') {
        filteredTests = mockTests.filter(test => test.feature_type === selectedFeatureType);
      }

      setTests(filteredTests);
    } catch (error) {
      console.error('Failed to fetch A/B tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Play className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'cancelled':
        return <StopCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'running':
        return <Badge className="bg-green-100 text-green-800">Running</Badge>;
      case 'paused':
        return <Badge className="bg-yellow-100 text-yellow-800">Paused</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getFeatureTypeBadge = (type: string) => {
    const colors = {
      'search_algorithm': 'bg-purple-100 text-purple-800',
      'recommendations': 'bg-blue-100 text-blue-800',
      'pricing': 'bg-green-100 text-green-800',
      'ui_layout': 'bg-orange-100 text-orange-800',
      'promotions': 'bg-pink-100 text-pink-800'
    };
    
    return (
      <Badge className={colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {type.replace('_', ' ')}
      </Badge>
    );
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const updateTestStatus = async (testId: number, newStatus: string) => {
    setTests(prev => 
      prev.map(test => 
        test.id === testId ? { ...test, status: newStatus as any } : test
      )
    );
  };

  // Calculate summary metrics
  const totalTests = tests.length;
  const runningTests = tests.filter(test => test.status === 'running').length;
  const completedTests = tests.filter(test => test.status === 'completed').length;
  const significantTests = tests.filter(test => 
    test.variants.some(v => v.is_significant)
  ).length;
  const avgBusinessImpact = tests
    .filter(test => test.business_impact !== undefined)
    .reduce((sum, test) => sum + (test.business_impact || 0), 0) / 
    Math.max(tests.filter(test => test.business_impact !== undefined).length, 1);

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
              <TestTube className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{totalTests}</div>
                <div className="text-sm text-gray-600">Total Tests</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Play className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{runningTests}</div>
                <div className="text-sm text-gray-600">Running</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{completedTests}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{significantTests}</div>
                <div className="text-sm text-gray-600">Significant Results</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{formatPercentage(avgBusinessImpact)}</div>
                <div className="text-sm text-gray-600">Avg Impact</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Test Overview</TabsTrigger>
          <TabsTrigger value="active">Active Tests</TabsTrigger>
          <TabsTrigger value="results">Results & Impact</TabsTrigger>
          <TabsTrigger value="planning">Test Planning</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>A/B Tests Overview</CardTitle>
                <select 
                  value={selectedFeatureType}
                  onChange={(e) => setSelectedFeatureType(e.target.value as any)}
                  className="px-3 py-1 border rounded-md text-sm"
                >
                  <option value="all">All Features</option>
                  <option value="search_algorithm">Search Algorithm</option>
                  <option value="recommendations">Recommendations</option>
                  <option value="pricing">Pricing</option>
                  <option value="ui_layout">UI Layout</option>
                  <option value="promotions">Promotions</option>
                </select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tests.map((test) => (
                  <div key={test.id} className="p-6 border rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(test.status)}
                        <div>
                          <h3 className="font-semibold text-lg">{test.test_name}</h3>
                          <p className="text-sm text-gray-600">{test.test_description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        {getFeatureTypeBadge(test.feature_type)}
                        {getStatusBadge(test.status)}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">Sample Size</div>
                        <div className="text-lg font-bold">
                          {test.current_sample_size.toLocaleString()} / {test.sample_size_needed.toLocaleString()}
                        </div>
                        <Progress 
                          value={(test.current_sample_size / test.sample_size_needed) * 100} 
                          className="h-2 mt-2"
                        />
                      </div>
                      
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm text-gray-600">Statistical Significance</div>
                        <div className="text-lg font-bold text-blue-600">
                          {formatPercentage(test.statistical_significance)}
                        </div>
                      </div>
                      
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-sm text-gray-600">Business Impact</div>
                        <div className="text-lg font-bold text-green-600">
                          {test.business_impact ? formatPercentage(test.business_impact) : 'N/A'}
                        </div>
                      </div>
                      
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-sm text-gray-600">Duration</div>
                        <div className="text-lg font-bold">
                          {Math.ceil((new Date(test.end_date || new Date()).getTime() - new Date(test.start_date).getTime()) / (1000 * 60 * 60 * 24))} days
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      {test.variants.map((variant, index) => (
                        <div key={variant.name} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{variant.name}</span>
                            <span className="text-sm text-gray-600">
                              {formatPercentage(variant.traffic_allocation)}
                            </span>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Visitors:</span>
                              <span>{variant.visitors.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Conversions:</span>
                              <span>{variant.conversions.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Conv. Rate:</span>
                              <span className="font-medium">{formatPercentage(variant.conversion_rate)}</span>
                            </div>
                            {variant.confidence_level && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">Confidence:</span>
                                <span className={`font-medium ${
                                  variant.is_significant ? 'text-green-600' : 'text-yellow-600'
                                }`}>
                                  {formatPercentage(variant.confidence_level)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <strong>Success Metrics:</strong> {test.success_metrics.join(', ')}
                      </div>
                      
                      {test.status === 'running' && (
                        <div className="flex items-center space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateTestStatus(test.id, 'paused')}
                          >
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateTestStatus(test.id, 'cancelled')}
                          >
                            <StopCircle className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      )}
                      
                      {test.status === 'paused' && (
                        <Button 
                          size="sm"
                          onClick={() => updateTestStatus(test.id, 'running')}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Resume
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {tests.filter(test => test.status === 'running').map(test => (
              <Card key={test.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{test.test_name}</CardTitle>
                    {getStatusBadge(test.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Sample Progress</span>
                        <span>
                          {test.current_sample_size.toLocaleString()} / {test.sample_size_needed.toLocaleString()}
                        </span>
                      </div>
                      <Progress value={(test.current_sample_size / test.sample_size_needed) * 100} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {test.variants.map(variant => (
                        <div key={variant.name} className="p-3 border rounded-lg">
                          <div className="font-medium mb-2">{variant.name}</div>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span>Conversion Rate:</span>
                              <span className="font-medium">{formatPercentage(variant.conversion_rate)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Visitors:</span>
                              <span>{variant.visitors.toLocaleString()}</span>
                            </div>
                            {variant.confidence_level && (
                              <div className="flex justify-between">
                                <span>Confidence:</span>
                                <span className={`font-medium ${
                                  variant.is_significant ? 'text-green-600' : 'text-yellow-600'
                                }`}>
                                  {formatPercentage(variant.confidence_level)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="text-sm">
                        <span className="text-gray-600">Statistical Significance: </span>
                        <span className="font-medium">{formatPercentage(test.statistical_significance)}</span>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Pause className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <BarChart3 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistical Significance Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tests.map(test => (
                    <div key={test.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{test.test_name}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32">
                          <Progress value={test.statistical_significance} className="h-2" />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {formatPercentage(test.statistical_significance)}
                        </span>
                        {test.variants.some(v => v.is_significant) && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Business Impact Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tests
                    .filter(test => test.business_impact !== undefined)
                    .sort((a, b) => (b.business_impact || 0) - (a.business_impact || 0))
                    .map(test => (
                      <div key={test.id} className="flex items-center justify-between">
                        <span className="text-sm font-medium">{test.test_name}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-32">
                            <Progress 
                              value={Math.min(Math.abs(test.business_impact || 0) * 5, 100)} 
                              className="h-2" 
                            />
                          </div>
                          <span className={`text-sm font-medium w-12 text-right ${
                            (test.business_impact || 0) > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formatPercentage(test.business_impact || 0)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="planning" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Recommended Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Mobile Checkout Flow</div>
                    <div className="text-sm text-gray-600 mb-2">Simplify mobile checkout process</div>
                    <div className="flex justify-between text-sm">
                      <span>Expected Impact:</span>
                      <span className="font-medium text-green-600">+12% conversion</span>
                    </div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Trust Badge Display</div>
                    <div className="text-sm text-gray-600 mb-2">Add security badges to product pages</div>
                    <div className="flex justify-between text-sm">
                      <span>Expected Impact:</span>
                      <span className="font-medium text-green-600">+8% conversion</span>
                    </div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Product Image Zoom</div>
                    <div className="text-sm text-gray-600 mb-2">Interactive product image zoom</div>
                    <div className="flex justify-between text-sm">
                      <span>Expected Impact:</span>
                      <span className="font-medium text-green-600">+15% engagement</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-yellow-600">High Priority Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Search Autocomplete</div>
                    <div className="text-sm text-gray-600 mb-2">Real-time search suggestions</div>
                    <div className="flex justify-between text-sm">
                      <span>Priority:</span>
                      <span className="font-medium text-yellow-600">High</span>
                    </div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium">Quick View Modal</div>
                    <div className="text-sm text-gray-600 mb-2">Product preview without page跳转</div>
                    <div className="flex justify-between text-sm">
                      <span>Priority:</span>
                      <span className="font-medium text-yellow-600">High</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Test Planning Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-2">
                    <Zap className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div>
                      <div className="font-medium">Minimum Sample Size</div>
                      <div className="text-gray-600">Ensure statistical power ≥ 80%</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <Target className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div>
                      <div className="font-medium">Primary Metric</div>
                      <div className="text-gray-600">Focus on key business outcome</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <Clock className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div>
                      <div className="font-medium">Test Duration</div>
                      <div className="text-gray-600">Run for full business cycle (1-4 weeks)</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 mt-0.5 text-blue-600" />
                    <div>
                      <div className="font-medium">Significance Level</div>
                      <div className="text-gray-600">95% confidence (p-value ≤ 0.05)</div>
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