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
  Alert,
  AlertDescription,
} from '../ui/alert';
import { 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Copy, 
  CheckCircle, 
  XCircle,
  Shield,
  Key,
  Users,
  Globe,
  ExternalLink,
  Info,
  AlertTriangle
} from 'lucide-react';

interface SSOProvider {
  id: string;
  name: string;
  type: 'saml' | 'oauth2' | 'oidc';
  status: 'active' | 'inactive' | 'testing' | 'error';
  isDefault: boolean;
  autoProvisionUsers: boolean;
  configuration: {
    entityId?: string;
    ssoUrl?: string;
    certificate?: string;
    clientId?: string;
    clientSecret?: string;
    authorizationUrl?: string;
    tokenUrl?: string;
    userInfoUrl?: string;
    redirectUri?: string;
    issuer?: string;
    scopes?: string[];
  };
  metadata?: {
    lastSync?: Date;
    userCount?: number;
    lastLogin?: Date;
    errorCount?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface ProviderTemplate {
  id: string;
  name: string;
  type: SSOProvider['type'];
  description: string;
  icon: React.ReactNode;
  configTemplate: any;
}

const SSOConfiguration: React.FC = () => {
  const [providers, setProviders] = useState<SSOProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<SSOProvider | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockProviders: SSOProvider[] = [
        {
          id: '1',
          name: 'Google Workspace',
          type: 'oauth2',
          status: 'active',
          isDefault: true,
          autoProvisionUsers: true,
          configuration: {
            clientId: '123456789-abc.apps.googleusercontent.com',
            clientSecret: '***',
            authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
            tokenUrl: 'https://oauth2.googleapis.com/token',
            userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
            redirectUri: 'https://app.company.com/auth/callback/google',
            scopes: ['openid', 'email', 'profile']
          },
          metadata: {
            lastSync: new Date(Date.now() - 2 * 60 * 60 * 1000),
            userCount: 156,
            lastLogin: new Date(Date.now() - 15 * 60 * 1000),
            errorCount: 0
          },
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        },
        {
          id: '2',
          name: 'Microsoft Azure AD',
          type: 'oidc',
          status: 'active',
          isDefault: false,
          autoProvisionUsers: true,
          configuration: {
            clientId: 'abcd1234-5678-efgh-ijkl-mnop.apps.microsoft.com',
            clientSecret: '***',
            authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
            tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
            userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
            redirectUri: 'https://app.company.com/auth/callback/microsoft',
            issuer: 'https://login.microsoftonline.com/common/v2.0',
            scopes: ['openid', 'email', 'profile', 'User.Read']
          },
          metadata: {
            lastSync: new Date(Date.now() - 1 * 60 * 60 * 1000),
            userCount: 89,
            lastLogin: new Date(Date.now() - 30 * 60 * 1000),
            errorCount: 0
          },
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        },
        {
          id: '3',
          name: 'Okta',
          type: 'oidc',
          status: 'testing',
          isDefault: false,
          autoProvisionUsers: false,
          configuration: {
            clientId: 'okta-client-id',
            clientSecret: '***',
            authorizationUrl: 'https://company.okta.com/oauth2/v1/authorize',
            tokenUrl: 'https://company.okta.com/oauth2/v1/token',
            userInfoUrl: 'https://company.okta.com/oauth2/v1/userinfo',
            redirectUri: 'https://app.company.com/auth/callback/okta',
            issuer: 'https://company.okta.com',
            scopes: ['openid', 'email', 'profile']
          },
          metadata: {
            lastSync: new Date(Date.now() - 6 * 60 * 60 * 1000),
            userCount: 0,
            lastLogin: undefined,
            errorCount: 2
          },
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
        }
      ];

      setProviders(mockProviders);
    } catch (error) {
      console.error('Failed to load SSO providers:', error);
    } finally {
      setLoading(false);
    }
  };

