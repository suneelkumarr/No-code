import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import {
  Shield,
  Lock,
  Key,
  Eye,
  EyeOff,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  Plus,
  Trash2,
  Edit,
  MoreVertical,
  Download,
  Upload,
  Database,
  FileText,
  HardDrive,
  Zap
} from 'lucide-react';

interface WorkspaceSecurityProps {
  workspaceId: string;
}

interface SecuritySetting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: 'access' | 'data' | 'monitoring' | 'compliance';
  lastModified: string;
  modifiedBy: string;
}

interface AccessLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  resource: string;
  ip_address: string;
  user_agent: string;
  timestamp: string;
  risk_level: 'low' | 'medium' | 'high';
  status: 'success' | 'failed' | 'blocked';
}

interface ApiKey {
  id: string;
  name: string;
  key_preview: string;
  permissions: string[];
  created_at: string;
  last_used: string;
  expires_at?: string;
  is_active: boolean;
}

export const WorkspaceSecurity: React.FC<WorkspaceSecurityProps> = ({ workspaceId }) => {
  const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [showCreateKeyDialog, setShowCreateKeyDialog] = useState(false);
  const [showEditSettingDialog, setShowEditSettingDialog] = useState(false);
  const [selectedSetting, setSelectedSetting] = useState<SecuritySetting | null>(null);
  const [loading, setLoading] = useState(true);

  // Create API key form state
  const [createKeyForm, setCreateKeyForm] = useState({
    name: '',
    permissions: [] as string[],
    expires_in: 'never' // 'never' | '30d' | '90d' | '1y'
  });

  // Security overview
  const [securityOverview, setSecurityOverview] = useState({
    securityScore: 85,
    activeThreats: 2,
    failedLogins: 12,
    apiCalls: 1247,
    dataTransfers: 156.7, // GB
    complianceStatus: 'compliant'
  });

  useEffect(() => {
    loadSecurityData();
  }, [workspaceId]);

  const loadSecurityData = async () => {
    try {
      // Mock data - replace with actual API calls
      
      // Security Settings
      const mockSettings: SecuritySetting[] = [
        {
          id: '1',
          name: 'Two-Factor Authentication',
          description: 'Require 2FA for all workspace members',
          enabled: true,
          category: 'access',
          lastModified: '2024-10-15T10:30:00Z',
          modifiedBy: 'John Doe'
        },
        {
          id: '2',
          name: 'IP Whitelist',
          description: 'Restrict access to specific IP addresses',
          enabled: false,
          category: 'access',
          lastModified: '2024-09-20T14:15:00Z',
          modifiedBy: 'Jane Smith'
        },
        {
          id: '3',
          name: 'Data Encryption at Rest',
          description: 'Encrypt stored data using AES-256',
          enabled: true,
          category: 'data',
          lastModified: '2024-08-10T09:00:00Z',
          modifiedBy: 'System'
        },
        {
          id: '4',
          name: 'Data Encryption in Transit',
          description: 'Require HTTPS/TLS for all connections',
          enabled: true,
          category: 'data',
          lastModified: '2024-08-10T09:00:00Z',
          modifiedBy: 'System'
        },
        {
          id: '5',
          name: 'Audit Logging',
          description: 'Log all user actions and system events',
          enabled: true,
          category: 'monitoring',
          lastModified: '2024-07-15T16:45:00Z',
          modifiedBy: 'Admin Team'
        },
        {
          id: '6',
          name: 'Session Timeout',
          description: 'Automatically log out inactive users',
          enabled: true,
          category: 'access',
          lastModified: '2024-06-30T11:20:00Z',
          modifiedBy: 'Security Team'
        },
        {
          id: '7',
          name: 'Data Retention Policy',
          description: 'Automatically delete old data after retention period',
          enabled: false,
          category: 'compliance',
          lastModified: '2024-05-15T13:30:00Z',
          modifiedBy: 'Compliance Team'
        },
        {
          id: '8',
          name: 'Anomaly Detection',
          description: 'Monitor for unusual access patterns and activities',
          enabled: true,
          category: 'monitoring',
          lastModified: '2024-10-01T08:00:00Z',
          modifiedBy: 'Security Team'
        }
      ];

      // Access Logs
      const mockLogs: AccessLog[] = [
        {
          id: '1',
          user_id: 'user1',
          user_name: 'John Doe',
          action: 'Login',
          resource: 'workspace',
          ip_address: '192.168.1.100',
          user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          timestamp: '2024-11-01T18:30:00Z',
          risk_level: 'low',
          status: 'success'
        },
        {
          id: '2',
          user_id: 'user2',
          user_name: 'Jane Smith',
          action: 'Resource Access',
          resource: 'Customer Analytics Dashboard',
          ip_address: '10.0.0.15',
          user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          timestamp: '2024-11-01T17:45:00Z',
          risk_level: 'low',
          status: 'success'
        },
        {
          id: '3',
          user_id: 'unknown',
          user_name: 'Unknown User',
          action: 'Failed Login',
          resource: 'workspace',
          ip_address: '203.0.113.45',
          user_agent: 'curl/7.68.0',
          timestamp: '2024-11-01T16:20:00Z',
          risk_level: 'high',
          status: 'failed'
        },
        {
          id: '4',
          user_id: 'user3',
          user_name: 'Mike Johnson',
          action: 'Data Export',
          resource: 'Sales Dataset Q3 2024',
          ip_address: '192.168.1.102',
          user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          timestamp: '2024-11-01T15:10:00Z',
          risk_level: 'medium',
          status: 'success'
        },
        {
          id: '5',
          user_id: 'user4',
          user_name: 'Sarah Wilson',
          action: 'Permission Change',
          resource: 'Member Management',
          ip_address: '172.16.0.20',
          user_agent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
          timestamp: '2024-11-01T14:30:00Z',
          risk_level: 'medium',
          status: 'success'
        }
      ];

      // API Keys
      const mockApiKeys: ApiKey[] = [
        {
          id: '1',
          name: 'Production API',
          key_preview: 'sk-proj-xxxxxxxxxxxxx...',
          permissions: ['read', 'write'],
          created_at: '2024-09-15T10:00:00Z',
          last_used: '2024-11-01T17:30:00Z',
          expires_at: '2025-09-15T10:00:00Z',
          is_active: true
        },
        {
          id: '2',
          name: 'Development Key',
          key_preview: 'sk-dev-xxxxxxxxxxxxx...',
          permissions: ['read'],
          created_at: '2024-08-20T14:30:00Z',
          last_used: '2024-10-28T09:15:00Z',
          is_active: true
        },
        {
          id: '3',
          name: 'Analytics Integration',
          key_preview: 'sk-analytics-xxxxxxxx...',
          permissions: ['read', 'analytics'],
          created_at: '2024-07-10T11:45:00Z',
          last_used: '2024-10-15T16:20:00Z',
          expires_at: '2024-12-31T23:59:59Z',
          is_active: false
        }
      ];

      setSecuritySettings(mockSettings);
      setAccessLogs(mockLogs);
      setApiKeys(mockApiKeys);
    } catch (error) {
      console.error('Error loading security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'access': return 'bg-blue-100 text-blue-800';
      case 'data': return 'bg-green-100 text-green-800';
      case 'monitoring': return 'bg-purple-100 text-purple-800';
      case 'compliance': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'failed': return 'text-red-600';
      case 'blocked': return 'text-red-800';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'blocked': return <AlertTriangle className="h-4 w-4 text-red-800" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleToggleSetting = async (setting: SecuritySetting) => {
    try {
      // Update setting API call
      console.log('Toggling setting:', setting.id, !setting.enabled);
      
      // Update local state
      setSecuritySettings(prev => prev.map(s => 
        s.id === setting.id 
          ? { ...s, enabled: !s.enabled, lastModified: new Date().toISOString() }
          : s
      ));
    } catch (error) {
      console.error('Error toggling setting:', error);
    }
  };

  const handleCreateApiKey = async () => {
    try {
      // Create API key API call
      const newKey: ApiKey = {
        id: Math.random().toString(36).substr(2, 9),
        name: createKeyForm.name,
        key_preview: 'sk-new-xxxxxxxxxxxxx...',
        permissions: createKeyForm.permissions,
        created_at: new Date().toISOString(),
        last_used: 'Never',
        expires_at: createKeyForm.expires_in !== 'never' 
          ? new Date(Date.now() + (createKeyForm.expires_in === '30d' ? 30 : createKeyForm.expires_in === '90d' ? 90 : 365) * 24 * 60 * 60 * 1000).toISOString()
          : undefined,
        is_active: true
      };

      setApiKeys([...apiKeys, newKey]);
      setShowCreateKeyDialog(false);
      setCreateKeyForm({ name: '', permissions: [], expires_in: 'never' });
    } catch (error) {
      console.error('Error creating API key:', error);
    }
  };

  const handleRevokeApiKey = async (keyId: string) => {
    try {
      // Revoke API key API call
      setApiKeys(prev => prev.map(key => 
        key.id === keyId ? { ...key, is_active: false } : key
      ));
    } catch (error) {
      console.error('Error revoking API key:', error);
    }
  };

  const handleDeleteApiKey = async (keyId: string) => {
    try {
      // Delete API key API call
      setApiKeys(prev => prev.filter(key => key.id !== keyId));
    } catch (error) {
      console.error('Error deleting API key:', error);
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workspace Security</h2>
          <p className="text-gray-600 mt-1">Manage security settings, access controls, and monitoring</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCreateKeyDialog(true)}>
            <Key className="h-4 w-4 mr-2" />
            Create API Key
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Shield className="h-4 w-4 mr-2" />
            Security Scan
          </Button>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityOverview.securityScore}%</div>
            <p className="text-xs text-muted-foreground">
              {securityOverview.securityScore >= 90 ? 'Excellent' : 
               securityOverview.securityScore >= 70 ? 'Good' : 'Needs Improvement'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Threats</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityOverview.activeThreats}</div>
            <p className="text-xs text-muted-foreground">
              Requiring attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Logins</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityOverview.failedLogins}</div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{securityOverview.complianceStatus}</div>
            <p className="text-xs text-muted-foreground">
              All requirements met
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Security Settings */}
      <Tabs defaultValue="settings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings">Security Settings</TabsTrigger>
          <TabsTrigger value="logs">Access Logs</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['access', 'data', 'monitoring', 'compliance'].map((category) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    {category === 'access' && <Users className="h-5 w-5" />}
                    {category === 'data' && <Lock className="h-5 w-5" />}
                    {category === 'monitoring' && <Activity className="h-5 w-5" />}
                    {category === 'compliance' && <FileText className="h-5 w-5" />}
                    {category} Security
                  </CardTitle>
                  <CardDescription>
                    Configure {category} security policies and controls
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {securitySettings
                    .filter(setting => setting.category === category)
                    .map((setting) => (
                      <div key={setting.id} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{setting.name}</h4>
                            <Badge className={getCategoryColor(setting.category)} variant="secondary">
                              {setting.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{setting.description}</p>
                          <p className="text-xs text-gray-500">
                            Last modified: {new Date(setting.lastModified).toLocaleDateString()} by {setting.modifiedBy}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={setting.enabled}
                            onCheckedChange={() => handleToggleSetting(setting)}
                          />
                          <Button variant="ghost" size="sm" onClick={() => {
                            setSelectedSetting(setting);
                            setShowEditSettingDialog(true);
                          }}>
                            <Settings className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Access Logs</CardTitle>
              <CardDescription>
                Recent access attempts and security events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {accessLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(log.status)}
                      <div>
                        <div className="font-medium">{log.user_name}</div>
                        <div className="text-sm text-gray-600">
                          {log.action} • {log.resource}
                        </div>
                        <div className="text-xs text-gray-500">
                          {log.ip_address} • {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={getRiskLevelColor(log.risk_level)} variant="secondary">
                        {log.risk_level} risk
                      </Badge>
                      <Badge variant="outline" className={getStatusColor(log.status)}>
                        {log.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>
                Manage API keys for programmatic access to your workspace
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {apiKeys.map((key) => (
                  <div key={key.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{key.name}</h4>
                        <Badge variant={key.is_active ? 'default' : 'secondary'}>
                          {key.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        {key.expires_at && (
                          <Badge variant="outline">
                            Expires {new Date(key.expires_at).toLocaleDateString()}
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 font-mono mb-1">
                        {key.key_preview}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {key.permissions.map((permission, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {permission}
                          </Badge>
                        ))}
                      </div>
                      <div className="text-xs text-gray-500">
                        Created {new Date(key.created_at).toLocaleDateString()} • 
                        Last used {key.last_used === 'Never' ? key.last_used : new Date(key.last_used).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleRevokeApiKey(key.id)}>
                        <Lock className="h-3 w-3 mr-1" />
                        Revoke
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete API Key</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{key.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteApiKey(key.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Report</CardTitle>
              <CardDescription>
                Workspace compliance status and requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="font-medium">GDPR Compliant</div>
                    <div className="text-sm text-gray-600">Data protection regulations</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="font-medium">SOC 2 Type II</div>
                    <div className="text-sm text-gray-600">Security controls certified</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                    <div className="font-medium">ISO 27001</div>
                    <div className="text-sm text-gray-600">In progress</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Compliance Checklist</h4>
                  <div className="space-y-2">
                    {[
                      { item: 'Data encryption at rest and in transit', completed: true },
                      { item: 'Access logging and monitoring', completed: true },
                      { item: 'Regular security assessments', completed: true },
                      { item: 'Data retention and deletion policies', completed: false },
                      { item: 'Employee security training', completed: true },
                      { item: 'Incident response plan', completed: false }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {item.completed ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className={item.completed ? 'text-gray-900' : 'text-gray-500'}>
                          {item.item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create API Key Dialog */}
      <Dialog open={showCreateKeyDialog} onOpenChange={setShowCreateKeyDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription>
              Generate a new API key for programmatic access
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Key Name</Label>
              <Input
                placeholder="Enter a descriptive name"
                value={createKeyForm.name}
                onChange={(e) => setCreateKeyForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label>Permissions</Label>
              <div className="mt-2 space-y-2">
                {['read', 'write', 'delete', 'admin', 'analytics'].map((permission) => (
                  <div key={permission} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={permission}
                      checked={createKeyForm.permissions.includes(permission)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCreateKeyForm(prev => ({
                            ...prev,
                            permissions: [...prev.permissions, permission]
                          }));
                        } else {
                          setCreateKeyForm(prev => ({
                            ...prev,
                            permissions: prev.permissions.filter(p => p !== permission)
                          }));
                        }
                      }}
                      className="rounded"
                    />
                    <Label htmlFor={permission} className="text-sm capitalize">
                      {permission}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Expires In</Label>
              <Select 
                value={createKeyForm.expires_in} 
                onValueChange={(value) => setCreateKeyForm(prev => ({ ...prev, expires_in: value }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="never">Never</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                  <SelectItem value="90d">90 days</SelectItem>
                  <SelectItem value="1y">1 year</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateKeyDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateApiKey} className="bg-blue-600 hover:bg-blue-700">
              <Key className="h-4 w-4 mr-2" />
              Create Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Security Setting Dialog */}
      <Dialog open={showEditSettingDialog} onOpenChange={setShowEditSettingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Security Setting</DialogTitle>
            <DialogDescription>
              Configure advanced options for {selectedSetting?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Setting Name</Label>
              <Input value={selectedSetting?.name || ''} disabled className="mt-1" />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea 
                value={selectedSetting?.description || ''} 
                className="mt-1"
                rows={3}
                disabled
              />
            </div>

            <div>
              <Label>Configuration</Label>
              <div className="mt-2 p-4 border rounded-lg bg-gray-50">
                <p className="text-sm text-gray-600">
                  Advanced configuration options will appear here based on the selected security setting.
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditSettingDialog(false)}>
              Cancel
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};