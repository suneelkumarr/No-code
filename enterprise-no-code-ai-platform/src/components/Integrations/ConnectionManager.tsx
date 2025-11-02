import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Settings,
  Play,
  Pause,
  RefreshCw,
  Trash2,
  Edit,
  Eye,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Zap,
  Server,
  Activity,
  Calendar,
  BarChart3
} from 'lucide-react';

interface IntegrationConnection {
  id: number;
  template_id: number;
  name: string;
  description: string;
  configuration: any;
  environment: string;
  status: 'active' | 'inactive' | 'error' | 'testing';
  last_sync_at: string;
  sync_frequency: number;
  error_count: number;
  last_error: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  template_name: string;
  template_category: string;
}

const ConnectionManager: React.FC = () => {
  const [connections, setConnections] = useState<IntegrationConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [environmentFilter, setEnvironmentFilter] = useState('all');

  const mockConnections: IntegrationConnection[] = [
    {
      id: 1,
      template_id: 1,
      name: 'Salesforce Lead Sync',
      description: 'Main lead synchronization between CRM and Salesforce',
      configuration: {},
      environment: 'production',
      status: 'active',
      last_sync_at: '2024-02-01T10:30:00Z',
      sync_frequency: 15,
      error_count: 0,
      last_error: '',
      created_by: 'user123',
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-02-01T10:30:00Z',
      template_name: 'Lead Synchronization',
      template_category: 'sync'
    },
    {
      id: 2,
      template_id: 2,
      name: 'Google Sheets Backup',
      description: 'Automated backup of critical data to Google Sheets',
      configuration: {},
      environment: 'production',
      status: 'active',
      last_sync_at: '2024-02-01T09:15:00Z',
      sync_frequency: 60,
      error_count: 1,
      last_error: 'Rate limit exceeded',
      created_by: 'user456',
      created_at: '2024-01-20T00:00:00Z',
      updated_at: '2024-02-01T09:15:00Z',
      template_name: 'Spreadsheet Data Sync',
      template_category: 'sheets'
    },
    {
      id: 3,
      template_id: 3,
      name: 'Slack Notifications',
      description: 'Team notification system for critical events',
      configuration: {},
      environment: 'production',
      status: 'inactive',
      last_sync_at: '2024-01-30T14:20:00Z',
      sync_frequency: 30,
      error_count: 5,
      last_error: 'Connection timeout',
      created_by: 'user789',
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-30T14:20:00Z',
      template_name: 'Team Notifications',
      template_category: 'notifications'
    }
  ];

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    setLoading(true);
    setTimeout(() => {
      setConnections(mockConnections);
      setLoading(false);
    }, 1000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'inactive':
        return <Pause className="h-4 w-4 text-gray-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'testing':
        return <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'testing':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleToggleConnection = async (connectionId: number) => {
    setConnections(prev => 
      prev.map(conn => 
        conn.id === connectionId 
          ? { 
              ...conn, 
              status: conn.status === 'active' ? 'inactive' : 'active',
              updated_at: new Date().toISOString()
            }
          : conn
      )
    );
  };

  const handleDeleteConnection = async (connectionId: number) => {
    if (confirm('Are you sure you want to delete this connection?')) {
      setConnections(prev => prev.filter(conn => conn.id !== connectionId));
    }
  };

  const filteredConnections = connections.filter(connection => {
    const matchesSearch = connection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         connection.template_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || connection.status === statusFilter;
    const matchesEnvironment = environmentFilter === 'all' || connection.environment === environmentFilter;
    
    return matchesSearch && matchesStatus && matchesEnvironment;
  });

  const getTimeSinceLastSync = (lastSync: string) => {
    const now = new Date();
    const sync = new Date(lastSync);
    const diffMs = now.getTime() - sync.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Connection Manager</CardTitle>
              <CardDescription className="text-lg">
                Manage and monitor your integration connections
              </CardDescription>
            </div>
            <Button>
              <Settings className="h-4 w-4 mr-2" />
              New Connection
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {connections.filter(c => c.status === 'active').length}
                </p>
                <p className="text-sm text-gray-600">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Pause className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-2xl font-bold">
                  {connections.filter(c => c.status === 'inactive').length}
                </p>
                <p className="text-sm text-gray-600">Inactive</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">
                  {connections.filter(c => c.status === 'error').length}
                </p>
                <p className="text-sm text-gray-600">Errors</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {connections.reduce((sum, c) => sum + c.error_count, 0)}
                </p>
                <p className="text-sm text-gray-600">Total Errors</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search connections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="testing">Testing</SelectItem>
              </SelectContent>
            </Select>
            <Select value={environmentFilter} onValueChange={setEnvironmentFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by environment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Environments</SelectItem>
                <SelectItem value="development">Development</SelectItem>
                <SelectItem value="staging">Staging</SelectItem>
                <SelectItem value="production">Production</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Connections List */}
      <div className="space-y-4">
        {filteredConnections.map((connection) => (
          <Card key={connection.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(connection.status)}
                    <h3 className="text-lg font-semibold">{connection.name}</h3>
                    <Badge className={getStatusColor(connection.status)}>
                      {connection.status}
                    </Badge>
                    <Badge variant="outline">{connection.environment}</Badge>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleConnection(connection.id)}
                  >
                    {connection.status === 'active' ? (
                      <Pause className="h-3 w-3 mr-1" />
                    ) : (
                      <Play className="h-3 w-3 mr-1" />
                    )}
                    {connection.status === 'active' ? 'Pause' : 'Start'}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleDeleteConnection(connection.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Template:</span> {connection.template_name}
                </div>
                <div>
                  <span className="font-medium">Sync Frequency:</span> Every {connection.sync_frequency} min
                </div>
                <div>
                  <span className="font-medium">Last Sync:</span> {getTimeSinceLastSync(connection.last_sync_at)}
                </div>
                <div>
                  <span className="font-medium">Errors:</span> {connection.error_count}
                  {connection.error_count > 0 && connection.last_error && (
                    <span className="text-red-600 ml-1">({connection.last_error})</span>
                  )}
                </div>
              </div>

              {connection.description && (
                <div className="mt-2 text-sm text-gray-600">
                  <span className="font-medium">Description:</span> {connection.description}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredConnections.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Server className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No connections found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || statusFilter !== 'all' || environmentFilter !== 'all' 
                ? 'Try adjusting your filters to see more results.'
                : 'Get started by creating your first integration connection.'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && environmentFilter === 'all' && (
              <Button>
                <Settings className="h-4 w-4 mr-2" />
                Create Connection
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ConnectionManager;