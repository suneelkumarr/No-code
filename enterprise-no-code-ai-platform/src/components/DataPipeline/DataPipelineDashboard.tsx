/**
 * Data Pipeline Dashboard
 * Main dashboard component for managing data pipelines and ETL jobs
 */

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Play, 
  Pause, 
  Settings, 
  Plus, 
  Filter, 
  Search, 
  Download,
  Upload,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  BarChart3,
  Zap,
  Database,
  Activity,
  RefreshCw,
  Eye,
  Copy,
  Trash2,
  MoreHorizontal
} from 'lucide-react';

interface Pipeline {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active' | 'paused' | 'failed';
  type: 'batch' | 'realtime' | 'incremental';
  executionCount: number;
  successRate: number;
  avgExecutionTime: number;
  lastExecution: string;
  nextExecution?: string;
  dataQualityScore: number;
  teamName: string;
  createdBy: string;
  tags: string[];
}

interface PipelineMetrics {
  totalPipelines: number;
  activePipelines: number;
  successfulExecutions: number;
  failedExecutions: number;
  avgExecutionTime: number;
  totalRecordsProcessed: number;
  dataQualityScore: number;
}

interface Execution {
  id: string;
  pipelineId: string;
  pipelineName: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt?: string;
  executionTime: number;
  recordsProcessed: number;
  recordsFailed: number;
  progress: number;
  currentStep?: string;
}

