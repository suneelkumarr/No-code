import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Database, 
  TestTube, 
  Save, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Key,
  Lock,
  Wifi
} from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface DataSourceConfig {
  name: string;
  description: string;
  source_type: string;
  // Database fields
  host?: string;
  port?: number;
  database_name?: string;
  schema_name?: string;
  collection_name?: string;
  // API fields
  base_url?: string;
  api_method?: string;
  // File fields
  file_path?: string;
  bucket_name?: string;
  folder_path?: string;
  // Authentication
  auth_type: string;
  username?: string;
  password?: string;
  api_key?: string;
  oauth2_client_id?: string;
  oauth2_client_secret?: string;
  oauth2_authorization_url?: string;
  oauth2_token_url?: string;
  oauth2_scope?: string;
  custom_auth_config?: any;
  // SSL Configuration
  ssl_enabled: boolean;
  ssl_config?: any;
  // Connection Settings
  max_connections: number;
  connection_timeout: number;
  idle_timeout: number;
  // Metadata
  tags: string[];
}

interface DataSourceConfigurationProps {
  selectedSourceId?: string | null;
  onSave?: () => void;
  className?: string;
}

const DATA_SOURCE_TYPES = [
  { value: 'postgresql', label: 'PostgreSQL', icon: '🐘' },
  { value: 'mysql', label: 'MySQL', icon: '🐬' },
  { value: 'mongodb', label: 'MongoDB', icon: '🍃' },
  { value: 'api_rest', label: 'REST API', icon: '🌐' },
  { value: 'api_graphql', label: 'GraphQL API', icon: '📡' },
  { value: 'file_csv', label: 'CSV File', icon: '📄' },
  { value: 'file_json', label: 'JSON File', icon: '📋' },
  { value: 'file_xml', label: 'XML File', icon: '📝' },
  { value: 'file_parquet', label: 'Parquet File', icon: '📊' },
  { value: 's3', label: 'AWS S3', icon: '☁️' },
  { value: 'gcs', label: 'Google Cloud Storage', icon: '☁️' },
  { value: 'azure_blob', label: 'Azure Blob Storage', icon: '☁️' },
  { value: 'elasticsearch', label: 'Elasticsearch', icon: '🔍' },
  { value: 'redis', label: 'Redis', icon: '🔴' },
];

const AUTH_TYPES = [
  { value: 'none', label: 'No Authentication' },
  { value: 'username_password', label: 'Username & Password' },
  { value: 'api_key', label: 'API Key' },
  { value: 'oauth2', label: 'OAuth 2.0' },
  { value: 'jwt', label: 'JWT Token' },
  { value: 'custom', label: 'Custom' },
];

