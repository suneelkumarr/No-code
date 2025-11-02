import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  CheckCircle, 
  XCircle,
  Clock,
  AlertTriangle,
  Settings,
  Key,
  Users,
  Lock
} from 'lucide-react';

interface SecurityPolicy {
  id: string;
  name: string;
  type: 'password' | 'session' | 'access_control' | 'data_encryption' | 'audit' | 'compliance';
  description: string;
  config: any;
  isActive: boolean;
  isMandatory: boolean;
  priority: number;
  lastModified: Date;
  modifiedBy: string;
  status: 'draft' | 'active' | 'deprecated';
}

interface PolicyTemplate {
  id: string;
  name: string;
  type: SecurityPolicy['type'];
  description: string;
  defaultConfig: any;
  category: string;
}

const SecurityPolicies: React.FC = () => {
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [templates, setTemplates] = useState<PolicyTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPolicy, setSelectedPolicy] = useState<SecurityPolicy | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadPolicies();
    loadTemplates();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockPolicies: SecurityPolicy[] = [
        {
          id: '1',
          name: 'Strong Password Policy',
          type: 'password',
          description: 'Enforces strong password requirements with complexity rules',
          config: {
            minLength: 12,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: true,
            maxAge: 90,
            historyCount: 12,
            lockoutThreshold: 5,
            lockoutDuration: 30
          },
          isActive: true,
          isMandatory: true,
          priority: 100,
          lastModified: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          modifiedBy: 'admin@company.com',
          status: 'active'
        },
        {
          id: '2',
          name: 'Session Management Policy',
          type: 'session',
          description: 'Controls session duration, timeout, and security settings',
          config: {
            maxDuration: 480,
            idleTimeout: 60,
            concurrentSessions: 3,
            requireReauthForSensitive: true,
            secureCookies: true,
            httpOnlyCookies: true,
            sameSitePolicy: 'strict'
          },
          isActive: true,
          isMandatory: false,
          priority: 80,
          lastModified: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          modifiedBy: 'security@company.com',
          status: 'active'
        },
        {
          id: '3',
          name: 'Access Control Policy',
          type: 'access_control',
          description: 'Defines access control requirements and MFA policies',
          config: {
            requireMFAforAdmin: true,
            requireMFAforAPI: true,
            requireMFAforSensitive: true,
            ipRestrictionEnabled: false,
            allowedIPRanges: [],
            geoBlockingEnabled: false,
            blockedCountries: []
          },
          isActive: true,
          isMandatory: true,
          priority: 90,
          lastModified: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          modifiedBy: 'admin@company.com',
          status: 'active'
        },
        {
          id: '4',
          name: 'Data Encryption Policy',
          type: 'data_encryption',
          description: 'Ensures data is encrypted at rest and in transit',
          config: {
            databaseEncryption: true,
            fileEncryption: true,
            apiEncryption: true,
            algorithm: 'AES-256-GCM',
            keyRotationInterval: 90,
            encryptBackups: true,
            encryptSensitiveFields: true
          },
          isActive: true,
          isMandatory: false,
          priority: 70,
          lastModified: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          modifiedBy: 'security@company.com',
          status: 'active'
        }
      ];

      setPolicies(mockPolicies);
    } catch (error) {
      console.error('Failed to load policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      const mockTemplates: PolicyTemplate[] = [
        {
          id: '1',
          name: 'Enterprise Password Policy',
          type: 'password',
          description: 'Comprehensive password policy for enterprise environments',
          defaultConfig: {
            minLength: 14,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: true,
            maxAge: 60,
            historyCount: 15,
            lockoutThreshold: 3,
            lockoutDuration: 60
          },
          category: 'Authentication'
        },
        {
          id: '2',
          name: 'HIPAA Compliance Policy',
          type: 'compliance',
          description: 'Policy template for HIPAA compliance requirements',
          defaultConfig: {
            auditLevel: 'comprehensive',
            retentionPeriod: 2555,
            accessLogging: true,
            breachNotification: true,
            dataMinimization: true
          },
          category: 'Compliance'
        },
        {
          id: '3',
          name: 'API Security Policy',
          type: 'access_control',
          description: 'Policy for API access control and rate limiting',
          defaultConfig: {
            requireMFAforAPI: true,
            rateLimiting: true,
            ipWhitelisting: true,
            apiKeyRotation: 30,
            scopeValidation: true
          },
          category: 'API Security'
        }
      ];

      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  };

  const filteredPolicies = policies.filter(policy => {
    const matchesSearch = policy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         policy.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || policy.type === filterType;
    return matchesSearch && matchesType;
  });

  const getPolicyTypeIcon = (type: SecurityPolicy['type']) => {
    switch (type) {
      case 'password':
        return <Key className="h-5 w-5" />;
      case 'session':
        return <Clock className="h-5 w-5" />;
      case 'access_control':
        return <Users className="h-5 w-5" />;
      case 'data_encryption':
        return <Lock className="h-5 w-5" />;
      case 'audit':
        return <Shield className="h-5 w-5" />;
      case 'compliance':
        return <CheckCircle className="h-5 w-5" />;
      default:
        return <Settings className="h-5 w-5" />;
    }
  };

  const getStatusColor = (policy: SecurityPolicy) => {
    if (!policy.isActive) return 'bg-gray-100 text-gray-600';
    if (policy.isMandatory) return 'bg-red-100 text-red-700';
    return 'bg-green-100 text-green-700';
  };

  const getStatusIcon = (policy: SecurityPolicy) => {
    if (!policy.isActive) return <XCircle className="h-4 w-4" />;
    if (policy.isMandatory) return <AlertTriangle className="h-4 w-4" />;
    return <CheckCircle className="h-4 w-4" />;
  };

  const createPolicyFromTemplate = (template: PolicyTemplate) => {
    const newPolicy: SecurityPolicy = {
      id: Date.now().toString(),
      name: template.name,
      type: template.type,
      description: template.description,
      config: template.defaultConfig,
      isActive: true,
      isMandatory: false,
      priority: 50,
      lastModified: new Date(),
      modifiedBy: 'current-user@company.com',
      status: 'draft'
    };

    setPolicies(prev => [...prev, newPolicy]);
    setShowCreateDialog(false);
  };

  const updatePolicy = (updatedPolicy: SecurityPolicy) => {
    setPolicies(prev => prev.map(policy => 
      policy.id === updatedPolicy.id ? { ...updatedPolicy, lastModified: new Date() } : policy
    ));
    setShowEditDialog(false);
    setSelectedPolicy(null);
  };

  const deletePolicy = (policyId: string) => {
    if (window.confirm('Are you sure you want to delete this policy?')) {
      setPolicies(prev => prev.filter(policy => policy.id !== policyId));
    }
  };

  const duplicatePolicy = (policy: SecurityPolicy) => {
    const duplicatedPolicy: SecurityPolicy = {
      ...policy,
      id: Date.now().toString(),
      name: `${policy.name} (Copy)`,
      lastModified: new Date(),
      modifiedBy: 'current-user@company.com',
      status: 'draft'
    };

    setPolicies(prev => [...prev, duplicatedPolicy]);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Security Policies</h2>
          <p className="text-gray-600">
            Manage security policies and enforcement rules
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Policy
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Security Policy</DialogTitle>
              <DialogDescription>
                Choose a template to start or create a custom policy
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {templates.map(template => (
                <Card 
                  key={template.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => createPolicyFromTemplate(template)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-2">
                      {getPolicyTypeIcon(template.type)}
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                    </div>
                    <Badge variant="outline">{template.category}</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">{template.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search policies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="password">Password</SelectItem>
            <SelectItem value="session">Session</SelectItem>
            <SelectItem value="access_control">Access Control</SelectItem>
            <SelectItem value="data_encryption">Data Encryption</SelectItem>
            <SelectItem value="audit">Audit</SelectItem>
            <SelectItem value="compliance">Compliance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Policies List */}
      <div className="space-y-4">
        {filteredPolicies.map(policy => (
          <Card key={policy.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {getPolicyTypeIcon(policy.type)}
                  <div>
                    <CardTitle className="text-lg">{policy.name}</CardTitle>
                    <CardDescription>{policy.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(policy)}>
                    {getStatusIcon(policy)}
                    <span className="ml-1 capitalize">{policy.type.replace('_', ' ')}</span>
                  </Badge>
                  <Badge variant={policy.isActive ? 'default' : 'secondary'}>
                    {policy.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  {policy.isMandatory && (
                    <Badge variant="destructive">Mandatory</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label className="text-xs font-medium text-gray-500">Last Modified</Label>
                  <p className="text-sm">{policy.lastModified.toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Modified By</Label>
                  <p className="text-sm">{policy.modifiedBy}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Priority</Label>
                  <p className="text-sm">{policy.priority}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Status</Label>
                  <p className="text-sm capitalize">{policy.status}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch 
                    checked={policy.isActive} 
                    onCheckedChange={(checked) => {
                      setPolicies(prev => prev.map(p => 
                        p.id === policy.id ? { ...p, isActive: checked } : p
                      ));
                    }}
                  />
                  <Label className="text-sm">Active</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedPolicy(policy);
                      setShowEditDialog(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => duplicatePolicy(policy)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deletePolicy(policy.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Policy Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Security Policy</DialogTitle>
            <DialogDescription>
              Modify policy configuration and settings
            </DialogDescription>
          </DialogHeader>
          
          {selectedPolicy && (
            <PolicyEditor 
              policy={selectedPolicy} 
              onSave={updatePolicy}
              onCancel={() => {
                setShowEditDialog(false);
                setSelectedPolicy(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface PolicyEditorProps {
  policy: SecurityPolicy;
  onSave: (policy: SecurityPolicy) => void;
  onCancel: () => void;
}

const PolicyEditor: React.FC<PolicyEditorProps> = ({ policy, onSave, onCancel }) => {
  const [editedPolicy, setEditedPolicy] = useState<SecurityPolicy>(policy);
  const [activeTab, setActiveTab] = useState('general');

  const handleSave = () => {
    onSave(editedPolicy);
  };

  const renderPasswordConfig = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="minLength">Minimum Length</Label>
          <Input
            id="minLength"
            type="number"
            value={editedPolicy.config.minLength || 12}
            onChange={(e) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, minLength: parseInt(e.target.value) }
            }))}
          />
        </div>
        <div>
          <Label htmlFor="maxAge">Max Age (days)</Label>
          <Input
            id="maxAge"
            type="number"
            value={editedPolicy.config.maxAge || 90}
            onChange={(e) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, maxAge: parseInt(e.target.value) }
            }))}
          />
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireUppercase || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireUppercase: checked }
            }))}
          />
          <Label>Require uppercase letters</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireLowercase || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireLowercase: checked }
            }))}
          />
          <Label>Require lowercase letters</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireNumbers || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireNumbers: checked }
            }))}
          />
          <Label>Require numbers</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireSpecialChars || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireSpecialChars: checked }
            }))}
          />
          <Label>Require special characters</Label>
        </div>
      </div>
    </div>
  );

  const renderSessionConfig = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="maxDuration">Max Duration (minutes)</Label>
          <Input
            id="maxDuration"
            type="number"
            value={editedPolicy.config.maxDuration || 480}
            onChange={(e) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, maxDuration: parseInt(e.target.value) }
            }))}
          />
        </div>
        <div>
          <Label htmlFor="idleTimeout">Idle Timeout (minutes)</Label>
          <Input
            id="idleTimeout"
            type="number"
            value={editedPolicy.config.idleTimeout || 60}
            onChange={(e) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, idleTimeout: parseInt(e.target.value) }
            }))}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="concurrentSessions">Concurrent Sessions</Label>
        <Input
          id="concurrentSessions"
          type="number"
          value={editedPolicy.config.concurrentSessions || 3}
          onChange={(e) => setEditedPolicy(prev => ({
            ...prev,
            config: { ...prev.config, concurrentSessions: parseInt(e.target.value) }
          }))}
        />
      </div>
    </div>
  );

  const renderAccessControlConfig = () => (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireMFAforAdmin || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireMFAforAdmin: checked }
            }))}
          />
          <Label>Require MFA for administrators</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.requireMFAforAPI || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, requireMFAforAPI: checked }
            }))}
          />
          <Label>Require MFA for API access</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            checked={editedPolicy.config.ipRestrictionEnabled || false}
            onCheckedChange={(checked) => setEditedPolicy(prev => ({
              ...prev,
              config: { ...prev.config, ipRestrictionEnabled: checked }
            }))}
          />
          <Label>Enable IP restrictions</Label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div>
            <Label htmlFor="name">Policy Name</Label>
            <Input
              id="name"
              value={editedPolicy.name}
              onChange={(e) => setEditedPolicy(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={editedPolicy.description}
              onChange={(e) => setEditedPolicy(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={editedPolicy.priority}
                onChange={(e) => setEditedPolicy(prev => ({ 
                  ...prev, 
                  priority: parseInt(e.target.value) 
                }))}
              />
            </div>
            <div>
              <Label htmlFor="type">Type</Label>
              <Select 
                value={editedPolicy.type} 
                onValueChange={(value) => setEditedPolicy(prev => ({ 
                  ...prev, 
                  type: value as SecurityPolicy['type'] 
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="password">Password</SelectItem>
                  <SelectItem value="session">Session</SelectItem>
                  <SelectItem value="access_control">Access Control</SelectItem>
                  <SelectItem value="data_encryption">Data Encryption</SelectItem>
                  <SelectItem value="audit">Audit</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Switch
                checked={editedPolicy.isActive}
                onCheckedChange={(checked) => setEditedPolicy(prev => ({ 
                  ...prev, 
                  isActive: checked 
                }))}
              />
              <Label>Active</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={editedPolicy.isMandatory}
                onCheckedChange={(checked) => setEditedPolicy(prev => ({ 
                  ...prev, 
                  isMandatory: checked 
                }))}
              />
              <Label>Mandatory</Label>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="configuration" className="space-y-4">
          {editedPolicy.type === 'password' && renderPasswordConfig()}
          {editedPolicy.type === 'session' && renderSessionConfig()}
          {editedPolicy.type === 'access_control' && renderAccessControlConfig()}
          
          {['data_encryption', 'audit', 'compliance'].includes(editedPolicy.type) && (
            <div className="text-center py-8 text-gray-500">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Configuration options for {editedPolicy.type} policies will be displayed here.</p>
              <p className="text-sm">This is a placeholder for the actual configuration interface.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings">
          <div className="text-center py-8 text-gray-500">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Advanced settings and policy enforcement options.</p>
            <p className="text-sm">Additional policy settings will be implemented here.</p>
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          Save Changes
        </Button>
      </DialogFooter>
    </div>
  );
};

export default SecurityPolicies;