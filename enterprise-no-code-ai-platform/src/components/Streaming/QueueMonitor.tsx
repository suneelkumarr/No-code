import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Database, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw,
  BarChart3,
  TrendingUp,
  Zap
} from 'lucide-react';
import { RealTimeChart } from './RealTimeChart';

interface QueueStats {
  queue_id: string;
  queue_name: string;
  waiting_jobs: number;
  active_jobs: number;
  completed_jobs: number;
  failed_jobs: number;
  error_rate: number;
  average_processing_time: number;
  throughput: number;
  backlog_size: number;
  is_active: boolean;
  last_activity: string;
}

interface Job {
  id: string;
  name: string;
  status: 'waiting' | 'active' | 'completed' | 'failed' | 'delayed';
  progress: number;
  processing_time?: number;
  error_message?: string;
  created_at: string;
  processed_at?: string;
}

export const QueueMonitor: React.FC = () => {
  const [queues, setQueues] = useState<QueueStats[]>([]);
  const [selectedQueue, setSelectedQueue] = useState<string | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchQueues();
    startAutoRefresh();
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (selectedQueue) {
      fetchQueueJobs(selectedQueue);
    }
  }, [selectedQueue]);

  const startAutoRefresh = () => {
    intervalRef.current = setInterval(() => {
      fetchQueues();
      if (selectedQueue) {
        fetchQueueJobs(selectedQueue);
      }
    }, 3000);
  };

  const fetchQueues = async () => {
    try {
      const response = await fetch('/api/streaming/queues');
      const data = await response.json();
      setQueues(data);
    } catch (error) {
      console.error('Failed to fetch queue stats:', error);
    }
  };

  const fetchQueueJobs = async (queueId: string) => {
    try {
      const response = await fetch(`/api/streaming/queues/${queueId}/jobs`);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Failed to fetch queue jobs:', error);
    }
  };

  const handleQueueAction = async (queueId: string, action: 'pause' | 'resume' | 'clear') => {
    try {
      await fetch(`/api/streaming/queues/${queueId}/${action}`, {
        method: 'POST'
      });
      await fetchQueues();
    } catch (error) {
      console.error(`Failed to ${action} queue:`, error);
    }
  };

  const handleJobAction = async (jobId: string, action: 'retry' | 'remove' | 'promote') => {
    try {
      await fetch(`/api/streaming/jobs/${jobId}/${action}`, {
        method: 'POST'
      });
      if (selectedQueue) {
        await fetchQueueJobs(selectedQueue);
      }
    } catch (error) {
      console.error(`Failed to ${action} job:`, error);
    }
  };

  const getStatusColor = (errorRate: number) => {
    if (errorRate > 0.1) return 'text-red-600';
    if (errorRate > 0.05) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusIcon = (errorRate: number) => {
    if (errorRate > 0.1) return <AlertTriangle className="h-4 w-4 text-red-600" />;
    if (errorRate > 0.05) return <Clock className="h-4 w-4 text-yellow-600" />;
    return <CheckCircle className="h-4 w-4 text-green-600" />;
  };

  const getJobStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'waiting':
        return 'bg-gray-100 text-gray-800';
      case 'delayed':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const selectedQueueData = queues.find(q => q.queue_id === selectedQueue);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Message Queue Monitor</h2>
          <p className="text-muted-foreground">
            Monitor and manage message processing queues
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setRefreshing(true);
              fetchQueues();
              if (selectedQueue) fetchQueueJobs(selectedQueue);
              setTimeout(() => setRefreshing(false), 1000);
            }}
            disabled={refreshing}
          >
            <RotateCcw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {queues.map((queue) => (
          <Card 
            key={queue.queue_id} 
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedQueue === queue.queue_id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedQueue(queue.queue_id)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Database className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">{queue.queue_name}</CardTitle>
                    <CardDescription>ID: {queue.queue_id}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusIcon(queue.error_rate)}
                  <Badge variant={queue.is_active ? "default" : "secondary"}>
                    {queue.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Waiting Jobs</Label>
                  <div className="text-2xl font-bold">{queue.waiting_jobs.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Active Jobs</Label>
                  <div className="text-2xl font-bold text-blue-600">{queue.active_jobs.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Completed</Label>
                  <div className="text-2xl font-bold text-green-600">{queue.completed_jobs.toLocaleString()}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Failed</Label>
                  <div className={`text-2xl font-bold ${getStatusColor(queue.error_rate)}`}>
                    {queue.failed_jobs.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span>Error Rate</span>
                  <span className={getStatusColor(queue.error_rate)}>
                    {(queue.error_rate * 100).toFixed(2)}%
                  </span>
                </div>
                <Progress value={queue.error_rate * 100} className="h-2" />

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <Label className="text-xs text-muted-foreground">Avg Processing Time</Label>
                    <p className="font-medium">{queue.average_processing_time?.toFixed(0) || 0}ms</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Throughput</Label>
                    <p className="font-medium">{queue.throughput?.toFixed(1) || 0}/s</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Backlog Size</Label>
                    <p className="font-medium">{queue.backlog_size?.toLocaleString() || 0}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-xs text-muted-foreground">
                  Last activity: {new Date(queue.last_activity).toLocaleString()}
                </div>
                <div className="flex items-center space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQueueAction(queue.queue_id, queue.is_active ? 'pause' : 'resume');
                    }}
                  >
                    {queue.is_active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQueueAction(queue.queue_id, 'clear');
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedQueue && selectedQueueData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Queue Details: {selectedQueueData.queue_name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="jobs" className="space-y-4">
              <TabsList>
                <TabsTrigger value="jobs">Recent Jobs</TabsTrigger>
                <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
                <TabsTrigger value="configuration">Configuration</TabsTrigger>
              </TabsList>

              <TabsContent value="jobs" className="space-y-4">
                <div className="space-y-2">
                  {jobs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No jobs found for this queue
                    </div>
                  ) : (
                    jobs.map((job) => (
                      <Card key={job.id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Badge className={getJobStatusColor(job.status)}>
                              {job.status}
                            </Badge>
                            <div>
                              <p className="font-medium">{job.name}</p>
                              <p className="text-sm text-muted-foreground">
                                ID: {job.id} • Created: {new Date(job.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {job.progress !== undefined && (
                              <div className="text-sm text-muted-foreground">
                                {job.progress}%
                              </div>
                            )}
                            {job.status === 'failed' && (
                              <div className="flex items-center space-x-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleJobAction(job.id, 'retry')}
                                >
                                  Retry
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleJobAction(job.id, 'promote')}
                                >
                                  Promote
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {job.progress !== undefined && (
                          <div className="mt-2">
                            <Progress value={job.progress} className="h-2" />
                          </div>
                        )}
                        
                        {job.error_message && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                            {job.error_message}
                          </div>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="metrics">
                <RealTimeChart 
                  title="Queue Performance"
                  data={[
                    { label: 'Throughput', value: selectedQueueData.throughput },
                    { label: 'Processing Time', value: selectedQueueData.average_processing_time },
                    { label: 'Backlog', value: selectedQueueData.backlog_size }
                  ]}
                />
              </TabsContent>

              <TabsContent value="configuration">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-xs text-muted-foreground">Queue ID</Label>
                    <p className="font-mono text-xs">{selectedQueueData.queue_id}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Is Active</Label>
                    <p className="font-medium">{selectedQueueData.is_active ? 'Yes' : 'No'}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Total Processed</Label>
                    <p className="font-medium">
                      {(selectedQueueData.completed_jobs + selectedQueueData.failed_jobs).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Success Rate</Label>
                    <p className="font-medium">
                      {(
                        selectedQueueData.completed_jobs / 
                        (selectedQueueData.completed_jobs + selectedQueueData.failed_jobs) * 100
                      ).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Import missing Label component
import { Label } from '../ui/label';

export default QueueMonitor;