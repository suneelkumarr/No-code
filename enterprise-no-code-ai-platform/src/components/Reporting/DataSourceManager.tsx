/**
 * Data Source Manager Component
 * Handles multiple database integrations and data source configuration
 */

import React, { useState, useEffect } from 'react';
import {
  Database,
  Plus,
  Edit,
  Trash2,
  TestTube,
  RefreshCw,
  Settings,
  Activity,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Server,
  Cloud,
  FileText,
  Code,
  Globe,
  Lock,
  Unlock,
  Clock
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Textarea } from '../../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Switch } from '../../../ui/switch';
import { Separator } from '../../../ui/separator';
import { Progress } from '../../../ui/progress';

interface DataSource {
  id: string;
  name: string;
  type: 'postgresql' | 'mysql' | 'mongodb' | 'api' | 'csv' | 'json' | 'warehouse' | 'redis';
  connection: {
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
    ssl?: boolean;
    connectionString?: string;
    apiEndpoint?: string;
    apiKey?: string;
    headers?: Record<string, string>;
    timeout?: number;
    poolSize?: number;
  };
  isActive: boolean;
  lastSync?: string;
  healthStatus: 'healthy' | 'warning' | 'critical' | 'offline';
  responseTime?: number;
  uptimePercentage: number;
  errorCount: number;
  lastError?: string;
  schema?: string;
  tables?: string[];
  metadata: {
    description?: string;
    tags: string[];
    category: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    version: string;
    syncFrequency?: number;
    autoSync?: boolean;
  };
  permissions: {
    read: boolean;
    write: boolean;
    admin: boolean;
    sharedWith: string[];
  };
}

interface ConnectionTest {
  success: boolean;
  responseTime: number;
  error?: string;
  details?: any;
}

interface SyncHistory {
  id: string;
  dataSourceId: string;
  status: 'success' | 'failed' | 'in-progress';
  startTime: string;
  endTime?: string;
  recordsProcessed: number;
  recordsAdded: number;
  recordsUpdated: number;
  recordsDeleted: number;
  errors: string[];
}

