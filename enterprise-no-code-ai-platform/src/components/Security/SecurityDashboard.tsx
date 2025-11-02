import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  Shield, 
  Users, 
  Key, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Eye,
  Settings,
  Lock,
  Unlock,
  Activity,
  FileText,
  Zap
} from 'lucide-react';
import SecurityOverview from './SecurityOverview';
import SecurityPolicies from './SecurityPolicies';
import TwoFactorAuth from './TwoFactorAuth';
import SSOConfiguration from './SSOConfiguration';
import SessionManagement from './SessionManagement';
import AuditLogs from './AuditLogs';
import ThreatDetection from './ThreatDetection';
import ComplianceReports from './ComplianceReports';
import EncryptionManagement from './EncryptionManagement';
import IPWhitelisting from './IPWhitelisting';

export interface SecurityMetrics {
  totalEvents: number;
  activeThreats: number;
  activeSessions: number;
  complianceScore: number;
  lastUpdated: Date;
  trends: {
    events: { change: number; trend: 'up' | 'down' | 'stable' };
    threats: { change: number; trend: 'up' | 'down' | 'stable' };
    sessions: { change: number; trend: 'up' | 'down' | 'stable' };
    compliance: { change: number; trend: 'up' | 'down' | 'stable' };
  };
}

export interface SecurityAlert {
  id: string;
  type: 'threat' | 'policy_violation' | 'system' | 'compliance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: Date;
  acknowledged: boolean;
}

const SecurityDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadSecurityData();
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadSecurityData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      
      // Simulate API calls - replace with actual API calls
      const [metricsData, alertsData] = await Promise.all([
        fetchSecurityMetrics(),
        fetchSecurityAlerts()
      ]);
      
      setMetrics(metricsData);
      setAlerts(alertsData);
    } catch (error) {
      console.error('Failed to load security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSecurityMetrics = async (): Promise<SecurityMetrics> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      totalEvents: 1247,
      activeThreats: 3,
      activeSessions: 156,
      complianceScore: 87,
      lastUpdated: new Date(),
      trends: {
        events: { change: -12, trend: 'down' },
        threats: { change: 25, trend: 'up' },
        sessions: { change: 8, trend: 'up' },
        compliance: { change: 5, trend: 'up' }
      }
    };
  };

  const fetchSecurityAlerts = async (): Promise<SecurityAlert[]> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return [
      {
        id: '1',
        type: 'threat',
        severity: 'high',
        title: 'Multiple Failed Login Attempts',
        description: 'Detected 15 failed login attempts from IP 192.168.1.100 in the last 5 minutes',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        acknowledged: false
      },
      {
        id: '2',
        type: 'policy_violation',
        severity: 'medium',
        title: 'Password Policy Violation',
        description: 'User attempted to set a weak password that doesn\'t meet complexity requirements',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        acknowledged: false
      },
      {
        id: '3',
        type: 'compliance',
        severity: 'low',
        title: 'Quarterly Compliance Report Due',
        description: 'SOC2 compliance report is due for generation within 7 days',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        acknowledged: true
      }
    ];
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const getSeverityColor = (severity: SecurityAlert['severity']) => {
    const colors = {
      low: 'bg-blue-500',
      medium: 'bg-yellow-500',
      high: 'bg-orange-500',
      critical: 'bg-red-500'
    };
    return colors[severity];
  };

  const getSeverityIcon = (severity: SecurityAlert['severity']) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-4 w-4" />;
      case 'medium':
        return <Clock className="h-4 w-4" />;
      case 'low':
        return <Eye className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Security Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Monitor and manage your organization's security posture
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={loadSecurityData}>
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Security Events</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalEvents.toLocaleString()}</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {metrics.trends.events.trend === 'down' ? (
                  <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingUp className="h-3 w-3 mr-1 text-red-500" />
                )}
                {Math.abs(metrics.trends.events.change)}% from last week
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{metrics.activeThreats}</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {metrics.trends.threats.trend === 'up' ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-red-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-green-500" />
                )}
                {Math.abs(metrics.trends.threats.change)}% from last week
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.activeSessions}</div>
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {metrics.trends.sessions.trend === 'up' ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                {Math.abs(metrics.trends.sessions.change)}% from last week
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{metrics.complianceScore}%</div>
              <Progress value={metrics.complianceScore} className="mt-2" />
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                {metrics.trends.compliance.trend === 'up' ? (
                  <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                )}
                {Math.abs(metrics.trends.compliance.change)}% from last month
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Security Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Security Alerts
          </CardTitle>
          <CardDescription>
            Recent security events requiring attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.map(alert => (
              <Alert key={alert.id} className={alert.acknowledged ? 'opacity-60' : ''}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${getSeverityColor(alert.severity)} text-white`}>
                      {getSeverityIcon(alert.severity)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{alert.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant="outline">
                          {alert.type.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {alert.timestamp.toLocaleString()}
                        </span>
                        <Badge 
                          variant={alert.severity === 'critical' ? 'destructive' : 
                                  alert.severity === 'high' ? 'default' : 'secondary'}
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  {!alert.acknowledged && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => acknowledgeAlert(alert.id)}
                    >
                      Acknowledge
                    </Button>
                  )}
                </div>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Security Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-10">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="2fa">2FA</TabsTrigger>
          <TabsTrigger value="sso">SSO</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
          <TabsTrigger value="threats">Threats</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="encryption">Encryption</TabsTrigger>
          <TabsTrigger value="ip">IP Whitelist</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <SecurityOverview metrics={metrics} />
        </TabsContent>

        <TabsContent value="policies">
          <SecurityPolicies />
        </TabsContent>

        <TabsContent value="2fa">
          <TwoFactorAuth />
        </TabsContent>

        <TabsContent value="sso">
          <SSOConfiguration />
        </TabsContent>

        <TabsContent value="sessions">
          <SessionManagement />
        </TabsContent>

        <TabsContent value="audit">
          <AuditLogs />
        </TabsContent>

        <TabsContent value="threats">
          <ThreatDetection />
        </TabsContent>

        <TabsContent value="compliance">
          <ComplianceReports />
        </TabsContent>

        <TabsContent value="encryption">
          <EncryptionManagement />
        </TabsContent>

        <TabsContent value="ip">
          <IPWhitelisting />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityDashboard;