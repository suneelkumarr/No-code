import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Globe, 
  Key, 
  Lock, 
  TestTube, 
  Save,
  Eye,
  EyeOff,
  Plus,
  X,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Settings
} from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';

interface APIConnector {
  id?: string;
  name: string;
  description: string;
  base_url: string;
  api_version?: string;
  http_method: string;
  endpoint_path: string;
  query_parameters: Array<{
    name: string;
    value: string;
    type: 'string' | 'number' | 'boolean' | 'date';
    required: boolean;
    description?: string;
  }>;
  headers: Array<{
    name: string;
    value: string;
    type: 'static' | 'dynamic';
    description?: string;
  }>;
  request_body?: any;
  response_mapping?: Array<{
    source_path: string;
    target_field: string;
    data_type: 'string' | 'number' | 'boolean' | 'date' | 'object' | 'array';
    transformation?: string;
  }>;
  authentication: {
    type: 'none' | 'api_key' | 'bearer_token' | 'basic_auth' | 'oauth2' | 'custom';
    api_key?: {
      name: string;
      location: 'header' | 'query' | 'body';
      value: string;
    };
    bearer_token?: {
      token: string;
    };
    basic_auth?: {
      username: string;
      password: string;
    };
    oauth2?: {
      client_id: string;
      client_secret: string;
      authorization_url: string;
      token_url: string;
      scope: string;
      redirect_uri?: string;
    };
    custom?: {
      headers: Array<{ name: string; value: string }>;
      auth_template: string;
    };
  };
  rate_limiting?: {
    requests_per_minute: number;
    burst_limit: number;
    retry_policy: 'exponential' | 'linear' | 'fixed';
    max_retries: number;
  };
  pagination?: {
    type: 'none' | 'offset' | 'cursor' | 'page';
    offset_param?: string;
    limit_param?: string;
    cursor_param?: string;
    page_param?: string;
    next_page_field?: string;
  };
  caching?: {
    enabled: boolean;
    ttl_seconds: number;
    cache_key_template?: string;
  };
  retry_config?: {
    max_attempts: number;
    backoff_strategy: 'exponential' | 'linear';
    base_delay_ms: number;
    max_delay_ms: number;
  };
  validation_rules?: Array<{
    field: string;
    rule: 'required' | 'min_length' | 'max_length' | 'pattern' | 'range';
    value?: any;
    message: string;
  }>;
  error_handling?: {
    on_4xx: 'retry' | 'fail' | 'custom';
    on_5xx: 'retry' | 'fail' | 'custom';
    custom_error_mapping?: any;
  };
  scheduling?: {
    enabled: boolean;
    interval_seconds: number;
    cron_expression?: string;
  };
}

interface ApiConnectorConfigProps {
  selectedConnector?: APIConnector | null;
  onSave?: (connector: APIConnector) => void;
  className?: string;
}

const HTTP_METHODS = [
  { value: 'GET', label: 'GET', description: 'Retrieve data' },
  { value: 'POST', label: 'POST', description: 'Create new resource' },
  { value: 'PUT', label: 'PUT', description: 'Update entire resource' },
  { value: 'PATCH', label: 'PATCH', description: 'Update partial resource' },
  { value: 'DELETE', label: 'DELETE', description: 'Delete resource' },
];

const AUTH_TYPES = [
  { value: 'none', label: 'No Authentication', icon: Globe },
  { value: 'api_key', label: 'API Key', icon: Key },
  { value: 'bearer_token', label: 'Bearer Token', icon: Lock },
  { value: 'basic_auth', label: 'Basic Authentication', icon: Lock },
  { value: 'oauth2', label: 'OAuth 2.0', icon: Key },
  { value: 'custom', label: 'Custom', icon: Settings },
];

const PARAM_TYPES = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'date', label: 'Date' },
];