export function DataSourceConfiguration({ selectedSourceId, onSave, className }: DataSourceConfigurationProps) {
  const [config, setConfig] = useState<DataSourceConfig>({
    name: '',
    description: '',
    source_type: 'postgresql',
    auth_type: 'none',
    ssl_enabled: false,
    max_connections: 10,
    connection_timeout: 30,
    idle_timeout: 300,
    tags: [],
    api_method: 'GET',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error' | null; message: string }>({
    status: null,
    message: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [tagInput, setTagInput] = useState('');

  // Load existing configuration if editing
  useEffect(() => {
    if (selectedSourceId) {
      setIsLoading(true);
      // Simulate loading existing data
      setTimeout(() => {
        const mockData = {
          name: 'Production PostgreSQL',
          description: 'Main production database',
          source_type: 'postgresql',
          host: 'prod-db.example.com',
          port: 5432,
          database_name: 'production',
          auth_type: 'username_password',
          username: 'admin',
          password: '••••••••',
          ssl_enabled: true,
          max_connections: 20,
          connection_timeout: 60,
          idle_timeout: 600,
          tags: ['production', 'primary', 'critical'],
        };
        setConfig(mockData);
        setIsLoading(false);
      }, 500);
    }
  }, [selectedSourceId]);

  const handleInputChange = (field: string, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    setTestResult({ status: null, message: '' });
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult({ status: null, message: '' });
    
    try {
      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock test result (90% success rate)
      const isSuccess = Math.random() > 0.1;
      
      if (isSuccess) {
        setTestResult({
          status: 'success',
          message: 'Connection test successful! All systems operational.',
        });
      } else {
        setTestResult({
          status: 'error',
          message: 'Connection test failed. Please check your configuration.',
        });
      }
    } catch (error) {
      setTestResult({
        status: 'error',
        message: `Connection test failed: ${error}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Reset form or navigate back
      if (onSave) {
        onSave();
      }
      
      // Show success message
      setTestResult({
        status: 'success',
        message: 'Data source saved successfully!',
      });
    } catch (error) {
      setTestResult({
        status: 'error',
        message: `Failed to save: ${error}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !config.tags.includes(tagInput.trim())) {
      setConfig(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setConfig(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const getPortPlaceholder = (sourceType: string) => {
    const portMap = {
      postgresql: '5432',
      mysql: '3306',
      mongodb: '27017',
      redis: '6379',
      elasticsearch: '9200',
    };
    return portMap[sourceType as keyof typeof portMap] || '3306';
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Database className="h-5 w-5 mr-2" />
          {selectedSourceId ? 'Edit Data Source' : 'Add New Data Source'}
        </CardTitle>
        <CardDescription>
          Configure your data source connection and authentication settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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

        <Tabs defaultValue="basic" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="auth">Authentication</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="test">Test & Save</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            {/* Basic Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={config.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="My Data Source"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="source_type">Data Source Type *</Label>
                <Select value={config.source_type} onValueChange={(value) => handleInputChange('source_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DATA_SOURCE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center space-x-2">
                          <span>{type.icon}</span>
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={config.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Describe this data source..."
                rows={3}
              />
            </div>

            {/* Connection Details */}
            {(config.source_type.includes('postgresql') || config.source_type.includes('mysql') || 
              config.source_type.includes('mongodb') || config.source_type.includes('redis') ||
              config.source_type.includes('elasticsearch')) && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Database Connection</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="host">Host</Label>
                    <Input
                      id="host"
                      value={config.host || ''}
                      onChange={(e) => handleInputChange('host', e.target.value)}
                      placeholder="localhost"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="port">Port</Label>
                    <Input
                      id="port"
                      type="number"
                      value={config.port || ''}
                      onChange={(e) => handleInputChange('port', parseInt(e.target.value))}
                      placeholder={getPortPlaceholder(config.source_type)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="database_name">
                      {config.source_type.includes('mongodb') ? 'Database' : 'Database Name'}
                    </Label>
                    <Input
                      id="database_name"
                      value={config.database_name || ''}
                      onChange={(e) => handleInputChange('database_name', e.target.value)}
                      placeholder="database_name"
                    />
                  </div>
                </div>
                {config.source_type === 'mongodb' && (
                  <div className="space-y-2">
                    <Label htmlFor="collection_name">Collection Name</Label>
                    <Input
                      id="collection_name"
                      value={config.collection_name || ''}
                      onChange={(e) => handleInputChange('collection_name', e.target.value)}
                      placeholder="collection_name"
                    />
                  </div>
                )}
              </div>
            )}

            {/* API Configuration */}
            {config.source_type.includes('api') && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium">API Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="base_url">Base URL</Label>
                    <Input
                      id="base_url"
                      value={config.base_url || ''}
                      onChange={(e) => handleInputChange('base_url', e.target.value)}
                      placeholder="https://api.example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="api_method">HTTP Method</Label>
                    <Select value={config.api_method} onValueChange={(value) => handleInputChange('api_method', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* File Configuration */}
            {config.source_type.includes('file_') && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium">File Configuration</h4>
                <div className="space-y-2">
                  <Label htmlFor="file_path">File Path</Label>
                  <Input
                    id="file_path"
                    value={config.file_path || ''}
                    onChange={(e) => handleInputChange('file_path', e.target.value)}
                    placeholder="/path/to/file.csv"
                  />
                </div>
              </div>
            )}

            {/* Cloud Storage Configuration */}
            {(config.source_type === 's3' || config.source_type === 'gcs' || config.source_type === 'azure_blob') && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Cloud Storage Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bucket_name">Bucket Name</Label>
                    <Input
                      id="bucket_name"
                      value={config.bucket_name || ''}
                      onChange={(e) => handleInputChange('bucket_name', e.target.value)}
                      placeholder="my-bucket"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="folder_path">Folder Path (optional)</Label>
                    <Input
                      id="folder_path"
                      value={config.folder_path || ''}
                      onChange={(e) => handleInputChange('folder_path', e.target.value)}
                      placeholder="data/files/"
                    />
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="auth" className="space-y-4">
            {/* Authentication */}
            <div className="space-y-2">
              <Label htmlFor="auth_type">Authentication Method</Label>
              <Select value={config.auth_type} onValueChange={(value) => handleInputChange('auth_type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AUTH_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Username & Password */}
            {config.auth_type === 'username_password' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={config.username || ''}
                    onChange={(e) => handleInputChange('username', e.target.value)}
                    placeholder="username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={config.password || ''}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      placeholder="password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* API Key */}
            {config.auth_type === 'api_key' && (
              <div className="space-y-2">
                <Label htmlFor="api_key">API Key</Label>
                <Input
                  id="api_key"
                  type="password"
                  value={config.api_key || ''}
                  onChange={(e) => handleInputChange('api_key', e.target.value)}
                  placeholder="your-api-key-here"
                />
              </div>
            )}

            {/* OAuth 2.0 */}
            {config.auth_type === 'oauth2' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="oauth2_client_id">Client ID</Label>
                    <Input
                      id="oauth2_client_id"
                      value={config.oauth2_client_id || ''}
                      onChange={(e) => handleInputChange('oauth2_client_id', e.target.value)}
                      placeholder="client-id"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="oauth2_client_secret">Client Secret</Label>
                    <Input
                      id="oauth2_client_secret"
                      type="password"
                      value={config.oauth2_client_secret || ''}
                      onChange={(e) => handleInputChange('oauth2_client_secret', e.target.value)}
                      placeholder="client-secret"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oauth2_authorization_url">Authorization URL</Label>
                  <Input
                    id="oauth2_authorization_url"
                    value={config.oauth2_authorization_url || ''}
                    onChange={(e) => handleInputChange('oauth2_authorization_url', e.target.value)}
                    placeholder="https://auth.example.com/oauth/authorize"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oauth2_token_url">Token URL</Label>
                  <Input
                    id="oauth2_token_url"
                    value={config.oauth2_token_url || ''}
                    onChange={(e) => handleInputChange('oauth2_token_url', e.target.value)}
                    placeholder="https://auth.example.com/oauth/token"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="oauth2_scope">Scope (optional)</Label>
                  <Input
                    id="oauth2_scope"
                    value={config.oauth2_scope || ''}
                    onChange={(e) => handleInputChange('oauth2_scope', e.target.value)}
                    placeholder="read write"
                  />
                </div>
              </div>
            )}

            {/* Custom Authentication */}
            {config.auth_type === 'custom' && (
              <div className="space-y-2">
                <Label>Custom Authentication Configuration</Label>
                <Textarea
                  value={JSON.stringify(config.custom_auth_config || {}, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      handleInputChange('custom_auth_config', parsed);
                    } catch (error) {
                      // Invalid JSON, ignore for now
                    }
                  }}
                  placeholder='{"header": "Authorization", "tokenPrefix": "Bearer "}'
                  rows={6}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            {/* SSL Configuration */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="ssl_enabled"
                  checked={config.ssl_enabled}
                  onCheckedChange={(checked) => handleInputChange('ssl_enabled', checked)}
                />
                <Label htmlFor="ssl_enabled">Enable SSL/TLS</Label>
              </div>
              
              {config.ssl_enabled && (
                <div className="space-y-2">
                  <Label>SSL Configuration (JSON)</Label>
                  <Textarea
                    value={JSON.stringify(config.ssl_config || {}, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        handleInputChange('ssl_config', parsed);
                      } catch (error) {
                        // Invalid JSON, ignore for now
                      }
                    }}
                    placeholder='{"rejectUnauthorized": true}'
                    rows={4}
                  />
                </div>
              )}
            </div>

            {/* Connection Pooling */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Connection Pooling</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max_connections">Max Connections</Label>
                  <Input
                    id="max_connections"
                    type="number"
                    value={config.max_connections}
                    onChange={(e) => handleInputChange('max_connections', parseInt(e.target.value))}
                    min="1"
                    max="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="connection_timeout">Connection Timeout (seconds)</Label>
                  <Input
                    id="connection_timeout"
                    type="number"
                    value={config.connection_timeout}
                    onChange={(e) => handleInputChange('connection_timeout', parseInt(e.target.value))}
                    min="1"
                    max="300"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="idle_timeout">Idle Timeout (seconds)</Label>
                  <Input
                    id="idle_timeout"
                    type="number"
                    value={config.idle_timeout}
                    onChange={(e) => handleInputChange('idle_timeout', parseInt(e.target.value))}
                    min="60"
                    max="3600"
                  />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Tags</h4>
              <div className="flex space-x-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Add a tag..."
                  onKeyPress={(e) => e.key === 'Enter' && addTag()}
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {config.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                    {tag} ×
                  </Badge>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="test" className="space-y-4">
            {/* Test & Save */}
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <h4 className="text-sm font-medium mb-2">Configuration Summary</h4>
                <div className="space-y-1 text-sm">
                  <div><strong>Name:</strong> {config.name || 'Not set'}</div>
                  <div><strong>Type:</strong> {config.source_type}</div>
                  <div><strong>Host:</strong> {config.host || config.base_url || config.file_path || 'Not set'}</div>
                  <div><strong>Authentication:</strong> {config.auth_type}</div>
                  <div><strong>SSL:</strong> {config.ssl_enabled ? 'Enabled' : 'Disabled'}</div>
                  {config.tags.length > 0 && (
                    <div><strong>Tags:</strong> {config.tags.join(', ')}</div>
                  )}
                </div>
              </div>

              <div className="flex space-x-4">
                <Button 
                  onClick={handleTestConnection}
                  disabled={isTesting || !config.name}
                  className="flex-1"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Testing Connection...
                    </>
                  ) : (
                    <>
                      <TestTube className="mr-2 h-4 w-4" />
                      Test Connection
                    </>
                  )}
                </Button>
                
                <Button 
                  onClick={handleSave}
                  disabled={isLoading || !config.name}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Data Source
                    </>
                  )}
                </Button>
              </div>

              {testResult.status && (
                <Alert className={testResult.status === 'success' ? 'border-green-200' : 'border-red-200'}>
                  {testResult.status === 'success' ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-600" />
                  )}
                  <AlertDescription>
                    {testResult.message}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}