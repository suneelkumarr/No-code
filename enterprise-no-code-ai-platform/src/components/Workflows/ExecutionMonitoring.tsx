import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Square, 
  RefreshCw, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  Download,
  Filter,
  Search,
  Activity,
  TrendingUp,
  Calendar,
  MoreVertical
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export interface WorkflowExecution {
  id: string;
  workflow_id: string;
  trigger_type: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  started_at?: string;
  completed_at?: string;
  duration_seconds?: number;
  input_data: any;
  output_data: any;
  error_message?: string;
  steps_completed: number;
  total_steps: number;
  success_rate: number;
  retry_count: number;
}

export interface ExecutionStep {
  id: string;
  execution_id: string;
  node_id: string;
  node_name: string;
  step_number: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
  input_data: any;
  output_data: any;
  error_message?: string;
  logs: any[];
}

export interface ExecutionMonitoringProps {
  workflowId: string;
  showExecutionHistory?: boolean;
  className?: string;
}

// Sample execution data
const SAMPLE_EXECUTIONS: WorkflowExecution[] = [
  {
    id: '1',
    workflow_id: 'workflow-1',
    trigger_type: 'manual',
    status: 'completed',
    started_at: '2024-01-15T10:30:00Z',
    completed_at: '2024-01-15T10:32:45Z',
    duration_seconds: 165,
    input_data: {},
    output_data: { success: true, processed_items: 150 },
    steps_completed: 8,
    total_steps: 8,
    success_rate: 1.0,
    retry_count: 0
  },
  {
    id: '2',
    workflow_id: 'workflow-1',
    trigger_type: 'webhook',
    status: 'failed',
    started_at: '2024-01-15T09:15:00Z',
    completed_at: '2024-01-15T09:17:30Z',
    duration_seconds: 150,
    input_data: { webhook_data: 'test' },
    output_data: {},
    error_message: 'API timeout after 120 seconds',
    steps_completed: 5,
    total_steps: 8,
    success_rate: 0.6,
    retry_count: 1
  },
  {
    id: '3',
    workflow_id: 'workflow-1',
    trigger_type: 'cron',
    status: 'running',
    started_at: '2024-01-15T11:00:00Z',
    input_data: {},
    output_data: {},
    steps_completed: 3,
    total_steps: 8,
    success_rate: 0.0,
    retry_count: 0
  }
];

const SAMPLE_STEPS: ExecutionStep[] = [
  {
    id: '1',
    execution_id: '3',
    node_id: 'node-1',
    node_name: 'Webhook Trigger',
    step_number: 1,
    status: 'completed',
    started_at: '2024-01-15T11:00:00Z',
    completed_at: '2024-01-15T11:00:05Z',
    duration_ms: 5000,
    input_data: {},
    output_data: { trigger_data: 'received' },
    logs: []
  },
  {
    id: '2',
    execution_id: '3',
    node_id: 'node-2',
    node_name: 'Validate Data',
    step_number: 2,
    status: 'completed',
    started_at: '2024-01-15T11:00:05Z',
    completed_at: '2024-01-15T11:00:10Z',
    duration_ms: 5000,
    input_data: { trigger_data: 'received' },
    output_data: { validation_passed: true },
    logs: []
  },
  {
    id: '3',
    execution_id: '3',
    node_id: 'node-3',
    node_name: 'Process Request',
    step_number: 3,
    status: 'running',
    started_at: '2024-01-15T11:00:10Z',
    input_data: { validation_passed: true },
    output_data: {},
    logs: []
  }
];

const STATUS_CONFIG = {
  pending: { color: 'bg-gray-500', icon: Clock, label: 'Pending' },
  running: { color: 'bg-blue-500', icon: RefreshCw, label: 'Running' },
  completed: { color: 'bg-green-500', icon: CheckCircle, label: 'Completed' },
  failed: { color: 'bg-red-500', icon: XCircle, label: 'Failed' },
  cancelled: { color: 'bg-gray-500', icon: Square, label: 'Cancelled' },
  paused: { color: 'bg-yellow-500', icon: AlertCircle, label: 'Paused' }
};