  const providerTemplates: ProviderTemplate[] = [
    {
      id: 'google',
      name: 'Google Workspace',
      type: 'oauth2',
      description: 'Google Workspace for enterprise authentication',
      icon: <Globe className="h-6 w-6" />,
      configTemplate: {
        authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
        scopes: ['openid', 'email', 'profile'],
        redirectUri: 'https://app.company.com/auth/callback/google'
      }
    },
    {
      id: 'microsoft',
      name: 'Microsoft Azure AD',
      type: 'oidc',
      description: 'Microsoft Azure Active Directory',
      icon: <Users className="h-6 w-6" />,
      configTemplate: {
        authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
        issuer: 'https://login.microsoftonline.com/common/v2.0',
        scopes: ['openid', 'email', 'profile', 'User.Read'],
        redirectUri: 'https://app.company.com/auth/callback/microsoft'
      }
    },
    {
      id: 'okta',
      name: 'Okta',
      type: 'oidc',
      description: 'Okta Identity Provider',
      icon: <Shield className="h-6 w-6" />,
      configTemplate: {
        authorizationUrl: 'https://{domain}/oauth2/v1/authorize',
        tokenUrl: 'https://{domain}/oauth2/v1/token',
        userInfoUrl: 'https://{domain}/oauth2/v1/userinfo',
        issuer: 'https://{domain}',
        scopes: ['openid', 'email', 'profile'],
        redirectUri: 'https://app.company.com/auth/callback/okta'
      }
    },
    {
      id: 'auth0',
      name: 'Auth0',
      type: 'oidc',
      description: 'Auth0 Identity Platform',
      icon: <Key className="h-6 w-6" />,
      configTemplate: {
        authorizationUrl: 'https://{domain}/authorize',
        tokenUrl: 'https://{domain}/oauth/token',
        userInfoUrl: 'https://{domain}/userinfo',
        scopes: ['openid', 'email', 'profile'],
        redirectUri: 'https://app.company.com/auth/callback/auth0'
      }
    },
    {
      id: 'adfs',
      name: 'ADFS',
      type: 'saml',
      description: 'Active Directory Federation Services',
      icon: <Settings className="h-6 w-6" />,
      configTemplate: {
        entityId: 'http://{domain}/adfs/services/trust',
        ssoUrl: 'https://{domain}/adfs/ls',
        certificate: ''
      }
    }
  ];

