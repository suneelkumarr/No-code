import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Activity,
  Eye,
  Settings,
  Bell,
  Lock,
  Zap,
  Globe
} from 'lucide-react';

interface FraudAlert {
  id: string;
  type: 'high_risk' | 'suspicious' | 'blocked' | 'review';
  paymentId: string;
  amount: number;
  currency: string;
  riskScore: number;
  factors: string[];
  customerEmail: string;
  customerIp: string;
  timestamp: string;
  status: 'new' | 'reviewing' | 'resolved' | 'dismissed';
  recommendation: 'approve' | 'decline' | 'review' | 'manual_review';
}

interface FraudRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  conditions: Array<{
    field: string;
    operator: string;
    value: string | number;
  }>;
  actions: Array<'block' | 'review' | 'flag' | 'notify'>;
}

interface FraudStats {
  totalTransactions: number;
  flaggedTransactions: number;
  falsePositives: number;
  detectedFraud: number;
  riskScore: number;
  avgResponseTime: number; // in milliseconds
}

const FraudDetection: React.FC = () => {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [rules, setRules] = useState<FraudRule[]>([]);
  const [stats, setStats] = useState<FraudStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('alerts');
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [showAlertDetails, setShowAlertDetails] = useState(false);

  useEffect(() => {
    fetchFraudData();
  }, []);

  const fetchFraudData = async () => {
    try {
      setLoading(true);
      
      // Mock API data
      const mockAlerts: FraudAlert[] = [
        {
          id: 'fa_1234567890',
          type: 'high_risk',
          paymentId: 'pi_1234567890',
          amount: 2500.00,
          currency: 'USD',
          riskScore: 87,
          factors: ['High-value transaction', 'New customer', 'IP geolocation mismatch'],
          customerEmail: 'suspicious@example.com',
          customerIp: '192.168.1.100',
          timestamp: '2025-11-01T14:30:00Z',
          status: 'new',
          recommendation: 'decline'
        },
        {
          id: 'fa_0987654321',
          type: 'suspicious',
          paymentId: 'pi_0987654321',
          amount: 150.00,
          currency: 'USD',
          riskScore: 65,
          factors: ['Multiple failed attempts', 'Rapid transactions'],
          customerEmail: 'user@example.com',
          customerIp: '10.0.0.50',
          timestamp: '2025-11-01T13:15:00Z',
          status: 'reviewing',
          recommendation: 'review'
        },
        {
          id: 'fa_1122334455',
          type: 'blocked',
          paymentId: 'pi_1122334455',
          amount: 99.00,
          currency: 'USD',
          riskScore: 95,
          factors: ['Known fraudulent card', 'Multiple failed cards', 'Bot-like behavior'],
          customerEmail: 'fraudulent@badactor.com',
          customerIp: '203.0.113.1',
          timestamp: '2025-11-01T12:00:00Z',
          status: 'resolved',
          recommendation: 'decline'
        }
      ];

      const mockRules: FraudRule[] = [
        {
          id: 'rule_1',
          name: 'High Value Transactions',
          description: 'Flag transactions above $1000',
          enabled: true,
          riskLevel: 'high',
          conditions: [
            { field: 'amount', operator: '>', value: 1000 }
          ],
          actions: ['review', 'notify']
        },
        {
          id: 'rule_2',
          name: 'Velocity Check',
          description: 'Multiple transactions from same IP in short time',
          enabled: true,
          riskLevel: 'medium',
          conditions: [
            { field: 'ip_address', operator: 'count', value: 5 }
          ],
          actions: ['flag', 'review']
        },
        {
          id: 'rule_3',
          name: 'New Customer Large Purchase',
          description: 'Large purchase from new customer',
          enabled: true,
          riskLevel: 'medium',
          conditions: [
            { field: 'is_new_customer', operator: '=', value: true },
            { field: 'amount', operator: '>', value: 500 }
          ],
          actions: ['review', 'notify']
        }
      ];

      const mockStats: FraudStats = {
        totalTransactions: 15420,
        flaggedTransactions: 342,
        falsePositives: 28,
        detectedFraud: 156,
        riskScore: 2.2,
        avgResponseTime: 120
      };

      setAlerts(mockAlerts);
      setRules(mockRules);
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to fetch fraud data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case 'high_risk':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'suspicious':
        return <Eye className="h-5 w-5 text-yellow-500" />;
      case 'blocked':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'review':
        return <Activity className="h-5 w-5 text-blue-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-green-600';
  };

  const getRiskScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-red-100';
    if (score >= 60) return 'bg-yellow-100';
    if (score >= 40) return 'bg-orange-100';
    return 'bg-green-100';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge variant="destructive">New</Badge>;
      case 'reviewing':
        return <Badge variant="secondary">Reviewing</Badge>;
      case 'resolved':
        return <Badge variant="secondary" className="text-green-700 bg-green-100">Resolved</Badge>;
      case 'dismissed':
        return <Badge variant="outline">Dismissed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRecommendationBadge = (recommendation: string) => {
    switch (recommendation) {
      case 'approve':
        return <Badge variant="secondary" className="text-green-700 bg-green-100">Approve</Badge>;
      case 'decline':
        return <Badge variant="destructive">Decline</Badge>;
      case 'review':
        return <Badge variant="outline">Manual Review</Badge>;
      case 'manual_review':
        return <Badge variant="secondary">Manual Review</Badge>;
      default:
        return <Badge variant="outline">{recommendation}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleAlertAction = async (alertId: string, action: string) => {
    try {
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId 
          ? { 
              ...alert, 
              status: action === 'resolve' ? 'resolved' : 
                     action === 'dismiss' ? 'dismissed' : 
                     'reviewing'
            }
          : alert
      ));
    } catch (error) {
      console.error('Failed to update alert:', error);
    }
  };

  const handleRuleToggle = async (ruleId: string, enabled: boolean) => {
    try {
      setRules(prev => prev.map(rule => 
        rule.id === ruleId ? { ...rule, enabled } : rule
      ));
    } catch (error) {
      console.error('Failed to update rule:', error);
    }
  };

  const showAlertDetailsModal = (alert: FraudAlert) => {
    setSelectedAlert(alert);
    setShowAlertDetails(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Fraud Detection</h2>
          <p className="text-muted-foreground">Monitor and prevent fraudulent transactions</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Settings className="mr-2 h-4 w-4" />
            Configure Rules
          </Button>
          <Button variant="outline" size="sm">
            <Bell className="mr-2 h-4 w-4" />
            Alert Settings
          </Button>
        </div>
      </div>

      {/* Fraud Detection Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransactions.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Flagged</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.flaggedTransactions}</div>
              <p className="text-xs text-muted-foreground">
                {((stats.flaggedTransactions / stats.totalTransactions) * 100).toFixed(1)}% rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Detected Fraud</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.detectedFraud}</div>
              <p className="text-xs text-muted-foreground">
                {((stats.detectedFraud / stats.totalTransactions) * 100).toFixed(2)}% rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">False Positives</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.falsePositives}</div>
              <p className="text-xs text-muted-foreground">
                {((stats.falsePositives / stats.flaggedTransactions) * 100).toFixed(1)}% of flagged
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.riskScore}</div>
              <p className="text-xs text-muted-foreground">Overall risk level</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Time</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgResponseTime}ms</div>
              <p className="text-xs text-muted-foreground">Average detection</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="alerts">Alerts ({alerts.length})</TabsTrigger>
          <TabsTrigger value="rules">Rules ({rules.length})</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="space-y-4">
          <div className="space-y-3">
            {alerts.map((alert) => (
              <Card key={alert.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {getAlertTypeIcon(alert.type)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium">Payment {alert.paymentId}</h4>
                          {getStatusBadge(alert.status)}
                          {getRecommendationBadge(alert.recommendation)}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                          <div>
                            <p>Amount: ${alert.amount.toFixed(2)} {alert.currency}</p>
                            <p>Customer: {alert.customerEmail}</p>
                          </div>
                          <div>
                            <p>IP: {alert.customerIp}</p>
                            <p>Time: {formatDate(alert.timestamp)}</p>
                          </div>
                          <div>
                            <p>Risk Score: 
                              <span className={`font-medium ml-1 ${getRiskScoreColor(alert.riskScore)}`}>
                                {alert.riskScore}/100
                              </span>
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <p className="text-xs text-muted-foreground mb-1">Risk Factors:</p>
                          <div className="flex flex-wrap gap-1">
                            {alert.factors.map((factor, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getRiskScoreBgColor(alert.riskScore)} ${getRiskScoreColor(alert.riskScore)}`}>
                        {alert.riskScore}
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => showAlertDetailsModal(alert)}
                        >
                          Details
                        </Button>
                        {alert.status === 'new' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleAlertAction(alert.id, 'resolve')}
                            >
                              Resolve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAlertAction(alert.id, 'dismiss')}
                            >
                              Dismiss
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fraud Detection Rules</CardTitle>
              <CardDescription>
                Configure automated fraud detection rules and thresholds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {rules.map((rule) => (
                  <div key={rule.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium">{rule.name}</h4>
                        <Badge variant={rule.riskLevel === 'high' ? 'destructive' : rule.riskLevel === 'medium' ? 'secondary' : 'outline'}>
                          {rule.riskLevel} risk
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{rule.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {rule.actions.map((action) => (
                          <Badge key={action} variant="outline" className="text-xs">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={(enabled) => handleRuleToggle(rule.id, enabled)}
                      />
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Monitoring</CardTitle>
              <CardDescription>
                Live fraud detection dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-4">Detection Performance</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Accuracy</span>
                        <span>97.8%</span>
                      </div>
                      <Progress value={97.8} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Precision</span>
                        <span>94.2%</span>
                      </div>
                      <Progress value={94.2} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Recall</span>
                        <span>96.5%</span>
                      </div>
                      <Progress value={96.5} className="h-2" />
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-4">Recent Activity</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>High-value transaction blocked</span>
                      <span className="text-muted-foreground">2 min ago</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Suspicious IP flagged</span>
                      <span className="text-muted-foreground">5 min ago</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Manual review requested</span>
                      <span className="text-muted-foreground">8 min ago</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Fraudulent card detected</span>
                      <span className="text-muted-foreground">12 min ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Fraud Detection Settings</CardTitle>
              <CardDescription>
                Configure global fraud detection parameters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Real-time Detection</Label>
                    <p className="text-sm text-muted-foreground">Enable real-time fraud checking</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Machine Learning</Label>
                    <p className="text-sm text-muted-foreground">Use ML models for fraud detection</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Send alerts for high-risk transactions</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Auto-block High Risk</Label>
                    <p className="text-sm text-muted-foreground">Automatically block transactions with risk score &gt; 90</p>
                  </div>
                  <Switch />
                </div>
              </div>
              
              <div className="border-t pt-4">
                <Label className="text-base mb-2 block">Risk Score Thresholds</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lowRisk">Low Risk</Label>
                    <Input id="lowRisk" type="number" defaultValue="40" />
                  </div>
                  <div>
                    <Label htmlFor="mediumRisk">Medium Risk</Label>
                    <Input id="mediumRisk" type="number" defaultValue="60" />
                  </div>
                  <div>
                    <Label htmlFor="highRisk">High Risk</Label>
                    <Input id="highRisk" type="number" defaultValue="80" />
                  </div>
                  <div>
                    <Label htmlFor="blockRisk">Block Threshold</Label>
                    <Input id="blockRisk" type="number" defaultValue="90" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alert Details Modal */}
      {showAlertDetails && selectedAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold">Fraud Alert Details</h3>
                  <p className="text-muted-foreground">Payment ID: {selectedAlert.paymentId}</p>
                </div>
                {getStatusBadge(selectedAlert.status)}
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Amount</Label>
                    <p className="text-lg font-semibold">${selectedAlert.amount.toFixed(2)} {selectedAlert.currency}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Risk Score</Label>
                    <div className="flex items-center space-x-2">
                      <p className={`text-lg font-semibold ${getRiskScoreColor(selectedAlert.riskScore)}`}>
                        {selectedAlert.riskScore}/100
                      </p>
                      <div className={`w-3 h-3 rounded-full ${getRiskScoreBgColor(selectedAlert.riskScore)}`} />
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Customer Information</Label>
                  <div className="mt-1 space-y-1 text-sm">
                    <p>Email: {selectedAlert.customerEmail}</p>
                    <p>IP Address: {selectedAlert.customerIp}</p>
                    <p>Timestamp: {formatDate(selectedAlert.timestamp)}</p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Risk Factors</Label>
                  <div className="mt-2 space-y-1">
                    {selectedAlert.factors.map((factor, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <span className="text-sm">{factor}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Recommendation</Label>
                  <div className="mt-1">
                    {getRecommendationBadge(selectedAlert.recommendation)}
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setShowAlertDetails(false)}>
                    Close
                  </Button>
                  {selectedAlert.status === 'new' && (
                    <>
                      <Button onClick={() => handleAlertAction(selectedAlert.id, 'resolve')}>
                        Resolve Alert
                      </Button>
                      <Button variant="destructive" onClick={() => handleAlertAction(selectedAlert.id, 'dismiss')}>
                        Dismiss
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudDetection;