import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  Shield, 
  Lock, 
  Users, 
  Key, 
  Eye, 
  EyeOff, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Activity,
  Search,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { TenantSecurity, PasswordPolicy } from '../../types/multiTenant';

interface TenantSecuritySettingsProps {
  tenantId: string;
  tenantName?: string;
  onSecurityUpdate: (security: TenantSecurity) => void;
}

interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  action: string;
  ip: string;
  userAgent: string;
  status: 'success' | 'failure' | 'warning';
  details: string;
}

interface SecurityEvent {
  id: string;
  type: 'failed_login' | 'suspicious_activity' | 'policy_violation' | 'security_breach';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
  userId?: string;
}

const TenantSecuritySettings: React.FC<TenantSecuritySettingsProps> = ({ 
  tenantId, 
  tenantName = 'Tenant',
  onSecurityUpdate 
}) => {
  const [security, setSecurity] = useState<TenantSecurity>({
    authenticationMethods: ['email'],
    sessionTimeout: 3600,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSymbols: false,
      preventReuse: 3
    },
    twoFactorRequired: false,
    auditLogging: true
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('policies');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  useEffect(() => {
    loadSecurityData();
  }, [tenantId]);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      // In a real implementation, this would call the API
      // const [securityResponse, auditResponse, eventsResponse] = await Promise.all([
      //   multiTenantAPI.getTenantSecurity(tenantId),
      //   multiTenantAPI.getAuditLogs(tenantId, startDate, endDate),
      //   multiTenantAPI.getSecurityEvents(tenantId)
      // ]);
      // setSecurity(securityResponse.data);
      // setAuditLogs(auditResponse.data);
      // setSecurityEvents(eventsResponse.data);

      // Mock data for demonstration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSecurity({
        authenticationMethods: ['email', 'oauth', 'saml'],
        sessionTimeout: 7200,
        passwordPolicy: {
          minLength: 12,
          requireUppercase: true,
          requireLowercase: true,
          requireNumbers: true,
          requireSymbols: true,
          preventReuse: 5
        },
        twoFactorRequired: true,
        auditLogging: true,
        ipWhitelist: ['192.168.1.0/24', '10.0.0.0/8']
      });

      setAuditLogs([
        {
          id: '1',
          timestamp: new Date('2024-01-15T10:30:00'),
          userId: 'user1',
          userName: 'John Doe',
          action: 'login',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          status: 'success',
          details: 'User logged in successfully'
        },
        {
          id: '2',
          timestamp: new Date('2024-01-15T09:15:00'),
          userId: 'user2',
          userName: 'Jane Smith',
          action: 'password_change',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          status: 'success',
          details: 'Password changed successfully'
        },
        {
          id: '3',
          timestamp: new Date('2024-01-15T08:45:00'),
          userId: 'unknown',
          userName: 'Unknown User',
          action: 'login',
          ip: '203.0.113.1',
          userAgent: 'curl/7.68.0',
          status: 'failure',
          details: 'Failed login attempt - invalid credentials'
        }
      ]);

      setSecurityEvents([
        {
          id: '1',
          type: 'failed_login',
          severity: 'medium',
          description: 'Multiple failed login attempts detected from IP 203.0.113.1',
          timestamp: new Date('2024-01-15T08:45:00'),
          resolved: false,
          userId: 'unknown'
        },
        {
          id: '2',
          type: 'suspicious_activity',
          severity: 'high',
          description: 'Unusual API usage pattern detected',
          timestamp: new Date('2024-01-14T16:20:00'),
          resolved: true,
          userId: 'user3'
        }
      ]);
    } catch (error) {
      console.error('Failed to load security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      onSecurityUpdate(security);
      // In a real implementation, this would call the API
      // await multiTenantAPI.updateTenantSecurity(tenantId, security);
      console.log('Security settings saved successfully');
    } catch (error) {
      console.error('Failed to save security settings:', error);
    }
  };

  const updatePasswordPolicy = (field: keyof PasswordPolicy, value: any) => {
    setSecurity({
      ...security,
      passwordPolicy: {
        ...security.passwordPolicy,
        [field]: value
      }
    });
  };

  const addIPWhitelist = (ip: string) => {
    const currentIPs = security.ipWhitelist || [];
    if (!currentIPs.includes(ip)) {
      setSecurity({
        ...security,
        ipWhitelist: [...currentIPs, ip]
      });
    }
  };

  const removeIPWhitelist = (ip: string) => {
    setSecurity({
      ...security,
      ipWhitelist: security.ipWhitelist?.filter(item => item !== ip) || []
    });
  };

  const getPasswordStrength = (): { score: number; label: string; color: string } => {
    const policy = security.passwordPolicy;
    let score = 0;
    
    if (policy.minLength >= 8) score += 20;
    if (policy.minLength >= 12) score += 20;
    if (policy.requireUppercase) score += 15;
    if (policy.requireLowercase) score += 15;
    if (policy.requireNumbers) score += 15;
    if (policy.requireSymbols) score += 15;
    if (policy.preventReuse >= 3) score += 10;

    if (score >= 90) return { score, label: 'Very Strong', color: 'bg-green-500' };
    if (score >= 75) return { score, label: 'Strong', color: 'bg-blue-500' };
    if (score >= 60) return { score, label: 'Medium', color: 'bg-yellow-500' };
    return { score, label: 'Weak', color: 'bg-red-500' };
  };

  const filteredAuditLogs = auditLogs.filter(log => {
    const matchesSearch = log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const filteredSecurityEvents = securityEvents.filter(event => {
    const matchesSeverity = selectedSeverity === 'all' || event.severity === selectedSeverity;
    return matchesSeverity;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failure':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'failed_login':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'suspicious_activity':
        return <Eye className="h-4 w-4 text-yellow-600" />;
      case 'policy_violation':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case 'security_breach':
        return <Shield className="h-4 w-4 text-red-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading security settings...</p>
        </div>
      </div>
    );
  }

  const passwordStrength = getPasswordStrength();

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Security Settings</h1>
          <p className="text-gray-600">{tenantName} • Security and compliance configuration</p>
        </div>
        <Button onClick={loadSecurityData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          <TabsTrigger value="events">Security Events</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="policies" className="space-y-6">
          {/* Authentication Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Authentication Settings</span>
              </CardTitle>
              <CardDescription>Configure authentication methods and session settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm font-medium">Authentication Methods</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  {['email', 'oauth', 'saml', 'ldap', 'api_key'].map((method) => (
                    <div key={method} className="flex items-center space-x-2">
                      <Switch
                        checked={security.authenticationMethods.includes(method)}
                        onCheckedChange={(checked) => {
                          const methods = checked
                            ? [...security.authenticationMethods, method]
                            : security.authenticationMethods.filter(m => m !== method);
                          setSecurity({ ...security, authenticationMethods: methods });
                        }}
                      />
                      <Label className="capitalize">{method.replace('_', ' ')}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={Math.round(security.sessionTimeout / 60)}
                    onChange={(e) => setSecurity({
                      ...security,
                      sessionTimeout: parseInt(e.target.value) * 60
                    })}
                    min="5"
                    max="1440"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Time before user sessions expire automatically
                  </p>
                </div>

                <div className="flex items-center space-x-4">
                  <div>
                    <Label>Two-Factor Authentication</Label>
                    <p className="text-xs text-gray-600">Require 2FA for all users</p>
                  </div>
                  <Switch
                    checked={security.twoFactorRequired}
                    onCheckedChange={(checked) => setSecurity({ ...security, twoFactorRequired: checked })}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div>
                  <Label>Audit Logging</Label>
                  <p className="text-xs text-gray-600">Log all user activities and security events</p>
                </div>
                <Switch
                  checked={security.auditLogging}
                  onCheckedChange={(checked) => setSecurity({ ...security, auditLogging: checked })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Password Policy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lock className="h-5 w-5" />
                <span>Password Policy</span>
              </CardTitle>
              <CardDescription>Configure password requirements and security policies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="minLength">Minimum Length</Label>
                  <Input
                    id="minLength"
                    type="number"
                    value={security.passwordPolicy.minLength}
                    onChange={(e) => updatePasswordPolicy('minLength', parseInt(e.target.value))}
                    min="6"
                    max="50"
                  />
                </div>

                <div>
                  <Label htmlFor="preventReuse">Prevent Reuse (last N passwords)</Label>
                  <Input
                    id="preventReuse"
                    type="number"
                    value={security.passwordPolicy.preventReuse}
                    onChange={(e) => updatePasswordPolicy('preventReuse', parseInt(e.target.value))}
                    min="0"
                    max="10"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-sm font-medium">Password Requirements</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={security.passwordPolicy.requireUppercase}
                      onCheckedChange={(checked) => updatePasswordPolicy('requireUppercase', checked)}
                    />
                    <Label>Require uppercase letters (A-Z)</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={security.passwordPolicy.requireLowercase}
                      onCheckedChange={(checked) => updatePasswordPolicy('requireLowercase', checked)}
                    />
                    <Label>Require lowercase letters (a-z)</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={security.passwordPolicy.requireNumbers}
                      onCheckedChange={(checked) => updatePasswordPolicy('requireNumbers', checked)}
                    />
                    <Label>Require numbers (0-9)</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={security.passwordPolicy.requireSymbols}
                      onCheckedChange={(checked) => updatePasswordPolicy('requireSymbols', checked)}
                    />
                    <Label>Require symbols (!@#$%^&*)</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>Password Strength</Label>
                  <span className="text-sm text-gray-600">{passwordStrength.label}</span>
                </div>
                <Progress value={passwordStrength.score} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* IP Whitelist */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Key className="h-5 w-5" />
                <span>IP Whitelist</span>
              </CardTitle>
              <CardDescription>Restrict access to specific IP addresses or ranges</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Enter IP address or CIDR (e.g., 192.168.1.0/24)"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addIPWhitelist((e.target as HTMLInputElement).value);
                      (e.target as HTMLInputElement).value = '';
                    }
                  }}
                />
                <Button onClick={() => {
                  const input = document.querySelector('input[placeholder*="IP address"]') as HTMLInputElement;
                  if (input) {
                    addIPWhitelist(input.value);
                    input.value = '';
                  }
                }}>
                  Add
                </Button>
              </div>

              {security.ipWhitelist && security.ipWhitelist.length > 0 && (
                <div className="space-y-2">
                  <Label>Allowed IP Addresses</Label>
                  {security.ipWhitelist.map((ip, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <code className="text-sm">{ip}</code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeIPWhitelist(ip)}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSave}>
              Save Security Settings
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Audit Logs</span>
              </CardTitle>
              <CardDescription>View and analyze user activities and security events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex-1">
                  <Input
                    placeholder="Search audit logs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="space-y-4">
                {filteredAuditLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(log.status)}
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{log.userName}</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-sm text-gray-600">{log.action.replace('_', ' ')}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {log.timestamp.toLocaleString()} • {log.ip}
                        </div>
                        <div className="text-sm text-gray-600">{log.details}</div>
                      </div>
                    </div>
                    <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                      {log.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Security Events</span>
              </CardTitle>
              <CardDescription>Monitor and respond to security incidents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4 mb-6">
                <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>

              <div className="space-y-4">
                {filteredSecurityEvents.map((event) => (
                  <div key={event.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex items-start space-x-4">
                      {getEventTypeIcon(event.type)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{event.description}</span>
                          <Badge className={getSeverityColor(event.severity)}>
                            {event.severity}
                          </Badge>
                          {event.resolved && (
                            <Badge variant="outline" className="text-green-600">
                              Resolved
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {event.timestamp.toLocaleString()}
                          {event.userId && ` • User: ${event.userId}`}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      {!event.resolved && (
                        <Button variant="outline" size="sm">
                          Resolve
                        </Button>
                      )}
                      <Button variant="ghost" size="sm">
                        Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
                <CardDescription>Current compliance posture</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">GDPR</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">Compliant</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">SOC 2</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">Compliant</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">HIPAA</span>
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-600">Partial</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">ISO 27001</span>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">Compliant</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Metrics</CardTitle>
                <CardDescription>Key security indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Failed Login Attempts (24h)</span>
                    <span className="text-sm font-medium">3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Active Sessions</span>
                    <span className="text-sm font-medium">127</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Security Events (24h)</span>
                    <span className="text-sm font-medium">2</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Password Changes (7d)</span>
                    <span className="text-sm font-medium">12</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Compliance Reports</CardTitle>
              <CardDescription>Generate and download compliance reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  GDPR Compliance Report
                </Button>
                <Button variant="outline" className="justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  SOC 2 Audit Trail
                </Button>
                <Button variant="outline" className="justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Security Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TenantSecuritySettings;