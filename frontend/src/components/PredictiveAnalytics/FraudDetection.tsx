import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  Download,
  RefreshCw,
  MapPin
} from 'lucide-react';

interface FraudDetectionProps {}

interface FraudTransaction {
  transactionId: string;
  customerId: string;
  customerName: string;
  amount: number;
  merchantCategory: string;
  timestamp: string;
  location: string;
  fraudProbability: number;
  riskScore: number;
  anomalyFeatures: string[];
  fraudIndicators: string[];
  detectionRulesTriggered: string[];
  actionRecommended: 'block' | 'review' | 'allow';
  paymentMethod: string;
  deviceFingerprint: string;
}

const FraudDetection: React.FC<FraudDetectionProps> = () => {
  const [transactions, setTransactions] = useState<FraudTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<FraudTransaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<FraudTransaction | null>(null);

  useEffect(() => {
    loadFraudDetections();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchTerm, riskFilter, actionFilter]);

  const loadFraudDetections = async () => {
    try {
      // Simulate API call to load fraud detections
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: FraudTransaction[] = [
        {
          transactionId: 'txn_001',
          customerId: 'cust_123',
          customerName: 'John Smith',
          amount: 2850.00,
          merchantCategory: 'Electronics',
          timestamp: '2024-11-01T14:30:00Z',
          location: 'New York, NY',
          fraudProbability: 89.2,
          riskScore: 89,
          anomalyFeatures: ['high_amount', 'geographic_anomaly'],
          fraudIndicators: ['Transaction amount exceeds normal limits', 'Transaction from unusual geographic location'],
          detectionRulesTriggered: ['high_amount', 'impossible_travel', 'velocity_check'],
          actionRecommended: 'block',
          paymentMethod: 'Credit Card',
          deviceFingerprint: 'dev_fp_789'
        },
        {
          transactionId: 'txn_002',
          customerId: 'cust_456',
          customerName: 'Sarah Johnson',
          amount: 45.99,
          merchantCategory: 'Retail',
          timestamp: '2024-11-01T10:15:00Z',
          location: 'Chicago, IL',
          fraudProbability: 12.3,
          riskScore: 12,
          anomalyFeatures: [],
          fraudIndicators: [],
          detectionRulesTriggered: [],
          actionRecommended: 'allow',
          paymentMethod: 'Debit Card',
          deviceFingerprint: 'dev_fp_456'
        },
        {
          transactionId: 'txn_003',
          customerId: 'cust_789',
          customerName: 'Mike Wilson',
          amount: 1250.00,
          merchantCategory: 'Travel',
          timestamp: '2024-11-01T08:45:00Z',
          location: 'Miami, FL',
          fraudProbability: 67.8,
          riskScore: 68,
          anomalyFeatures: ['device_anomaly', 'unusual_time'],
          fraudIndicators: ['Transaction from new or unrecognized device'],
          detectionRulesTriggered: ['new_device_transaction', 'after_hours_transaction'],
          actionRecommended: 'review',
          paymentMethod: 'Credit Card',
          deviceFingerprint: 'dev_fp_999'
        },
        {
          transactionId: 'txn_004',
          customerId: 'cust_321',
          customerName: 'Lisa Davis',
          amount: 0.50,
          merchantCategory: 'Digital Services',
          timestamp: '2024-11-01T16:20:00Z',
          location: 'Los Angeles, CA',
          fraudProbability: 23.4,
          riskScore: 23,
          anomalyFeatures: ['micro_transaction'],
          fraudIndicators: ['Unusually small transaction amount'],
          detectionRulesTriggered: ['micro_transaction'],
          actionRecommended: 'allow',
          paymentMethod: 'Digital Wallet',
          deviceFingerprint: 'dev_fp_321'
        },
        {
          transactionId: 'txn_005',
          customerId: 'cust_654',
          customerName: 'Robert Brown',
          amount: 4200.00,
          merchantCategory: 'Jewelry',
          timestamp: '2024-11-01T22:10:00Z',
          location: 'Las Vegas, NV',
          fraudProbability: 91.5,
          riskScore: 92,
          anomalyFeatures: ['high_amount', 'unusual_time', 'high_risk_category'],
          fraudIndicators: ['Transaction amount exceeds normal limits', 'High-risk merchant category'],
          detectionRulesTriggered: ['high_amount', 'after_hours_transaction', 'merchant_category_risk', 'velocity_check'],
          actionRecommended: 'block',
          paymentMethod: 'Credit Card',
          deviceFingerprint: 'dev_fp_654'
        },
        {
          transactionId: 'txn_006',
          customerId: 'cust_987',
          customerName: 'Emma Taylor',
          amount: 89.99,
          merchantCategory: 'Online Shopping',
          timestamp: '2024-11-01T12:30:00Z',
          location: 'Seattle, WA',
          fraudProbability: 34.7,
          riskScore: 35,
          anomalyFeatures: ['high_velocity'],
          fraudIndicators: ['High frequency of transactions'],
          detectionRulesTriggered: ['velocity_check'],
          actionRecommended: 'review',
          paymentMethod: 'Credit Card',
          deviceFingerprint: 'dev_fp_987'
        }
      ];

      setTransactions(mockData);
      setSelectedTransaction(mockData[0]);
    } catch (error) {
      console.error('Failed to load fraud detections:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    if (searchTerm) {
      filtered = filtered.filter(transaction =>
        transaction.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.merchantCategory.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (riskFilter !== 'all') {
      const threshold = riskFilter === 'high' ? 70 : riskFilter === 'medium' ? 40 : 0;
      filtered = filtered.filter(transaction => transaction.riskScore >= threshold);
    }

    if (actionFilter !== 'all') {
      filtered = filtered.filter(transaction => transaction.actionRecommended === actionFilter);
    }

    setFilteredTransactions(filtered);
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 70) return 'bg-red-500';
    if (riskScore >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getRiskBadgeVariant = (riskScore: number) => {
    if (riskScore >= 70) return 'destructive';
    if (riskScore >= 40) return 'default';
    return 'secondary';
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'block': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'review': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'allow': return <CheckCircle className="w-4 h-4 text-green-600" />;
      default: return null;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredTransactions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fraud_detections_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewAnalysis = () => {
    setIsLoading(true);
    loadFraudDetections();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const highRiskTransactions = transactions.filter(t => t.riskScore >= 70).length;
  const mediumRiskTransactions = transactions.filter(t => t.riskScore >= 40 && t.riskScore < 70).length;
  const lowRiskTransactions = transactions.filter(t => t.riskScore < 40).length;
  const blockedTransactions = transactions.filter(t => t.actionRecommended === 'block').length;
  const totalTransactionValue = transactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Fraud Detection</h2>
          <p className="text-gray-600 mt-1">Real-time fraud detection using anomaly detection algorithms</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewAnalysis}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Run Detection
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Risk</p>
                <p className="text-2xl font-bold text-red-600">{highRiskTransactions}</p>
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
                <p className="text-2xl font-bold text-yellow-600">{mediumRiskTransactions}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Risk</p>
                <p className="text-2xl font-bold text-green-600">{lowRiskTransactions}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Blocked</p>
                <p className="text-2xl font-bold text-red-600">{blockedTransactions}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(totalTransactionValue)}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Shield className="w-6 h-6 text-purple-600" />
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
                  placeholder="Search transactions..."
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
                <option value="high">High Risk (70+)</option>
                <option value="medium">Medium Risk (40-69)</option>
                <option value="low">Low Risk (<40)</option>
              </select>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Actions</option>
                <option value="block">Block</option>
                <option value="review">Review</option>
                <option value="allow">Allow</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fraud Detection Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.transactionId}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedTransaction(transaction)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{transaction.customerName}</h3>
                    <p className="text-sm text-gray-500">{transaction.merchantCategory}</p>
                    <p className="text-xs text-gray-400">{formatTime(transaction.timestamp)}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2 mb-1">
                      {getActionIcon(transaction.actionRecommended)}
                      <Badge variant={getRiskBadgeVariant(transaction.riskScore)}>
                        {transaction.riskScore}
                      </Badge>
                    </div>
                    <div className="text-sm font-bold text-gray-900">
                      {formatCurrency(transaction.amount)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Fraud Probability</span>
                    <span className="text-sm font-medium">{transaction.fraudProbability.toFixed(1)}%</span>
                  </div>
                  <Progress value={transaction.fraudProbability} className="h-2" />
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {transaction.location}
                    </span>
                    <span>{transaction.paymentMethod}</span>
                  </div>

                  {transaction.anomalyFeatures.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500 mb-1">Anomalies:</p>
                      <div className="flex flex-wrap gap-1">
                        {transaction.anomalyFeatures.slice(0, 2).map((feature, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {feature.replace('_', ' ')}
                          </Badge>
                        ))}
                        {transaction.anomalyFeatures.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{transaction.anomalyFeatures.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Transaction Details */}
        <Card>
          <CardHeader>
            <CardTitle>Fraud Analysis Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedTransaction ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedTransaction.customerName}</h3>
                  <p className="text-gray-600">Transaction ID: {selectedTransaction.transactionId}</p>
                  <p className="text-sm text-gray-500">{formatTime(selectedTransaction.timestamp)}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Transaction Details</h4>
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-bold text-lg">{formatCurrency(selectedTransaction.amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Merchant:</span>
                      <span className="font-medium">{selectedTransaction.merchantCategory}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium">{selectedTransaction.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{selectedTransaction.location}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Fraud Assessment</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Fraud Probability</span>
                        <span className="text-sm font-medium">{selectedTransaction.fraudProbability.toFixed(1)}%</span>
                      </div>
                      <Progress value={selectedTransaction.fraudProbability} className="h-3" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Risk Score:</span>
                        <span className="ml-2 font-bold">{selectedTransaction.riskScore}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Action:</span>
                        <div className="flex items-center space-x-1 ml-2">
                          {getActionIcon(selectedTransaction.actionRecommended)}
                          <span className="font-bold capitalize">{selectedTransaction.actionRecommended}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedTransaction.fraudIndicators.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Fraud Indicators</h4>
                    <div className="space-y-2">
                      {selectedTransaction.fraudIndicators.map((indicator, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-700">{indicator}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTransaction.detectionRulesTriggered.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Detection Rules Triggered</h4>
                    <div className="space-y-2">
                      {selectedTransaction.detectionRulesTriggered.map((rule, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-gray-700 capitalize">
                            {rule.replace(/_/g, ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTransaction.anomalyFeatures.length > 0 && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Anomaly Features</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTransaction.anomalyFeatures.map((feature, index) => (
                        <Badge key={index} variant="destructive" className="text-xs">
                          {feature.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select a transaction to view detailed fraud analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FraudDetection;