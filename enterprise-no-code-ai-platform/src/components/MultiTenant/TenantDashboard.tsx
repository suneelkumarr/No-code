import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Building2, 
  Users, 
  Settings, 
  Shield, 
  Monitor,
  Database,
  Globe,
  CreditCard,
  Activity,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { TenantConfig } from '../../types/multiTenant';

interface TenantDashboardProps {
  tenantId: string;
  onTenantUpdate?: (tenant: TenantConfig) => void;
}

const TenantDashboard: React.FC<TenantDashboardProps> = ({ tenantId, onTenantUpdate }) => {
  const [tenant, setTenant] = useState<TenantConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadTenantData();
  }, [tenantId]);

  const loadTenantData = async () => {
    try {
      setLoading(true);
      // In a real implementation, this would call the API
      // const response = await multiTenantAPI.getTenant(tenantId);
      // setTenant(response.data);
      
      // Mock data for demonstration
      setTenant({
        id: tenantId,
        name: 'Acme Corporation',
        subdomain: 'acme',
        status: 'active',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
        settings: {
          databaseSchema: 'tenant_acme_corp',
          timezone: 'UTC',
          language: 'en',
          currency: 'USD',
          branding: {
            logo: '/logos/acme.png',
            primaryColor: '#3b82f6',
            secondaryColor: '#10b981',
            fontFamily: 'Inter',
            customCSS: ''
          },
          features: ['analytics', 'workflows', 'ai-models'],
          integrations: ['salesforce', 'slack', 'github'],
          security: {
            authenticationMethods: ['email', 'oauth'],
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
          }
        },
        limits: {
          storageGB: 100,
          users: 500,
          apiCalls: 100000,
          dataRetention: 365,
          customDomains: 5,
          workflows: 100,
          models: 20
        },
        customizations: {
          customFields: {
            department: 'string',
            employeeId: 'string'
          },
          workflows: {},
          reports: {},
          dashboards: {}
        }
      });
    } catch (error) {
      console.error('Failed to load tenant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTenantUpdate = (updatedTenant: TenantConfig) => {
    setTenant(updatedTenant);
    onTenantUpdate?.(updatedTenant);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-lg text-gray-600">Loading tenant data...</p>
        </div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert className="max-w-md">
          <XCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load tenant data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Building2 className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{tenant.name}</h1>
            <div className="flex items-center space-x-2 mt-1">
              <Badge variant={tenant.status === 'active' ? 'default' : 'secondary'}>
                {tenant.status}
              </Badge>
              <span className="text-sm text-gray-500">{tenant.subdomain}.platform.com</span>
            </div>
          </div>
        </div>
        <Button onClick={() => loadTenantData()}>
          <Activity className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45.2 GB</div>
            <Progress value={45.2} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              of {tenant.limits.storageGB} GB limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">127</div>
            <Progress value={25.4} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              of {tenant.limits.users} limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Calls</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12,450</div>
            <Progress value={12.45} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              of {tenant.limits.apiCalls.toLocaleString()} limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workflows</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">23</div>
            <Progress value={23} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              of {tenant.limits.workflows} limit
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Tenant Information</CardTitle>
                <CardDescription>Basic information about this tenant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Tenant ID</Label>
                    <p className="text-sm text-gray-600 font-mono">{tenant.id}</p>
                  </div>
                  <div>
                    <Label>Subdomain</Label>
                    <p className="text-sm text-gray-600">{tenant.subdomain}</p>
                  </div>
                  <div>
                    <Label>Database Schema</Label>
                    <p className="text-sm text-gray-600 font-mono">{tenant.settings.databaseSchema}</p>
                  </div>
                  <div>
                    <Label>Timezone</Label>
                    <p className="text-sm text-gray-600">{tenant.settings.timezone}</p>
                  </div>
                  <div>
                    <Label>Language</Label>
                    <p className="text-sm text-gray-600">{tenant.settings.language}</p>
                  </div>
                  <div>
                    <Label>Currency</Label>
                    <p className="text-sm text-gray-600">{tenant.settings.currency}</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <Label>Created</Label>
                  <p className="text-sm text-gray-600">{tenant.createdAt.toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Last Updated</Label>
                  <p className="text-sm text-gray-600">{tenant.updatedAt.toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Features & Integrations</CardTitle>
                <CardDescription>Enabled features and integrations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Enabled Features</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tenant.settings.features.map(feature => (
                      <Badge key={feature} variant="secondary">{feature}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Integrations</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tenant.settings.integrations.map(integration => (
                      <Badge key={integration} variant="outline">{integration}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest activities in this tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Tenant activated successfully</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Settings className="h-4 w-4 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Settings updated</p>
                    <p className="text-xs text-gray-500">1 day ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <Users className="h-4 w-4 text-purple-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">5 new users added</p>
                    <p className="text-xs text-gray-500">3 days ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Manage users within this tenant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">User management functionality would be implemented here</p>
                <Button className="mt-4">Add User</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <TenantSettings tenant={tenant} onUpdate={handleTenantUpdate} />
        </TabsContent>

        <TabsContent value="security">
          <TenantSecurity tenant={tenant} onUpdate={handleTenantUpdate} />
        </TabsContent>

        <TabsContent value="usage">
          <TenantUsage tenant={tenant} />
        </TabsContent>

        <TabsContent value="billing">
          <TenantBilling tenant={tenant} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Supporting components
const TenantSettings: React.FC<{ tenant: TenantConfig; onUpdate: (tenant: TenantConfig) => void }> = ({ tenant, onUpdate }) => {
  const [settings, setSettings] = useState(tenant.settings);

  const handleSave = () => {
    const updatedTenant = { ...tenant, settings };
    onUpdate(updatedTenant);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tenant Settings</CardTitle>
        <CardDescription>Configure tenant-specific settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="timezone">Timezone</Label>
            <Select value={settings.timezone} onValueChange={(value) => setSettings({ ...settings, timezone: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UTC">UTC</SelectItem>
                <SelectItem value="America/New_York">Eastern Time</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                <SelectItem value="Europe/London">London</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="language">Language</Label>
            <Select value={settings.language} onValueChange={(value) => setSettings({ ...settings, language: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select value={settings.currency} onValueChange={(value) => setSettings({ ...settings, currency: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
              <SelectItem value="GBP">GBP</SelectItem>
              <SelectItem value="JPY">JPY</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSave}>Save Settings</Button>
      </CardContent>
    </Card>
  );
};

const TenantSecurity: React.FC<{ tenant: TenantConfig; onUpdate: (tenant: TenantConfig) => void }> = ({ tenant, onUpdate }) => {
  const [security, setSecurity] = useState(tenant.settings.security);

  const handleSave = () => {
    const updatedSettings = { ...tenant.settings, security };
    const updatedTenant = { ...tenant, settings: updatedSettings };
    onUpdate(updatedTenant);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Configure security and compliance settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-gray-600">Require 2FA for all users</p>
            </div>
            <Switch 
              checked={security.twoFactorRequired}
              onCheckedChange={(checked) => setSecurity({ ...security, twoFactorRequired: checked })}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Audit Logging</Label>
              <p className="text-sm text-gray-600">Log all user activities</p>
            </div>
            <Switch 
              checked={security.auditLogging}
              onCheckedChange={(checked) => setSecurity({ ...security, auditLogging: checked })}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">Password Policy</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minLength">Minimum Length</Label>
              <Input 
                id="minLength"
                type="number"
                value={security.passwordPolicy.minLength}
                onChange={(e) => setSecurity({
                  ...security,
                  passwordPolicy: { ...security.passwordPolicy, minLength: parseInt(e.target.value) }
                })}
              />
            </div>
            <div>
              <Label htmlFor="preventReuse">Prevent Reuse</Label>
              <Input 
                id="preventReuse"
                type="number"
                value={security.passwordPolicy.preventReuse}
                onChange={(e) => setSecurity({
                  ...security,
                  passwordPolicy: { ...security.passwordPolicy, preventReuse: parseInt(e.target.value) }
                })}
              />
            </div>
          </div>
        </div>

        <Button onClick={handleSave}>Save Security Settings</Button>
      </CardContent>
    </Card>
  );
};

const TenantUsage: React.FC<{ tenant: TenantConfig }> = ({ tenant }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage Analytics</CardTitle>
        <CardDescription>Monitor tenant resource usage and trends</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Usage analytics charts and graphs would be displayed here</p>
        </div>
      </CardContent>
    </Card>
  );
};

const TenantBilling: React.FC<{ tenant: TenantConfig }> = ({ tenant }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing & Plans</CardTitle>
        <CardDescription>Manage billing and subscription plans</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Billing information and payment management would be here</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default TenantDashboard;