export const ExecutionMonitoring: React.FC<ExecutionMonitoringProps> = ({
  workflowId,
  showExecutionHistory = false,
  className
}) => {
  const [executions, setExecutions] = useState<WorkflowExecution[]>(SAMPLE_EXECUTIONS);
  const [selectedExecution, setSelectedExecution] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Auto-refresh running executions
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      // In a real implementation, this would fetch updates from the server
      setExecutions(prev => prev.map(exec => 
        exec.status === 'running' 
          ? { ...exec, duration_seconds: (exec.duration_seconds || 0) + 5 }
          : exec
      ));
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const filteredExecutions = executions.filter(exec => 
    statusFilter === 'all' || exec.status === statusFilter
  );

  const runningExecutions = executions.filter(exec => exec.status === 'running');
  const recentExecutions = executions
    .sort((a, b) => new Date(b.started_at || 0).getTime() - new Date(a.started_at || 0).getTime())
    .slice(0, 10);

  const cancelExecution = async (executionId: string) => {
    // Implementation would call API to cancel execution
    console.log('Cancel execution:', executionId);
  };

  const retryExecution = async (executionId: string) => {
    // Implementation would call API to retry execution
    console.log('Retry execution:', executionId);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '-';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getExecutionSteps = (executionId: string): ExecutionStep[] => {
    if (executionId === '3') {
      return SAMPLE_STEPS;
    }
    return [];
  };

  return (
    <div className={cn("space-y-6 p-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Execution Monitoring</h2>
          <p className="text-sm text-gray-600">Monitor workflow executions in real-time</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", autoRefresh && "animate-spin")} />
            Auto Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="live" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="live">Live Monitor</TabsTrigger>
          <TabsTrigger value="history">Execution History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="space-y-6">
          {/* Running Executions */}
          {runningExecutions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Running Executions ({runningExecutions.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {runningExecutions.map(execution => {
                  const statusInfo = STATUS_CONFIG[execution.status];
                  const IconComponent = statusInfo.icon;
                  const progress = (execution.steps_completed / execution.total_steps) * 100;

                  return (
                    <div key={execution.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={cn("p-2 rounded-full text-white", statusInfo.color)}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium">Execution #{execution.id}</h4>
                            <p className="text-sm text-gray-600">
                              Trigger: {execution.trigger_type} • Duration: {formatDuration(execution.duration_seconds)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm" onClick={() => cancelExecution(execution.id)}>
                            Cancel
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => cancelExecution(execution.id)}>
                                <Square className="h-4 w-4 mr-2" />
                                Cancel
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Progress</span>
                          <span>{execution.steps_completed}/{execution.total_steps} steps</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Execution Steps Detail */}
          {selectedExecution && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Execution Steps - #{selectedExecution}</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedExecution(null)}
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {getExecutionSteps(selectedExecution).map((step, index) => {
                    const statusInfo = STATUS_CONFIG[step.status];
                    const IconComponent = statusInfo.icon;

                    return (
                      <div key={step.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <div className={cn("p-2 rounded-full text-white", statusInfo.color)}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h5 className="font-medium">{step.node_name}</h5>
                            <Badge variant="outline">{statusInfo.label}</Badge>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            Step {step.step_number} • 
                            {step.duration_ms && ` ${step.duration_ms}ms`}
                            {step.started_at && ` • Started ${new Date(step.started_at).toLocaleTimeString()}`}
                          </div>
                          {step.error_message && (
                            <div className="text-sm text-red-600 mt-1">
                              Error: {step.error_message}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentExecutions.slice(0, 5).map(execution => {
                  const statusInfo = STATUS_CONFIG[execution.status];
                  const IconComponent = statusInfo.icon;

                  return (
                    <div 
                      key={execution.id} 
                      className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                      onClick={() => setSelectedExecution(execution.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={cn("p-2 rounded-full text-white", statusInfo.color)}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div>
                          <h5 className="font-medium">Execution #{execution.id}</h5>
                          <p className="text-sm text-gray-600">
                            {execution.trigger_type} • {formatDuration(execution.duration_seconds)}
                            {execution.started_at && ` • ${new Date(execution.started_at).toLocaleTimeString()}`}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">{statusInfo.label}</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          {/* Filters */}
          <div className="flex items-center space-x-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Execution History Table */}
          <Card>
            <CardHeader>
              <CardTitle>Execution History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {filteredExecutions.map(execution => {
                  const statusInfo = STATUS_CONFIG[execution.status];
                  const IconComponent = statusInfo.icon;

                  return (
                    <div 
                      key={execution.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={cn("p-2 rounded-full text-white", statusInfo.color)}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div>
                          <h5 className="font-medium">Execution #{execution.id}</h5>
                          <p className="text-sm text-gray-600">
                            {execution.trigger_type} trigger • 
                            Started {execution.started_at ? new Date(execution.started_at).toLocaleString() : 'N/A'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {formatDuration(execution.duration_seconds)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {execution.steps_completed}/{execution.total_steps} steps
                          </p>
                        </div>
                        
                        <Badge variant="outline">{statusInfo.label}</Badge>
                        
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {execution.status === 'failed' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => retryExecution(execution.id)}
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Success Rate</p>
                    <p className="text-xl font-semibold">
                      {Math.round((executions.filter(e => e.status === 'completed').length / executions.length) * 100)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avg Duration</p>
                    <p className="text-xl font-semibold">
                      {Math.round(
                        executions
                          .filter(e => e.duration_seconds)
                          .reduce((sum, e) => sum + (e.duration_seconds || 0), 0) /
                        executions.filter(e => e.duration_seconds).length
                      )}s
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Activity className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Executions</p>
                    <p className="text-xl font-semibold">{executions.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <XCircle className="h-4 w-4 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Failure Rate</p>
                    <p className="text-xl font-semibold">
                      {Math.round((executions.filter(e => e.status === 'failed').length / executions.length) * 100)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trend Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Execution Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <div className="text-center text-gray-500">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                  <p>Execution trend chart would be displayed here</p>
                  <p className="text-sm">Integration with charting library needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};