export const DataSourceManager: React.FC = () => {
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [selectedSource, setSelectedSource] = useState<DataSource | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [editingSource, setEditingSource] = useState<DataSource | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [testingConnection, setTestingConnection] = useState<string | null>(null);
  const [syncHistory, setSyncHistory] = useState<SyncHistory[]>([]);

  useEffect(() => {
    loadDataSources();
    loadSyncHistory();
    
    // Auto-refresh health status every 30 seconds
    const interval = setInterval(refreshHealthStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDataSources = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/data-sources');
      const data = await response.json();
      setDataSources(data.dataSources || []);
    } catch (error) {
      console.error('Failed to load data sources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSyncHistory = async () => {
    try {
      const response = await fetch('/api/data-sources/sync-history');
      const data = await response.json();
      setSyncHistory(data.history || []);
    } catch (error) {
      console.error('Failed to load sync history:', error);
    }
  };

  const testConnection = async (dataSource: DataSource): Promise<ConnectionTest> => {
    try {
      setTestingConnection(dataSource.id);
      
      const response = await fetch(`/api/data-sources/${dataSource.id}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataSource.connection)
      });
      
      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        responseTime: 0,
        error: error.message
      };
    } finally {
      setTestingConnection(null);
    }
  };

  const syncDataSource = async (dataSourceId: string) => {
    try {
      const response = await fetch(`/api/data-sources/${dataSourceId}/sync`, {
        method: 'POST'
      });
      
      if (response.ok) {
        await loadSyncHistory();
        // Refresh health status
        setTimeout(refreshHealthStatus, 2000);
      }
    } catch (error) {
      console.error('Failed to sync data source:', error);
    }
  };

  const refreshHealthStatus = async () => {
    try {
      const response = await fetch('/api/data-sources/health');
      const healthData = await response.json();
      
      setDataSources(prev => prev.map(source => {
        const health = healthData.find((h: any) => h.id === source.id);
        return health ? { ...source, ...health } : source;
      }));
    } catch (error) {
      console.error('Failed to refresh health status:', error);
    }
  };

  const handleSaveDataSource = async (sourceData: Omit<DataSource, 'id' | 'metadata'>) => {
    try {
      const method = editingSource ? 'PUT' : 'POST';
      const url = editingSource ? `/api/data-sources/${editingSource.id}` : '/api/data-sources';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sourceData)
      });
      
      if (response.ok) {
        await loadDataSources();
        setShowCreateDialog(false);
        setEditingSource(null);
      }
    } catch (error) {
      console.error('Failed to save data source:', error);
    }
  };

  const handleDeleteDataSource = async (id: string) => {
    if (!confirm('Are you sure you want to delete this data source?')) return;
    
    try {
      await fetch(`/api/data-sources/${id}`, {
        method: 'DELETE'
      });
      
      await loadDataSources();
      if (selectedSource?.id === id) {
        setSelectedSource(null);
      }
    } catch (error) {
      console.error('Failed to delete data source:', error);
    }
  };

  const getStatusColor = (status: DataSource['healthStatus']) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      case 'offline': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: DataSource['healthStatus']) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'critical': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'offline': return <XCircle className="h-4 w-4 text-gray-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTypeIcon = (type: DataSource['type']) => {
    const iconProps = { className: "h-5 w-5" };
    
    switch (type) {
      case 'postgresql':
      case 'mysql':
        return <Database {...iconProps} />;
      case 'api':
        return <Globe {...iconProps} />;
      case 'csv':
      case 'json':
        return <FileText {...iconProps} />;
      case 'warehouse':
        return <Server {...iconProps} />;
      case 'mongodb':
        return <Database {...iconProps} />;
      default:
        return <Database {...iconProps} />;
    }
  };

  const healthySources = dataSources.filter(s => s.healthStatus === 'healthy').length;
  const totalRecords = dataSources.reduce((sum, source) => sum + (source.metadata.version ? parseInt(source.metadata.version) : 0), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="data-source-manager space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Source Manager</h1>
          <p className="text-gray-600 mt-1">
            Manage database connections and data source integrations
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Data Source
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DataSourceForm
              onSave={handleSaveDataSource}
              onClose={() => {
                setShowCreateDialog(false);
                setEditingSource(null);
              }}
              editingSource={editingSource}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sources</p>
              <p className="text-3xl font-bold text-gray-900">{dataSources.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Database className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Healthy</p>
              <p className="text-3xl font-bold text-gray-900">{healthySources}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-3xl font-bold text-gray-900">
                {dataSources.filter(s => s.isActive).length}
              </p>
            </div>
            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-3xl font-bold text-gray-900">
                {totalRecords.toLocaleString()}
              </p>
            </div>
            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="connections">Connections</TabsTrigger>
          <TabsTrigger value="sync">Sync History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Data Sources Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataSources.map((source) => (
              <Card key={source.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        {getTypeIcon(source.type)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{source.name}</h3>
                        <p className="text-sm text-gray-500">{source.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(source.healthStatus)}
                      <Badge className={getStatusColor(source.healthStatus)}>
                        {source.healthStatus}
                      </Badge>
                    </div>
                  </div>

                  {source.metadata.description && (
                    <p className="text-sm text-gray-600">{source.metadata.description}</p>
                  )}

                  <div className="flex flex-wrap gap-1">
                    {source.metadata.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {source.metadata.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{source.metadata.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>Uptime:</span>
                      <span>{source.uptimePercentage}%</span>
                    </div>
                    {source.responseTime && (
                      <div className="flex justify-between">
                        <span>Response:</span>
                        <span>{source.responseTime}ms</span>
                      </div>
                    )}
                    {source.lastSync && (
                      <div className="flex justify-between">
                        <span>Last Sync:</span>
                        <span>{new Date(source.lastSync).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-1">
                      <Switch checked={source.isActive} size="sm" />
                      <span className="text-xs text-gray-600">
                        {source.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedSource(source)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingSource(source);
                          setShowCreateDialog(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteDataSource(source.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {dataSources.length === 0 && (
            <Card className="p-12 text-center">
              <Database className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No data sources configured</h3>
              <p className="text-gray-600 mb-4">
                Connect your databases and APIs to start building reports.
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Data Source
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="connections" className="space-y-6">
          {/* Detailed Connection Management */}
          <div className="space-y-4">
            {dataSources.map((source) => (
              <Card key={source.id} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getTypeIcon(source.type)}
                    <div>
                      <h3 className="font-semibold text-gray-900">{source.name}</h3>
                      <p className="text-sm text-gray-500">{source.type}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(source.healthStatus)}>
                      {source.healthStatus}
                    </Badge>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testConnection(source)}
                      disabled={testingConnection === source.id}
                    >
                      {testingConnection === source.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <TestTube className="h-4 w-4" />
                      )}
                      Test
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => syncDataSource(source.id)}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Sync
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingSource(source);
                        setShowCreateDialog(true);
                      }}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Connection Info:</span>
                    <div className="mt-1 space-y-1">
                      {source.connection.host && (
                        <div className="flex justify-between">
                          <span>Host:</span>
                          <span className="font-mono">{source.connection.host}</span>
                        </div>
                      )}
                      {source.connection.port && (
                        <div className="flex justify-between">
                          <span>Port:</span>
                          <span className="font-mono">{source.connection.port}</span>
                        </div>
                      )}
                      {source.connection.database && (
                        <div className="flex justify-between">
                          <span>Database:</span>
                          <span className="font-mono">{source.connection.database}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Performance:</span>
                    <div className="mt-1 space-y-1">
                      <div className="flex justify-between">
                        <span>Uptime:</span>
                        <span>{source.uptimePercentage}%</span>
                      </div>
                      {source.responseTime && (
                        <div className="flex justify-between">
                          <span>Response:</span>
                          <span>{source.responseTime}ms</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Errors:</span>
                        <span>{source.errorCount}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Metadata:</span>
                    <div className="mt-1 space-y-1">
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(source.metadata.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Version:</span>
                        <span>{source.metadata.version}</span>
                      </div>
                      {source.lastSync && (
                        <div className="flex justify-between">
                          <span>Last Sync:</span>
                          <span>{new Date(source.lastSync).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {source.lastError && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium text-red-800">Last Error:</span>
                    </div>
                    <p className="text-sm text-red-700 mt-1">{source.lastError}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sync" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Synchronization History</h3>
            <div className="space-y-3">
              {syncHistory.slice(0, 10).map((sync) => (
                <div key={sync.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`h-3 w-3 rounded-full ${
                      sync.status === 'success' ? 'bg-green-500' :
                      sync.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                    }`} />
                    <div>
                      <p className="font-medium text-gray-900">
                        {dataSources.find(s => s.id === sync.dataSourceId)?.name || 'Unknown Source'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(sync.startTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {sync.recordsProcessed} records
                    </p>
                    <p className="text-xs text-gray-600">
                      {sync.recordsAdded} added, {sync.recordsUpdated} updated
                    </p>
                  </div>
                </div>
              ))}
              
              {syncHistory.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-8 w-8 mx-auto mb-2" />
                  <p>No synchronization history available</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Data Source Detail Modal */}
      {selectedSource && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">{selectedSource.name}</h2>
                <Button variant="ghost" onClick={() => setSelectedSource(null)}>
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="p-6">
              <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="schema">Schema</TabsTrigger>
                  <TabsTrigger value="metrics">Metrics</TabsTrigger>
                  <TabsTrigger value="logs">Logs</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Connection Details</h4>
                      <div className="space-y-2 text-sm">
                        {Object.entries(selectedSource.connection).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="font-medium">{key}:</span>
                            <span className="font-mono">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-3">Health Status</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span>Status:</span>
                          <Badge className={getStatusColor(selectedSource.healthStatus)}>
                            {selectedSource.healthStatus}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Uptime:</span>
                          <span>{selectedSource.uptimePercentage}%</span>
                        </div>
                        {selectedSource.responseTime && (
                          <div className="flex items-center justify-between">
                            <span>Response Time:</span>
                            <span>{selectedSource.responseTime}ms</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span>Error Count:</span>
                          <span>{selectedSource.errorCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="schema" className="space-y-4">
                  <h4 className="font-semibold">Database Schema</h4>
                  <div className="text-sm text-gray-600">
                    <p>Schema visualization would be displayed here</p>
                    <p>Tables: {selectedSource.tables?.length || 0}</p>
                  </div>
                </TabsContent>

                <TabsContent value="metrics" className="space-y-4">
                  <h4 className="font-semibold">Performance Metrics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium mb-2">Response Time Trend</h5>
                      <div className="h-32 bg-gray-50 rounded flex items-center justify-center">
                        <p className="text-gray-500">Chart would be here</p>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium mb-2">Error Rate</h5>
                      <div className="h-32 bg-gray-50 rounded flex items-center justify-center">
                        <p className="text-gray-500">Chart would be here</p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="logs" className="space-y-4">
                  <h4 className="font-semibold">Recent Logs</h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedSource.lastError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded text-sm">
                        <div className="font-medium text-red-800">Last Error</div>
                        <div className="text-red-700 mt-1">{selectedSource.lastError}</div>
                      </div>
                    )}
                    <div className="text-sm text-gray-600">
                      <p>Log entries would be displayed here</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Data Source Form Component
interface DataSourceFormProps {
  onSave: (data: any) => void;
  onClose: () => void;
  editingSource?: DataSource | null;
}

const DataSourceForm: React.FC<DataSourceFormProps> = ({ onSave, onClose, editingSource }) => {
  const [formData, setFormData] = useState({
    name: editingSource?.name || '',
    type: editingSource?.type || 'postgresql',
    connection: editingSource?.connection || {},
    isActive: editingSource?.isActive || true,
    metadata: {
      description: editingSource?.metadata.description || '',
      tags: editingSource?.metadata.tags || [],
      category: editingSource?.metadata.category || '',
      syncFrequency: editingSource?.metadata.syncFrequency || 300,
      autoSync: editingSource?.metadata.autoSync || false
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const updateConnection = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      connection: { ...prev.connection, [key]: value }
    }));
  };

  const updateMetadata = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      metadata: { ...prev.metadata, [key]: value }
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DialogHeader>
        <DialogTitle>
          {editingSource ? 'Edit Data Source' : 'Add New Data Source'}
        </DialogTitle>
      </DialogHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter data source name"
              required
            />
          </div>

          <div>
            <Label htmlFor="type">Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="postgresql">PostgreSQL</SelectItem>
                <SelectItem value="mysql">MySQL</SelectItem>
                <SelectItem value="mongodb">MongoDB</SelectItem>
                <SelectItem value="api">REST API</SelectItem>
                <SelectItem value="csv">CSV File</SelectItem>
                <SelectItem value="json">JSON File</SelectItem>
                <SelectItem value="warehouse">Data Warehouse</SelectItem>
                <SelectItem value="redis">Redis</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.metadata.description}
              onChange={(e) => updateMetadata('description', e.target.value)}
              placeholder="Enter description"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={formData.metadata.category}
              onChange={(e) => updateMetadata('category', e.target.value)}
              placeholder="e.g., Production, Analytics, Development"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold">Connection Settings</h4>
          
          {(formData.type === 'postgresql' || formData.type === 'mysql' || formData.type === 'mongodb') && (
            <>
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={formData.connection.host || ''}
                  onChange={(e) => updateConnection('host', e.target.value)}
                  placeholder="localhost"
                />
              </div>

              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.connection.port || ''}
                  onChange={(e) => updateConnection('port', parseInt(e.target.value))}
                  placeholder="5432"
                />
              </div>

              <div>
                <Label htmlFor="database">Database</Label>
                <Input
                  id="database"
                  value={formData.connection.database || ''}
                  onChange={(e) => updateConnection('database', e.target.value)}
                  placeholder="database_name"
                />
              </div>

              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={formData.connection.username || ''}
                  onChange={(e) => updateConnection('username', e.target.value)}
                  placeholder="username"
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.connection.password || ''}
                  onChange={(e) => updateConnection('password', e.target.value)}
                  placeholder="password"
                />
              </div>
            </>
          )}

          {formData.type === 'api' && (
            <>
              <div>
                <Label htmlFor="endpoint">API Endpoint</Label>
                <Input
                  id="endpoint"
                  value={formData.connection.apiEndpoint || ''}
                  onChange={(e) => updateConnection('apiEndpoint', e.target.value)}
                  placeholder="https://api.example.com"
                />
              </div>

              <div>
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={formData.connection.apiKey || ''}
                  onChange={(e) => updateConnection('apiKey', e.target.value)}
                  placeholder="your-api-key"
                />
              </div>
            </>
          )}

          {(formData.type === 'csv' || formData.type === 'json') && (
            <div>
              <Label htmlFor="connectionString">File Path or URL</Label>
              <Input
                id="connectionString"
                value={formData.connection.connectionString || ''}
                onChange={(e) => updateConnection('connectionString', e.target.value)}
                placeholder="/path/to/file.csv or https://example.com/data.json"
              />
            </div>
          )}
        </div>
      </div>

      <Separator />

      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={formData.isActive}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
          />
          <Label htmlFor="isActive">Active</Label>
        </div>

        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingSource ? 'Update' : 'Create'} Data Source
          </Button>
        </div>
      </div>
    </form>
  );
};