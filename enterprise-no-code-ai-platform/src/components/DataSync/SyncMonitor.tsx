import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  PlayCircle, 
  Pause, 
  Square, 
  RefreshCw, 
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

interface SyncSession {
  id: string;
  sync_config_id: string;
  config_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  sync_type: string;
  started_at: string;
  completed_at?: string;
  estimated_records: number;
  processed_records: number;
  successful_records: number;
  failed_records: number;
  skipped_records: number;
  conflict_records: number;
  progress_percentage: number;
  execution_time_ms?: number;
  error_message?: string;
  current_operation?: string;
  records_per_second?: number;
  estimated_time_remaining?: number;
}

interface SyncMetrics {
  totalSessions: number;
  activeSessions: number;
  successfulSessions: number;
  failedSessions: number;
  totalRecordsProcessed: number;
  averageSessionTime: number;
  recordsPerSecond: number;
  successRate: number;
  conflictRate: number;
}

export const SyncMonitor: React.FC = () => {
  const [sessions, setSessions] = useState<SyncSession[]>([]);
  const [metrics, setMetrics] = useState<SyncMetrics>({
    totalSessions: 0,
    activeSessions: 0,
    successfulSessions: 0,
    failedSessions: 0,
    totalRecordsProcessed: 0,
    averageSessionTime: 0,
    recordsPerSecond: 0,
    successRate: 0,
    conflictRate: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSession, setSelectedSession] = useState<SyncSession | null>(null);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchSyncSessions();
    fetchMetrics();
    
    if (autoRefresh) {
      refreshIntervalRef.current = setInterval(() => {
        fetchSyncSessions();
        fetchMetrics();
      }, 5000); // Refresh every 5 seconds
    }

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [autoRefresh]);

  const fetchSyncSessions = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch(`/api/data-sync/sessions?status=${statusFilter}`);
      if (response.ok) {
        const sessionsData = await response.json();
        setSessions(sessionsData);
      } else {
        // Mock data for demonstration
        setSessions([
          {
            id: '1',
            sync_config_id: '1',
            config_name: 'User Database Sync',
            status: 'running',
            sync_type: 'bidirectional',
            started_at: '2025-11-01T18:30:00Z',
            estimated_records: 10000,
            processed_records: 6750,
            successful_records: 6720,
            failed_records: 25,
            skipped_records: 5,
            conflict_records: 8,
            progress_percentage: 67.5,
            current_operation: 'Processing table users',
            records_per_second: 125,
            estimated_time_remaining: 26
          },
          {
            id: '2',
            sync_config_id: '2',
            config_name: 'Product Catalog Sync',
            status: 'completed',
            sync_type: 'source_to_target',
            started_at: '2025-11-01T17:00:00Z',
            completed_at: '2025-11-01T17:45:00Z',
            estimated_records: 12500,
            processed_records: 12500,
            successful_records: 12450,
            failed_records: 45,
            skipped_records: 5,
            conflict_records: 12,
            progress_percentage: 100,
            execution_time_ms: 2700000
          },
          {
            id: '3',
            sync_config_id: '3',
            config_name: 'Analytics Data Pipeline',
            status: 'failed',
            sync_type: 'source_to_target',
            started_at: '2025-11-01T16:15:00Z',
            estimated_records: 50000,
            processed_records: 2300,
            successful_records: 2250,
            failed_records: 50,
            skipped_records: 0,
            conflict_records: 15,
            progress_percentage: 4.6,
            error_message: 'Connection timeout to target database',
            execution_time_ms: 120000
          },
          {
            id: '4',
            sync_config_id: '1',
            config_name: 'User Database Sync',
            status: 'completed',
            sync_type: 'bidirectional',
            started_at: '2025-11-01T16:00:00Z',
            completed_at: '2025-11-01T16:28:00Z',
            estimated_records: 10000,
            processed_records: 10000,
            successful_records: 9950,
            failed_records: 35,
            skipped_records: 15,
            conflict_records: 8,
            progress_percentage: 100,
            execution_time_ms: 1680000
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch sync sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      // Mock metrics calculation
      const activeSessions = sessions.filter(s => s.status === 'running').length;
      const successfulSessions = sessions.filter(s => s.status === 'completed').length;
      const failedSessions = sessions.filter(s => s.status === 'failed').length;
      const totalRecords = sessions.reduce((sum, s) => sum + s.successful_records, 0);
      const totalConflicts = sessions.reduce((sum, s) => sum + s.conflict_records, 0);
      
      setMetrics({
        totalSessions: sessions.length,
        activeSessions,
        successfulSessions,
        failedSessions,
        totalRecordsProcessed: totalRecords,
        averageSessionTime: sessions.filter(s => s.execution_time_ms).reduce((sum, s, _, arr) => 
          sum + (s.execution_time_ms || 0) / arr.length, 0),
        recordsPerSecond: sessions.filter(s => s.records_per_second).reduce((sum, s, _, arr) => 
          sum + (s.records_per_second || 0) / arr.length, 0),
        successRate: sessions.length > 0 ? (successfulSessions / (successfulSessions + failedSessions)) * 100 : 0,
        conflictRate: totalRecords > 0 ? (totalConflicts / totalRecords) * 100 : 0
      });
    } catch (error) {
      console.error('Failed to calculate metrics:', error);
    }
  };

  const handleSessionAction = async (sessionId: string, action: 'pause' | 'resume' | 'cancel') => {
    try {
      // API call for session control
      console.log(`${action} session:`, sessionId);
      
      // Update local state
      setSessions(prev => prev.map(session => {
        if (session.id === sessionId) {
          switch (action) {
            case 'pause':
              return { ...session, status: 'paused' as const };
            case 'resume':
              return { ...session, status: 'running' as const };
            case 'cancel':
              return { ...session, status: 'cancelled' as const, completed_at: new Date().toISOString() };
            default:
              return session;
          }
        }
        return session;
      }));
    } catch (error) {
      console.error(`Failed to ${action} session:`, error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      running: "default",
      completed: "secondary",
      failed: "destructive",
      pending: "outline",
      paused: "outline",
      cancelled: "outline"
    };
    
    const colors: Record<string, string> = {
      running: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      pending: "bg-gray-100 text-gray-800",
      paused: "bg-yellow-100 text-yellow-800",
      cancelled: "bg-gray-100 text-gray-800"
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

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

  const formatTimeRemaining = (seconds: number) => {
    if (seconds < 60) return `${Math.floor(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else {
      return `${minutes}m`;
    }
  };

  const getTrendIcon = (value: number, threshold: number = 0) => {
    if (value > threshold) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (value < threshold) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-400" />;
  };

  const filteredSessions = sessions.filter(session => {
    if (statusFilter === 'all') return true;
    return session.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sync Monitor</h2>
          <p className="text-muted-foreground">
            Real-time monitoring of synchronization operations and performance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sessions</SelectItem>
              <SelectItem value="running">Running</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <Activity className={`h-4 w-4 mr-2 ${autoRefresh ? 'animate-pulse' : ''}`} />
            Auto Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={fetchSyncSessions}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeSessions}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.totalSessions} total sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.successRate.toFixed(1)}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getTrendIcon(metrics.successRate, 90)}
              <span className="ml-1">
                {metrics.successfulSessions} successful, {metrics.failedSessions} failed
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Records Processed</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalRecordsProcessed.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.recordsPerSecond.toFixed(0)} records/sec avg
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conflict Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.conflictRate.toFixed(2)}%</div>
            <p className="text-xs text-muted-foreground">
              Below 5% threshold
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Sessions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Synchronization Sessions</CardTitle>
          <CardDescription>
            Monitor current and recent synchronization operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session</TableHead>
                <TableHead>Configuration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSessions.map((session) => (
                <TableRow 
                  key={session.id} 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedSession(session)}
                >
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(session.status)}
                      <div>
                        <div className="font-medium">Session {session.id}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(session.started_at).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{session.config_name}</div>
                    <div className="text-sm text-muted-foreground capitalize">
                      {session.sync_type.replace('_', ' ')}
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(session.status)}
                    {session.error_message && (
                      <div className="text-xs text-red-600 mt-1 max-w-xs truncate">
                        {session.error_message}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{session.progress_percentage.toFixed(1)}%</span>
                        <span>{session.processed_records.toLocaleString()}/{session.estimated_records.toLocaleString()}</span>
                      </div>
                      <Progress value={session.progress_percentage} className="h-2" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-green-600">✓ {session.successful_records.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-600">✗ {session.failed_records.toLocaleString()}</span>
                      </div>
                      {session.conflict_records > 0 && (
                        <div className="flex justify-between">
                          <span className="text-yellow-600">⚠ {session.conflict_records.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      {session.records_per_second && (
                        <div>{session.records_per_second.toFixed(0)} rec/sec</div>
                      )}
                      {session.estimated_time_remaining && (
                        <div className="text-muted-foreground">
                          ETA: {formatTimeRemaining(session.estimated_time_remaining)}
                        </div>
                      )}
                      {session.current_operation && (
                        <div className="text-xs text-muted-foreground max-w-32 truncate">
                          {session.current_operation}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {session.execution_time_ms ? (
                      formatDuration(session.execution_time_ms)
                    ) : session.started_at ? (
                      <div>
                        {new Date(Date.now() - new Date(session.started_at).getTime()).toLocaleTimeString()}
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {session.status === 'running' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSessionAction(session.id, 'pause');
                            }}
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSessionAction(session.id, 'cancel');
                            }}
                          >
                            <Square className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {session.status === 'paused' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSessionAction(session.id, 'resume');
                          }}
                        >
                          <PlayCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredSessions.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No sessions found</h3>
              <p className="text-muted-foreground">
                {statusFilter === 'all' 
                  ? 'No synchronization sessions are currently running'
                  : `No ${statusFilter} sessions found`}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};