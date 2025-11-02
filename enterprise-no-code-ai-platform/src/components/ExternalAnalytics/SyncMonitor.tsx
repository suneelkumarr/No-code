import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import {
  Activity,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Play,
  Pause,
  Square,
  MoreVertical,
  Calendar,
  Filter,
  Download
} from 'lucide-react';

interface SyncHealth {
  platform_name: string;
  display_name: string;
  total_jobs: number;
  running_jobs: number;
  failed_jobs: number;
  avg_sync_time_seconds: number;
  last_sync_completion: string;
}

interface SyncJob {
  id?: number;
  platform_id: number;
  platform_name: string;
  job_type: 'full_sync' | 'incremental_sync' | 'real_time' | 'batch_export';
  data_type: 'users' | 'events' | 'conversions' | 'ecommerce' | 'social_metrics';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  records_processed: number;
  records_total: number;
  start_time?: string;
  end_time?: string;
  error_message?: string;
  retry_count: number;
  progress_percentage?: number;
}

interface SyncMonitorProps {
  syncHealth: SyncHealth[];
}

export function SyncMonitor({ syncHealth }: SyncMonitorProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedJobType, setSelectedJobType] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>('24h');

  // Mock sync jobs data
  const [syncJobs] = useState<SyncJob[]>([
    {
      id: 1,
      platform_id: 1,
      platform_name: 'Google Analytics',
      job_type: 'incremental_sync',
      data_type: 'events',
      status: 'running',
      records_processed: 1250,
      records_total: 2000,
      start_time: '2025-11-01T20:30:00Z',
      progress_percentage: 62.5
    },
    {
      id: 2,
      platform_id: 2,
      platform_name: 'Mixpanel',
      job_type: 'full_sync',
      data_type: 'users',
      status: 'completed',
      records_processed: 10000,
      records_total: 10000,
      start_time: '2025-11-01T19:00:00Z',
      end_time: '2025-11-01T19:15:00Z'
    },
    {
      id: 3,
      platform_id: 3,
      platform_name: 'Amplitude',
      job_type: 'real_time',
      data_type: 'ecommerce',
      status: 'failed',
      records_processed: 450,
      records_total: 1000,
      start_time: '2025-11-01T20:25:00Z',
      end_time: '2025-11-01T20:27:00Z',
      error_message: 'API rate limit exceeded',
      retry_count: 2
    },
    {
      id: 4,
      platform_id: 1,
      platform_name: 'Google Analytics',
      job_type: 'batch_export',
      data_type: 'conversions',
      status: 'pending',
      records_processed: 0,
      records_total: 5000
    }
  ]);

  const filteredJobs = syncJobs.filter(job => {
    if (selectedPlatform !== 'all' && job.platform_name !== selectedPlatform) return false;
    if (selectedJobType !== 'all' && job.job_type !== selectedJobType) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      running: 'default',
      completed: 'default',
      failed: 'destructive',
      pending: 'secondary',
      cancelled: 'outline'
    } as const;

    const colors = {
      running: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge className={colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
    );
  };

  const renderSyncHealthOverview = () => {
    const totalPlatforms = syncHealth.length;
    const healthyPlatforms = syncHealth.filter(p => p.failed_jobs === 0).length;
    const totalJobs = syncHealth.reduce((sum, p) => sum + p.total_jobs, 0);
    const runningJobs = syncHealth.reduce((sum, p) => sum + p.running_jobs, 0);
    const avgSyncTime = syncHealth.length > 0 
      ? Math.round(syncHealth.reduce((sum, p) => sum + p.avg_sync_time_seconds, 0) / syncHealth.length)
      : 0;

    // Prepare chart data
    const platformChartData = syncHealth.map(health => ({
      platform: health.display_name.split(' ')[0], // Shortened name
      success: health.total_jobs - health.failed_jobs,
      failed: health.failed_jobs,
      running: health.running_jobs
    }));

    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Platforms</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{healthyPlatforms}/{totalPlatforms}</div>
              <p className="text-xs text-muted-foreground">
                {Math.round((healthyPlatforms / totalPlatforms) * 100)}% healthy
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Running Jobs</CardTitle>
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{runningJobs}</div>
              <p className="text-xs text-muted-foreground">
                {totalJobs} total this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Sync Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgSyncTime}s</div>
              <p className="text-xs text-muted-foreground">
                Across all platforms
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalJobs > 0 ? Math.round(((totalJobs - syncHealth.reduce((sum, p) => sum + p.failed_jobs, 0)) / totalJobs) * 100) : 100}%
              </div>
              <p className="text-xs text-muted-foreground">
                This week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Health Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Sync Health</CardTitle>
            <CardDescription>Sync operations status across platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={platformChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="success" stackId="a" fill="#22c55e" name="Successful" />
                <Bar dataKey="running" stackId="a" fill="#3b82f6" name="Running" />
                <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderActiveSyncs = () => (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center space-x-4">
        <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="Google Analytics">Google Analytics</SelectItem>
            <SelectItem value="Mixpanel">Mixpanel</SelectItem>
            <SelectItem value="Amplitude">Amplitude</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedJobType} onValueChange={setSelectedJobType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Job Types</SelectItem>
            <SelectItem value="full_sync">Full Sync</SelectItem>
            <SelectItem value="incremental_sync">Incremental Sync</SelectItem>
            <SelectItem value="real_time">Real-time</SelectItem>
            <SelectItem value="batch_export">Batch Export</SelectItem>
          </SelectContent>
        </Select>

        <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1h">Last Hour</SelectItem>
            <SelectItem value="24h">Last 24h</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
          </SelectContent>
        </Select>

        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Active Sync Jobs */}
      <Card>
        <CardHeader>
          <CardTitle>Active Sync Jobs</CardTitle>
          <CardDescription>Current and recent synchronization operations</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead>Job Type</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs.map((job) => {
                const duration = job.start_time 
                  ? new Date().getTime() - new Date(job.start_time).getTime()
                  : 0;
                const durationMinutes = Math.floor(duration / (1000 * 60));

                return (
                  <TableRow key={job.id}>
                    <TableCell>
                      <div className="font-medium">{job.platform_name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{job.job_type.replace('_', ' ')}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{job.data_type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(job.status)}
                        {getStatusBadge(job.status)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {job.status === 'running' && job.progress_percentage !== undefined ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${job.progress_percentage}%` }}
                            />
                          </div>
                          <span className="text-sm">{job.progress_percentage}%</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {job.records_processed.toLocaleString()} / {job.records_total.toLocaleString()}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {job.start_time ? new Date(job.start_time).toLocaleString() : 'Not started'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {job.status === 'running' && durationMinutes > 0 ? (
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{durationMinutes}m</span>
                        </div>
                      ) : job.end_time && job.start_time ? (
                        <span>
                          {Math.round((new Date(job.end_time).getTime() - new Date(job.start_time).getTime()) / (1000 * 60))}m
                        </span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        {job.status === 'running' && (
                          <Button variant="ghost" size="sm">
                            <Pause className="h-4 w-4" />
                          </Button>
                        )}
                        {job.status === 'pending' && (
                          <Button variant="ghost" size="sm">
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm">
                          <Square className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {filteredJobs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No sync jobs found for the selected filters
            </div>
          )}
        </CardContent>
      </Card>

      {/* Failed Jobs Alert */}
      {syncJobs.some(job => job.status === 'failed') && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            There are {syncJobs.filter(job => job.status === 'failed').length} failed sync jobs that may need attention.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );

  const renderSyncHistory = () => {
    // Mock historical data for charts
    const timelineData = [
      { date: '2025-10-26', successful: 45, failed: 3 },
      { date: '2025-10-27', successful: 52, failed: 1 },
      { date: '2025-10-28', successful: 48, failed: 2 },
      { date: '2025-10-29', successful: 55, failed: 0 },
      { date: '2025-10-30', successful: 42, failed: 4 },
      { date: '2025-10-31', successful: 50, failed: 1 },
      { date: '2025-11-01', successful: 38, failed: 2 }
    ];

    const performanceData = syncHealth.map(health => ({
      platform: health.display_name.split(' ')[0],
      avgTime: health.avg_sync_time_seconds,
      successRate: health.total_jobs > 0 ? ((health.total_jobs - health.failed_jobs) / health.total_jobs) * 100 : 100
    }));

    return (
      <div className="space-y-6">
        {/* Timeline Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Sync Performance Timeline</CardTitle>
            <CardDescription>Daily sync job success/failure rates</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="successful" stroke="#22c55e" strokeWidth={2} name="Successful" />
                <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={2} name="Failed" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Platform Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
            <CardDescription>Average sync time and success rates by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Bar yAxisId="left" dataKey="avgTime" fill="#3b82f6" name="Avg Time (s)" />
                <Line yAxisId="right" type="monotone" dataKey="successRate" stroke="#22c55e" strokeWidth={2} name="Success Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sync Monitor</h2>
          <p className="text-muted-foreground">
            Monitor and manage data synchronization across all external analytics platforms
          </p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Status
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="active">Active Syncs</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {renderSyncHealthOverview()}
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          {renderActiveSyncs()}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {renderSyncHistory()}
        </TabsContent>
      </Tabs>
    </div>
  );
}