export function ApiConnectorConfig({ selectedConnector, onSave, className }: ApiConnectorConfigProps) {
  const [connector, setConnector] = useState<APIConnector>(selectedConnector || {
    name: '',
    description: '',
    base_url: '',
    http_method: 'GET',
    endpoint_path: '',
    query_parameters: [],
    headers: [],
    authentication: {
      type: 'none',
    },
    validation_rules: [],
    error_handling: {
      on_4xx: 'fail',
      on_5xx: 'retry',
    },
  });

  const [showSecrets, setShowSecrets] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error' | null; message: string }>({
    status: null,
    message: '',
  });
  const [activeTab, setActiveTab] = useState('basic');

  const updateConnector = (field: string, value: any) => {
    setConnector(prev => ({ ...prev, [field]: value }));
  };

  const updateAuthentication = (field: string, value: any) => {
    setConnector(prev => ({
      ...prev,
      authentication: {
        ...prev.authentication,
        [field]: value,
      },
    }));
  };

  const addQueryParameter = () => {
    setConnector(prev => ({
      ...prev,
      query_parameters: [
        ...prev.query_parameters,
        {
          name: '',
          value: '',
          type: 'string',
          required: false,
        },
      ],
    }));
  };

  const updateQueryParameter = (index: number, field: string, value: any) => {
    setConnector(prev => ({
      ...prev,
      query_parameters: prev.query_parameters.map((param, i) =>
        i === index ? { ...param, [field]: value } : param
      ),
    }));
  };

  const removeQueryParameter = (index: number) => {
    setConnector(prev => ({
      ...prev,
      query_parameters: prev.query_parameters.filter((_, i) => i !== index),
    }));
  };

  const addHeader = () => {
    setConnector(prev => ({
      ...prev,
      headers: [
        ...prev.headers,
        {
          name: '',
          value: '',
          type: 'static',
        },
      ],
    }));
  };

  const updateHeader = (index: number, field: string, value: any) => {
    setConnector(prev => ({
      ...prev,
      headers: prev.headers.map((header, i) =>
        i === index ? { ...header, [field]: value } : header
      ),
    }));
  };

  const removeHeader = (index: number) => {
    setConnector(prev => ({
      ...prev,
      headers: prev.headers.filter((_, i) => i !== index),
    }));
  };

  const addValidationRule = () => {
    setConnector(prev => ({
      ...prev,
      validation_rules: [
        ...prev.validation_rules,
        {
          field: '',
          rule: 'required',
          message: '',
        },
      ],
    }));
  };

  const updateValidationRule = (index: number, field: string, value: any) => {
    setConnector(prev => ({
      ...prev,
      validation_rules: prev.validation_rules.map((rule, i) =>
        i === index ? { ...rule, [field]: value } : rule
      ),
    }));
  };

  const removeValidationRule = (index: number) => {
    setConnector(prev => ({
      ...prev,
      validation_rules: prev.validation_rules.filter((_, i) => i !== index),
    }));
  };

  const testAPIConnection = async () => {
    setIsTesting(true);
    setTestResult({ status: null, message: '' });

    try {
      // Simulate API test
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Mock test result
      const isSuccess = Math.random() > 0.2;
      
      if (isSuccess) {
        setTestResult({
          status: 'success',
          message: 'API connection successful! Response received with 200 status code.',
        });
      } else {
        setTestResult({
          status: 'error',
          message: 'API connection failed. Please check your configuration and ensure the endpoint is accessible.',
        });
      }
    } catch (error) {
      setTestResult({
        status: 'error',
        message: `API test failed: ${error}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const saveConnector = () => {
    if (onSave) {
      onSave(connector);
    }
  };

  const getAuthenticationIcon = (type: string) => {
    const authType = AUTH_TYPES.find(t => t.value === type);
    const IconComponent = authType?.icon || Globe;
    return IconComponent;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">API Connector Configuration</h2>
          <p className="text-muted-foreground">
            Configure and manage API-based data source connectors
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={testAPIConnection} disabled={isTesting || !connector.base_url}>
            {isTesting ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <TestTube className="h-4 w-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>
          <Button onClick={saveConnector}>
            <Save className="h-4 w-4 mr-2" />
            Save Connector
          </Button>
        </div>
      </div>

      {/* Test Result Alert */}
      {testResult.status && (
        <Alert className={testResult.status === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          {testResult.status === 'success' ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <AlertDescription className={testResult.status === 'success' ? 'text-green-800' : 'text-red-800'}>
            {testResult.message}
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="auth">Authentication</TabsTrigger>
          <TabsTrigger value="params">Parameters</TabsTrigger>
          <TabsTrigger value="response">Response</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Basic Configuration</CardTitle>
              <CardDescription>
                Configure the basic API connection settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Connector Name</Label>
                  <Input
                    id="name"
                    value={connector.name}
                    onChange={(e) => updateConnector('name', e.target.value)}
                    placeholder="My API Connector"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api_version">API Version (optional)</Label>
                  <Input
                    id="api_version"
                    value={connector.api_version || ''}
                    onChange={(e) => updateConnector('api_version', e.target.value)}
                    placeholder="v1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={connector.description}
                  onChange={(e) => updateConnector('description', e.target.value)}
                  placeholder="Describe this API connector..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="base_url">Base URL *</Label>
                <Input
                  id="base_url"
                  value={connector.base_url}
                  onChange={(e) => updateConnector('base_url', e.target.value)}
                  placeholder="https://api.example.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="http_method">HTTP Method</Label>
                  <Select value={connector.http_method} onValueChange={(value) => updateConnector('http_method', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HTTP_METHODS.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          <div>
                            <div className="font-medium">{method.label}</div>
                            <div className="text-xs text-muted-foreground">{method.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endpoint_path">Endpoint Path</Label>
                  <Input
                    id="endpoint_path"
                    value={connector.endpoint_path}
                    onChange={(e) => updateConnector('endpoint_path', e.target.value)}
                    placeholder="/api/data"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="request_body">Request Body (for POST/PUT/PATCH)</Label>
                <Textarea
                  id="request_body"
                  value={JSON.stringify(connector.request_body || {}, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      updateConnector('request_body', parsed);
                    } catch (error) {
                      // Invalid JSON, ignore for now
                    }
                  }}
                  placeholder='{"key": "value"}'
                  rows={6}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="auth" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Authentication</CardTitle>
              <CardDescription>
                Configure authentication method for API access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Authentication Type</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {AUTH_TYPES.map((type) => {
                    const IconComponent = type.icon;
                    return (
                      <div
                        key={type.value}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          connector.authentication.type === type.value 
                            ? 'border-primary bg-primary/5' 
                            : 'hover:border-muted-foreground/50'
                        }`}
                        onClick={() => updateAuthentication('type', type.value)}
                      >
                        <div className="flex items-center space-x-2">
                          <IconComponent className="h-4 w-4" />
                          <span className="text-sm font-medium">{type.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* API Key Authentication */}
              {connector.authentication.type === 'api_key' && (
                <div className="space-y-4 border rounded-lg p-4">
                  <h4 className="text-sm font-medium">API Key Configuration</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Key Name</Label>
                      <Input
                        value={connector.authentication.api_key?.name || ''}
                        onChange={(e) => updateAuthentication('api_key', {
                          ...connector.authentication.api_key,
                          name: e.target.value,
                        })}
                        placeholder="X-API-Key"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Select 
                        value={connector.authentication.api_key?.location || 'header'}
                        onValueChange={(value) => updateAuthentication('api_key', {
                          ...connector.authentication.api_key,
                          location: value,
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="header">Header</SelectItem>
                          <SelectItem value="query">Query Parameter</SelectItem>
                          <SelectItem value="body">Request Body</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <div className="relative">
                        <Input
                          type={showSecrets ? 'text' : 'password'}
                          value={connector.authentication.api_key?.value || ''}
                          onChange={(e) => updateAuthentication('api_key', {
                            ...connector.authentication.api_key,
                            value: e.target.value,
                          })}
                          placeholder="your-api-key"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowSecrets(!showSecrets)}
                        >
                          {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bearer Token Authentication */}
              {connector.authentication.type === 'bearer_token' && (
                <div className="space-y-4 border rounded-lg p-4">
                  <h4 className="text-sm font-medium">Bearer Token</h4>
                  <div className="space-y-2">
                    <Label>Token</Label>
                    <div className="relative">
                      <Input
                        type={showSecrets ? 'text' : 'password'}
                        value={connector.authentication.bearer_token?.token || ''}
                        onChange={(e) => updateAuthentication('bearer_token', {
                          token: e.target.value,
                        })}
                        placeholder="your-bearer-token"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowSecrets(!showSecrets)}
                      >
                        {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Basic Authentication */}
              {connector.authentication.type === 'basic_auth' && (
                <div className="space-y-4 border rounded-lg p-4">
                  <h4 className="text-sm font-medium">Basic Authentication</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Username</Label>
                      <Input
                        value={connector.authentication.basic_auth?.username || ''}
                        onChange={(e) => updateAuthentication('basic_auth', {
                          ...connector.authentication.basic_auth,
                          username: e.target.value,
                        })}
                        placeholder="username"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <div className="relative">
                        <Input
                          type={showSecrets ? 'text' : 'password'}
                          value={connector.authentication.basic_auth?.password || ''}
                          onChange={(e) => updateAuthentication('basic_auth', {
                            ...connector.authentication.basic_auth,
                            password: e.target.value,
                          })}
                          placeholder="password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => setShowSecrets(!showSecrets)}
                        >
                          {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* OAuth 2.0 Authentication */}
              {connector.authentication.type === 'oauth2' && (
                <div className="space-y-4 border rounded-lg p-4">
                  <h4 className="text-sm font-medium">OAuth 2.0 Configuration</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Client ID</Label>
                      <Input
                        value={connector.authentication.oauth2?.client_id || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          client_id: e.target.value,
                        })}
                        placeholder="client-id"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Client Secret</Label>
                      <Input
                        type={showSecrets ? 'text' : 'password'}
                        value={connector.authentication.oauth2?.client_secret || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          client_secret: e.target.value,
                        })}
                        placeholder="client-secret"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Authorization URL</Label>
                      <Input
                        value={connector.authentication.oauth2?.authorization_url || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          authorization_url: e.target.value,
                        })}
                        placeholder="https://auth.example.com/oauth/authorize"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Token URL</Label>
                      <Input
                        value={connector.authentication.oauth2?.token_url || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          token_url: e.target.value,
                        })}
                        placeholder="https://auth.example.com/oauth/token"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Scope</Label>
                      <Input
                        value={connector.authentication.oauth2?.scope || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          scope: e.target.value,
                        })}
                        placeholder="read write"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Redirect URI</Label>
                      <Input
                        value={connector.authentication.oauth2?.redirect_uri || ''}
                        onChange={(e) => updateAuthentication('oauth2', {
                          ...connector.authentication.oauth2,
                          redirect_uri: e.target.value,
                        })}
                        placeholder="https://your-app.com/callback"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Custom Authentication */}
              {connector.authentication.type === 'custom' && (
                <div className="space-y-4 border rounded-lg p-4">
                  <h4 className="text-sm font-medium">Custom Authentication</h4>
                  <div className="space-y-2">
                    <Label>Authentication Template</Label>
                    <Textarea
                      value={connector.authentication.custom?.auth_template || ''}
                      onChange={(e) => updateAuthentication('custom', {
                        ...connector.authentication.custom,
                        auth_template: e.target.value,
                      })}
                      placeholder="Authorization: Bearer {token}"
                      rows={3}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="params" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Query Parameters */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Query Parameters</CardTitle>
                  <Button variant="outline" size="sm" onClick={addQueryParameter}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {connector.query_parameters.map((param, index) => (
                  <div key={index} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{param.type}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeQueryParameter(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="name"
                        value={param.name}
                        onChange={(e) => updateQueryParameter(index, 'name', e.target.value)}
                      />
                      <Input
                        placeholder="value"
                        value={param.value}
                        onChange={(e) => updateQueryParameter(index, 'value', e.target.value)}
                      />
                    </div>
                    <Select value={param.type} onValueChange={(value) => updateQueryParameter(index, 'type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PARAM_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={param.required}
                        onChange={(e) => updateQueryParameter(index, 'required', e.target.checked)}
                        className="rounded"
                      />
                      <Label className="text-sm">Required</Label>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Headers */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Headers</CardTitle>
                  <Button variant="outline" size="sm" onClick={addHeader}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {connector.headers.map((header, index) => (
                  <div key={index} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{header.type}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeHeader(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="header-name"
                        value={header.name}
                        onChange={(e) => updateHeader(index, 'name', e.target.value)}
                      />
                      <Input
                        placeholder="header-value"
                        value={header.value}
                        onChange={(e) => updateHeader(index, 'value', e.target.value)}
                      />
                    </div>
                    <Select value={header.type} onValueChange={(value) => updateHeader(index, 'type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="static">Static</SelectItem>
                        <SelectItem value="dynamic">Dynamic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="response" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Response Mapping</CardTitle>
              <CardDescription>
                Define how to map API responses to data fields
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Response Schema (JSON)</Label>
                  <Textarea
                    value={JSON.stringify(connector.response_mapping || {}, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        updateConnector('response_mapping', parsed);
                      } catch (error) {
                        // Invalid JSON, ignore for now
                      }
                    }}
                    placeholder='{"field1": "data.field1", "field2": "data.array[0].value"}'
                    rows={6}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Sample Response</Label>
                  <Textarea
                    placeholder="Paste a sample API response here to auto-generate mapping..."
                    rows={8}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Rate Limiting */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Rate Limiting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Requests per Minute</Label>
                  <Input
                    type="number"
                    value={connector.rate_limiting?.requests_per_minute || 60}
                    onChange={(e) => updateConnector('rate_limiting', {
                      ...connector.rate_limiting,
                      requests_per_minute: parseInt(e.target.value),
                    })}
                    placeholder="60"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Burst Limit</Label>
                  <Input
                    type="number"
                    value={connector.rate_limiting?.burst_limit || 10}
                    onChange={(e) => updateConnector('rate_limiting', {
                      ...connector.rate_limiting,
                      burst_limit: parseInt(e.target.value),
                    })}
                    placeholder="10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Caching */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Caching</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={connector.caching?.enabled || false}
                    onCheckedChange={(checked) => updateConnector('caching', {
                      ...connector.caching,
                      enabled: checked,
                    })}
                  />
                  <Label>Enable Caching</Label>
                </div>
                {connector.caching?.enabled && (
                  <div className="space-y-2">
                    <Label>TTL (seconds)</Label>
                    <Input
                      type="number"
                      value={connector.caching?.ttl_seconds || 3600}
                      onChange={(e) => updateConnector('caching', {
                        ...connector.caching,
                        ttl_seconds: parseInt(e.target.value),
                      })}
                      placeholder="3600"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Validation Rules</CardTitle>
                <Button variant="outline" size="sm" onClick={addValidationRule}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {connector.validation_rules.map((rule, index) => (
                <div key={index} className="border rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{rule.rule}</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeValidationRule(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="field_name"
                      value={rule.field}
                      onChange={(e) => updateValidationRule(index, 'field', e.target.value)}
                    />
                    <Input
                      placeholder="error_message"
                      value={rule.message}
                      onChange={(e) => updateValidationRule(index, 'message', e.target.value)}
                    />
                  </div>
                  <Select 
                    value={rule.rule} 
                    onValueChange={(value) => updateValidationRule(index, 'rule', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="required">Required</SelectItem>
                      <SelectItem value="min_length">Min Length</SelectItem>
                      <SelectItem value="max_length">Max Length</SelectItem>
                      <SelectItem value="pattern">Pattern</SelectItem>
                      <SelectItem value="range">Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}