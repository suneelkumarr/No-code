import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Database, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle,
  AlertCircle,
  Wifi,
  WifiOff,
  Globe,
  FileText,
  Cloud,
  RefreshCw
} from 'lucide-react';
import { DataSource } from './types';

interface DataSourceManagerProps {
  userId: number;
}

const DataSourceManager: React.FC<DataSourceManagerProps> = ({ userId }) => {
  const [dataSources, setDataSources] = useState<DataSource[]>([
    {
      id: 1,
      name: 'Production Database',
      source_type: 'database',
      connection_config: {
        host: 'localhost',
        port: 5432,
        database: 'analytics_db',
        ssl: false
      },
      schema_info: {
        tables: ['sales', 'customers', 'products'],
        last_updated: '2024-01-25'
      },
      is_active: true,
      created_by: userId
    },
    {
      id: 2,
      name: 'Salesforce API',
      source_type: 'api',
      connection_config: {
        base_url: 'https://api.salesforce.com/v1',
        auth_type: 'oauth',
        rate_limit: 1000
      },
      schema_info: {
        endpoints: ['accounts', 'opportunities', 'contacts'],
        last_updated: '2024-01-25'
      },
      is_active: true,
      created_by: userId
    },
    {
      id: 3,
      name: 'Marketing Data (CSV)',
      source_type: 'file',
      connection_config: {
        file_path: '/data/marketing.csv',
        delimiter: ',',
        encoding: 'utf-8'
      },
      schema_info: {
        columns: ['campaign_id', 'impressions', 'clicks', 'conversions'],
        last_updated: '2024-01-24'
      },
      is_active: false,
      created_by: userId
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedSource, setSelectedSource] = useState<DataSource | null>(null);
  const [newSource, setNewSource] = useState({
    name: '',
    source_type: 'database',
    connection_config: {} as Record<string, any>
  });

  const sourceTypes = [
    {
      value: 'database',
      label: 'Database',
      icon: Database,
      description: 'PostgreSQL, MySQL, Oracle, etc.',
      fields: ['host', 'port', 'database', 'username', 'password', 'ssl']
    },
    {
      value: 'api',
      label: 'REST API',
      icon: Globe,
      description: 'REST APIs with authentication',
      fields: ['base_url', 'auth_type', 'api_key', 'rate_limit']
    },
    {
      value: 'file',
      label: 'File Source',
      icon: FileText,
      description: 'CSV, JSON, Excel files',
      fields: ['file_path', 'delimiter', 'encoding', 'has_header']
    },
    {
      value: 'stream',
      label: 'Data Stream',
      icon: Cloud,
      description: 'Kafka, AWS Kinesis, etc.',
      fields: ['stream_type', 'endpoint', 'credentials', 'topic']
    }
  ];

  const handleAddSource = () => {
    const source: DataSource = {
      id: Date.now(),
      name: newSource.name,
      source_type: newSource.source_type as any,
      connection_config: newSource.connection_config,
      schema_info: {},
      is_active: true,
      created_by: userId
    };
    
    setDataSources(prev => [...prev, source]);
    setNewSource({ name: '', source_type: 'database', connection_config: {} });
    setShowAddForm(false);
  };

  const handleToggleSource = (id: number) => {
    setDataSources(prev => prev.map(source => 
      source.id === id ? { ...source, is_active: !source.is_active } : source
    ));
  };

  const handleDeleteSource = (id: number) => {
    setDataSources(prev => prev.filter(source => source.id !== id));
  };

  const getTypeIcon = (type: string) => {
    const typeConfig = sourceTypes.find(t => t.value === type);
    return typeConfig?.icon || Database;
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  const testConnection = async (source: DataSource) => {
    // Simulate connection test
    const success = Math.random() > 0.3; // 70% success rate for demo
    
    if (success) {
      setDataSources(prev => prev.map(s => 
        s.id === source.id 
          ? { ...s, schema_info: { ...s.schema_info, last_tested: new Date().toISOString() } }
          : s
      ));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Data Source Manager</h2>
          <p className="text-gray-600">Configure and manage your data sources</p>
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Data Source
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{dataSources.length}</div>
                <div className="text-sm text-gray-600">Total Sources</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <div className="text-2xl font-bold">
                  {dataSources.filter(s => s.is_active).length}
                </div>
                <div className="text-sm text-gray-600">Active</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-4 w-4 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">
                  {dataSources.filter(s => s.source_type === 'api').length}
                </div>
                <div className="text-sm text-gray-600">API Sources</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Wifi className="h-4 w-4 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">98%</div>
                <div className="text-sm text-gray-600">Uptime</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add New Source Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Data Source</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Source Name</Label>
              <Input
                value={newSource.name}
                onChange={(e) => setNewSource(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter data source name"
              />
            </div>

            <div>
              <Label>Source Type</Label>
              <Select 
                value={newSource.source_type} 
                onValueChange={(value) => setNewSource(prev => ({ ...prev, source_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sourceTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <type.icon className="h-4 w-4" />
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddSource} disabled={!newSource.name}>
                Add Source
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Sources List */}
      <Card>
        <CardHeader>
          <CardTitle>Configured Data Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dataSources.map((source) => {
              const TypeIcon = getTypeIcon(source.source_type);
              const isActive = source.is_active;
              
              return (
                <div key={source.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 bg-gray-100 rounded">
                        <TypeIcon className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium">{source.name}</h3>
                          <Badge className={getStatusColor(isActive)}>
                            {isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          <Badge variant="outline">{source.source_type}</Badge>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          Last updated: {source.schema_info?.last_updated || 'Never'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => testConnection(source)}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Test
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleToggleSource(source.id)}
                      >
                        {isActive ? (
                          <WifiOff className="h-4 w-4 mr-1" />
                        ) : (
                          <Wifi className="h-4 w-4 mr-1" />
                        )}
                        {isActive ? 'Disable' : 'Enable'}
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDeleteSource(source.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Connection Details */}
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {Object.entries(source.connection_config).slice(0, 4).map(([key, value]) => (
                      <div key={key}>
                        <span className="text-gray-600">{key}:</span>
                        <span className="ml-2 font-mono">
                          {typeof value === 'string' && (key.includes('password') || key.includes('key')) 
                            ? '••••••••' 
                            : String(value)
                          }
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Source Type Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {sourceTypes.map((type) => {
          const IconComponent = type.icon;
          return (
            <Card key={type.value}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <IconComponent className="h-6 w-6 text-blue-500" />
                  <div>
                    <h3 className="font-medium">{type.label}</h3>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-3">{type.description}</p>
                <div className="space-y-1">
                  <div className="text-xs text-gray-500">Required fields:</div>
                  {type.fields.map((field) => (
                    <div key={field} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {field}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default DataSourceManager;