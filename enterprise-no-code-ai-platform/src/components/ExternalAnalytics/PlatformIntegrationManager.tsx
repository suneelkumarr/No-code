import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Settings,
  Key,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  Shield,
  Zap,
  DollarSign,
  Users,
  Globe,
  Smartphone,
  BarChart3
} from 'lucide-react';

interface Platform {
  id: number;
  platform_name: string;
  display_name: string;
  description: string;
  is_enabled: boolean;
  supports_real_time: boolean;
  supports_ecommerce: boolean;
  supports_user_behavior: boolean;
  supports_customer_data: boolean;
}

interface PlatformIntegrationManagerProps {
  platforms: Platform[];
}

interface Credential {
  id?: number;
  platform_id: number;
  environment: 'production' | 'development' | 'testing';
  credentials: Record<string, any>;
  configuration: Record<string, any>;
  is_active: boolean;
  last_sync_at?: string;
  sync_status: 'never' | 'success' | 'failed' | 'partial';
}

export function PlatformIntegrationManager({ platforms }: PlatformIntegrationManagerProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [showCredentialDialog, setShowCredentialDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [newCredential, setNewCredential] = useState<Partial<Credential>>({
    platform_id: 0,
    environment: 'production',
    credentials: {},
    configuration: {},
    is_active: true
  });

  const platformIcons: Record<string, any> = {
    google_analytics: BarChart3,
    mixpanel: Zap,
    amplitude: Users,
    segment: Globe,
    facebook_pixel: DollarSign,
    twitter_analytics: Smartphone,
    linkedin_analytics: Users
  };

  const platformColors: Record<string, string> = {
    google_analytics: 'bg-blue-500',
    mixpanel: 'bg-purple-500',
    amplitude: 'bg-pink-500',
    segment: 'bg-green-500',
    facebook_pixel: 'bg-blue-600',
    twitter_analytics: 'bg-sky-500',
    linkedin_analytics: 'bg-indigo-600'
  };

  const handleCredentialSubmit = async () => {
    try {
      // In a real implementation, this would be an API call
      const credential: Credential = {
        ...newCredential,
        platform_id: newCredential.platform_id || selectedPlatform?.id || 0,
        credentials: newCredential.credentials || {},
        configuration: newCredential.configuration || {}
      } as Credential;

      setCredentials([...credentials, { ...credential, id: Date.now() }]);
      setShowCredentialDialog(false);
      setNewCredential({
        platform_id: 0,
        environment: 'production',
        credentials: {},
        configuration: {},
        is_active: true
      });
    } catch (error) {
      console.error('Failed to save credential:', error);
    }
  };

  const handleTestConnection = async (platform: Platform, credential: Credential) => {
    try {
      setTestResults({ ...testResults, [credential.id!]: { testing: true } });
      
      // Simulate API test call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock test result
      const success = Math.random() > 0.2; // 80% success rate for demo
      
      setTestResults({
        ...testResults,
        [credential.id!]: {
          testing: false,
          success,
          message: success ? 'Connection successful' : 'Authentication failed - please check your credentials',
          responseTime: Math.floor(Math.random() * 500) + 100
        }
      });
    } catch (error) {
      setTestResults({
        ...testResults,
        [credential.id!]: {
          testing: false,
          success: false,
          message: 'Connection test failed',
          responseTime: 0
        }
      });
    }
  };

  const renderPlatformConfiguration = (platform: Platform) => {
    const platformCredential = credentials.filter(c => c.platform_id === platform.id);
    
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${platformColors[platform.platform_name] || 'bg-gray-500'}`}>
                {React.createElement(platformIcons[platform.platform_name] || Settings, { 
                  className: "h-6 w-6 text-white" 
                })}
              </div>
              <div>
                <CardTitle>{platform.display_name}</CardTitle>
                <CardDescription>{platform.description}</CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={platform.is_enabled ? "default" : "secondary"}>
                {platform.is_enabled ? 'Enabled' : 'Disabled'}
              </Badge>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" onClick={() => setSelectedPlatform(platform)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Credential
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Configure {platform.display_name}</DialogTitle>
                    <DialogDescription>
                      Add credentials and configuration for {platform.display_name}
                    </DialogDescription>
                  </DialogHeader>
                  <CredentialConfigurationForm 
                    platform={platform}
                    credential={newCredential}
                    setCredential={setNewCredential}
                    onSubmit={handleCredentialSubmit}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Platform capabilities */}
          <div className="flex flex-wrap gap-2 mb-4">
            {platform.supports_real_time && (
              <Badge variant="outline" className="text-green-600 border-green-200">
                <Zap className="h-3 w-3 mr-1" />
                Real-time
              </Badge>
            )}
            {platform.supports_ecommerce && (
              <Badge variant="outline" className="text-blue-600 border-blue-200">
                <DollarSign className="h-3 w-3 mr-1" />
                E-commerce
              </Badge>
            )}
            {platform.supports_user_behavior && (
              <Badge variant="outline" className="text-purple-600 border-purple-200">
                <Users className="h-3 w-3 mr-1" />
                User Behavior
              </Badge>
            )}
            {platform.supports_customer_data && (
              <Badge variant="outline" className="text-orange-600 border-orange-200">
                <Shield className="h-3 w-3 mr-1" />
                Customer Data
              </Badge>
            )}
          </div>

          {/* Credentials list */}
          <div className="space-y-3">
            {platformCredential.map((credential) => (
              <div key={credential.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Badge variant={credential.is_active ? "default" : "secondary"}>
                    {credential.environment}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Created {new Date().toLocaleDateString()}
                  </span>
                  <div className="flex items-center space-x-1">
                    {credential.sync_status === 'success' && (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    )}
                    {credential.sync_status === 'failed' && (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    {credential.sync_status === 'partial' && (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {testResults[credential.id!] && (
                    <Badge variant={testResults[credential.id!].success ? "default" : "destructive"}>
                      {testResults[credential.id!].success ? 'Connected' : 'Failed'}
                    </Badge>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestConnection(platform, credential)}
                    disabled={testResults[credential.id!]?.testing}
                  >
                    {testResults[credential.id!]?.testing ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <ExternalLink className="h-4 w-4" />
                    )}
                    Test
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            {platformCredential.length === 0 && (
              <div className="text-center py-6 text-muted-foreground">
                No credentials configured yet
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderCredentialForm = (platform: Platform) => {
    const getFieldConfig = () => {
      switch (platform.platform_name) {
        case 'google_analytics':
          return [
            { key: 'measurement_id', label: 'Measurement ID', type: 'text', required: true },
            { key: 'api_secret', label: 'API Secret', type: 'password', required: true },
            { key: 'firebase_config', label: 'Firebase Configuration', type: 'json', required: false },
            { key: 'enhanced_ecommerce_enabled', label: 'Enable Enhanced Ecommerce', type: 'boolean', required: false }
          ];
        case 'mixpanel':
          return [
            { key: 'project_token', label: 'Project Token', type: 'text', required: true },
            { key: 'api_secret', label: 'API Secret', type: 'password', required: true },
            { key: 'data_region', label: 'Data Region', type: 'select', options: ['US', 'EU'], required: false }
          ];
        case 'amplitude':
          return [
            { key: 'api_key', label: 'API Key', type: 'text', required: true },
            { key: 'secret_key', label: 'Secret Key', type: 'password', required: true },
            { key: 'server_zone', label: 'Server Zone', type: 'select', options: ['US', 'EU'], required: false }
          ];
        case 'segment':
          return [
            { key: 'write_key', label: 'Write Key', type: 'text', required: true },
            { key: 'regional_host', label: 'Regional Host', type: 'select', options: ['api.segment.io', 'api.segment.com'], required: false }
          ];
        case 'facebook_pixel':
          return [
            { key: 'pixel_id', label: 'Pixel ID', type: 'text', required: true },
            { key: 'access_token', label: 'Access Token', type: 'password', required: true },
            { key: 'test_event_code', label: 'Test Event Code', type: 'text', required: false }
          ];
        default:
          return [];
      }
    };

    const fields = getFieldConfig();

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="environment">Environment</Label>
            <Select 
              value={newCredential.environment} 
              onValueChange={(value: 'production' | 'development' | 'testing') => 
                setNewCredential({ ...newCredential, environment: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="production">Production</SelectItem>
                <SelectItem value="development">Development</SelectItem>
                <SelectItem value="testing">Testing</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key}>
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </Label>
              
              {field.type === 'text' && (
                <Input
                  id={field.key}
                  type="text"
                  value={newCredential.credentials[field.key] || ''}
                  onChange={(e) => setNewCredential({
                    ...newCredential,
                    credentials: {
                      ...newCredential.credentials,
                      [field.key]: e.target.value
                    }
                  })}
                  required={field.required}
                />
              )}

              {field.type === 'password' && (
                <Input
                  id={field.key}
                  type="password"
                  value={newCredential.credentials[field.key] || ''}
                  onChange={(e) => setNewCredential({
                    ...newCredential,
                    credentials: {
                      ...newCredential.credentials,
                      [field.key]: e.target.value
                    }
                  })}
                  required={field.required}
                />
              )}

              {field.type === 'boolean' && (
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newCredential.credentials[field.key] || false}
                    onCheckedChange={(checked) => setNewCredential({
                      ...newCredential,
                      credentials: {
                        ...newCredential.credentials,
                        [field.key]: checked
                      }
                    })}
                  />
                  <Label>Enabled</Label>
                </div>
              )}

              {field.type === 'select' && (
                <Select 
                  value={newCredential.credentials[field.key] || ''}
                  onValueChange={(value) => setNewCredential({
                    ...newCredential,
                    credentials: {
                      ...newCredential.credentials,
                      [field.key]: value
                    }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {field.type === 'json' && (
                <Textarea
                  id={field.key}
                  value={JSON.stringify(newCredential.credentials[field.key] || {}, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setNewCredential({
                        ...newCredential,
                        credentials: {
                          ...newCredential.credentials,
                          [field.key]: parsed
                        }
                      });
                    } catch (error) {
                      // Invalid JSON, don't update
                    }
                  }}
                  rows={4}
                  className="font-mono text-sm"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => setShowCredentialDialog(false)}>
            Cancel
          </Button>
          <Button onClick={handleCredentialSubmit}>
            Save Credential
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Platform Integrations</CardTitle>
          <CardDescription>
            Configure and manage connections to external analytics platforms
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {platforms.map((platform) => renderPlatformConfiguration(platform))}
      </div>

      {/* Credential Configuration Dialog */}
      {selectedPlatform && (
        <Dialog open={showCredentialDialog} onOpenChange={setShowCredentialDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Configure {selectedPlatform.display_name}</DialogTitle>
              <DialogDescription>
                Add credentials and configuration for {selectedPlatform.display_name}
              </DialogDescription>
            </DialogHeader>
            {renderCredentialForm(selectedPlatform)}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// Credential Configuration Form Component
interface CredentialConfigurationFormProps {
  platform: Platform;
  credential: Partial<Credential>;
  setCredential: (credential: Partial<Credential>) => void;
  onSubmit: () => void;
}

function CredentialConfigurationForm({ platform, credential, setCredential, onSubmit }: CredentialConfigurationFormProps) {
  const getFieldConfig = () => {
    switch (platform.platform_name) {
      case 'google_analytics':
        return [
          { key: 'measurement_id', label: 'Measurement ID', type: 'text', required: true },
          { key: 'api_secret', label: 'API Secret', type: 'password', required: true },
          { key: 'firebase_config', label: 'Firebase Configuration', type: 'json', required: false },
          { key: 'enhanced_ecommerce_enabled', label: 'Enable Enhanced Ecommerce', type: 'boolean', required: false }
        ];
      case 'mixpanel':
        return [
          { key: 'project_token', label: 'Project Token', type: 'text', required: true },
          { key: 'api_secret', label: 'API Secret', type: 'password', required: true },
          { key: 'data_region', label: 'Data Region', type: 'select', options: ['US', 'EU'], required: false }
        ];
      case 'amplitude':
        return [
          { key: 'api_key', label: 'API Key', type: 'text', required: true },
          { key: 'secret_key', label: 'Secret Key', type: 'password', required: true },
          { key: 'server_zone', label: 'Server Zone', type: 'select', options: ['US', 'EU'], required: false }
        ];
      case 'segment':
        return [
          { key: 'write_key', label: 'Write Key', type: 'text', required: true },
          { key: 'regional_host', label: 'Regional Host', type: 'select', options: ['api.segment.io', 'api.segment.com'], required: false }
        ];
      case 'facebook_pixel':
        return [
          { key: 'pixel_id', label: 'Pixel ID', type: 'text', required: true },
          { key: 'access_token', label: 'Access Token', type: 'password', required: true },
          { key: 'test_event_code', label: 'Test Event Code', type: 'text', required: false }
        ];
      default:
        return [];
    }
  };

  const fields = getFieldConfig();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="environment">Environment</Label>
          <Select 
            value={credential.environment} 
            onValueChange={(value: 'production' | 'development' | 'testing') => 
              setCredential({ ...credential, environment: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="production">Production</SelectItem>
              <SelectItem value="development">Development</SelectItem>
              <SelectItem value="testing">Testing</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={field.key}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            
            {field.type === 'text' && (
              <Input
                id={field.key}
                type="text"
                value={credential.credentials[field.key] || ''}
                onChange={(e) => setCredential({
                  ...credential,
                  credentials: {
                    ...credential.credentials,
                    [field.key]: e.target.value
                  }
                })}
                required={field.required}
              />
            )}

            {field.type === 'password' && (
              <Input
                id={field.key}
                type="password"
                value={credential.credentials[field.key] || ''}
                onChange={(e) => setCredential({
                  ...credential,
                  credentials: {
                    ...credential.credentials,
                    [field.key]: e.target.value
                  }
                })}
                required={field.required}
              />
            )}

            {field.type === 'boolean' && (
              <div className="flex items-center space-x-2">
                <Switch
                  checked={credential.credentials[field.key] || false}
                  onCheckedChange={(checked) => setCredential({
                    ...credential,
                    credentials: {
                      ...credential.credentials,
                      [field.key]: checked
                    }
                  })}
                />
                <Label>Enabled</Label>
              </div>
            )}

            {field.type === 'select' && (
              <Select 
                value={credential.credentials[field.key] || ''}
                onValueChange={(value) => setCredential({
                  ...credential,
                  credentials: {
                    ...credential.credentials,
                    [field.key]: value
                  }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {field.options?.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {field.type === 'json' && (
              <Textarea
                id={field.key}
                value={JSON.stringify(credential.credentials[field.key] || {}, null, 2)}
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    setCredential({
                      ...credential,
                      credentials: {
                        ...credential.credentials,
                        [field.key]: parsed
                      }
                    });
                  } catch (error) {
                    // Invalid JSON, don't update
                  }
                }}
                rows={4}
                className="font-mono text-sm"
              />
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => setCredential({})}>
          Cancel
        </Button>
        <Button onClick={onSubmit}>
          Save Credential
        </Button>
      </div>
    </div>
  );
}