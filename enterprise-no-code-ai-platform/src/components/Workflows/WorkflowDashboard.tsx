import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  Square, 
  Pause, 
  Settings, 
  Copy, 
  Trash2, 
  BarChart3, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Users,
  Calendar,
  Search,
  Filter,
  Download,
  Upload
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
import { Workflow } from './WorkflowBuilder';

export interface WorkflowDashboardProps {
  workflow: Workflow;
  onWorkflowUpdate: (updates: Partial<Workflow>) => void;
  className?: string;
}

export const WorkflowDashboard: React.FC<WorkflowDashboardProps> = ({
  workflow,
  onWorkflowUpdate,
  className
}) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Calculate workflow statistics
  const stats = {
    nodesCount: workflow.nodes.length,
    connectionsCount: workflow.connections.length,
    executionsCount: workflow.total_executions,
    successRate: workflow.success_rate,
    avgDuration: workflow.average_duration,
    lastExecution: workflow.updated_at
  };

  const handleStatusChange = (newStatus: Workflow['status']) => {
    onWorkflowUpdate({ status: newStatus });
  };

  const handleExecute = async () => {
    if (isExecuting) return;
    
    setIsExecuting(true);
    try {
      // Execute workflow logic here
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate execution
    } finally {
      setIsExecuting(false);
    }
  };

  const handleTogglePublish = () => {
    onWorkflowUpdate({
      is_published: !workflow.is_published,
      published_at: !workflow.is_published ? new Date().toISOString() : undefined,
      published_by: !workflow.is_published ? 'current-user-id' : undefined
    });
  };

  const exportWorkflow = () => {
    const workflowData = {
      ...workflow,
      exported_at: new Date().toISOString(),
      version: workflow.version + 1
    };
    
    const blob = new Blob([JSON.stringify(workflowData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflow.name.replace(/\s+/g, '_')}_workflow.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const duplicateWorkflow = () => {
    // Implementation would create a copy of the workflow
    console.log('Duplicate workflow:', workflow.id);
  };

  const deleteWorkflow = () => {
    // Implementation would delete the workflow
    console.log('Delete workflow:', workflow.id);
  };

  const getStatusColor = (status: Workflow['status']) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'draft': return 'bg-gray-500';
      case 'published': return 'bg-blue-500';
      case 'archived': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: Workflow['status']) => {
    switch (status) {
      case 'active': return <Play className="h-4 w-4" />;
      case 'paused': return <Pause className="h-4 w-4" />;
      case 'draft': return <Settings className="h-4 w-4" />;
      case 'published': return <CheckCircle className="h-4 w-4" />;
      case 'archived': return <XCircle className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <div className={cn("space-y-6 p-4", className)}>
      {/* Workflow Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">{workflow.name}</CardTitle>
              <p className="text-sm text-gray-600 mt-1">{workflow.description}</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className={cn("flex items-center space-x-1 px-2 py-1 rounded-full text-white text-xs", getStatusColor(workflow.status))}>
                {getStatusIcon(workflow.status)}
                <span>{workflow.status}</span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleExecute} disabled={isExecuting}>
                    <Play className="h-4 w-4 mr-2" />
                    {isExecuting ? 'Executing...' : 'Execute'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleTogglePublish}>
                    {workflow.is_published ? <Square className="h-4 w-4 mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                    {workflow.is_published ? 'Unpublish' : 'Publish'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={duplicateWorkflow}>
                    <Copy className="h-4 w-4 mr-2" />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportWorkflow}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={deleteWorkflow} className="text-red-600">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="triggers">Triggers</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <BarChart3 className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Nodes</p>
                        <p className="text-xl font-semibold">{stats.nodesCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Success Rate</p>
                        <p className="text-xl font-semibold">{Math.round(stats.successRate * 100)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Clock className="h-4 w-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Avg Duration</p>
                        <p className="text-xl font-semibold">{Math.round(stats.avgDuration)}s</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Play className="h-4 w-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Executions</p>
                        <p className="text-xl font-semibold">{stats.executionsCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Workflow Structure */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Workflow Structure</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Nodes</span>
                      <Badge variant="outline">{stats.nodesCount}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Connections</span>
                      <Badge variant="outline">{stats.connectionsCount}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Active Triggers</span>
                      <Badge variant="outline">{workflow.triggers?.filter(t => t.is_active).length || 0}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm">Workflow updated</p>
                        <p className="text-xs text-gray-500">
                          {new Date(workflow.updated_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm">Version {workflow.version} created</p>
                        <p className="text-xs text-gray-500">
                          {new Date(workflow.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {workflow.published_at && (
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm">Workflow published</p>
                          <p className="text-xs text-gray-500">
                            {new Date(workflow.published_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              {/* Basic Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="workflow-name">Name</Label>
                      <Input
                        id="workflow-name"
                        value={workflow.name}
                        onChange={(e) => onWorkflowUpdate({ name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="workflow-status">Status</Label>
                      <Select value={workflow.status} onValueChange={handleStatusChange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="paused">Paused</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="workflow-description">Description</Label>
                    <Input
                      id="workflow-description"
                      value={workflow.description}
                      onChange={(e) => onWorkflowUpdate({ description: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="max-concurrent">Max Concurrent Executions</Label>
                      <Input
                        id="max-concurrent"
                        type="number"
                        value={workflow.max_concurrent_executions}
                        onChange={(e) => onWorkflowUpdate({ max_concurrent_executions: parseInt(e.target.value) || 1 })}
                        min={1}
                        max={100}
                      />
                    </div>
                    <div>
                      <Label htmlFor="timeout">Timeout (seconds)</Label>
                      <Input
                        id="timeout"
                        type="number"
                        value={workflow.timeout_seconds}
                        onChange={(e) => onWorkflowUpdate({ timeout_seconds: parseInt(e.target.value) || 3600 })}
                        min={60}
                        max={86400}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Retry Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Retry Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="retry-count">Default Retry Count</Label>
                      <Input
                        id="retry-count"
                        type="number"
                        value={workflow.retry_count}
                        onChange={(e) => onWorkflowUpdate({ retry_count: parseInt(e.target.value) || 0 })}
                        min={0}
                        max={10}
                      />
                    </div>
                    <div>
                      <Label htmlFor="retry-delay">Retry Delay (seconds)</Label>
                      <Input
                        id="retry-delay"
                        type="number"
                        value={workflow.retry_delay_seconds}
                        onChange={(e) => onWorkflowUpdate({ retry_delay_seconds: parseInt(e.target.value) || 60 })}
                        min={0}
                        max={3600}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Webhook Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Webhook Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="webhook-enabled"
                      checked={workflow.webhook_enabled}
                      onChange={(e) => onWorkflowUpdate({ webhook_enabled: e.target.checked })}
                    />
                    <Label htmlFor="webhook-enabled">Enable webhook access</Label>
                  </div>
                  
                  {workflow.webhook_enabled && (
                    <div className="space-y-2">
                      <div>
                        <Label htmlFor="webhook-url">Webhook URL</Label>
                        <Input
                          id="webhook-url"
                          value={workflow.webhook_url || ''}
                          readOnly
                          className="font-mono text-sm"
                        />
                      </div>
                      <div>
                        <Label htmlFor="webhook-secret">Webhook Secret</Label>
                        <Input
                          id="webhook-secret"
                          value={workflow.webhook_secret || ''}
                          readOnly
                          className="font-mono text-sm"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="triggers" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Triggers</CardTitle>
                    <Button size="sm">Add Trigger</Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {workflow.triggers && workflow.triggers.length > 0 ? (
                    <div className="space-y-3">
                      {workflow.triggers.map((trigger, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <h4 className="font-medium">{trigger.name}</h4>
                            <p className="text-sm text-gray-600">{trigger.trigger_type}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={trigger.is_active ? "default" : "secondary"}>
                              {trigger.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            <Button variant="ghost" size="sm">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No triggers configured</p>
                      <p className="text-xs">Add triggers to start workflow execution</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Execution Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Last 7 days</span>
                        <span className="text-sm font-medium">+12%</span>
                      </div>
                      <Progress value={75} className="h-2" />
                      <p className="text-xs text-gray-600">
                        {stats.executionsCount} total executions
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Success Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">This month</span>
                        <span className="text-sm font-medium">{Math.round(stats.successRate * 100)}%</span>
                      </div>
                      <Progress value={stats.successRate * 100} className="h-2" />
                      <p className="text-xs text-gray-600">
                        Above average performance
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};