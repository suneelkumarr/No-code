import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { 
  Database, 
  Cloud, 
  Globe, 
  FileText, 
  Plus, 
  Edit, 
  Trash2, 
  TestTube,
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

interface DataSource {
  id: string;
  name: string;
  description?: string;
  source_type: 'database' | 'api' | 'file' | 'cloud_storage' | 'webhook';
  status: 'active' | 'inactive' | 'error' | 'disconnected';
  health_check_status: 'healthy' | 'unhealthy' | 'unknown';
  last_sync_at?: string;
  last_health_check_at?: string;
  created_at: string;
  connection_config: Record<string, any>;
}

interface NewDataSourceForm {
  name: string;
  description: string;
  source_type: string;
  connection_config: Record<string, any>;
  is_active: boolean;
}

export const DataSourceManager: React.FC = () => {
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<DataSource | null>(null);
  const [testingConnection, setTestingConnection] = useState<string | null>(null);

  const [formData, setFormData] = useState<NewDataSourceForm>({
    name: '',
    description: '',
    source_type: '',
    connection_config: {},
    is_active: true
  });

  useEffect(() => {
    fetchDataSources();
  }, []);

  const fetchDataSources = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch('/api/data-sync/data-sources');
      if (response.ok) {
        const sources = await response.json();
        setDataSources(sources);
      } else {
        // Mock data for demonstration
        setDataSources([
          {
            id: '1',
            name: 'Main PostgreSQL Database',
            description: 'Primary application database',
            source_type: 'database',
            status: 'active',
            health_check_status: 'healthy',
            last_sync_at: '2025-11-01T18:30:00Z',
            last_health_check_at: '2025-11-01T19:00:00Z',
            created_at: '2025-10-01T10:00:00Z',
            connection_config: {
              host: 'localhost',
              port: 5432,
              database: 'app_db',
              user: 'app_user'
            }
          },
          {
            id: '2',
            name: 'User API Service',
            description: 'REST API for user management',
            source_type: 'api',
            status: 'active',
            health_check_status: 'healthy',
            last_sync_at: '2025-11-01T17:45:00Z',
            last_health_check_at: '2025-11-01T19:00:00Z',
            created_at: '2025-10-15T14:30:00Z',
            connection_config: {
              endpoint: 'https://api.example.com/users',
              method: 'GET',
              headers: {
                'Authorization': 'Bearer token123'
              }
            }
          },
          {
            id: '3',
            name: 'Cloud Storage Bucket',
            description: 'AWS S3 bucket for file storage',
            source_type: 'cloud_storage',
            status: 'error',
            health_check_status: 'unhealthy',
            last_sync_at: '2025-11-01T16:20:00Z',
            last_health_check_at: '2025-11-01T19:00:00Z',
            created_at: '2025-10-20T09:15:00Z',
            connection_config: {
              bucket: 'company-files',
              region: 'us-east-1',
              access_key_id: 'AKIA...',
              secret_access_key: '***'
            }
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch data sources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSource) {
        // Update existing data source
        await updateDataSource(editingSource.id, formData);
      } else {
        // Create new data source
        await createDataSource(formData);
      }
      
      setIsDialogOpen(false);
      resetForm();
      fetchDataSources();
    } catch (error) {
      console.error('Failed to save data source:', error);
    }
  };

  const createDataSource = async (data: NewDataSourceForm) => {
    // API call to create data source
    console.log('Creating data source:', data);
  };

  const updateDataSource = async (id: string, data: NewDataSourceForm) => {
    // API call to update data source
    console.log('Updating data source:', id, data);
  };

  const deleteDataSource = async (id: string) => {
    if (confirm('Are you sure you want to delete this data source?')) {
      try {
        // API call to delete data source
        console.log('Deleting data source:', id);
        setDataSources(prev => prev.filter(source => source.id !== id));
      } catch (error) {
        console.error('Failed to delete data source:', error);
      }
    }
  };

  const testConnection = async (sourceId: string) => {
    setTestingConnection(sourceId);
    try {
      // API call to test connection
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate test
      console.log('Testing connection for source:', sourceId);
      // Update health status based on result
      setDataSources(prev => prev.map(source => 
        source.id === sourceId 
          ? { ...source, health_check_status: 'healthy' as const }
          : source
      ));
    } catch (error) {
      setDataSources(prev => prev.map(source => 
        source.id === sourceId 
          ? { ...source, health_check_status: 'unhealthy' as const }
          : source
      ));
    } finally {
      setTestingConnection(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      source_type: '',
      connection_config: {},
      is_active: true
    });
    setEditingSource(null);
  };

  const handleEdit = (source: DataSource) => {
    setFormData({
      name: source.name,
      description: source.description || '',
      source_type: source.source_type,
      connection_config: source.connection_config,
      is_active: source.status === 'active'
    });
    setEditingSource(source);
    setIsDialogOpen(true);
  };

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'database':
        return <Database className="h-4 w-4" />;
      case 'api':
        return <Globe className="h-4 w-4" />;
      case 'file':
        return <FileText className="h-4 w-4" />;
      case 'cloud_storage':
        return <Cloud className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'unhealthy':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'unknown':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      active: "default",
      inactive: "secondary",
      error: "destructive",
      disconnected: "outline"
    };
    
    const colors: Record<string, string> = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-gray-100 text-gray-800",
      error: "bg-red-100 text-red-800",
      disconnected: "bg-yellow-100 text-yellow-800"
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const renderConnectionFields = () => {
    switch (formData.source_type) {
      case 'database':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                value={formData.connection_config.host || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, host: e.target.value }
                }))}
                placeholder="localhost"
              />
            </div>
            <div>
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                value={formData.connection_config.port || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, port: parseInt(e.target.value) }
                }))}
                placeholder="5432"
              />
            </div>
            <div>
              <Label htmlFor="database">Database</Label>
              <Input
                id="database"
                value={formData.connection_config.database || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, database: e.target.value }
                }))}
                placeholder="database_name"
              />
            </div>
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={formData.connection_config.username || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, username: e.target.value }
                }))}
                placeholder="username"
              />
            </div>
          </div>
        );
      
      case 'api':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="endpoint">API Endpoint</Label>
              <Input
                id="endpoint"
                value={formData.connection_config.endpoint || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, endpoint: e.target.value }
                }))}
                placeholder="https://api.example.com/endpoint"
              />
            </div>
            <div>
              <Label htmlFor="method">HTTP Method</Label>
              <Select
                value={formData.connection_config.method || 'GET'}
                onValueChange={(value) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, method: value }
                }))}
              >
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
        );
      
      case 'cloud_storage':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bucket">Bucket Name</Label>
              <Input
                id="bucket"
                value={formData.connection_config.bucket || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, bucket: e.target.value }
                }))}
                placeholder="bucket-name"
              />
            </div>
            <div>
              <Label htmlFor="region">Region</Label>
              <Input
                id="region"
                value={formData.connection_config.region || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  connection_config: { ...prev.connection_config, region: e.target.value }
                }))}
                placeholder="us-east-1"
              />
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Sources</h2>
          <p className="text-muted-foreground">
            Manage connections to various data sources for synchronization
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Data Source
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingSource ? 'Edit Data Source' : 'Add New Data Source'}
              </DialogTitle>
              <DialogDescription>
                Configure connection settings for your data source
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="My Data Source"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="source_type">Source Type</Label>
                  <Select
                    value={formData.source_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, source_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="database">Database</SelectItem>
                      <SelectItem value="api">API</SelectItem>
                      <SelectItem value="file">File</SelectItem>
                      <SelectItem value="cloud_storage">Cloud Storage</SelectItem>
                      <SelectItem value="webhook">Webhook</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description of this data source"
                />
              </div>

              {formData.source_type && renderConnectionFields()}

              <div className="flex items-center space-x-2">
                <Switch
                  id="active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label htmlFor="active">Active</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSource ? 'Update' : 'Create'} Data Source
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Data Sources List */}
      <div className="grid gap-4">
        {dataSources.map((source) => (
          <Card key={source.id} className="transition-all hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-muted rounded-lg">
                    {getSourceIcon(source.source_type)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-medium">{source.name}</h3>
                      {getStatusBadge(source.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {source.description}
                    </p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center space-x-1">
                        {getStatusIcon(source.health_check_status)}
                        <span>Health: {source.health_check_status}</span>
                      </span>
                      <span>Type: {source.source_type}</span>
                      <span>
                        Last sync: {source.last_sync_at 
                          ? new Date(source.last_sync_at).toLocaleString() 
                          : 'Never'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => testConnection(source.id)}
                    disabled={testingConnection === source.id}
                  >
                    {testingConnection === source.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <TestTube className="h-4 w-4" />
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(source)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deleteDataSource(source.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {dataSources.length === 0 && !isLoading && (
          <Card>
            <CardContent className="p-12 text-center">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No data sources configured</h3>
              <p className="text-muted-foreground mb-4">
                Add your first data source to start synchronization
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Data Source
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};