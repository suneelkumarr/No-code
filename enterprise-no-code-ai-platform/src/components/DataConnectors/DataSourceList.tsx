import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  Database, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  TestTube,
  Activity,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';

interface DataSource {
  id: string;
  name: string;
  description?: string;
  source_type: string;
  host?: string;
  database_name?: string;
  status: 'connected' | 'disconnected' | 'error' | 'testing';
  last_health_check?: string;
  health_check_message?: string;
  total_queries: number;
  avg_query_time: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface DataSourceListProps {
  onSourceSelect: (sourceId: string | null) => void;
  selectedSource: string | null;
  className?: string;
}

export function DataSourceList({ onSourceSelect, selectedSource, className }: DataSourceListProps) {
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sourceToDelete, setSourceToDelete] = useState<DataSource | null>(null);
  const [testingSource, setTestingSource] = useState<string | null>(null);

  // Mock data for demonstration
  useEffect(() => {
    const mockDataSources: DataSource[] = [
      {
        id: '1',
        name: 'Production PostgreSQL',
        description: 'Main production database',
        source_type: 'postgresql',
        host: 'prod-db.example.com',
        database_name: 'production',
        status: 'connected',
        last_health_check: new Date().toISOString(),
        health_check_message: 'All systems operational',
        total_queries: 456,
        avg_query_time: 125,
        is_active: true,
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-20T15:30:00Z',
      },
      {
        id: '2',
        name: 'Analytics MongoDB',
        description: 'Analytics data warehouse',
        source_type: 'mongodb',
        host: 'analytics-mongo.example.com',
        database_name: 'analytics',
        status: 'connected',
        last_health_check: new Date(Date.now() - 300000).toISOString(),
        health_check_message: 'Connected successfully',
        total_queries: 234,
        avg_query_time: 89,
        is_active: true,
        created_at: '2024-01-10T08:00:00Z',
        updated_at: '2024-01-18T12:15:00Z',
      },
      {
        id: '3',
        name: 'Backup MySQL',
        description: 'Legacy backup database',
        source_type: 'mysql',
        host: 'backup-mysql.example.com',
        database_name: 'legacy_backup',
        status: 'error',
        last_health_check: new Date(Date.now() - 600000).toISOString(),
        health_check_message: 'Connection timeout',
        total_queries: 12,
        avg_query_time: 0,
        is_active: false,
        created_at: '2023-12-01T10:00:00Z',
        updated_at: '2024-01-19T09:45:00Z',
      },
      {
        id: '4',
        name: 'Weather API',
        description: 'External weather service API',
        source_type: 'api_rest',
        host: 'api.weather.com',
        status: 'connected',
        last_health_check: new Date().toISOString(),
        health_check_message: 'API responding normally',
        total_queries: 89,
        avg_query_time: 245,
        is_active: true,
        created_at: '2024-01-12T14:20:00Z',
        updated_at: '2024-01-21T11:10:00Z',
      },
      {
        id: '5',
        name: 'Data Lake (S3)',
        description: 'AWS S3 data lake',
        source_type: 's3',
        host: 's3.amazonaws.com',
        status: 'testing',
        last_health_check: new Date(Date.now() - 60000).toISOString(),
        health_check_message: 'Testing connection...',
        total_queries: 0,
        avg_query_time: 0,
        is_active: false,
        created_at: '2024-01-22T16:00:00Z',
        updated_at: '2024-01-22T16:05:00Z',
      },
      {
        id: '6',
        name: 'Customer CSV Files',
        description: 'Weekly customer data exports',
        source_type: 'file_csv',
        status: 'connected',
        last_health_check: new Date(Date.now() - 1800000).toISOString(),
        health_check_message: 'Files accessible',
        total_queries: 23,
        avg_query_time: 156,
        is_active: true,
        created_at: '2024-01-08T09:30:00Z',
        updated_at: '2024-01-17T16:20:00Z',
      },
    ];

    setTimeout(() => {
      setDataSources(mockDataSources);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Filter data sources based on search and filters
  const filteredSources = dataSources.filter(source => {
    const matchesSearch = source.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         source.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         source.host?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || source.source_type === filterType;
    const matchesStatus = filterStatus === 'all' || source.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const getSourceTypeIcon = (type: string) => {
    const iconMap = {
      postgresql: '🐘',
      mysql: '🐬',
      mongodb: '🍃',
      api_rest: '🌐',
      file_csv: '📄',
      s3: '☁️',
      elasticsearch: '🔍',
    };
    return iconMap[type as keyof typeof iconMap] || '📊';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-gray-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'testing':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <Wifi className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'testing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleTestConnection = async (sourceId: string) => {
    setTestingSource(sourceId);
    try {
      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update source status (in real app, this would come from API)
      setDataSources(prev => prev.map(source => 
        source.id === sourceId 
          ? { 
              ...source, 
              status: Math.random() > 0.8 ? 'error' : 'connected',
              last_health_check: new Date().toISOString(),
              health_check_message: Math.random() > 0.8 ? 'Connection failed' : 'Connection successful'
            }
          : source
      ));
    } finally {
      setTestingSource(null);
    }
  };

  const handleDeleteSource = (source: DataSource) => {
    setSourceToDelete(source);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (sourceToDelete) {
      setDataSources(prev => prev.filter(source => source.id !== sourceToDelete.id));
      if (selectedSource === sourceToDelete.id) {
        onSourceSelect(null);
      }
      setDeleteDialogOpen(false);
      setSourceToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Data Sources</CardTitle>
            <CardDescription>
              Manage your data source connections and monitor their status
            </CardDescription>
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredSources.length} of {dataSources.length} sources
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search data sources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterType('all')}>
                All Types
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterType('postgresql')}>
                PostgreSQL
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterType('mysql')}>
                MySQL
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterType('mongodb')}>
                MongoDB
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterType('api_rest')}>
                REST API
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterType('file_csv')}>
                CSV Files
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Activity className="h-4 w-4 mr-2" />
                Status
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('connected')}>
                Connected
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('disconnected')}>
                Disconnected
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('error')}>
                Error
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilterStatus('testing')}>
                Testing
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Data Sources Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Last Check</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSources.map((source) => (
                <TableRow 
                  key={source.id}
                  className={`cursor-pointer hover:bg-muted/50 ${
                    selectedSource === source.id ? 'bg-muted' : ''
                  }`}
                  onClick={() => onSourceSelect(source.id)}
                >
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{source.name}</span>
                        {getStatusIcon(source.status)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {source.host && (
                          <div className="flex items-center space-x-1">
                            <span>{source.host}</span>
                            {source.database_name && <span>• {source.database_name}</span>}
                          </div>
                        )}
                        {source.description && <div>{source.description}</div>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <span>{getSourceTypeIcon(source.source_type)}</span>
                      <Badge variant="outline" className="capitalize">
                        {source.source_type.replace('_', ' ')}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(source.status)}>
                      {source.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">
                        {source.total_queries} queries
                      </div>
                      {source.avg_query_time > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {source.avg_query_time}ms avg
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {source.last_health_check ? (
                      <div className="space-y-1">
                        <div className="text-sm">
                          {formatDate(source.last_health_check)}
                        </div>
                        {source.health_check_message && (
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {source.health_check_message}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Never</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            onSourceSelect(source.id);
                          }}
                        >
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestConnection(source.id);
                          }}
                          disabled={testingSource === source.id}
                        >
                          <TestTube className="mr-2 h-4 w-4" />
                          {testingSource === source.id ? 'Testing...' : 'Test Connection'}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSource(source);
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredSources.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No data sources found matching your criteria.
            </div>
          )}
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Data Source</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{sourceToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}