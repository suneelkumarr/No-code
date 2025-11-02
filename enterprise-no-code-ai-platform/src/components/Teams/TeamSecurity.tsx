import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Shield, 
  Lock, 
  Key, 
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  Users,
  FileText,
  Settings,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface SecuritySetting {
  id: string;
  name: string;
  description: string;
  value: any;
  type: 'boolean' | 'number' | 'string' | 'array';
  category: string;
  isEnabled: boolean;
}

interface AccessLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  ipAddress: string;
  timestamp: Date;
  status: 'success' | 'failure';
  details?: string;
}

interface TeamSecurityProps {
  team: Team;
}

const SECURITY_CATEGORIES = [
  { id: 'authentication', name: 'Authentication', icon: <Key className="h-4 w-4" /> },
  { id: 'access_control', name: 'Access Control', icon: <Users className="h-4 w-4" /> },
  { id: 'data_protection', name: 'Data Protection', icon: <Lock className="h-4 w-4" /> },
  { id: 'monitoring', name: 'Monitoring', icon: <Eye className="h-4 w-4" /> },
  { id: 'compliance', name: 'Compliance', icon: <FileText className="h-4 w-4" /> },
  { id: 'network', name: 'Network Security', icon: <Globe className="h-4 w-4" /> }
];

const TeamSecurity: React.FC<TeamSecurityProps> = ({ team }) => {
  const [settings, setSettings] = useState<SecuritySetting[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('authentication');
  const [showAddSetting, setShowAddSetting] = useState(false);
  const [editingSetting, setEditingSetting] = useState<SecuritySetting | null>(null);

  useEffect(() => {
    loadSecuritySettings();
    loadAccessLogs();
  }, [team.id]);

  const loadSecuritySettings = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockSettings: SecuritySetting[] = [
        {
          id: '1',
          name: 'Require Two-Factor Authentication',
          description: 'Force all team members to enable 2FA',
          value: false,
          type: 'boolean',
          category: 'authentication',
          isEnabled: true
        },
        {
          id: '2',
          name: 'Password Policy',
          description: 'Minimum password complexity requirements',
          value: {
            minLength: 12,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSymbols: true,
            preventReuse: 5
          },
          type: 'object',
          category: 'authentication',
          isEnabled: true
        },
        {
          id: '3',
          name: 'Session Timeout',
          description: 'Automatically log out inactive users',
          value: 480, // 8 hours in minutes
          type: 'number',
          category: 'authentication',
          isEnabled: true
        },
        {
          id: '4',
          name: 'IP Whitelist',
          description: 'Restrict access to specific IP addresses',
          value: [],
          type: 'array',
          category: 'access_control',
          isEnabled: false
        },
        {
          id: '5',
          name: 'Data Encryption',
          description: 'Encrypt sensitive data at rest',
          value: true,
          type: 'boolean',
          category: 'data_protection',
          isEnabled: true
        },
        {
          id: '6',
          name: 'Audit Logging',
          description: 'Log all team activities for compliance',
          value: true,
          type: 'boolean',
          category: 'monitoring',
          isEnabled: true
        },
        {
          id: '7',
          name: 'Data Retention Period',
          description: 'Number of days to retain team data',
          value: 365,
          type: 'number',
          category: 'compliance',
          isEnabled: true
        },
        {
          id: '8',
          name: 'API Rate Limiting',
          description: 'Limit API requests per minute per user',
          value: 1000,
          type: 'number',
          category: 'network',
          isEnabled: true
        }
      ];

      setTimeout(() => {
        setSettings(mockSettings);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load security settings:', error);
      setLoading(false);
    }
  };

  const loadAccessLogs = async () => {
    try {
      // Mock data - replace with actual API call
      const mockLogs: AccessLog[] = [
        {
          id: '1',
          userId: '1',
          userName: 'John Doe',
          action: 'User Login',
          resource: 'Web Application',
          ipAddress: '192.168.1.100',
          timestamp: new Date('2024-01-15T10:30:00'),
          status: 'success'
        },
        {
          id: '2',
          userId: '2',
          userName: 'Alice Johnson',
          action: 'Failed Login Attempt',
          resource: 'Web Application',
          ipAddress: '203.0.113.45',
          timestamp: new Date('2024-01-15T09:15:00'),
          status: 'failure',
          details: 'Invalid password'
        },
        {
          id: '3',
          userId: '1',
          userName: 'John Doe',
          action: 'API Key Access',
          resource: 'OpenAI API',
          ipAddress: '192.168.1.100',
          timestamp: new Date('2024-01-15T08:45:00'),
          status: 'success'
        },
        {
          id: '4',
          userId: '3',
          userName: 'Bob Smith',
          action: 'Team Settings Modified',
          resource: 'Security Settings',
          ipAddress: '10.0.0.50',
          timestamp: new Date('2024-01-15T08:20:00'),
          status: 'success'
        }
      ];

      setAccessLogs(mockLogs);
    } catch (error) {
      console.error('Failed to load access logs:', error);
    }
  };

  const handleSettingChange = (settingId: string, value: any) => {
    setSettings(prev => prev.map(setting => 
      setting.id === settingId 
        ? { ...setting, value }
        : setting
    ));
  };

  const handleSettingToggle = (settingId: string, enabled: boolean) => {
    setSettings(prev => prev.map(setting => 
      setting.id === settingId 
        ? { ...setting, isEnabled: enabled }
        : setting
    ));
  };

  const getSecurityScore = () => {
    const enabledSettings = settings.filter(s => s.isEnabled).length;
    const totalSettings = settings.length;
    return Math.round((enabledSettings / totalSettings) * 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'failure': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(timestamp);
  };

  const formatValue = (setting: SecuritySetting) => {
    if (setting.type === 'boolean') {
      return setting.value ? 'Enabled' : 'Disabled';
    }
    if (setting.type === 'number') {
      return setting.value.toString();
    }
    if (setting.type === 'array') {
      return Array.isArray(setting.value) ? `${setting.value.length} items` : 'Empty';
    }
    if (setting.type === 'object') {
      return JSON.stringify(setting.value);
    }
    return String(setting.value);
  };

  const filteredSettings = settings.filter(setting => setting.category === selectedCategory);

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Security</h2>
          <p className="text-gray-600">
            Manage security settings and monitor access for {team.name}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            <span className="text-sm font-medium">Security Score:</span>
            <Badge variant={getSecurityScore() > 80 ? 'default' : 'destructive'}>
              {getSecurityScore()}%
            </Badge>
          </div>
          <Button onClick={() => setShowAddSetting(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Setting
          </Button>
        </div>
      </div>

      {/* Security Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Active Settings</p>
                <p className="text-2xl font-bold">{settings.filter(s => s.isEnabled).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Lock className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">2FA Enabled</p>
                <p className="text-2xl font-bold">
                  {settings.find(s => s.name === 'Require Two-Factor Authentication')?.value ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Recent Alerts</p>
                <p className="text-2xl font-bold">
                  {accessLogs.filter(log => log.status === 'failure').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Eye className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium">Audit Enabled</p>
                <p className="text-2xl font-bold">
                  {settings.find(s => s.name === 'Audit Logging')?.value ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Settings */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* Category Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Categories</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <nav className="space-y-1">
                {SECURITY_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 ${
                      selectedCategory === category.id ? 'bg-blue-50 text-blue-700' : ''
                    }`}
                  >
                    {category.icon}
                    <span className="font-medium">{category.name}</span>
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {SECURITY_CATEGORIES.find(c => c.id === selectedCategory)?.icon}
                {SECURITY_CATEGORIES.find(c => c.id === selectedCategory)?.name}
              </CardTitle>
              <CardDescription>
                Configure security settings for this category
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {filteredSettings.map((setting) => (
                <div key={setting.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium">{setting.name}</h4>
                        <Badge variant={setting.isEnabled ? 'default' : 'secondary'}>
                          {setting.isEnabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{setting.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditingSetting(setting)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Switch
                        checked={setting.isEnabled}
                        onCheckedChange={(enabled) => handleSettingToggle(setting.id, enabled)}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Current value:</span>
                    <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                      {formatValue(setting)}
                    </span>
                  </div>
                </div>
              ))}
              
              {filteredSettings.length === 0 && (
                <div className="text-center py-12">
                  <Settings className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-500">No settings in this category</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => setShowAddSetting(true)}
                  >
                    Add Setting
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Access Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Access Logs</CardTitle>
          <CardDescription>
            Monitor team member access and security events
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {accessLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    log.status === 'success' ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{log.userName}</span>
                      <span className="text-gray-500">•</span>
                      <span className="text-sm">{log.action}</span>
                      <Badge variant="outline" className={getStatusColor(log.status)}>
                        {log.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span>{log.resource}</span>
                      <span>{log.ipAddress}</span>
                      {log.details && <span>{log.details}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="h-3 w-3" />
                  {formatTimestamp(log.timestamp)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Setting Modal */}
      {(showAddSetting || editingSetting) && (
        <Dialog open={!!(showAddSetting || editingSetting)} onOpenChange={() => {
          setShowAddSetting(false);
          setEditingSetting(null);
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingSetting ? 'Edit Security Setting' : 'Add Security Setting'}
              </DialogTitle>
              <DialogDescription>
                {editingSetting ? 'Modify the security setting configuration' : 'Add a new security setting to your team'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Setting Name</label>
                <Input
                  value={editingSetting?.name || ''}
                  placeholder="e.g., Session Timeout"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={editingSetting?.description || ''}
                  placeholder="Describe what this setting does..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select defaultValue={editingSetting?.category || 'authentication'}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SECURITY_CATEGORIES.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => {
                  setShowAddSetting(false);
                  setEditingSetting(null);
                }}>
                  Cancel
                </Button>
                <Button>
                  {editingSetting ? 'Update' : 'Add'} Setting
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default TeamSecurity;