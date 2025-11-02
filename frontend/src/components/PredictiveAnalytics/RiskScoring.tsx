import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  AlertTriangle, 
  TrendingUp,
  Search,
  Filter,
  Download,
  RefreshCw,
  Target,
  Users,
  Building
} from 'lucide-react';

interface RiskScoringProps {}

interface RiskAssessment {
  id: string;
  entityId: string;
  entityName: string;
  entityType: 'customer' | 'business' | 'transaction';
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  creditScore?: number;
  businessRiskScore?: number;
  riskFactors: string[];
  mitigationStrategies: string[];
  assessmentDate: string;
  validUntil: string;
  details: {
    customer?: {
      creditScore: number;
      debtToIncomeRatio: number;
      paymentHistory: string;
      creditUtilization: number;
    };
    business?: {
      businessAgeMonths: number;
      revenue: number;
      employeeCount: number;
      industryRisk: string;
    };
  };
}

const RiskScoring: React.FC<RiskScoringProps> = () => {
  const [assessments, setAssessments] = useState<RiskAssessment[]>([]);
  const [filteredAssessments, setFilteredAssessments] = useState<RiskAssessment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAssessment, setSelectedAssessment] = useState<RiskAssessment | null>(null);

  useEffect(() => {
    loadRiskAssessments();
  }, []);

  useEffect(() => {
    filterAssessments();
  }, [assessments, searchTerm, typeFilter, riskFilter]);

  const loadRiskAssessments = async () => {
    try {
      // Simulate API call to load risk assessments
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockData: RiskAssessment[] = [
        {
          id: 'risk_001',
          entityId: 'cust_123',
          entityName: 'John Smith',
          entityType: 'customer',
          riskScore: 25,
          riskLevel: 'low',
          creditScore: 785,
          businessRiskScore: undefined,
          riskFactors: ['Stable employment history', 'Good credit utilization'],
          mitigationStrategies: ['Continue monitoring', 'Standard credit terms'],
          assessmentDate: '2024-11-01T10:00:00Z',
          validUntil: '2024-12-01T10:00:00Z',
          details: {
            customer: {
              creditScore: 785,
              debtToIncomeRatio: 0.25,
              paymentHistory: 'excellent',
              creditUtilization: 0.15
            }
          }
        },
        {
          id: 'risk_002',
          entityId: 'cust_456',
          entityName: 'Sarah Johnson',
          entityType: 'customer',
          riskScore: 68,
          riskLevel: 'medium',
          creditScore: 645,
          businessRiskScore: undefined,
          riskFactors: ['Recent credit inquiries', 'Elevated debt-to-income ratio'],
          mitigationStrategies: ['Enhanced monitoring', 'Require down payment', 'Shorter payment terms'],
          assessmentDate: '2024-11-01T11:30:00Z',
          validUntil: '2024-12-01T11:30:00Z',
          details: {
            customer: {
              creditScore: 645,
              debtToIncomeRatio: 0.45,
              paymentHistory: 'good',
              creditUtilization: 0.35
            }
          }
        },
        {
          id: 'risk_003',
          entityId: 'cust_789',
          entityName: 'Mike Wilson',
          entityType: 'customer',
          riskScore: 87,
          riskLevel: 'high',
          creditScore: 520,
          businessRiskScore: undefined,
          riskFactors: ['Poor credit score', 'Recent bankruptcy', 'High credit utilization'],
          mitigationStrategies: ['Require collateral', 'Personal guarantee', 'Strict payment terms', 'Regular reviews'],
          assessmentDate: '2024-11-01T12:15:00Z',
          validUntil: '2024-12-01T12:15:00Z',
          details: {
            customer: {
              creditScore: 520,
              debtToIncomeRatio: 0.65,
              paymentHistory: 'poor',
              creditUtilization: 0.85
            }
          }
        },
        {
          id: 'risk_004',
          entityId: 'business_001',
          entityName: 'TechStart Inc.',
          entityType: 'business',
          riskScore: 42,
          riskLevel: 'medium',
          creditScore: undefined,
          businessRiskScore: 58,
          riskFactors: ['New business', 'High-growth industry', 'Limited operating history'],
          mitigationStrategies: ['Personal guarantee required', 'Quarterly reviews', 'Increased monitoring'],
          assessmentDate: '2024-11-01T14:20:00Z',
          validUntil: '2024-11-01T14:20:00Z',
          details: {
            business: {
              businessAgeMonths: 8,
              revenue: 2500000,
              employeeCount: 15,
              industryRisk: 'moderate'
            }
          }
        },
        {
          id: 'risk_005',
          entityId: 'business_002',
          entityName: 'Established Retail LLC',
          entityType: 'business',
          riskScore: 18,
          riskLevel: 'low',
          creditScore: undefined,
          businessRiskScore: 22,
          riskFactors: ['Long operating history', 'Stable revenue', 'Strong market position'],
          mitigationStrategies: ['Continue standard terms', 'Annual review'],
          assessmentDate: '2024-11-01T15:45:00Z',
          validUntil: '2024-12-01T15:45:00Z',
          details: {
            business: {
              businessAgeMonths: 120,
              revenue: 15000000,
              employeeCount: 85,
              industryRisk: 'low'
            }
          }
        },
        {
          id: 'risk_006',
          entityId: 'business_003',
          entityName: 'HighRisk Ventures',
          entityType: 'business',
          riskScore: 92,
          riskLevel: 'critical',
          creditScore: undefined,
          businessRiskScore: 88,
          riskFactors: ['Declining revenue', 'High employee turnover', 'Regulatory issues'],
          mitigationStrategies: ['Immediate review required', 'Require additional security', 'Limit exposure', 'Close monitoring'],
          assessmentDate: '2024-11-01T16:30:00Z',
          validUntil: '2024-11-01T16:30:00Z',
          details: {
            business: {
              businessAgeMonths: 36,
              revenue: -500000,
              employeeCount: 200,
              industryRisk: 'high'
            }
          }
        }
      ];

      setAssessments(mockData);
      setSelectedAssessment(mockData[0]);
    } catch (error) {
      console.error('Failed to load risk assessments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAssessments = () => {
    let filtered = assessments;

    if (searchTerm) {
      filtered = filtered.filter(assessment =>
        assessment.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        assessment.entityId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(assessment => assessment.entityType === typeFilter);
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter(assessment => assessment.riskLevel === riskFilter);
    }

    setFilteredAssessments(filtered);
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'default';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getScoreColor = (score: number) => {
    if (score <= 30) return 'text-green-600';
    if (score <= 60) return 'text-yellow-600';
    if (score <= 80) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const exportData = () => {
    const dataStr = JSON.stringify(filteredAssessments, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `risk_assessments_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const runNewAssessment = () => {
    setIsLoading(true);
    loadRiskAssessments();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const lowRiskCount = assessments.filter(a => a.riskLevel === 'low').length;
  const mediumRiskCount = assessments.filter(a => a.riskLevel === 'medium').length;
  const highRiskCount = assessments.filter(a => a.riskLevel === 'high').length;
  const criticalRiskCount = assessments.filter(a => a.riskLevel === 'critical').length;
  const avgRiskScore = assessments.reduce((sum, a) => sum + a.riskScore, 0) / assessments.length;
  const customerAssessments = assessments.filter(a => a.entityType === 'customer').length;
  const businessAssessments = assessments.filter(a => a.entityType === 'business').length;

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Risk Scoring</h2>
          <p className="text-gray-600 mt-1">Credit and business risk assessment with comprehensive scoring</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={exportData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={runNewAssessment}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Run Assessment
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Risk</p>
                <p className="text-2xl font-bold text-green-600">{lowRiskCount}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Shield className="w-6 h-6 text-green-600" />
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
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High Risk</p>
                <p className="text-2xl font-bold text-orange-600">{highRiskCount}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Risk</p>
                <p className="text-2xl font-bold text-red-600">{criticalRiskCount}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <Target className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Risk Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(avgRiskScore)}`}>
                  {avgRiskScore.toFixed(0)}
                </p>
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
                <p className="text-sm font-medium text-gray-600">Total Assessments</p>
                <p className="text-2xl font-bold text-blue-600">
                  {customerAssessments + businessAssessments}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Building className="w-6 h-6 text-blue-600" />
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
                  placeholder="Search entities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Types</option>
                <option value="customer">Customer</option>
                <option value="business">Business</option>
              </select>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Risk Levels</option>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
                <option value="critical">Critical Risk</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assessment List and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Risk Assessments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredAssessments.map((assessment) => (
              <div
                key={assessment.id}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 cursor-pointer transition-colors"
                onClick={() => setSelectedAssessment(assessment)}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${getRiskColor(assessment.riskLevel)}`}>
                      {assessment.entityType === 'customer' ? 
                        <Users className="w-4 h-4 text-white" /> : 
                        <Building className="w-4 h-4 text-white" />
                      }
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{assessment.entityName}</h3>
                      <p className="text-sm text-gray-500 capitalize">{assessment.entityType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getRiskBadgeVariant(assessment.riskLevel)}>
                      {assessment.riskLevel.toUpperCase()}
                    </Badge>
                    <div className="text-sm text-gray-500 mt-1">ID: {assessment.entityId}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Risk Score</span>
                    <span className={`text-lg font-bold ${getScoreColor(assessment.riskScore)}`}>
                      {assessment.riskScore}
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getRiskColor(assessment.riskLevel)}`}
                      style={{ width: `${assessment.riskScore}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                    <div>
                      <span>Credit Score: </span>
                      <span className="font-medium">
                        {assessment.creditScore ? assessment.creditScore : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span>Business Score: </span>
                      <span className="font-medium">
                        {assessment.businessRiskScore ? assessment.businessRiskScore : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {assessment.riskFactors.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-1">Risk Factors:</p>
                      <div className="flex flex-wrap gap-1">
                        {assessment.riskFactors.slice(0, 2).map((factor, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {factor}
                          </Badge>
                        ))}
                        {assessment.riskFactors.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{assessment.riskFactors.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Assessed: {formatTime(assessment.assessmentDate)}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Assessment Details */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Analysis Details</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedAssessment ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedAssessment.entityName}</h3>
                  <p className="text-gray-600 capitalize">{selectedAssessment.entityType} Risk Assessment</p>
                  <p className="text-sm text-gray-500">ID: {selectedAssessment.entityId}</p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Risk Score</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-center mb-4">
                      <div className={`text-3xl font-bold ${getScoreColor(selectedAssessment.riskScore)}`}>
                        {selectedAssessment.riskScore}
                      </div>
                      <div className="text-sm text-gray-500">
                        Risk Level: {selectedAssessment.riskLevel.toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${getRiskColor(selectedAssessment.riskLevel)}`}
                        style={{ width: `${selectedAssessment.riskScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                {selectedAssessment.entityType === 'customer' && selectedAssessment.details.customer && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Customer Risk Factors</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Credit Score:</span>
                        <span className="text-sm font-medium">{selectedAssessment.details.customer.creditScore}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Debt-to-Income Ratio:</span>
                        <span className="text-sm font-medium">
                          {(selectedAssessment.details.customer.debtToIncomeRatio * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Payment History:</span>
                        <span className="text-sm font-medium capitalize">
                          {selectedAssessment.details.customer.paymentHistory}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Credit Utilization:</span>
                        <span className="text-sm font-medium">
                          {(selectedAssessment.details.customer.creditUtilization * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {selectedAssessment.entityType === 'business' && selectedAssessment.details.business && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Business Risk Factors</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Business Age:</span>
                        <span className="text-sm font-medium">
                          {selectedAssessment.details.business.businessAgeMonths} months
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Annual Revenue:</span>
                        <span className="text-sm font-medium">
                          ${selectedAssessment.details.business.revenue.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Employee Count:</span>
                        <span className="text-sm font-medium">
                          {selectedAssessment.details.business.employeeCount}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Industry Risk:</span>
                        <span className="text-sm font-medium capitalize">
                          {selectedAssessment.details.business.industryRisk}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Risk Factors</h4>
                  <div className="space-y-2">
                    {selectedAssessment.riskFactors.map((factor, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{factor}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Mitigation Strategies</h4>
                  <div className="space-y-2">
                    {selectedAssessment.mitigationStrategies.map((strategy, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{strategy}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Assessment Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Assessment Date:</span>
                      <span className="font-medium">{formatTime(selectedAssessment.assessmentDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Valid Until:</span>
                      <span className="font-medium">{formatTime(selectedAssessment.validUntil)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Shield className="w-4 h-4 mr-2" />
                    Review
                  </Button>
                  <Button variant="outline" size="sm">
                    <Target className="w-4 h-4 mr-2" />
                    Update Score
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Select an assessment to view detailed risk analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RiskScoring;