const DataPipelineDashboard: React.FC = () => {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [metrics, setMetrics] = useState<PipelineMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pipelines');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    // In a real implementation, this would fetch data from the backend
    setTimeout(() => {
      setPipelines([
        {
          id: '1',
          name: 'Customer Data ETL',
          description: 'Daily ETL process for customer data from CRM to data warehouse',
          status: 'active',
          type: 'batch',
          executionCount: 156,
          successRate: 98.7,
          avgExecutionTime: 1200000,
          lastExecution: '2025-11-01T08:00:00Z',
          nextExecution: '2025-11-02T08:00:00Z',
          dataQualityScore: 96.5,
          teamName: 'Data Engineering',
          createdBy: 'john.doe@company.com',
          tags: ['customer', 'daily', 'critical']
        },
        {
          id: '2',
          name: 'Real-time Analytics Stream',
          description: 'Real-time processing of user events for analytics dashboard',
          status: 'active',
          type: 'realtime',
          executionCount: 2847,
          successRate: 99.2,
          avgExecutionTime: 5000,
          lastExecution: '2025-11-01T20:41:00Z',
          dataQualityScore: 94.8,
          teamName: 'Analytics',
          createdBy: 'jane.smith@company.com',
          tags: ['realtime', 'events', 'analytics']
        },
        {
          id: '3',
          name: 'Product Catalog Sync',
          description: 'Incremental sync of product catalog from external API',
          status: 'paused',
          type: 'incremental',
          executionCount: 23,
          successRate: 95.7,
          avgExecutionTime: 45000,
          lastExecution: '2025-10-31T14:30:00Z',
          dataQualityScore: 92.3,
          teamName: 'Product',
          createdBy: 'mike.johnson@company.com',
          tags: ['catalog', 'incremental', 'api']
        },
        {
          id: '4',
          name: 'Financial Reports Generation',
          description: 'Monthly financial reports generation and validation',
          status: 'failed',
          type: 'batch',
          executionCount: 12,
          successRate: 83.3,
          avgExecutionTime: 3600000,
          lastExecution: '2025-10-31T02:00:00Z',
          dataQualityScore: 88.1,
          teamName: 'Finance',
          createdBy: 'sarah.wilson@company.com',
          tags: ['financial', 'monthly', 'reports']
        }
      ]);

      setExecutions([
        {
          id: 'exec-1',
          pipelineId: '1',
          pipelineName: 'Customer Data ETL',
          status: 'running',
          startedAt: '2025-11-01T20:40:00Z',
          executionTime: 0,
          recordsProcessed: 12500,
          recordsFailed: 45,
          progress: 65,
          currentStep: 'Data Transformation'
        },
        {
          id: 'exec-2',
          pipelineId: '2',
          pipelineName: 'Real-time Analytics Stream',
          status: 'completed',
          startedAt: '2025-11-01T20:35:00Z',
          completedAt: '2025-11-01T20:35:05Z',
          executionTime: 5000,
          recordsProcessed: 2847,
          recordsFailed: 0,
          progress: 100
        },
        {
          id: 'exec-3',
          pipelineId: '4',
          pipelineName: 'Financial Reports Generation',
          status: 'failed',
          startedAt: '2025-10-31T02:00:00Z',
          completedAt: '2025-10-31T02:15:00Z',
          executionTime: 900000,
          recordsProcessed: 0,
          recordsFailed: 0,
          progress: 0
        }
      ]);

      setMetrics({
        totalPipelines: 4,
        activePipelines: 2,
        successfulExecutions: 189,
        failedExecutions: 12,
        avgExecutionTime: 485000,
        totalRecordsProcessed: 2847592,
        dataQualityScore: 93.2
      });

      setLoading(false);
    }, 1000);
  }, []);

  const filteredPipelines = pipelines.filter(pipeline => {
    const matchesSearch = pipeline.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pipeline.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pipeline.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || pipeline.status === statusFilter;
    const matchesType = typeFilter === 'all' || pipeline.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'draft':
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getExecutionStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Activity className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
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

  const handleExecutePipeline = (pipelineId: string) => {
    // Implementation would call the backend API
    console.log('Executing pipeline:', pipelineId);
  };

  const handlePausePipeline = (pipelineId: string) => {
    // Implementation would call the backend API
    console.log('Pausing pipeline:', pipelineId);
  };

  const handleResumePipeline = (pipelineId: string) => {
    // Implementation would call the backend API
    console.log('Resuming pipeline:', pipelineId);
  };

  const handleDeletePipeline = (pipelineId: string) => {
    // Implementation would call the backend API
    console.log('Deleting pipeline:', pipelineId);
  };

  const handleClonePipeline = (pipelineId: string) => {
    // Implementation would call the backend API
    console.log('Cloning pipeline:', pipelineId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading data pipelines...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Pipeline Dashboard</h1>
          <p className="text-muted-foreground">
            Manage and monitor your ETL pipelines and data processing workflows
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Pipeline
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pipelines</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.totalPipelines}</div>
              <p className="text-xs text-muted-foreground">
                {metrics.activePipelines} active
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {((metrics.successfulExecutions / (metrics.successfulExecutions + metrics.failedExecutions)) * 100).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                {metrics.successfulExecutions} successful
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
                {formatDuration(metrics.avgExecutionTime)}
              </div>
              <p className="text-xs text-muted-foreground">
                Across all pipelines
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Data Quality Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.dataQualityScore.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Overall quality rating
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pipelines">Pipelines</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="pipelines" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search pipelines..."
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="batch">Batch</SelectItem>
                <SelectItem value="realtime">Real-time</SelectItem>
                <SelectItem value="incremental">Incremental</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Pipelines Table */}
          <Card>
            <CardHeader>
              <CardTitle>Pipelines</CardTitle>
              <CardDescription>
                Manage your data pipelines and their configurations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Success Rate</TableHead>
                    <TableHead>Avg Execution</TableHead>
                    <TableHead>Data Quality</TableHead>
                    <TableHead>Last Execution</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPipelines.map((pipeline) => (
                    <TableRow key={pipeline.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{pipeline.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {pipeline.description}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {pipeline.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(pipeline.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(pipeline.status)}
                            <span className="capitalize">{pipeline.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {pipeline.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium">
                            {pipeline.successRate.toFixed(1)}%
                          </div>
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                pipeline.successRate >= 95 ? 'bg-green-500' :
                                pipeline.successRate >= 85 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${pipeline.successRate}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDuration(pipeline.avgExecutionTime)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="text-sm font-medium">
                            {pipeline.dataQualityScore.toFixed(1)}%
                          </div>
                          {pipeline.dataQualityScore < 90 && (
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(pipeline.lastExecution).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleExecutePipeline(pipeline.id)}>
                              <Play className="mr-2 h-4 w-4" />
                              Execute
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Settings className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleClonePipeline(pipeline.id)}>
                              <Copy className="mr-2 h-4 w-4" />
                              Clone
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeletePipeline(pipeline.id)}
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
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="executions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Executions</CardTitle>
              <CardDescription>
                Monitor pipeline execution history and status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pipeline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Records Processed</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Current Step</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {executions.map((execution) => (
                    <TableRow key={execution.id}>
                      <TableCell className="font-medium">
                        {execution.pipelineName}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getExecutionStatusIcon(execution.status)}
                          <span className="capitalize">{execution.status}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {new Date(execution.startedAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-sm">
                        {execution.completedAt 
                          ? formatDuration(execution.executionTime)
                          : 'Running...'
                        }
                      </TableCell>
                      <TableCell className="text-sm">
                        {execution.recordsProcessed.toLocaleString()}
                        {execution.recordsFailed > 0 && (
                          <span className="text-red-600 ml-2">
                            ({execution.recordsFailed} failed)
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                execution.status === 'completed' ? 'bg-green-500' :
                                execution.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                              }`}
                              style={{ width: `${execution.progress}%` }}
                            />
                          </div>
                          <span className="text-sm">{execution.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {execution.currentStep || '-'}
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
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>
                  Real-time performance monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">CPU Usage</span>
                    <span className="text-sm font-medium">45%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }} />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Memory Usage</span>
                    <span className="text-sm font-medium">62%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '62%' }} />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Active Pipelines</span>
                    <span className="text-sm font-medium">2/4</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '50%' }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Alerts</CardTitle>
                <CardDescription>
                  System alerts and notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Pipeline Failed</div>
                      <div className="text-xs text-muted-foreground">
                        Financial Reports Generation failed
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      2 hours ago
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Data Quality Warning</div>
                      <div className="text-xs text-muted-foreground">
                        Product Catalog Sync data quality below threshold
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      6 hours ago
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 border rounded-lg">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">Pipeline Completed</div>
                      <div className="text-xs text-muted-foreground">
                        Customer Data ETL completed successfully
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      12 hours ago
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Execution Trends</CardTitle>
                <CardDescription>
                  Pipeline execution trends over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  [Chart would be implemented here]
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>
                  Best performing pipelines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Real-time Analytics</span>
                    <Badge variant="outline">99.2%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Customer Data ETL</span>
                    <Badge variant="outline">98.7%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Product Catalog</span>
                    <Badge variant="outline">95.7%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Pipeline Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Pipeline</DialogTitle>
            <DialogDescription>
              Create a new data pipeline with custom configuration
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Pipeline Name</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                  placeholder="Enter pipeline name"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Type</label>
                <Select>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="batch">Batch</SelectItem>
                    <SelectItem value="realtime">Real-time</SelectItem>
                    <SelectItem value="incremental">Incremental</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea
                className="w-full mt-1 px-3 py-2 border border-input bg-background rounded-md text-sm"
                rows={3}
                placeholder="Describe the purpose of this pipeline"
              />
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Pipeline
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataPipelineDashboard;