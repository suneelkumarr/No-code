import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  Users, 
  TrendingUp,
  Search,
  Filter,
  Download,
  RefreshCw,
  Target
} from 'lucide-react';

interface CLVPredictionProps {}

interface CLVCustomer {
  customerId: string;
  name: string;
  email: string;
  predictedCLV: number;
  predictedPurchaseValue: number;
  predictedPurchaseFrequency: number;
  predictedLifetimeMonths: number;
  confidenceLevel: 'high' | 'medium' | 'low';
  behavioralSegments: string[];
  valueDrivers: Record<string, any>;
  retentionProbability: number;
  tenureMonths: number;
  avgOrderValue: number;
}

const CLVPrediction: React.FC<CLVPredictionProps> = () => {
  const [customers, setCustomers] = useState<CLVCustomer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CLVCustomer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<CLVCustomer | null>(null);

  useEffect(() => {
    loadCLVPredictions();
  }, []);

  useEffect(() => {
    filterCustomers();
  }, [customers, searchTerm, segmentFilter]);

  const loadCLVPredictions = async () => {
    try {
      // Simulate API call to load CLV predictions
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: CLVCustomer[] = [
        {
          customerId: 'cust_001',
          name: 'Emily Rodriguez',
          email: 'emily.rodriguez@email.com',
          predictedCLV: 4850,
          predictedPurchaseValue: 125.50,
          predictedPurchaseFrequency: 2.3,
          predictedLifetimeMonths: 48,
          confidenceLevel: 'high',
          behavioralSegments: ['High Value', 'Premium Customer', 'Frequent Buyer'],
          valueDrivers: {
            contract_type: 'two_year',
            tenure_impact: 'positive',
            service_addons: { tech_support: true, streaming_services: 2 },
            purchase_pattern: { frequency: 28, avg_amount: 125.50 }
          },
          retentionProbability: 0.89,
          tenureMonths: 36,
          avgOrderValue: 125.50
        },
        {
          customerId: 'cust_002',
          name: 'David Chen',
          email: 'david.chen@email.com',
          predictedCLV: 2150,
          predictedPurchaseValue: 78.25,
          predictedPurchaseFrequency: 1.8,
          predictedLifetimeMonths: 24,
          confidenceLevel: 'medium',
          behavioralSegments: ['Medium Value', 'Standard Customer', 'Regular Customer'],
          valueDrivers: {
            contract_type: 'one_year',
            tenure_impact: 'neutral',
            service_addons: { tech_support: false, streaming_services: 1 },
            purchase_pattern: { frequency: 18, avg_amount: 78.25 }
          },
          retentionProbability: 0.72,
          tenureMonths: 18,
          avgOrderValue: 78.25
        },
        {
          customerId: 'cust_003',
          name: 'Sarah Williams',
          email: 'sarah.williams@email.com',
          predictedCLV: 6750,
          predictedPurchaseValue: 185.75,
          predictedPurchaseFrequency: 3.1,
          predictedLifetimeMonths: 60,
          confidenceLevel: 'high',
          behavioralSegments: ['High Value', 'Premium Customer', 'Frequent Buyer'],
          valueDrivers: {
            contract_type: 'two_year',
            tenure_impact: 'positive',
            service_addons: { tech_support: true, streaming_services: 3 },
            purchase_pattern: { frequency: 42, avg_amount: 185.75 }
          },
          retentionProbability: 0.93,
          tenureMonths: 48,
          avgOrderValue: 185.75
        },
        {
          customerId: 'cust_004',
          name: 'Michael Johnson',
          email: 'michael.johnson@email.com',
          predictedCLV: 1250,
          predictedPurchaseValue: 45.80,
          predictedPurchaseFrequency: 0.9,
          predictedLifetimeMonths: 18,
          confidenceLevel: 'low',
          behavioralSegments: ['Low Value', 'Basic Customer', 'Occasional Customer'],
          valueDrivers: {
            contract_type: 'monthly',
            tenure_impact: 'neutral',
            service_addons: { tech_support: false, streaming_services: 0 },
            purchase_pattern: { frequency: 6, avg_amount: 45.80 }
          },
          retentionProbability: 0.58,
          tenureMonths: 6,
          avgOrderValue: 45.80
        },
        {
          customerId: 'cust_005',
          name: 'Lisa Anderson',
          email: 'lisa.anderson@email.com',
          predictedCLV: 3420,
          predictedPurchaseValue: 95.25,
          predictedPurchaseFrequency: 2.1,
          predictedLifetimeMonths: 36,
          confidenceLevel: 'medium',
          behavioralSegments: ['Medium Value', 'Standard Customer', 'Regular Customer'],
          valueDrivers: {
            contract_type: 'one_year',
            tenure_impact: 'positive',
            service_addons: { tech_support: true, streaming_services: 1 },
            purchase_pattern: { frequency: 22, avg_amount: 95.25 }
          },
          retentionProbability: 0.81,
          tenureMonths: 24,
          avgOrderValue: 95.25
        }
      ];

      setCustomers(mockData);
      setSelectedCustomer(mockData[0]);
    } catch (error) {
      console.error('Failed to load CLV predictions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterCustomers = () => {
    let filtered = customers;

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.customerId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (segmentFilter !== 'all') {
      filtered = filtered.filter(customer =>
        customer.behavioralSegments.some(segment => 
          segment.toLowerCase().includes(segmentFilter.toLowerCase())
        )
      );
    }

    setFilteredCustomers(filtered);
  };

  const getConfidenceColor = (confidenceLevel: string) => {
    switch (confidenceLevel) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getConfidenceBadgeVariant = (confidenceLevel: string) => {
    switch (confidenceLevel) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'destructive';
      default: return 'outline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredCustomers, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clv_predictions_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewAnalysis = () => {
    setIsLoading(true);
    loadCLVPredictions();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const totalCLV = customers.reduce((sum, c) => sum + c.predictedCLV, 0);
  const avgCLV = totalCLV / customers.length;
  const highValueCustomers = customers.filter(c => c.predictedCLV > 3000).length;
  const avgRetention = customers.reduce((sum, c) => sum + c.retentionProbability, 0) / customers.length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Customer Lifetime Value</h2>
          <p className="text-gray-600 mt-1">Predict customer lifetime value with behavioral modeling</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewAnalysis}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Run Analysis
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Predicted CLV</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(totalCLV)}
                </p>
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
                <p className="text-sm font-medium text-gray-600">Average CLV</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(avgCLV)}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Value Customers</p>
                <p className="text-2xl font-bold text-purple-600">{highValueCustomers}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Retention Rate</p>
                <p className="text-2xl font-bold text-orange-600">
                  {(avgRetention * 100).toFixed(1)}%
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
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={segmentFilter}
                onChange={(e) => setSegmentFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Segments</option>
                <option value="high value">High Value</option>
                <option value="medium value">Medium Value</option>
                <option value="low value">Low Value</option>
                <option value="premium">Premium</option>
                <option value="frequent">Frequent</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customer CLV Predictions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredCustomers.map((customer) => (
              <div
                key={customer.customerId}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedCustomer(customer)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{customer.name}</h3>
                    <p className="text-sm text-gray-500">{customer.email}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={getConfidenceBadgeVariant(customer.confidenceLevel)}>
                      {customer.confidenceLevel.toUpperCase()}
                    </Badge>
                    <div className="text-sm text-gray-500 mt-1">
                      {formatCurrency(customer.predictedCLV)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Predicted CLV</span>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrency(customer.predictedCLV)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                    <div>
                      <span>Avg Order Value: </span>
                      <span className="font-medium">{formatCurrency(customer.avgOrderValue)}</span>
                    </div>
                    <div>
                      <span>Purchase Frequency: </span>
                      <span className="font-medium">{customer.predictedPurchaseFrequency}/month</span>
                    </div>
                    <div>
                      <span>Lifetime: </span>
                      <span className="font-medium">{customer.predictedLifetimeMonths} months</span>
                    </div>
                    <div>
                      <span>Retention: </span>
                      <span className="font-medium">{(customer.retentionProbability * 100).toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-gray-500 mb-1">Behavioral Segments:</p>
                    <div className="flex flex-wrap gap-1">
                      {customer.behavioralSegments.slice(0, 2).map((segment, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {segment}
                        </Badge>
                      ))}
                      {customer.behavioralSegments.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{customer.behavioralSegments.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Customer Details */}
        <Card>
          <CardHeader>
            <CardTitle>CLV Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedCustomer ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedCustomer.name}</h3>
                  <p className="text-gray-600">{selectedCustomer.email}</p>
                  <p className="text-sm text-gray-500">ID: {selectedCustomer.customerId}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">CLV Prediction</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-center mb-4">
                      <div className="text-3xl font-bold text-green-600">
                        {formatCurrency(selectedCustomer.predictedCLV)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Confidence: {selectedCustomer.confidenceLevel}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          {formatCurrency(selectedCustomer.predictedPurchaseValue)}
                        </div>
                        <div className="text-gray-500">Avg Purchase Value</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-900">
                          {selectedCustomer.predictedPurchaseFrequency}/mo
                        </div>
                        <div className="text-gray-500">Purchase Frequency</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Customer Metrics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Current Tenure</span>
                      <span className="text-sm font-medium">{selectedCustomer.tenureMonths} months</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Predicted Lifetime</span>
                      <span className="text-sm font-medium">{selectedCustomer.predictedLifetimeMonths} months</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Retention Probability</span>
                      <span className="text-sm font-medium">{(selectedCustomer.retentionProbability * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={selectedCustomer.retentionProbability * 100} className="h-2" />
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Behavioral Segments</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCustomer.behavioralSegments.map((segment, index) => (
                      <Badge key={index} variant="default">
                        {segment}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Value Drivers</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Contract Type:</span>
                      <span className="text-sm font-medium capitalize">
                        {selectedCustomer.valueDrivers.contract_type.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tenure Impact:</span>
                      <span className={`text-sm font-medium capitalize ${
                        selectedCustomer.valueDrivers.tenure_impact === 'positive' ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        {selectedCustomer.valueDrivers.tenure_impact}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Tech Support:</span>
                      <span className="text-sm font-medium">
                        {selectedCustomer.valueDrivers.service_addons.tech_support ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Streaming Services:</span>
                      <span className="text-sm font-medium">
                        {selectedCustomer.valueDrivers.service_addons.streaming_services}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Purchase Pattern</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Frequency:</span>
                      <span className="text-sm font-medium">
                        {selectedCustomer.valueDrivers.purchase_pattern.frequency} purchases
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Average Amount:</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(selectedCustomer.valueDrivers.purchase_pattern.avg_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a customer to view detailed CLV analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CLVPrediction;