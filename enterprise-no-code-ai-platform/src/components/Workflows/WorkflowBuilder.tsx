import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Save, 
  Play, 
  Square, 
  Settings, 
  Download, 
  Upload,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { WorkflowCanvas } from './WorkflowCanvas';
import { NodePanel } from './NodePanel';
import { NodePropertiesPanel } from './NodePropertiesPanel';
import { WorkflowTemplates } from './WorkflowTemplates';
import { WorkflowDashboard } from './WorkflowDashboard';
import { ExecutionMonitoring } from './ExecutionMonitoring';
import { WorkflowAnalytics } from './WorkflowAnalytics';
import { cn } from '@/lib/utils';

export interface WorkflowNode {
  id: string;
  name: string;
  node_type: string;
  category: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  config: any;
  input_schema?: any;
  output_schema?: any;
  timeout_seconds: number;
  retry_count: number;
  retry_delay_seconds: number;
  conditions?: any;
  error_handling: any;
  styles?: any;
  is_active: boolean;
  order_index: number;
}

export interface WorkflowConnection {
  id: string;
  source_node_id: string;
  target_node_id: string;
  connection_type: string;
  condition_expression?: string;
  label?: string;
  styles?: any;
  curved: boolean;
  data_mapping?: any;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  version: number;
  status: 'draft' | 'published' | 'active' | 'paused' | 'archived';
  team_id: string;
  project_id?: string;
  created_by: string;
  updated_by?: string;
  tags: string[];
  settings: any;
  variables: any;
  max_concurrent_executions: number;
  timeout_seconds: number;
  retry_count: number;
  retry_delay_seconds: number;
  total_executions: number;
  success_rate: number;
  average_duration: number;
  is_published: boolean;
  published_at?: string;
  published_by?: string;
  webhook_enabled: boolean;
  webhook_secret?: string;
  webhook_url?: string;
  is_template: boolean;
  is_public: boolean;
  template_category?: string;
  template_description?: string;
  created_at: string;
  updated_at: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  triggers: any[];
}

