import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  TrendingDown, 
  AlertTriangle, 
  Search,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';

interface ChurnPredictionProps {}

interface ChurnCustomer {
  customerId: string;
  name: string;
  email: string;
  churnProbability: number;
  riskLevel: 'high' | 'medium' | 'low';
  tenure: number;
  monthlyCharges: number;
  contractType: string;
  riskFactors: string[];
  recommendedActions: string[];
  survivalProbabilities: Record<string, number>;
}

const ChurnPrediction: React.FC<ChurnPredictionProps> = () => {
  const [customers, setCustomers] = useState<ChurnCustomer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<ChurnCustomer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<ChurnCustomer | null>(null);

  useEffect(() => {
    loadChurnPredictions();
  }, []);

  useEffect(() => {
    filterCustomers();
  }, [customers, searchTerm, riskFilter]);

  const loadChurnPredictions = async () => {
    try {
      // Simulate API call to load churn predictions
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: ChurnCustomer[] = [
        {
          customerId: 'cust_001',
          name: 'John Smith',
          email: 'john.smith@email.com',
          churnProbability: 87.3,
          riskLevel: 'high',
          tenure: 8,
          monthlyCharges: 89.99,
          contractType: 'monthly',
          riskFactors: ['Short customer tenure', 'Month-to-month contract', 'High monthly charges'],
          recommendedActions: ['Immediate retention campaign launch', 'Personal account manager assignment'],
          survivalProbabilities: {
            month_1: 0.89,
            month_3: 0.72,
            month_6: 0.58,
            month_12: 0.34
          }
        },
        {
          customerId: 'cust_002',
          name: 'Sarah Johnson',
          email: 'sarah.j@email.com',
          churnProbability: 45.2,
          riskLevel: 'medium',
          tenure: 18,
          monthlyCharges: 65.50,
          contractType: 'one_year',
          riskFactors: ['No tech support subscription'],
          recommendedActions: ['Proactive customer outreach', 'Service upgrade offers'],
          survivalProbabilities: {
            month_1: 0.95,
            month_3: 0.88,
            month_6: 0.79,
            month_12: 0.62
          }
        },
        {
          customerId: 'cust_003',
          name: 'Mike Wilson',
          email: 'mike.wilson@email.com',
          churnProbability: 12.8,
          riskLevel: 'low',
          tenure: 36,
          monthlyCharges: 45.00,
          contractType: 'two_year',
          riskFactors: [],
          recommendedActions: ['Continue excellent service', 'Loyalty program enrollment'],
          survivalProbabilities: {
            month_1: 0.98,
            month_3: 0.95,
            month_6: 0.91,
            month_12: 0.85
          }
        },
        {
          customerId: 'cust_004',
          name: 'Lisa Davis',
          email: 'lisa.davis@email.com',
          churnProbability: 72.1,
          riskLevel: 'high',
          tenure: 4,
          monthlyCharges: 95.75,
          contractType: 'monthly',
          riskFactors: ['Short customer tenure', 'High monthly charges', 'Electronic check payment'],
          recommendedActions: ['Immediate retention campaign launch', 'Discount offer', 'Payment method update'],
          survivalProbabilities: {
            month_1: 0.84,
            month_3: 0.65,
            month_6: 0.48,
            month_12: 0.22
          }
        },
        {
          customerId: 'cust_005',
          name: 'Robert Brown',
          email: 'robert.brown@email.com',
          churnProbability: 23.4,
          riskLevel: 'low',
          tenure: 24,
          monthlyCharges: 58.25,
          contractType: 'one_year',
          riskFactors: ['Multiple streaming services'],
          recommendedActions: ['Regular usage monitoring'],
          survivalProbabilities: {
            month_1: 0.96,
            month_3: 0.91,
            month_6: 0.84,
            month_12: 0.71
          }
        }
      ];

      setCustomers(mockData);
    } catch (error) {
      console.error('Failed to load churn predictions:', error);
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

    if (riskFilter !== 'all') {
      filtered = filtered.filter(customer => customer.riskLevel === riskFilter);
    }

    setFilteredCustomers(filtered);
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredCustomers, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `churn_predictions_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewAnalysis = () => {
    setIsLoading(true);
    loadChurnPredictions();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const highRiskCount = customers.filter(c => c.riskLevel === 'high').length;
  const mediumRiskCount = customers.filter(c => c.riskLevel === 'medium').length;
  const lowRiskCount = customers.filter(c => c.riskLevel === 'low').length;
  const avgChurnProbability = customers.reduce((sum, c) => sum + c.churnProbability, 0) / customers.length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Churn Prediction</h2>
          <p className="text-gray-600 mt-1">Identify customers at risk of churning</p>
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
                <p className="text-sm font-medium text-gray-600">High Risk</p>
                <p className="text-2xl font-bold text-red-600">{highRiskCount}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Medium Risk</p>
                <p className="text-2xl font-bold text-yellow-600">{mediumRiskCount}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Users className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Risk</p>
                <p className="text-2xl font-bold text-green-600">{lowRiskCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingDown className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Churn Risk</p>
                <p className="text-2xl font-bold text-gray-900">{avgChurnProbability.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="w-6 h-6 text-blue-600" />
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
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Risk Levels</option>
                <option value="high">High Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="low">Low Risk</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Customers at Risk</CardTitle>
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
                  <Badge variant={getRiskBadgeVariant(customer.riskLevel)}>
                    {customer.riskLevel.toUpperCase()}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Churn Probability</span>
                    <span className="text-sm font-medium">{customer.churnProbability.toFixed(1)}%</span>
                  </div>
                  <Progress value={customer.churnProbability} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Tenure: {customer.tenure} months</span>
                    <span>${customer.monthlyCharges}/month</span>
                  </div>
                </div>

                {customer.riskFactors.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 mb-1">Risk Factors:</p>
                    <div className="flex flex-wrap gap-1">
                      {customer.riskFactors.slice(0, 2).map((factor, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {factor}
                        </Badge>
                      ))}
                      {customer.riskFactors.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{customer.riskFactors.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Customer Details */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Details</CardTitle>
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
                  <h4 className="font-medium text-gray-900 mb-3">Churn Analysis</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-gray-600">Churn Probability</span>
                        <span className="text-sm font-medium">{selectedCustomer.churnProbability.toFixed(1)}%</span>
                      </div>
                      <Progress value={selectedCustomer.churnProbability} className="h-3" />
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Tenure:</span>
                        <span className="ml-2 font-medium">{selectedCustomer.tenure} months</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Monthly Charges:</span>
                        <span className="ml-2 font-medium">${selectedCustomer.monthlyCharges}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Contract:</span>
                        <span className="ml-2 font-medium">{selectedCustomer.contractType}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Risk Level:</span>
                        <Badge variant={getRiskBadgeVariant(selectedCustomer.riskLevel)} className="ml-2">
                          {selectedCustomer.riskLevel.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedCustomer.riskFactors.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Risk Factors</h4>
                    <div className="space-y-2">
                      {selectedCustomer.riskFactors.map((factor, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-gray-700">{factor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCustomer.recommendedActions.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Recommended Actions</h4>
                    <div className="space-y-2">
                      {selectedCustomer.recommendedActions.map((action, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm text-gray-700">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Survival Probabilities</h4>
                  <div className="space-y-2">
                    {Object.entries(selectedCustomer.survivalProbabilities).map(([period, probability]) => (
                      <div key={period} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{period.replace('_', ' ').toUpperCase()}</span>
                        <span className="text-sm font-medium">{(probability * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a customer to view detailed churn analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChurnPrediction;