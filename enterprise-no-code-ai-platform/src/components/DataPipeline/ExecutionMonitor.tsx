/**
 * Pipeline Execution Monitor
 * Real-time monitoring and management of pipeline executions
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Eye, 
  Download,
  Filter,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  Zap,
  Database,
  BarChart3,
  RefreshCw,
  MoreHorizontal,
  LogOut,
  TrendingUp,
  Cpu,
  HardDrive,
  Network
} from 'lucide-react';

interface ExecutionStep {
  id: string;
  name: string;
  type: 'ingestion' | 'transformation' | 'validation' | 'loading' | 'custom';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  progress: number;
  startTime?: string;
  endTime?: string;
  duration?: number;
  recordsProcessed: number;
  recordsFailed: number;
  outputRecords?: number;
  errorMessage?: string;
  warnings?: string[];
  metrics: {
    throughput: number;
    memoryUsage: number;
    cpuUsage: number;
  };
}

interface ExecutionLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  stepId?: string;
  stepName?: string;
  metadata?: Record<string, any>;
}

interface Execution {
  id: string;
  pipelineId: string;
  pipelineName: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'retrying';
  startedAt: string;
  completedAt?: string;
  executionTime: number;
  progress: number;
  currentStep?: string;
  steps: ExecutionStep[];
  logs: ExecutionLog[];
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  errorCount: number;
  warningsCount: number;
  userId: string;
  triggerType: 'manual' | 'scheduled' | 'api' | 'event';
  resourceUsage: {
    cpuPeak: number;
    memoryPeak: number;
    diskIO: number;
    networkIO: number;
  };
}

interface SystemMetrics {
  timestamp: string;
  activeExecutions: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkThroughput: number;
  queueLength: number;
  avgExecutionTime: number;
  successRate: number;
}

const PipelineExecutionMonitor: React.FC = () => {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [selectedExecution, setSelectedExecution] = useState<Execution | null>(null);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('executions');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5000); // 5 seconds
  const [showLogs, setShowLogs] = useState(false);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Mock data generation
  useEffect(() => {
    generateMockData();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        updateExecutionProgress();
        generateSystemMetrics();
      }, refreshInterval);
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const generateMockData = () => {
    const mockExecutions: Execution[] = [
      {
        id: 'exec-1',
        pipelineId: 'pipeline-1',
        pipelineName: 'Customer Data ETL',
        status: 'running',
        startedAt: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
        executionTime: 300000,
        progress: 65,
        currentStep: 'Data Transformation',
        steps: [
          {
            id: 'step-1',
            name: 'Data Ingestion',
            type: 'ingestion',
            status: 'completed',
            progress: 100,
            startTime: new Date(Date.now() - 300000).toISOString(),
            endTime: new Date(Date.now() - 240000).toISOString(),
            duration: 60000,
            recordsProcessed: 15000,
            recordsFailed: 12,
            outputRecords: 14988,
            metrics: {
              throughput: 250,
              memoryUsage: 45,
              cpuUsage: 23
            }
          },
          {
            id: 'step-2',
            name: 'Data Validation',
            type: 'validation',
            status: 'completed',
            progress: 100,
            startTime: new Date(Date.now() - 240000).toISOString(),
            endTime: new Date(Date.now() - 180000).toISOString(),
            duration: 60000,
            recordsProcessed: 14988,
            recordsFailed: 156,
            outputRecords: 14832,
            metrics: {
              throughput: 249.8,
              memoryUsage: 52,
              cpuUsage: 31
            }
          },
          {
            id: 'step-3',
            name: 'Data Transformation',
            type: 'transformation',
            status: 'running',
            progress: 75,
            startTime: new Date(Date.now() - 180000).toISOString(),
            recordsProcessed: 14832,
            recordsFailed: 0,
            metrics: {
              throughput: 197,
              memoryUsage: 68,
              cpuUsage: 45
            }
          }
        ],
        logs: [
          {
            timestamp: new Date(Date.now() - 300000).toISOString(),
            level: 'info',
            message: 'Pipeline execution started',
            metadata: { trigger: 'manual', user: 'john.doe@company.com' }
          },
          {
            timestamp: new Date(Date.now() - 240000).toISOString(),
            level: 'info',
            message: 'Data ingestion completed successfully',
            stepId: 'step-1',
            stepName: 'Data Ingestion',
            metadata: { recordsIn: 15000, recordsOut: 14988, duration: 60000 }
          },
          {
            timestamp: new Date(Date.now() - 180000).toISOString(),
            level: 'warn',
            message: 'Data validation found 156 invalid records',
            stepId: 'step-2',
            stepName: 'Data Validation',
            metadata: { validationErrors: ['invalid_email', 'missing_field'] }
          },
          {
            timestamp: new Date(Date.now() - 120000).toISOString(),
            level: 'info',
            message: 'Starting data transformation',
            stepId: 'step-3',
            stepName: 'Data Transformation'
          }
        ],
        totalRecords: 15000,
        processedRecords: 14832,
        failedRecords: 168,
        errorCount: 0,
        warningsCount: 156,
        userId: 'john.doe@company.com',
        triggerType: 'manual',
        resourceUsage: {
          cpuPeak: 45,
          memoryPeak: 68,
          diskIO: 120,
          networkIO: 85
        }
      },
      {
        id: 'exec-2',
        pipelineId: 'pipeline-2',
        pipelineName: 'Real-time Analytics Stream',
        status: 'completed',
        startedAt: new Date(Date.now() - 900000).toISOString(), // 15 minutes ago
        completedAt: new Date(Date.now() - 880000).toISOString(),
        executionTime: 20000,
        progress: 100,
        steps: [
          {
            id: 'step-r1',
            name: 'Stream Processing',
            type: 'ingestion',
            status: 'completed',
            progress: 100,
            startTime: new Date(Date.now() - 900000).toISOString(),
            endTime: new Date(Date.now() - 880000).toISOString(),
            duration: 20000,
            recordsProcessed: 1250,
            recordsFailed: 0,
            outputRecords: 1250,
            metrics: {
              throughput: 62.5,
              memoryUsage: 34,
              cpuUsage: 28
            }
          }
        ],
        logs: [
          {
            timestamp: new Date(Date.now() - 900000).toISOString(),
            level: 'info',
            message: 'Stream processing started',
            metadata: { streamId: 'user-events' }
          }
        ],
        totalRecords: 1250,
        processedRecords: 1250,
        failedRecords: 0,
        errorCount: 0,
        warningsCount: 0,
        userId: 'system',
        triggerType: 'event',
        resourceUsage: {
          cpuPeak: 28,
          memoryPeak: 34,
          diskIO: 45,
          networkIO: 67
        }
      }
    ];

    setExecutions(mockExecutions);
    setSelectedExecution(mockExecutions[0]);
    setLoading(false);
  };

  const updateExecutionProgress = () => {
    setExecutions(prev => prev.map(exec => {
      if (exec.status === 'running') {
        const progressIncrease = Math.random() * 5;
        const newProgress = Math.min(100, exec.progress + progressIncrease);
        
        return {
          ...exec,
          progress: newProgress,
          executionTime: exec.executionTime + refreshInterval
        };
      }
      return exec;
    }));
  };

  const generateSystemMetrics = () => {
    const mockMetrics: SystemMetrics = {
      timestamp: new Date().toISOString(),
      activeExecutions: executions.filter(e => e.status === 'running').length,
      cpuUsage: 45 + Math.random() * 20,
      memoryUsage: 62 + Math.random() * 15,
      diskUsage: 35 + Math.random() * 10,
      networkThroughput: 125 + Math.random() * 50,
      queueLength: Math.floor(Math.random() * 5),
      avgExecutionTime: 300000 + Math.random() * 60000,
      successRate: 95 + Math.random() * 4
    };
    
    setSystemMetrics(mockMetrics);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Activity className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <Square className="h-4 w-4 text-gray-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'retrying':
        return <RotateCcw className="h-4 w-4 text-orange-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      running: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      pending: 'bg-yellow-100 text-yellow-800',
      retrying: 'bg-orange-100 text-orange-800'
    };
    return colors[status] || colors.pending;
  };

  const getLogLevelColor = (level: string) => {
    const colors = {
      info: 'text-blue-600',
      warn: 'text-yellow-600',
      error: 'text-red-600',
      debug: 'text-gray-600'
    };
    return colors[level] || colors.info;
  };

  const formatDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const handleCancelExecution = (executionId: string) => {
    setExecutions(prev => prev.map(exec => 
      exec.id === executionId 
        ? { ...exec, status: 'cancelled' as const }
        : exec
    ));
  };

  const handleRetryExecution = (executionId: string) => {
    setExecutions(prev => prev.map(exec => 
      exec.id === executionId 
        ? { ...exec, status: 'retrying' as const, progress: 0 }
        : exec
    ));
  };

  const filteredExecutions = executions.filter(execution => {
    const matchesSearch = execution.pipelineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         execution.userId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || execution.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading execution data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Execution Monitor</h1>
          <p className="text-muted-foreground">
            Real-time monitoring and management of pipeline executions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={autoRefresh ? 'default' : 'outline'}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto Refresh
          </Button>
          <Button variant="outline" onClick={() => generateSystemMetrics()}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Refresh Metrics
          </Button>
        </div>
      </div>

      {/* System Metrics Overview */}
      {systemMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Executions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemMetrics.activeExecutions}</div>
              <p className="text-xs text-muted-foreground">
                Queue: {systemMetrics.queueLength} pending
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Load</CardTitle>
              <Cpu className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemMetrics.cpuUsage.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Memory: {systemMetrics.memoryUsage.toFixed(1)}%
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Execution Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDuration(systemMetrics.avgExecutionTime)}
              </div>
              <p className="text-xs text-muted-foreground">
                Success rate: {systemMetrics.successRate.toFixed(1)}%
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Network Throughput</CardTitle>
              <Network className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemMetrics.networkThroughput.toFixed(0)} MB/s</div>
              <p className="text-xs text-muted-foreground">
                Disk: {systemMetrics.diskUsage.toFixed(1)}%
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="monitoring">System Monitor</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="executions" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search executions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-input bg-background rounded-md text-sm"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Executions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Executions</CardTitle>
              <CardDescription>
                Monitor and manage pipeline execution instances
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pipeline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Current Step</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExecutions.map((execution) => (
                    <TableRow key={execution.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{execution.pipelineName}</div>
                          <div className="text-sm text-muted-foreground">
                            Triggered by {execution.userId}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(execution.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(execution.status)}
                            <span className="capitalize">{execution.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress value={execution.progress} className="w-20" />
                          <span className="text-sm">{execution.progress.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(execution.startedAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {execution.completedAt 
                          ? formatDuration(execution.executionTime)
                          : formatDuration(execution.executionTime)
                        }
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>
                          <div>{execution.processedRecords.toLocaleString()} processed</div>
                          {execution.failedRecords > 0 && (
                            <div className="text-red-600">
                              {execution.failedRecords} failed
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {execution.currentStep || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedExecution(execution)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          
                          {execution.status === 'running' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancelExecution(execution.id)}
                            >
                              <Square className="h-4 w-4" />
                            </Button>
                          )}
                          
                          {execution.status === 'failed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRetryExecution(execution.id)}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>System Resources</CardTitle>
                <CardDescription>
                  Real-time system resource utilization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">CPU Usage</span>
                      <span className="text-sm font-medium">
                        {systemMetrics?.cpuUsage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={systemMetrics?.cpuUsage || 0} />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Memory Usage</span>
                      <span className="text-sm font-medium">
                        {systemMetrics?.memoryUsage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={systemMetrics?.memoryUsage || 0} />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Disk Usage</span>
                      <span className="text-sm font-medium">
                        {systemMetrics?.diskUsage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={systemMetrics?.diskUsage || 0} />
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Network Throughput</span>
                      <span className="text-sm font-medium">
                        {systemMetrics?.networkThroughput.toFixed(1)} MB/s
                      </span>
                    </div>
                    <Progress 
                      value={(systemMetrics?.networkThroughput || 0) / 5} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Execution Queue</CardTitle>
                <CardDescription>
                  Pending and running executions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {executions.filter(e => e.status === 'running' || e.status === 'pending').map((execution) => (
                    <div key={execution.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium text-sm">{execution.pipelineName}</div>
                        <div className="text-xs text-muted-foreground">
                          {execution.status} • {formatDuration(execution.executionTime)}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Progress value={execution.progress} className="w-16" />
                        <span className="text-xs">{execution.progress.toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                  
                  {executions.filter(e => e.status === 'running' || e.status === 'pending').length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                      No active executions
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Execution Logs</CardTitle>
              <CardDescription>
                Real-time logs from pipeline executions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {selectedExecution?.logs.map((log, index) => (
                  <div key={index} className="flex items-start space-x-3 p-2 border rounded">
                    <div className="text-xs text-muted-foreground min-w-20">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="min-w-12">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getLogLevelColor(log.level)}`}
                      >
                        {log.level.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">{log.message}</div>
                      {log.stepName && (
                        <div className="text-xs text-muted-foreground">
                          Step: {log.stepName}
                        </div>
                      )}
                      {log.metadata && (
                        <div className="text-xs text-muted-foreground font-mono">
                          {JSON.stringify(log.metadata, null, 2)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div ref={logsEndRef} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Execution Performance</CardTitle>
                <CardDescription>
                  Performance metrics across executions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Average Execution Time</span>
                    <span className="text-sm font-medium">
                      {formatDuration(systemMetrics?.avgExecutionTime || 0)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Success Rate</span>
                    <span className="text-sm font-medium">
                      {systemMetrics?.successRate.toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Error Rate</span>
                    <span className="text-sm font-medium">
                      {(100 - (systemMetrics?.successRate || 0)).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Usage</CardTitle>
                <CardDescription>
                  Peak resource consumption
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Peak CPU Usage</span>
                    <span className="text-sm font-medium">
                      {executions.reduce((max, exec) => 
                        Math.max(max, exec.resourceUsage.cpuPeak), 0
                      )}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Peak Memory Usage</span>
                    <span className="text-sm font-medium">
                      {executions.reduce((max, exec) => 
                        Math.max(max, exec.resourceUsage.memoryPeak), 0
                      )}%
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Peak Disk I/O</span>
                    <span className="text-sm font-medium">
                      {executions.reduce((max, exec) => 
                        Math.max(max, exec.resourceUsage.diskIO), 0
                      )} MB/s
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Execution Detail Dialog */}
      <Dialog open={!!selectedExecution} onOpenChange={() => setSelectedExecution(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Execution Details</DialogTitle>
            <DialogDescription>
              Detailed view of pipeline execution {selectedExecution?.id}
            </DialogDescription>
          </DialogHeader>
          
          {selectedExecution && (
            <div className="space-y-6">
              {/* Execution Overview */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Execution Overview</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Pipeline:</span>
                      <span className="font-medium">{selectedExecution.pipelineName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge className={getStatusColor(selectedExecution.status)}>
                        {selectedExecution.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Started:</span>
                      <span>{new Date(selectedExecution.startedAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span>{formatDuration(selectedExecution.executionTime)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Progress:</span>
                      <span>{selectedExecution.progress.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Data Processing</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Records:</span>
                      <span className="font-medium">{selectedExecution.totalRecords.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Processed:</span>
                      <span className="text-green-600">{selectedExecution.processedRecords.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Failed:</span>
                      <span className="text-red-600">{selectedExecution.failedRecords.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Errors:</span>
                      <span className="text-red-600">{selectedExecution.errorCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Warnings:</span>
                      <span className="text-yellow-600">{selectedExecution.warningsCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step Progress */}
              <div>
                <h4 className="font-medium mb-3">Execution Steps</h4>
                <div className="space-y-3">
                  {selectedExecution.steps.map((step, index) => (
                    <div key={step.id} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{step.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {step.type}
                          </Badge>
                          <Badge className={getStatusColor(step.status)}>
                            {step.status}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {step.progress.toFixed(0)}%
                        </span>
                      </div>
                      
                      <Progress value={step.progress} className="mb-2" />
                      
                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-muted-foreground">Records:</span>
                          <div>{step.recordsProcessed.toLocaleString()} processed</div>
                          {step.recordsFailed > 0 && (
                            <div className="text-red-600">{step.recordsFailed} failed</div>
                          )}
                        </div>
                        <div>
                          <span className="text-muted-foreground">Duration:</span>
                          <div>{step.duration ? formatDuration(step.duration) : 'Running...'}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Throughput:</span>
                          <div>{step.metrics.throughput.toFixed(1)} rec/s</div>
                        </div>
                      </div>
                      
                      {step.errorMessage && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                          {step.errorMessage}
                        </div>
                      )}
                      
                      {step.warnings && step.warnings.length > 0 && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-700">
                          <div className="font-medium mb-1">Warnings:</div>
                          <ul className="list-disc list-inside">
                            {step.warnings.map((warning, i) => (
                              <li key={i}>{warning}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PipelineExecutionMonitor;