export interface WorkflowBuilderProps {
  workflowId?: string;
  onSave?: (workflow: Workflow) => void;
  onExecute?: (workflowId: string) => void;
  className?: string;
}

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  workflowId,
  onSave,
  onExecute,
  className
}) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);
  
  // State management
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'execute'>('edit');
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  
  // Active tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // Load workflow on mount
  useEffect(() => {
    if (workflowId) {
      loadWorkflow(workflowId);
    } else {
      // Create new workflow
      createNewWorkflow();
    }
  }, [workflowId]);

  // Auto-save functionality
  useEffect(() => {
    if (isDirty && workflow) {
      const timeoutId = setTimeout(() => {
        saveWorkflow();
      }, 2000); // Auto-save after 2 seconds of inactivity

      return () => clearTimeout(timeoutId);
    }
  }, [isDirty, workflow]);

  const loadWorkflow = async (id: string) => {
    try {
      // API call to load workflow
      const response = await fetch(`/api/workflows/${id}`);
      const workflowData = await response.json();
      
      setWorkflow(workflowData);
      setIsDirty(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load workflow",
        variant: "destructive"
      });
    }
  };

  const createNewWorkflow = async () => {
    try {
      // Create new workflow via API
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'New Workflow',
          description: 'A new automation workflow',
          status: 'draft'
        })
      });

      const workflowData = await response.json();
      setWorkflow(workflowData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create workflow",
        variant: "destructive"
      });
    }
  };

  const saveWorkflow = async () => {
    if (!workflow) return;

    try {
      // Save workflow via API
      await fetch(`/api/workflows/${workflow.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(workflow)
      });

      setIsDirty(false);
      onSave?.(workflow);
      
      toast({
        title: "Success",
        description: "Workflow saved successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save workflow",
        variant: "destructive"
      });
    }
  };

  const executeWorkflow = async () => {
    if (!workflow) return;

    try {
      setIsExecuting(true);
      
      await fetch(`/api/workflows/${workflow.id}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          trigger_type: 'manual',
          trigger_data: {}
        })
      });

      toast({
        title: "Success",
        description: "Workflow execution started"
      });
      
      onExecute?.(workflow.id);
      setActiveTab('monitoring');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to execute workflow",
        variant: "destructive"
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const updateWorkflow = useCallback((updates: Partial<Workflow>) => {
    if (!workflow) return;
    
    setWorkflow({ ...workflow, ...updates });
    setIsDirty(true);
  }, [workflow]);

  const addNode = useCallback((nodeData: Partial<WorkflowNode>) => {
    if (!workflow) return;

    const newNode: WorkflowNode = {
      id: `node_${Date.now()}`,
      name: nodeData.name || 'New Node',
      node_type: nodeData.node_type || 'generic',
      category: nodeData.category || 'utility',
      position_x: nodeData.position_x || 100,
      position_y: nodeData.position_y || 100,
      width: nodeData.width || 200,
      height: nodeData.height || 100,
      config: nodeData.config || {},
      timeout_seconds: nodeData.timeout_seconds || 300,
      retry_count: nodeData.retry_count || 0,
      retry_delay_seconds: nodeData.retry_delay_seconds || 0,
      error_handling: nodeData.error_handling || { strategy: 'fail', retry: false },
      is_active: true,
      order_index: workflow.nodes.length
    };

    const updatedWorkflow = {
      ...workflow,
      nodes: [...workflow.nodes, newNode]
    };

    setWorkflow(updatedWorkflow);
    setIsDirty(true);
  }, [workflow]);

  const updateNode = useCallback((nodeId: string, updates: Partial<WorkflowNode>) => {
    if (!workflow) return;

    const updatedNodes = workflow.nodes.map(node =>
      node.id === nodeId ? { ...node, ...updates } : node
    );

    updateWorkflow({ nodes: updatedNodes });
  }, [workflow, updateWorkflow]);

  const deleteNode = useCallback((nodeId: string) => {
    if (!workflow) return;

    const updatedNodes = workflow.nodes.filter(node => node.id !== nodeId);
    const updatedConnections = workflow.connections.filter(
      conn => conn.source_node_id !== nodeId && conn.target_node_id !== nodeId
    );

    updateWorkflow({
      nodes: updatedNodes,
      connections: updatedConnections
    });
    
    setSelectedNodes(selectedNodes.filter(id => id !== nodeId));
  }, [workflow, updateWorkflow, selectedNodes]);

  const addConnection = useCallback((connectionData: Partial<WorkflowConnection>) => {
    if (!workflow) return;

    const newConnection: WorkflowConnection = {
      id: `conn_${Date.now()}`,
      source_node_id: connectionData.source_node_id!,
      target_node_id: connectionData.target_node_id!,
      connection_type: connectionData.connection_type || 'success',
      condition_expression: connectionData.condition_expression,
      label: connectionData.label,
      curved: true,
      data_mapping: connectionData.data_mapping || {}
    };

    const updatedWorkflow = {
      ...workflow,
      connections: [...workflow.connections, newConnection]
    };

    setWorkflow(updatedWorkflow);
    setIsDirty(true);
  }, [workflow]);

  const deleteConnection = useCallback((connectionId: string) => {
    if (!workflow) return;

    const updatedConnections = workflow.connections.filter(conn => conn.id !== connectionId);
    updateWorkflow({ connections: updatedConnections });
    setSelectedConnection(null);
  }, [workflow, updateWorkflow]);

  const zoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2));
  const zoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const resetView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  };

  if (!workflow) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading workflow...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-screen bg-gray-50", className)}>
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold">{workflow.name}</h1>
          <Badge variant={workflow.status === 'active' ? 'default' : 'secondary'}>
            {workflow.status}
          </Badge>
          {isDirty && (
            <Badge variant="outline" className="text-orange-600">
              Unsaved changes
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {/* View Mode Toggle */}
          <div className="flex items-center border rounded-lg">
            <Button
              variant={viewMode === 'edit' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('edit')}
            >
              Edit
            </Button>
            <Button
              variant={viewMode === 'preview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('preview')}
            >
              Preview
            </Button>
            <Button
              variant={viewMode === 'execute' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('execute')}
            >
              Execute
            </Button>
          </div>

          {/* Action Buttons */}
          {viewMode === 'edit' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={saveWorkflow}
                disabled={!isDirty}
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={zoomOut}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoom(1)}
              >
                {Math.round(zoom * 100)}%
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={zoomIn}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetView}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </>
          )}

          <Button
            variant={viewMode === 'preview' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode(viewMode === 'preview' ? 'edit' : 'preview')}
          >
            {viewMode === 'preview' ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {viewMode === 'preview' ? 'Exit Preview' : 'Preview'}
          </Button>

          <Button
            onClick={executeWorkflow}
            disabled={isExecuting || workflow.nodes.length === 0}
            size="sm"
          >
            {isExecuting ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            Execute
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Node Library and Properties */}
        <div className="w-80 bg-white border-r flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="nodes">Nodes</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="monitoring">Monitor</TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden">
              <TabsContent value="dashboard" className="h-full m-0">
                <WorkflowDashboard
                  workflow={workflow}
                  onWorkflowUpdate={updateWorkflow}
                  className="h-full overflow-auto"
                />
              </TabsContent>

              <TabsContent value="nodes" className="h-full m-0">
                <div className="flex flex-col h-full">
                  <NodePanel
                    workflow={workflow}
                    onAddNode={addNode}
                    className="flex-1 overflow-auto"
                  />
                  {selectedNodes.length > 0 && (
                    <NodePropertiesPanel
                      node={workflow.nodes.find(n => n.id === selectedNodes[0])}
                      onUpdateNode={(updates) => {
                        if (selectedNodes[0]) {
                          updateNode(selectedNodes[0], updates);
                        }
                      }}
                      onDeleteNode={() => {
                        if (selectedNodes[0]) {
                          deleteNode(selectedNodes[0]);
                        }
                      }}
                      className="border-t"
                    />
                  )}
                </div>
              </TabsContent>

              <TabsContent value="templates" className="h-full m-0">
                <WorkflowTemplates
                  onApplyTemplate={(template) => {
                    // Apply template to current workflow
                    if (template.workflow_config) {
                      updateWorkflow(template.workflow_config);
                    }
                    setActiveTab('nodes');
                  }}
                  className="h-full overflow-auto"
                />
              </TabsContent>

              <TabsContent value="monitoring" className="h-full m-0">
                <ExecutionMonitoring
                  workflowId={workflow.id}
                  className="h-full overflow-auto"
                />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Main Canvas */}
        <div className="flex-1 relative overflow-hidden">
          {viewMode === 'edit' && (
            <WorkflowCanvas
              ref={canvasRef}
              workflow={workflow}
              selectedNodes={selectedNodes}
              selectedConnection={selectedConnection}
              onSelectNodes={setSelectedNodes}
              onSelectConnection={setSelectedConnection}
              onUpdateNode={updateNode}
              onDeleteNode={deleteNode}
              onAddConnection={addConnection}
              onDeleteConnection={deleteConnection}
              zoom={zoom}
              panOffset={panOffset}
              onPanOffsetChange={setPanOffset}
            />
          )}

          {viewMode === 'preview' && (
            <div className="flex items-center justify-center h-full bg-gray-100">
              <Card className="w-96">
                <CardHeader>
                  <CardTitle>Workflow Preview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold">{workflow.name}</h3>
                      <p className="text-sm text-gray-600">{workflow.description}</p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Nodes ({workflow.nodes.length})</h4>
                      <div className="space-y-2">
                        {workflow.nodes.map(node => (
                          <div key={node.id} className="flex items-center justify-between p-2 border rounded">
                            <span className="font-medium">{node.name}</span>
                            <Badge variant="outline">{node.category}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Connections ({workflow.connections.length})</h4>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {viewMode === 'execute' && (
            <ExecutionMonitoring
              workflowId={workflow.id}
              showExecutionHistory={true}
              className="h-full"
            />
          )}
        </div>

        {/* Right Panel - Analytics */}
        {activeTab === 'monitoring' && (
          <div className="w-80 bg-white border-l">
            <WorkflowAnalytics
              workflowId={workflow.id}
              className="h-full overflow-auto"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowBuilder;