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
  Activity,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Filter,
  Search,
  Calendar,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Zap,
  Timer,
  Database
} from 'lucide-react';

interface IntegrationExecution {
  id: number;
  connection_id: number;
  template_id: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  trigger_type: string;
  input_data: any;
  output_data: any;
  error_message: string;
  execution_time: number;
  retry_count: number;
  started_at: string;
  completed_at: string;
  created_by: string;
  connection_name: string;
  template_name: string;
}

const ExecutionMonitor: React.FC = () => {
  const [executions, setExecutions] = useState<IntegrationExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [connectionFilter, setConnectionFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const mockExecutions: IntegrationExecution[] = [
    {
      id: 1,
      connection_id: 1,
      template_id: 1,
      status: 'completed',
      trigger_type: 'schedule',
      input_data: { records: 150 },
      output_data: { synced: 150, failed: 0 },
      error_message: '',
      execution_time: 2300,
      retry_count: 0,
      started_at: '2024-02-01T10:30:00Z',
      completed_at: '2024-02-01T10:30:02.300Z',
      created_by: 'system',
      connection_name: 'Salesforce Lead Sync',
      template_name: 'Lead Synchronization'
    },
    {
      id: 2,
      connection_id: 2,
      template_id: 2,
      status: 'failed',
      trigger_type: 'manual',
      input_data: { records: 500 },
      output_data: {},
      error_message: 'Rate limit exceeded',
      execution_time: 1500,
      retry_count: 2,
      started_at: '2024-02-01T10:25:00Z',
      completed_at: '2024-02-01T10:25:01.500Z',
      created_by: 'user123',
      connection_name: 'Google Sheets Backup',
      template_name: 'Spreadsheet Data Sync'
    },
    {
      id: 3,
      connection_id: 3,
      template_id: 3,
      status: 'running',
      trigger_type: 'webhook',
      input_data: { event: 'lead_created' },
      output_data: {},
      error_message: '',
      execution_time: 0,
      retry_count: 0,
      started_at: '2024-02-01T10:35:00Z',
      completed_at: '',
      created_by: 'system',
      connection_name: 'Slack Notifications',
      template_name: 'Team Notifications'
    },
    {
      id: 4,
      connection_id: 1,
      template_id: 1,
      status: 'pending',
      trigger_type: 'schedule',
      input_data: { records: 75 },
      output_data: {},
      error_message: '',
      execution_time: 0,
      retry_count: 0,
      started_at: '2024-02-01T10:40:00Z',
      completed_at: '',
      created_by: 'system',
      connection_name: 'Salesforce Lead Sync',
      template_name: 'Lead Synchronization'
    },
    {
      id: 5,
      connection_id: 4,
      template_id: 4,
      status: 'cancelled',
      trigger_type: 'manual',
      input_data: { test: true },
      output_data: {},
      error_message: 'User cancelled',
      execution_time: 500,
      retry_count: 0,
      started_at: '2024-02-01T10:20:00Z',
      completed_at: '2024-02-01T10:20:00.500Z',
      created_by: 'user456',
      connection_name: 'Email Campaign Manager',
      template_name: 'Email Campaign Manager'
    }
  ];

  useEffect(() => {
    loadExecutions();
    
    if (autoRefresh) {
      const interval = setInterval(loadExecutions, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadExecutions = async () => {
    setLoading(true);
    setTimeout(() => {
      setExecutions(mockExecutions);
      setLoading(false);
    }, 500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'cancelled':
        return <Pause className="h-4 w-4 text-gray-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTriggerIcon = (triggerType: string) => {
    switch (triggerType) {
      case 'schedule':
        return <Calendar className="h-3 w-3" />;
      case 'manual':
        return <Play className="h-3 w-3" />;
      case 'webhook':
        return <Zap className="h-3 w-3" />;
      case 'event':
        return <Activity className="h-3 w-3" />;
      default:
        return <RefreshCw className="h-3 w-3" />;
    }
  };

  const formatExecutionTime = (ms: number) => {
    if (ms === 0) return 'N/A';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)} hours ago`;
    return `${Math.floor(diffMins / 1440)} days ago`;
  };

  const handleRetryExecution = async (executionId: number) => {
    setExecutions(prev =>
      prev.map(exec =>
        exec.id === executionId
          ? { ...exec, status: 'pending' as const }
          : exec
      )
    );
  };

  const handleCancelExecution = async (executionId: number) => {
    setExecutions(prev =>
      prev.map(exec =>
        exec.id === executionId
          ? { ...exec, status: 'cancelled' as const, completed_at: new Date().toISOString() }
          : exec
      )
    );
  };

  const filteredExecutions = executions.filter(execution => {
    const matchesSearch = execution.connection_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         execution.template_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || execution.status === statusFilter;
    const matchesConnection = connectionFilter === 'all' || execution.connection_id.toString() === connectionFilter;
    
    return matchesSearch && matchesStatus && matchesConnection;
  });

  const uniqueConnections = Array.from(new Set(executions.map(e => ({
    id: e.connection_id,
    name: e.connection_name
  }))));

  const stats = {
    total: executions.length,
    completed: executions.filter(e => e.status === 'completed').length,
    failed: executions.filter(e => e.status === 'failed').length,
    running: executions.filter(e => e.status === 'running').length,
    pending: executions.filter(e => e.status === 'pending').length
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
              <CardTitle className="text-2xl">Execution Monitor</CardTitle>
              <CardDescription className="text-lg">
                Monitor and manage integration executions in real-time
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? 'bg-blue-50 text-blue-600' : ''}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                Auto Refresh
              </Button>
              <Button onClick={loadExecutions}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-gray-600">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.completed}</p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{stats.failed}</p>
                <p className="text-sm text-gray-600">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats.running}</p>
                <p className="text-sm text-gray-600">Running</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-sm text-gray-600">Pending</p>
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
                placeholder="Search executions..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={connectionFilter} onValueChange={setConnectionFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by connection" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Connections</SelectItem>
                {uniqueConnections.map(conn => (
                  <SelectItem key={conn.id} value={conn.id.toString()}>
                    {conn.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Executions List */}
      <div className="space-y-4">
        {filteredExecutions.map((execution) => (
          <Card key={execution.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(execution.status)}
                    <div>
                      <h3 className="text-lg font-semibold">{execution.connection_name}</h3>
                      <p className="text-sm text-gray-600">{execution.template_name}</p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(execution.status)}>
                    {execution.status}
                  </Badge>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    {getTriggerIcon(execution.trigger_type)}
                    <span>{execution.trigger_type}</span>
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  {execution.status === 'failed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRetryExecution(execution.id)}
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Retry
                    </Button>
                  )}
                  {(execution.status === 'pending' || execution.status === 'running') && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelExecution(execution.id)}
                    >
                      <Pause className="h-3 w-3 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Started:</span> {getTimeAgo(execution.started_at)}
                </div>
                {execution.completed_at && (
                  <div>
                    <span className="font-medium">Completed:</span> {getTimeAgo(execution.completed_at)}
                  </div>
                )}
                <div>
                  <span className="font-medium">Duration:</span> {formatExecutionTime(execution.execution_time)}
                </div>
                <div>
                  <span className="font-medium">Retries:</span> {execution.retry_count}
                </div>
                <div>
                  <span className="font-medium">Triggered by:</span> {execution.created_by}
                </div>
              </div>

              {execution.error_message && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                  <span className="font-medium">Error:</span> {execution.error_message}
                </div>
              )}

              {execution.output_data && Object.keys(execution.output_data).length > 0 && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800">
                    View Output Data
                  </summary>
                  <pre className="mt-2 p-2 bg-gray-50 border rounded text-xs overflow-auto">
                    {JSON.stringify(execution.output_data, null, 2)}
                  </pre>
                </details>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredExecutions.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No executions found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' || connectionFilter !== 'all'
                ? 'Try adjusting your filters to see more results.'
                : 'Integration executions will appear here once they start running.'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ExecutionMonitor;