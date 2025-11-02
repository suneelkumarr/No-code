import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Pause, 
  Square, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  BarChart3,
  Download,
  RefreshCw,
  Eye,
  Filter,
  Search
} from 'lucide-react';
import { PipelineExecution, ExecutionLog, ExecutionMetrics } from './types';
import { etlPipelineService } from '@/services/etlPipelineService';
import { format } from 'date-fns';

interface PipelineExecutionMonitorProps {
  pipelineId?: string;
  execution?: PipelineExecution | null;
}

export function PipelineExecutionMonitor({
  pipelineId,
  execution: propExecution
}: PipelineExecutionMonitorProps) {
  const [execution, setExecution] = useState<PipelineExecution | null>(propExecution || null);
  const [executionHistory, setExecutionHistory] = useState<PipelineExecution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedLogLevel, setSelectedLogLevel] = useState<string>('all');
  const [logSearchTerm, setLogSearchTerm] = useState('');

  // Load execution history
  useEffect(() => {
    if (pipelineId) {
      loadExecutionHistory();
    }
  }, [pipelineId]);

  // Auto-refresh active execution
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (autoRefresh && execution && ['pending', 'running'].includes(execution.status)) {
      interval = setInterval(() => {
        refreshExecution();
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [autoRefresh, execution]);

  const loadExecutionHistory = async () => {
    if (!pipelineId) return;
    
    setIsLoading(true);
    try {
      const history = await etlPipelineService.getExecutionHistory(pipelineId, {
        limit: 10
      });
      setExecutionHistory(history);
      
      // Set the most recent execution if none provided
      if (!propExecution && history.length > 0) {
        setExecution(history[0]);
      }
    } catch (error) {
      console.error('Failed to load execution history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshExecution = async () => {
    if (!execution?.id) return;
    
    try {
      const updatedExecution = await etlPipelineService.getExecution(execution.id);
      setExecution(updatedExecution);
    } catch (error) {
      console.error('Failed to refresh execution:', error);
    }
  };

  const handleRefreshHistory = () => {
    loadExecutionHistory();
  };

  // Filter logs based on level and search term
  const filteredLogs = execution?.executionLogs.filter(log => {
    const matchesLevel = selectedLogLevel === 'all' || log.level === selectedLogLevel;
    const matchesSearch = logSearchTerm === '' || 
      log.message.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
      log.data?.toString().toLowerCase().includes(logSearchTerm.toLowerCase());
    
    return matchesLevel && matchesSearch;
  }) || [];

  // Get log level color
  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-600 bg-red-50';
      case 'warn':
        return 'text-yellow-600 bg-yellow-50';
      case 'info':
        return 'text-blue-600 bg-blue-50';
      case 'debug':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Get status color and icon
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'completed':
        return {
          color: 'bg-green-100 text-green-800',
          icon: <CheckCircle className="h-4 w-4" />
        };
      case 'failed':
        return {
          color: 'bg-red-100 text-red-800',
          icon: <AlertCircle className="h-4 w-4" />
        };
      case 'running':
        return {
          color: 'bg-blue-100 text-blue-800',
          icon: <Play className="h-4 w-4" />
        };
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800',
          icon: <Clock className="h-4 w-4" />
        };
      case 'cancelled':
        return {
          color: 'bg-gray-100 text-gray-800',
          icon: <Square className="h-4 w-4" />
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800',
          icon: <Clock className="h-4 w-4" />
        };
    }
  };

  // Format duration
  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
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

  // Format execution time
  const formatExecutionTime = (date: Date) => {
    return format(new Date(date), 'MMM dd, HH:mm:ss');
  };

  // Calculate throughput
  const calculateThroughput = (metrics: ExecutionMetrics) => {
    if (!execution?.startTime || !metrics.processedRecords) return 0;
    
    const duration = new Date().getTime() - new Date(execution.startTime).getTime();
    return duration > 0 ? (metrics.processedRecords / (duration / 1000)) : 0;
  };

  if (isLoading && !execution) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading execution data...</p>
        </div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <BarChart3 className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">No execution data available</p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-2"
            onClick={handleRefreshHistory}
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  const statusDisplay = getStatusDisplay(execution.status);
  const currentThroughput = calculateThroughput(execution.metrics);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">Execution Monitor</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? 'bg-green-50' : ''}
            >
              <RefreshCw className={`h-3 w-3 mr-1 ${autoRefresh ? 'animate-spin' : ''}`} />
              Auto
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshExecution}
              disabled={!autoRefresh}
            >
              <Eye className="h-3 w-3 mr-1" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Badge className={statusDisplay.color}>
            {statusDisplay.icon}
            <span className="ml-1">{execution.status}</span>
          </Badge>
          
          <Badge variant="outline">
            {formatExecutionTime(execution.startedAt)}
          </Badge>
          
          {execution.completedAt && (
            <Badge variant="outline">
              {formatExecutionTime(execution.completedAt)}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="overview" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4 mx-2 mt-2">
            <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
            <TabsTrigger value="progress" className="text-xs">Progress</TabsTrigger>
            <TabsTrigger value="logs" className="text-xs">Logs</TabsTrigger>
            <TabsTrigger value="metrics" className="text-xs">Metrics</TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-auto">
            <TabsContent value="overview" className="p-2 mt-2 space-y-2">
              <ExecutionOverviewCard execution={execution} />
              
              {executionHistory.length > 0 && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Recent Executions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {executionHistory.slice(0, 5).map((histExec, index) => (
                        <div
                          key={histExec.id}
                          className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-gray-50 ${
                            histExec.id === execution.id ? 'bg-blue-50' : ''
                          }`}
                          onClick={() => setExecution(histExec)}
                        >
                          <div className="flex items-center space-x-2">
                            {getStatusDisplay(histExec.status).icon}
                            <div>
                              <p className="text-xs font-medium">
                                {formatExecutionTime(histExec.startedAt)}
                              </p>
                              <p className="text-xs text-gray-500">
                                {histExec.inputRecords.toLocaleString()} → {histExec.outputRecords.toLocaleString()} records
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant="outline" 
                            className={getStatusDisplay(histExec.status).color}
                          >
                            {histExec.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="progress" className="p-2 mt-2">
              <ExecutionProgressCard execution={execution} />
            </TabsContent>
            
            <TabsContent value="logs" className="p-2 mt-2">
              <ExecutionLogsPanel
                logs={filteredLogs}
                searchTerm={logSearchTerm}
                selectedLogLevel={selectedLogLevel}
                onSearchChange={setLogSearchTerm}
                onLogLevelChange={setSelectedLogLevel}
              />
            </TabsContent>
            
            <TabsContent value="metrics" className="p-2 mt-2">
              <ExecutionMetricsCard
                execution={execution}
                currentThroughput={currentThroughput}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

// Execution Overview Card Component
function ExecutionOverviewCard({ execution }: { execution: PipelineExecution }) {
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'completed':
        return { color: 'text-green-600', bg: 'bg-green-50' };
      case 'failed':
        return { color: 'text-red-600', bg: 'bg-red-50' };
      case 'running':
        return { color: 'text-blue-600', bg: 'bg-blue-50' };
      default:
        return { color: 'text-gray-600', bg: 'bg-gray-50' };
    }
  };

  const statusStyle = getStatusDisplay(execution.status);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Execution Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-gray-600">Status:</span>
              <div className={`inline-block ml-2 px-2 py-1 rounded ${statusStyle.bg} ${statusStyle.color}`}>
                {execution.status}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Steps:</span>
              <span className="ml-2 font-medium">
                {execution.completedSteps}/{execution.totalSteps}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Progress:</span>
              <span className="ml-2 font-medium">{execution.progress.toFixed(1)}%</span>
            </div>
            <div>
              <span className="text-gray-600">Duration:</span>
              <span className="ml-2 font-medium">
                {execution.completedAt 
                  ? formatDuration(new Date(execution.completedAt).getTime() - new Date(execution.startedAt).getTime())
                  : 'Running...'}
              </span>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Records Processed</span>
              <span>{execution.inputRecords.toLocaleString()}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${execution.progress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs">
              <span>{execution.outputRecords.toLocaleString()} output</span>
              <span>{execution.errorRecords.toLocaleString()} errors</span>
            </div>
          </div>

          {execution.errorMessage && (
            <div className="bg-red-50 border border-red-200 rounded p-2">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-xs font-medium text-red-800">Error</span>
              </div>
              <p className="text-xs text-red-700 mt-1">{execution.errorMessage}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Execution Progress Card Component
function ExecutionProgressCard({ execution }: { execution: PipelineExecution }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Progress Details</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span>Overall Progress</span>
              <span>{execution.progress.toFixed(1)}%</span>
            </div>
            <Progress value={execution.progress} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Steps Completed</span>
              <span>{execution.completedSteps} of {execution.totalSteps}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(execution.completedSteps / execution.totalSteps) * 100}%` }}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-gray-600">Input Records</span>
              <p className="font-medium">{execution.inputRecords.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-600">Output Records</span>
              <p className="font-medium">{execution.outputRecords.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-600">Error Records</span>
              <p className="font-medium text-red-600">{execution.errorRecords.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-gray-600">Success Rate</span>
              <p className="font-medium">
                {execution.inputRecords > 0 
                  ? (((execution.inputRecords - execution.errorRecords) / execution.inputRecords) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Execution Logs Panel Component
interface ExecutionLogsPanelProps {
  logs: ExecutionLog[];
  searchTerm: string;
  selectedLogLevel: string;
  onSearchChange: (term: string) => void;
  onLogLevelChange: (level: string) => void;
}

function ExecutionLogsPanel({
  logs,
  searchTerm,
  selectedLogLevel,
  onSearchChange,
  onLogLevelChange
}: ExecutionLogsPanelProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Execution Logs</CardTitle>
        
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Search className="absolute left-2 top-2.5 h-3 w-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-8 pr-2 py-1 text-xs border rounded"
            />
          </div>
          
          <select
            value={selectedLogLevel}
            onChange={(e) => onLogLevelChange(e.target.value)}
            className="px-2 py-1 text-xs border rounded"
          >
            <option value="all">All</option>
            <option value="error">Error</option>
            <option value="warn">Warning</option>
            <option value="info">Info</option>
            <option value="debug">Debug</option>
          </select>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1">
        <ScrollArea className="h-full">
          <div className="space-y-1">
            {logs.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-4">No logs to display</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="p-2 border rounded text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getLogLevelColor(log.level)}`}
                      >
                        {log.level.toUpperCase()}
                      </Badge>
                      <span className="text-gray-500">
                        {format(new Date(log.timestamp), 'HH:mm:ss.SSS')}
                      </span>
                      {log.stepId && (
                        <Badge variant="outline" className="text-xs">
                          Step: {log.stepId.substring(0, 8)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-900">{log.message}</p>
                  {log.data && (
                    <pre className="mt-1 p-1 bg-gray-100 rounded text-xs overflow-x-auto">
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Execution Metrics Card Component
function ExecutionMetricsCard({ 
  execution, 
  currentThroughput 
}: { 
  execution: PipelineExecution;
  currentThroughput: number;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <span className="text-xs text-gray-600">Current Throughput</span>
              <p className="font-medium">{currentThroughput.toFixed(2)} records/sec</p>
            </div>
            
            <div>
              <span className="text-xs text-gray-600">Memory Usage</span>
              <p className="font-medium">{execution.metrics.memoryUsage.toFixed(1)} MB</p>
            </div>
            
            <div>
              <span className="text-xs text-gray-600">CPU Usage</span>
              <p className="font-medium">{execution.metrics.cpuUsage.toFixed(1)}%</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div>
              <span className="text-xs text-gray-600">Average Step Time</span>
              <p className="font-medium">
                {execution.metrics.averageStepTime 
                  ? `${execution.metrics.averageStepTime.toFixed(2)}s`
                  : 'N/A'}
              </p>
            </div>
            
            <div>
              <span className="text-xs text-gray-600">Cache Hit Rate</span>
              <p className="font-medium">
                {execution.metrics.cacheHitRate 
                  ? `${execution.metrics.cacheHitRate.toFixed(1)}%`
                  : 'N/A'}
              </p>
            </div>
            
            <div>
              <span className="text-xs text-gray-600">Network I/O</span>
              <p className="font-medium">{execution.metrics.networkIo.toFixed(1)} KB/s</p>
            </div>
          </div>
        </div>
        
        {execution.stepResults && Object.keys(execution.stepResults).length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-xs font-medium mb-2">Step Results</h4>
            <div className="space-y-2">
              {Object.entries(execution.stepResults).map(([stepId, result]) => (
                <div key={stepId} className="flex items-center justify-between text-xs">
                  <span>Step {stepId.substring(0, 8)}</span>
                  <div className="flex items-center space-x-2">
                    <span>{result.inputRecords} → {result.outputRecords}</span>
                    <Badge 
                      variant="outline" 
                      className={result.status === 'completed' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}
                    >
                      {result.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Helper function (move to utils if needed)
function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}