  const createProvider = (template: ProviderTemplate) => {
    const newProvider: SSOProvider = {
      id: Date.now().toString(),
      name: template.name,
      type: template.type,
      status: 'testing',
      isDefault: providers.length === 0,
      autoProvisionUsers: false,
      configuration: template.configTemplate,
      metadata: {
        lastSync: new Date(),
        userCount: 0,
        errorCount: 0
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setProviders(prev => [...prev, newProvider]);
    setShowCreateDialog(false);
    setSelectedProvider(newProvider);
    setShowEditDialog(true);
  };

  const updateProvider = (updatedProvider: SSOProvider) => {
    setProviders(prev => prev.map(provider => 
      provider.id === updatedProvider.id 
        ? { ...updatedProvider, updatedAt: new Date() }
        : provider
    ));
    setShowEditDialog(false);
    setSelectedProvider(null);
  };

  const deleteProvider = (providerId: string) => {
    if (window.confirm('Are you sure you want to delete this SSO provider?')) {
      setProviders(prev => prev.filter(provider => provider.id !== providerId));
    }
  };

  const setDefaultProvider = (providerId: string) => {
    setProviders(prev => prev.map(provider => ({
      ...provider,
      isDefault: provider.id === providerId
    })));
  };

  const getStatusColor = (status: SSOProvider['status']) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'testing': return 'bg-yellow-100 text-yellow-700';
      case 'error': return 'bg-red-100 text-red-700';
      case 'inactive': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: SSOProvider['status']) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'testing': return <AlertTriangle className="h-4 w-4" />;
      case 'error': return <XCircle className="h-4 w-4" />;
      case 'inactive': return <XCircle className="h-4 w-4" />;
      default: return <XCircle className="h-4 w-4" />;
    }
  };

  const getTypeIcon = (type: SSOProvider['type']) => {
    switch (type) {
      case 'saml': return <Settings className="h-4 w-4" />;
      case 'oauth2': return <Globe className="h-4 w-4" />;
      case 'oidc': return <Shield className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getTotalUsers = () => {
    return providers.reduce((total, provider) => total + (provider.metadata?.userCount || 0), 0);
  };

  const getActiveProviders = () => {
    return providers.filter(p => p.status === 'active').length;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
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
          <h2 className="text-2xl font-bold">SSO Configuration</h2>
          <p className="text-gray-600">
            Configure Single Sign-On providers for seamless authentication
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Provider
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add SSO Provider</DialogTitle>
              <DialogDescription>
                Choose a provider template to get started quickly
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {providerTemplates.map(template => (
                <Card 
                  key={template.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => createProvider(template)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        {template.icon}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <Badge variant="outline" className="mt-1">
                          {template.type.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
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

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Providers</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{providers.length}</div>
            <p className="text-xs text-muted-foreground">
              {getActiveProviders()} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SSO Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalUsers()}</div>
            <p className="text-xs text-muted-foreground">
              Using SSO authentication
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Default Provider</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {providers.find(p => p.isDefault)?.name || 'None'}
            </div>
            <p className="text-xs text-muted-foreground">
              Primary authentication
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Providers List */}
      <div className="space-y-4">
        {providers.map(provider => (
          <Card key={provider.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    {getTypeIcon(provider.type)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{provider.name}</CardTitle>
                    <CardDescription>
                      {provider.type.toUpperCase()} • 
                      {provider.metadata?.userCount || 0} users • 
                      Last sync: {provider.metadata?.lastSync?.toLocaleDateString() || 'Never'}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(provider.status)}>
                    {getStatusIcon(provider.status)}
                    <span className="ml-1 capitalize">{provider.status}</span>
                  </Badge>
                  {provider.isDefault && (
                    <Badge variant="default">Default</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label className="text-xs font-medium text-gray-500">Type</Label>
                  <p className="text-sm capitalize">{provider.type}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Auto Provision</Label>
                  <p className="text-sm">{provider.autoProvisionUsers ? 'Enabled' : 'Disabled'}</p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Last Login</Label>
                  <p className="text-sm">
                    {provider.metadata?.lastLogin 
                      ? provider.metadata.lastLogin.toLocaleDateString() 
                      : 'Never'
                    }
                  </p>
                </div>
                <div>
                  <Label className="text-xs font-medium text-gray-500">Errors</Label>
                  <p className="text-sm">{provider.metadata?.errorCount || 0} recent</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch 
                    checked={provider.status === 'active'}
                    onCheckedChange={(checked) => {
                      setProviders(prev => prev.map(p => 
                        p.id === provider.id 
                          ? { ...p, status: checked ? 'active' : 'inactive' }
                          : p
                      ));
                    }}
                  />
                  <Label className="text-sm">Active</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  {!provider.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDefaultProvider(provider.id)}
                    >
                      Set as Default
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedProvider(provider);
                      setShowEditDialog(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteProvider(provider.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Provider Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Configure SSO Provider</DialogTitle>
            <DialogDescription>
              Configure the settings for your {selectedProvider?.name} integration
            </DialogDescription>
          </DialogHeader>
          
          {selectedProvider && (
            <ProviderEditor 
              provider={selectedProvider} 
              onSave={updateProvider}
              onCancel={() => {
                setShowEditDialog(false);
                setSelectedProvider(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface ProviderEditorProps {
  provider: SSOProvider;
  onSave: (provider: SSOProvider) => void;
  onCancel: () => void;
}

const ProviderEditor: React.FC<ProviderEditorProps> = ({ provider, onSave, onCancel }) => {
  const [editedProvider, setEditedProvider] = useState<SSOProvider>(provider);
  const [activeTab, setActiveTab] = useState('general');

  const handleSave = () => {
    onSave(editedProvider);
  };

  const renderOAuth2Config = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="clientId">Client ID</Label>
        <Input
          id="clientId"
          value={editedProvider.configuration.clientId || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, clientId: e.target.value }
          }))}
          placeholder="Your OAuth2 client ID"
        />
      </div>
      
      <div>
        <Label htmlFor="clientSecret">Client Secret</Label>
        <Input
          id="clientSecret"
          type="password"
          value={editedProvider.configuration.clientSecret || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, clientSecret: e.target.value }
          }))}
          placeholder="Your OAuth2 client secret"
        />
      </div>

      <div>
        <Label htmlFor="authorizationUrl">Authorization URL</Label>
        <Input
          id="authorizationUrl"
          value={editedProvider.configuration.authorizationUrl || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, authorizationUrl: e.target.value }
          }))}
          placeholder="https://provider.com/oauth2/authorize"
        />
      </div>

      <div>
        <Label htmlFor="tokenUrl">Token URL</Label>
        <Input
          id="tokenUrl"
          value={editedProvider.configuration.tokenUrl || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, tokenUrl: e.target.value }
          }))}
          placeholder="https://provider.com/oauth2/token"
        />
      </div>

      <div>
        <Label htmlFor="userInfoUrl">User Info URL</Label>
        <Input
          id="userInfoUrl"
          value={editedProvider.configuration.userInfoUrl || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, userInfoUrl: e.target.value }
          }))}
          placeholder="https://provider.com/oauth2/userinfo"
        />
      </div>

      <div>
        <Label htmlFor="redirectUri">Redirect URI</Label>
        <Input
          id="redirectUri"
          value={editedProvider.configuration.redirectUri || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, redirectUri: e.target.value }
          }))}
          placeholder="https://app.company.com/auth/callback"
        />
        <p className="text-sm text-gray-600 mt-1">
          Add this redirect URI to your provider's configuration
        </p>
      </div>
    </div>
  );

  const renderOIDCConfig = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="issuer">Issuer</Label>
        <Input
          id="issuer"
          value={editedProvider.configuration.issuer || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, issuer: e.target.value }
          }))}
          placeholder="https://provider.com"
        />
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          OpenID Connect extends OAuth2 with additional security features. Most OAuth2 settings still apply.
        </AlertDescription>
      </Alert>

      {renderOAuth2Config()}
    </div>
  );

  const renderSAMLConfig = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="entityId">Entity ID</Label>
        <Input
          id="entityId"
          value={editedProvider.configuration.entityId || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, entityId: e.target.value }
          }))}
          placeholder="http://provider.com/entity"
        />
      </div>

      <div>
        <Label htmlFor="ssoUrl">SSO URL</Label>
        <Input
          id="ssoUrl"
          value={editedProvider.configuration.ssoUrl || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, ssoUrl: e.target.value }
          }))}
          placeholder="https://provider.com/sso"
        />
      </div>

      <div>
        <Label htmlFor="certificate">X.509 Certificate</Label>
        <Textarea
          id="certificate"
          value={editedProvider.configuration.certificate || ''}
          onChange={(e) => setEditedProvider(prev => ({
            ...prev,
            configuration: { ...prev.configuration, certificate: e.target.value }
          }))}
          placeholder="-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIJAKoK/heBjcOuMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
