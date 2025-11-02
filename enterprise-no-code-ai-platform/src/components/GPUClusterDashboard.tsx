import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Activity,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Play,
  Pause,
  Square,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Settings,
  Plus,
  Filter,
  Download,
  RefreshCw,
} from 'lucide-react';

// Types for the dashboard data
interface GPUJob {
  id: string;
  name: string;
  userId: string;
  projectId: string;
  status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  priority: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  resources: {
    gpus: number;
    gpuMemory: number;
    cpuCores: number;
    ram: number;
    gpuType: string;
  };
  dockerImage: string;
  command: string;
  nodeIds?: string[];
  estimatedDuration?: number;
  actualDuration?: number;
}

interface GPUNode {
  id: string;
  name: string;
  ip: string;
  gpuType: string;
  gpuCount: number;
  totalMemory: number;
  availableMemory: number;
  cpuCores: number;
  totalRam: number;
  availableRam: number;
  status: 'healthy' | 'warning' | 'error' | 'offline';
  utilization: {
    gpuUsage: number;
    memoryUsage: number;
    temperature: number;
    powerConsumption: number;
    throughput: number;
  };
  jobs: string[];
  lastHeartbeat: string;
  networkBandwidth: number;
}

interface ClusterMetrics {
  totalNodes: number;
  activeNodes: number;
  totalGPUs: number;
  availableGPUs: number;
  utilizationPercent: number;
  queueLength: number;
  completedJobs: number;
  failedJobs: number;
  averageWaitTime: number;
  averageExecutionTime: number;
  costPerHour: number;
}

interface ScalingRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: string;
  threshold: number;
  action: string;
  maxNodes: number;
  minNodes: number;
}

const GPUClusterDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [jobs, setJobs] = useState<GPUJob[]>([]);
  const [nodes, setNodes] = useState<GPUNode[]>([]);
  const [metrics, setMetrics] = useState<ClusterMetrics | null>(null);
  const [scalingRules, setScalingRules] = useState<ScalingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<GPUJob | null>(null);
  const [jobLogs, setJobLogs] = useState<any[]>([]);
  const [showNewJobDialog, setShowNewJobDialog] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  // New job form state
  const [newJob, setNewJob] = useState({
    name: '',
    userId: 'current-user',
    projectId: 'default-project',
    priority: 1,
    resources: {
      gpus: 1,
      gpuMemory: 8,
      cpuCores: 4,
      ram: 16,
      gpuType: 'any',
    },
    dockerImage: 'pytorch/pytorch:latest',
    command: 'python train.py',
    estimatedDuration: 3600,
  });

  useEffect(() => {
    loadDashboardData();
    
    // Set up auto-refresh
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    setRefreshInterval(interval);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      // In a real implementation, these would be API calls
      setJobs(mockJobs);
      setNodes(mockNodes);
      setMetrics(mockMetrics);
      setScalingRules(mockScalingRules);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'pending':
      case 'queued':
        return 'text-yellow-600 bg-yellow-100';
      case 'completed':
        return 'text-blue-600 bg-blue-100';
      case 'failed':
      case 'error':
      case 'offline':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
      case 'healthy':
        return <Activity className="h-3 w-3" />;
      case 'pending':
      case 'queued':
        return <Clock className="h-3 w-3" />;
      case 'completed':
        return <CheckCircle className="h-3 w-3" />;
      case 'failed':
      case 'error':
      case 'offline':
        return <AlertTriangle className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  const handleCancelJob = async (jobId: string) => {
    // Implementation would call API to cancel job
    console.log('Cancelling job:', jobId);
  };

  const handleViewJobLogs = async (job: GPUJob) => {
    setSelectedJob(job);
    // Implementation would fetch actual job logs
    setJobLogs([
      { timestamp: new Date().toISOString(), level: 'info', message: 'Job started successfully' },
      { timestamp: new Date().toISOString(), level: 'info', message: 'Loading training data...' },
    ]);
  };

  const handleSubmitNewJob = async () => {
    // Implementation would submit new job
    console.log('Submitting new job:', newJob);
    setShowNewJobDialog(false);
    // Reset form
    setNewJob({
      name: '',
      userId: 'current-user',
      projectId: 'default-project',
      priority: 1,
      resources: {
        gpus: 1,
        gpuMemory: 8,
        cpuCores: 4,
        ram: 16,
        gpuType: 'any',
      },
      dockerImage: 'pytorch/pytorch:latest',
      command: 'python train.py',
      estimatedDuration: 3600,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading GPU cluster data...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">GPU Cluster Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage your distributed training infrastructure
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={loadDashboardData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={showNewJobDialog} onOpenChange={setShowNewJobDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Submit Job
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Submit New Training Job</DialogTitle>
                <DialogDescription>
                  Configure and submit a new distributed training job to the cluster
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="jobName">Job Name</Label>
                    <Input
                      id="jobName"
                      value={newJob.name}
                      onChange={(e) => setNewJob({ ...newJob, name: e.target.value })}
                      placeholder="training-job-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={newJob.priority.toString()}
                      onValueChange={(value) => setNewJob({ ...newJob, priority: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Low</SelectItem>
                        <SelectItem value="2">Normal</SelectItem>
                        <SelectItem value="3">High</SelectItem>
                        <SelectItem value="4">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="gpus">GPUs</Label>
                    <Input
                      id="gpus"
                      type="number"
                      value={newJob.resources.gpus}
                      onChange={(e) => setNewJob({
                        ...newJob,
                        resources: { ...newJob.resources, gpus: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="gpuMemory">GPU Memory (GB)</Label>
                    <Input
                      id="gpuMemory"
                      type="number"
                      value={newJob.resources.gpuMemory}
                      onChange={(e) => setNewJob({
                        ...newJob,
                        resources: { ...newJob.resources, gpuMemory: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="cpuCores">CPU Cores</Label>
                    <Input
                      id="cpuCores"
                      type="number"
                      value={newJob.resources.cpuCores}
                      onChange={(e) => setNewJob({
                        ...newJob,
                        resources: { ...newJob.resources, cpuCores: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="ram">RAM (GB)</Label>
                    <Input
                      id="ram"
                      type="number"
                      value={newJob.resources.ram}
                      onChange={(e) => setNewJob({
                        ...newJob,
                        resources: { ...newJob.resources, ram: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="gpuType">GPU Type</Label>
                    <Select
                      value={newJob.resources.gpuType}
                      onValueChange={(value) => setNewJob({
                        ...newJob,
                        resources: { ...newJob.resources, gpuType: value }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any</SelectItem>
                        <SelectItem value="V100">V100</SelectItem>
                        <SelectItem value="A100">A100</SelectItem>
                        <SelectItem value="RTX4090">RTX 4090</SelectItem>
                        <SelectItem value="H100">H100</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="estimatedDuration">Estimated Duration (seconds)</Label>
                    <Input
                      id="estimatedDuration"
                      type="number"
                      value={newJob.estimatedDuration}
                      onChange={(e) => setNewJob({ ...newJob, estimatedDuration: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="dockerImage">Docker Image</Label>
                  <Input
                    id="dockerImage"
                    value={newJob.dockerImage}
                    onChange={(e) => setNewJob({ ...newJob, dockerImage: e.target.value })}
                    placeholder="pytorch/pytorch:latest"
                  />
                </div>
                <div>
                  <Label htmlFor="command">Command</Label>
                  <Textarea
                    id="command"
                    value={newJob.command}
                    onChange={(e) => setNewJob({ ...newJob, command: e.target.value })}
                    placeholder="python train.py --epochs 100 --batch-size 32"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowNewJobDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSubmitNewJob}>
                  Submit Job
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="nodes">Nodes</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="scaling">Auto Scaling</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Overview Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Nodes</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.activeNodes}/{metrics?.totalNodes}
                </div>
                <p className="text-xs text-muted-foreground">
                  {((metrics?.activeNodes || 0) / (metrics?.totalNodes || 1) * 100).toFixed(1)}% uptime
                </p>
                <Progress value={(metrics?.activeNodes || 0) / (metrics?.totalNodes || 1) * 100} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">GPU Utilization</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.utilizationPercent.toFixed(1)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.availableGPUs}/{metrics?.totalGPUs} GPUs available
                </p>
                <Progress value={metrics?.utilizationPercent || 0} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Queue Length</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {metrics?.queueLength}
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.averageWaitTime.toFixed(1)}m avg wait time
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Hourly Cost</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${metrics?.costPerHour.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.completedJobs} completed jobs
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Alerts */}
          {(metrics?.utilizationPercent || 0) > 90 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>High Utilization Alert</AlertTitle>
              <AlertDescription>
                Cluster utilization is above 90%. Consider scaling up or optimizing workloads.
              </AlertDescription>
            </Alert>
          )}

          {(metrics?.queueLength || 0) > 10 && (
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertTitle>Queue Congestion</AlertTitle>
              <AlertDescription>
                Job queue is getting long ({metrics?.queueLength} jobs). Auto-scaling may trigger soon.
              </AlertDescription>
            </Alert>
          )}

          {/* Recent Jobs */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Jobs</CardTitle>
              <CardDescription>Latest training jobs in the cluster</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Resources</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.slice(0, 5).map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{job.name}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1 capitalize">{job.status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {job.resources.gpus} GPU{job.resources.gpus > 1 ? 's' : ''}, {job.resources.gpuMemory}GB
                      </TableCell>
                      <TableCell>
                        {job.startedAt ? (
                          <span>
                            {job.completedAt 
                              ? `${((new Date(job.completedAt).getTime() - new Date(job.startedAt).getTime()) / 60000).toFixed(1)}m`
                              : 'Running...'
                            }
                          </span>
                        ) : (
                          'Pending'
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewJobLogs(job)}
                          >
                            Logs
                          </Button>
                          {job.status === 'running' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancelJob(job.id)}
                            >
                              <Square className="h-3 w-3" />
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

        <TabsContent value="jobs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Job Queue</CardTitle>
              <CardDescription>Manage and monitor all training jobs</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job Name</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Resources</TableHead>
                    <TableHead>Queue Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-medium">{job.name}</TableCell>
                      <TableCell>{job.userId}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1 capitalize">{job.status}</span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={job.priority >= 3 ? 'destructive' : 'secondary'}>
                          {job.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{job.resources.gpus} GPU{job.resources.gpus > 1 ? 's' : ''}</div>
                          <div className="text-muted-foreground">{job.resources.gpuType}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(job.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewJobLogs(job)}
                          >
                            View
                          </Button>
                          {(job.status === 'running' || job.status === 'pending') && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancelJob(job.id)}
                            >
                              <Trash2 className="h-3 w-3" />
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

        <TabsContent value="nodes" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {nodes.map((node) => (
              <Card key={node.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{node.name}</CardTitle>
                    <Badge className={getStatusColor(node.status)}>
                      {getStatusIcon(node.status)}
                      <span className="ml-1 capitalize">{node.status}</span>
                    </Badge>
                  </div>
                  <CardDescription>
                    {node.gpuType} • {node.gpuCount} GPUs • {node.ip}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>GPU Usage</span>
                      <span>{node.utilization.gpuUsage.toFixed(1)}%</span>
                    </div>
                    <Progress value={node.utilization.gpuUsage} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Memory Usage</span>
                      <span>{((1 - node.availableMemory / node.totalMemory) * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={(1 - node.availableMemory / node.totalMemory) * 100} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center space-x-1">
                        <MemoryStick className="h-3 w-3" />
                        <span>RAM</span>
                      </div>
                      <div className="font-medium">
                        {(node.totalRam - node.availableRam).toFixed(0)}/{node.totalRam}GB
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center space-x-1">
                        <Network className="h-3 w-3" />
                        <span>Network</span>
                      </div>
                      <div className="font-medium">{node.networkBandwidth} Gbps</div>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <div>Temperature: {node.utilization.temperature.toFixed(1)}°C</div>
                    <div>Power: {node.utilization.powerConsumption.toFixed(0)}W</div>
                    <div>Jobs: {node.jobs.length}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Average Wait Time</span>
                    <span>{metrics?.averageWaitTime.toFixed(1)} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Execution Time</span>
                    <span>{metrics?.averageExecutionTime.toFixed(1)} minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Completed Jobs</span>
                    <span>{metrics?.completedJobs}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Failed Jobs</span>
                    <span>{metrics?.failedJobs}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Total GPU Capacity</span>
                      <span>{metrics?.totalGPUs} GPUs</span>
                    </div>
                    <Progress value={(metrics?.availableGPUs || 0) / (metrics?.totalGPUs || 1) * 100} />
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Node Availability</span>
                      <span>{metrics?.activeNodes}/{metrics?.totalNodes} nodes</span>
                    </div>
                    <Progress value={(metrics?.activeNodes || 0) / (metrics?.totalNodes || 1) * 100} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scaling" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Auto Scaling Rules</CardTitle>
              <CardDescription>
                Configure automatic cluster scaling based on workload
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Enabled</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scalingRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell className="font-medium">{rule.name}</TableCell>
                      <TableCell>{rule.trigger.replace('_', ' ')}</TableCell>
                      <TableCell>{rule.threshold}%</TableCell>
                      <TableCell>
                        <Badge variant={rule.action === 'scale_up' ? 'default' : 'secondary'}>
                          {rule.action.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={rule.enabled ? 'default' : 'outline'}>
                          {rule.enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          <Settings className="h-3 w-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Job Logs Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Job Logs: {selectedJob?.name}</DialogTitle>
            <DialogDescription>
              Real-time logs for job {selectedJob?.id}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {jobLogs.map((log, index) => (
                <div key={index} className="text-sm">
                  <span className="text-muted-foreground">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>{' '}
                  <Badge variant={
                    log.level === 'error' ? 'destructive' :
                    log.level === 'warning' ? 'secondary' :
                    'outline'
                  }>
                    {log.level.toUpperCase()}
                  </Badge>{' '}
                  <span className="font-mono">{log.message}</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Mock data for development
const mockMetrics: ClusterMetrics = {
  totalNodes: 12,
  activeNodes: 10,
  totalGPUs: 80,
  availableGPUs: 32,
  utilizationPercent: 68.5,
  queueLength: 7,
  completedJobs: 1247,
  failedJobs: 23,
  averageWaitTime: 12.3,
  averageExecutionTime: 45.7,
  costPerHour: 245.50,
};

const mockJobs: GPUJob[] = [
  {
    id: '1',
    name: 'bert-training-large',
    userId: 'alice',
    projectId: 'nlp-research',
    status: 'running',
    priority: 3,
    createdAt: '2024-01-15T10:30:00Z',
    startedAt: '2024-01-15T10:45:00Z',
    resources: {
      gpus: 8,
      gpuMemory: 320,
      cpuCores: 32,
      ram: 256,
      gpuType: 'A100',
    },
    dockerImage: 'pytorch/pytorch:latest',
    command: 'python train_bert.py --model bert-large --epochs 50',
    nodeIds: ['node-1', 'node-2'],
    estimatedDuration: 7200,
  },
  {
    id: '2',
    name: 'resnet50-training',
    userId: 'bob',
    projectId: 'computer-vision',
    status: 'queued',
    priority: 2,
    createdAt: '2024-01-15T11:00:00Z',
    resources: {
      gpus: 4,
      gpuMemory: 96,
      cpuCores: 16,
      ram: 128,
      gpuType: 'V100',
    },
    dockerImage: 'tensorflow/tensorflow:latest',
    command: 'python train_resnet.py --batch-size 256 --epochs 100',
    estimatedDuration: 3600,
  },
  {
    id: '3',
    name: 'gpt-fine-tuning',
    userId: 'charlie',
    projectId: 'llm-research',
    status: 'completed',
    priority: 4,
    createdAt: '2024-01-15T09:00:00Z',
    startedAt: '2024-01-15T09:15:00Z',
    completedAt: '2024-01-15T11:45:00Z',
    resources: {
      gpus: 4,
      gpuMemory: 160,
      cpuCores: 16,
      ram: 128,
      gpuType: 'A100',
    },
    dockerImage: 'pytorch/pytorch:latest',
    command: 'python fine_tune_gpt.py --model gpt-3.5 --dataset custom_data',
    estimatedDuration: 10800,
    actualDuration: 9000,
  },
];

const mockNodes: GPUNode[] = [
  {
    id: 'node-1',
    name: 'gpu-node-01',
    ip: '10.0.1.100',
    gpuType: 'A100',
    gpuCount: 8,
    totalMemory: 320000,
    availableMemory: 96000,
    cpuCores: 32,
    totalRam: 256,
    availableRam: 64,
    status: 'healthy',
    utilization: {
      gpuUsage: 85.2,
      memoryUsage: 70.1,
      temperature: 72.5,
      powerConsumption: 450,
      throughput: 19.5,
    },
    jobs: ['1'],
    lastHeartbeat: '2024-01-15T12:00:00Z',
    networkBandwidth: 25,
  },
  {
    id: 'node-2',
    name: 'gpu-node-02',
    ip: '10.0.1.101',
    gpuType: 'V100',
    gpuCount: 4,
    totalMemory: 128000,
    availableMemory: 128000,
    cpuCores: 16,
    totalRam: 128,
    availableRam: 128,
    status: 'healthy',
    utilization: {
      gpuUsage: 0,
      memoryUsage: 0,
      temperature: 45.2,
      powerConsumption: 180,
      throughput: 15.7,
    },
    jobs: [],
    lastHeartbeat: '2024-01-15T12:00:00Z',
    networkBandwidth: 25,
  },
  {
    id: 'node-3',
    name: 'gpu-node-03',
    ip: '10.0.1.102',
    gpuType: 'RTX4090',
    gpuCount: 4,
    totalMemory: 96000,
    availableMemory: 48000,
    cpuCores: 16,
    totalRam: 128,
    availableRam: 64,
    status: 'warning',
    utilization: {
      gpuUsage: 92.1,
      memoryUsage: 85.3,
      temperature: 78.9,
      powerConsumption: 520,
      throughput: 83.0,
    },
    jobs: ['4'],
    lastHeartbeat: '2024-01-15T11:58:00Z',
    networkBandwidth: 25,
  },
];

const mockScalingRules: ScalingRule[] = [
  {
    id: '1',
    name: 'Queue Length Scale Up',
    enabled: true,
    trigger: 'queue_length',
    threshold: 10,
    action: 'scale_up',
    maxNodes: 20,
    minNodes: 5,
  },
  {
    id: '2',
    name: 'High Utilization Scale Up',
    enabled: true,
    trigger: 'utilization',
    threshold: 80,
    action: 'scale_up',
    maxNodes: 20,
    minNodes: 5,
  },
  {
    id: '3',
    name: 'Low Utilization Scale Down',
    enabled: true,
    trigger: 'utilization',
    threshold: 20,
    action: 'scale_down',
    maxNodes: 20,
    minNodes: 5,
  },
];

export default GPUClusterDashboard;