...
-----END CERTIFICATE-----"
          rows={6}
        />
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          SAML requires a certificate for secure communication. Upload the provider's certificate here.
        </AlertDescription>
      </Alert>
    </div>
  );

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="testing">Testing</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <div>
            <Label htmlFor="name">Provider Name</Label>
            <Input
              id="name"
              value={editedProvider.name}
              onChange={(e) => setEditedProvider(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Type</Label>
              <Select 
                value={editedProvider.type} 
                onValueChange={(value) => setEditedProvider(prev => ({ 
                  ...prev, 
                  type: value as SSOProvider['type'] 
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oauth2">OAuth2</SelectItem>
                  <SelectItem value="oidc">OpenID Connect</SelectItem>
                  <SelectItem value="saml">SAML</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select 
                value={editedProvider.status} 
                onValueChange={(value) => setEditedProvider(prev => ({ 
                  ...prev, 
                  status: value as SSOProvider['status'] 
                }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="testing">Testing</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Switch
                checked={editedProvider.isDefault}
                onCheckedChange={(checked) => setEditedProvider(prev => ({ 
                  ...prev, 
                  isDefault: checked 
                }))}
              />
              <Label>Set as default provider</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={editedProvider.autoProvisionUsers}
                onCheckedChange={(checked) => setEditedProvider(prev => ({ 
                  ...prev, 
                  autoProvisionUsers: checked 
                }))}
              />
              <Label>Auto-provision users</Label>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="configuration" className="space-y-4">
          {editedProvider.type === 'oauth2' && renderOAuth2Config()}
          {editedProvider.type === 'oidc' && renderOIDCConfig()}
          {editedProvider.type === 'saml' && renderSAMLConfig()}
        </TabsContent>

        <TabsContent value="settings">
          <div className="text-center py-8 text-gray-500">
            <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Advanced provider settings and options.</p>
            <p className="text-sm">Additional configuration options will be displayed here.</p>
          </div>
        </TabsContent>

        <TabsContent value="testing">
          <div className="space-y-4">
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                Test your SSO integration before going live.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Connection Test</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Test Connection
                  </Button>
                  <p className="text-sm text-gray-600 mt-2">
                    Verify connectivity and configuration
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Authentication Test</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Test Login Flow
                  </Button>
                  <p className="text-sm text-gray-600 mt-2">
                    Test the complete login process
                  </p>
                </CardContent>
              </Card>
            </div>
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

export default SSOConfiguration;