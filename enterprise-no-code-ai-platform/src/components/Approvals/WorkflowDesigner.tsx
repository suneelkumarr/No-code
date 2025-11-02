import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Save,
  Play,
  Square,
  Plus,
  Settings,
  Copy,
  Trash2,
  Download,
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Mail,
  MessageSquare,
  ArrowRight,
  GitBranch,
  Layers,
  Workflow,
  Palette
} from 'lucide-react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

// Canvas workspace component
interface CanvasWorkspaceProps {
  children: React.ReactNode;
  onNodeMove: (nodeId: string, x: number, y: number) => void;
  onNodeSelect: (nodeId: string | null) => void;
  selectedNodeId: string | null;
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

function CanvasWorkspace({ 
  children, 
  onNodeMove, 
  onNodeSelect, 
  selectedNodeId, 
  zoom, 
  onZoomChange 
}: CanvasWorkspaceProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      onNodeSelect(null);
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging && canvasRef.current) {
      // Implement canvas panning
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      // Canvas panning logic would go here
    }
  }, [isDragging, dragStart]);

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove]);

  return (
    <div 
      ref={canvasRef}
      className="relative w-full h-full bg-grid-pattern overflow-hidden"
      onMouseDown={handleMouseDown}
      style={{
        backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
        backgroundImage: `
          linear-gradient(to right, #e5e7eb 1px, transparent 1px),
          linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
        `
      }}
    >
      <div 
        className="relative w-full h-full transform-gpu"
        style={{ transform: `scale(${zoom})` }}
      >
        {children}
      </div>
      
      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onZoomChange(Math.max(0.5, zoom - 0.1))}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="px-2 py-1 text-xs bg-white border rounded">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onZoomChange(Math.min(2, zoom + 0.1))}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// Approval workflow node component
interface ApprovalNodeProps {
  id: string;
  type: string;
  title: string;
  position: { x: number; y: number };
  config: any;
  isSelected: boolean;
  onMove: (id: string, x: number, y: number) => void;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
}

function ApprovalNode({ 
  id, 
  type, 
  title, 
  position, 
  config, 
  isSelected, 
  onMove, 
  onSelect,
  onEdit 
}: ApprovalNodeProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    onSelect(id);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      onMove(id, newX, newY);
    }
  }, [isDragging, dragStart, id, onMove]);

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove]);

  const getNodeIcon = () => {
    switch (type) {
      case 'approval': return <Users className="h-4 w-4" />;
      case 'notification': return <Mail className="h-4 w-4" />;
      case 'condition': return <GitBranch className="h-4 w-4" />;
      case 'escalation': return <AlertTriangle className="h-4 w-4" />;
      case 'delay': return <Clock className="h-4 w-4" />;
      default: return <Layers className="h-4 w-4" />;
    }
  };

  const getNodeColor = () => {
    switch (type) {
      case 'approval': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'notification': return 'bg-green-100 border-green-300 text-green-800';
      case 'condition': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'escalation': return 'bg-red-100 border-red-300 text-red-800';
      case 'delay': return 'bg-purple-100 border-purple-300 text-purple-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  return (
    <div
      className={cn(
        "absolute cursor-move select-none",
        isSelected && "ring-2 ring-blue-500 ring-offset-2",
        "group"
      )}
      style={{ left: position.x, top: position.y }}
      onMouseDown={handleMouseDown}
      onDoubleClick={() => onEdit(id)}
    >
      <Card className={cn("w-48 border-2", getNodeColor())}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getNodeIcon()}
              <h4 className="font-medium text-sm truncate">{title}</h4>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(id);
              }}
            >
              <Settings className="h-3 w-3" />
            </Button>
          </div>
          
          {config.description && (
            <p className="text-xs mt-1 opacity-80">{config.description}</p>
          )}
          
          <div className="flex items-center justify-between mt-2">
            <Badge variant="secondary" className="text-xs">
              {type}
            </Badge>
            {config.approvers && (
              <span className="text-xs opacity-70">
                {config.approvers.length} approver{config.approvers.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Node palette component
interface NodePaletteProps {
  onAddNode: (type: string) => void;
}

function NodePalette({ onAddNode }: NodePaletteProps) {
  const nodeTypes = [
    {
      type: 'approval',
      title: 'Approval',
      description: 'Require user approval',
      icon: Users,
      color: 'bg-blue-100 text-blue-800'
    },
    {
      type: 'condition',
      title: 'Condition',
      description: 'Conditional logic',
      icon: GitBranch,
      color: 'bg-yellow-100 text-yellow-800'
    },
    {
      type: 'notification',
      title: 'Notification',
      description: 'Send notifications',
      icon: Mail,
      color: 'bg-green-100 text-green-800'
    },
    {
      type: 'escalation',
      title: 'Escalation',
      description: 'Escalate to next level',
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-800'
    },
    {
      type: 'delay',
      title: 'Delay',
      description: 'Wait/delay step',
      icon: Clock,
      color: 'bg-purple-100 text-purple-800'
    }
  ];

  return (
    <div className="space-y-2">
      <h4 className="font-medium text-sm">Components</h4>
      {nodeTypes.map((nodeType) => {
        const Icon = nodeType.icon;
        return (
          <Button
            key={nodeType.type}
            variant="outline"
            className="w-full justify-start h-auto p-3"
            onClick={() => onAddNode(nodeType.type)}
          >
            <div className="flex items-start space-x-3">
              <div className={cn("p-1 rounded", nodeType.color)}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">{nodeType.title}</p>
                <p className="text-xs text-muted-foreground">{nodeType.description}</p>
              </div>
            </div>
          </Button>
        );
      })}
    </div>
  );
}

// Node properties panel
interface NodePropertiesPanelProps {
  selectedNode: any;
  onUpdateNode: (nodeId: string, updates: any) => void;
  onClose: () => void;
}

function NodePropertiesPanel({ selectedNode, onUpdateNode, onClose }: NodePropertiesPanelProps) {
  if (!selectedNode) return null;

  const [formData, setFormData] = useState({
    name: selectedNode.name || '',
    description: selectedNode.description || '',
    approvers: selectedNode.config?.approvers || [],
    timeout_hours: selectedNode.config?.timeout_settings?.deadline_hours || 48,
    escalation_hours: selectedNode.config?.escalation_rules?.escalation_timeout_hours || 24,
    notify_on_start: selectedNode.config?.notification_settings?.notify_on_start || false,
    notify_on_completion: selectedNode.config?.notification_settings?.notify_on_completion || false
  });

  const handleSave = () => {
    const updates = {
      name: formData.name,
      description: formData.description,
      config: {
        ...selectedNode.config,
        approvers: formData.approvers,
        timeout_settings: {
          deadline_hours: formData.timeout_hours
        },
        escalation_rules: {
          escalation_timeout_hours: formData.escalation_hours
        },
        notification_settings: {
          notify_on_start: formData.notify_on_start,
          notify_on_completion: formData.notify_on_completion
        }
      }
    };

    onUpdateNode(selectedNode.id, updates);
    onClose();
  };

  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle className="text-lg">Node Properties</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="node-name">Name</Label>
          <Input
            id="node-name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter node name"
          />
        </div>

        <div>
          <Label htmlFor="node-description">Description</Label>
          <Textarea
            id="node-description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter node description"
            rows={3}
          />
        </div>

        {selectedNode.type === 'approval' && (
          <>
            <div>
              <Label>Timeout (hours)</Label>
              <Input
                type="number"
                value={formData.timeout_hours}
                onChange={(e) => setFormData({ ...formData, timeout_hours: parseInt(e.target.value) })}
              />
            </div>

            <div>
              <Label>Escalation (hours)</Label>
              <Input
                type="number"
                value={formData.escalation_hours}
                onChange={(e) => setFormData({ ...formData, escalation_hours: parseInt(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label>Notifications</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.notify_on_start}
                  onCheckedChange={(checked) => setFormData({ ...formData, notify_on_start: checked })}
                />
                <Label className="text-sm">Notify on start</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.notify_on_completion}
                  onCheckedChange={(checked) => setFormData({ ...formData, notify_on_completion: checked })}
                />
                <Label className="text-sm">Notify on completion</Label>
              </div>
            </div>
          </>
        )}

        <div className="flex space-x-2">
          <Button onClick={handleSave} className="flex-1">
            Save Changes
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Main workflow designer component
interface WorkflowDesignerProps {
  workflowId?: string;
  onSave: (workflow: any) => void;
  className?: string;
}

export function WorkflowDesigner({ workflowId, onSave, className }: WorkflowDesignerProps) {
  const [nodes, setNodes] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showProperties, setShowProperties] = useState(false);
  const [workflowName, setWorkflowName] = useState('New Approval Workflow');
  const [workflowDescription, setWorkflowDescription] = useState('');

  const selectedNode = nodes.find(node => node.id === selectedNodeId);

  const handleAddNode = (type: string) => {
    const newNode = {
      id: `node_${Date.now()}`,
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`,
      position: { x: 100 + nodes.length * 50, y: 100 + nodes.length * 50 },
      config: getDefaultNodeConfig(type)
    };

    setNodes([...nodes, newNode]);
    setSelectedNodeId(newNode.id);
  };

  const getDefaultNodeConfig = (type: string) => {
    switch (type) {
      case 'approval':
        return {
          approvers: [],
          timeout_settings: { deadline_hours: 48 },
          escalation_rules: { escalation_timeout_hours: 24 },
          notification_settings: { notify_on_start: true, notify_on_completion: true }
        };
      case 'condition':
        return {
          conditions: [],
          logic: 'and' // or, and
        };
      case 'notification':
        return {
          recipients: [],
          template: 'default',
          channel: 'email'
        };
      case 'escalation':
        return {
          escalation_rules: {},
          target_roles: []
        };
      case 'delay':
        return {
          duration_hours: 24,
          business_hours_only: false
        };
      default:
        return {};
    }
  };

  const handleNodeMove = (nodeId: string, x: number, y: number) => {
    setNodes(nodes.map(node => 
      node.id === nodeId ? { ...node, position: { x, y } } : node
    ));
  };

  const handleNodeSelect = (nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    setShowProperties(nodeId !== null);
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {
    setNodes(nodes.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    ));
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes(nodes.filter(node => node.id !== nodeId));
    setConnections(connections.filter(conn => 
      conn.source !== nodeId && conn.target !== nodeId
    ));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
      setShowProperties(false);
    }
  };

  const handleSaveWorkflow = () => {
    const workflow = {
      id: workflowId || `workflow_${Date.now()}`,
      name: workflowName,
      description: workflowDescription,
      nodes,
      connections,
      config: {
        version: '1.0',
        settings: {
          allow_delegation: true,
          auto_advance: true
        }
      }
    };

    onSave(workflow);
  };

  const handleTestWorkflow = () => {
    // Implementation for testing workflow
    console.log('Testing workflow', { nodes, connections });
  };

  return (
    <div className={cn("h-screen flex flex-col bg-white", className)}>
      {/* Header */}
      <div className="border-b bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Label htmlFor="workflow-name">Workflow Name</Label>
              <Input
                id="workflow-name"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="w-64"
                placeholder="Enter workflow name"
              />
            </div>
            
            <Button variant="outline" size="sm" onClick={handleTestWorkflow}>
              <Play className="h-4 w-4 mr-2" />
              Test
            </Button>
            
            <Button size="sm" onClick={handleSaveWorkflow}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="w-64 border-r bg-gray-50 p-4">
          <Tabs defaultValue="components">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="components">Components</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
            </TabsList>
            
            <TabsContent value="components" className="mt-4">
              <NodePalette onAddNode={handleAddNode} />
            </TabsContent>
            
            <TabsContent value="templates" className="mt-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Templates</h4>
                <p className="text-xs text-muted-foreground">
                  Template library coming soon...
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Main Canvas */}
        <div className="flex-1 relative">
          <CanvasWorkspace
            onNodeMove={handleNodeMove}
            onNodeSelect={handleNodeSelect}
            selectedNodeId={selectedNodeId}
            zoom={zoom}
            onZoomChange={setZoom}
          >
            {/* Render nodes */}
            {nodes.map((node) => (
              <ApprovalNode
                key={node.id}
                id={node.id}
                type={node.type}
                title={node.name}
                position={node.position}
                config={node.config}
                isSelected={selectedNodeId === node.id}
                onMove={handleNodeMove}
                onSelect={handleNodeSelect}
                onEdit={handleNodeSelect}
              />
            ))}
            
            {/* Render connections */}
            {connections.map((connection) => (
              <svg
                key={connection.id}
                className="absolute inset-0 pointer-events-none"
                style={{ zIndex: 1 }}
              >
                <path
                  d={generateConnectionPath(connection.source, connection.target)}
                  stroke="#6b7280"
                  strokeWidth="2"
                  fill="none"
                  markerEnd="url(#arrowhead)"
                />
              </svg>
            ))}
          </CanvasWorkspace>

          {/* Properties Panel */}
          {showProperties && selectedNode && (
            <div className="absolute top-4 right-4 z-10">
              <NodePropertiesPanel
                selectedNode={selectedNode}
                onUpdateNode={handleUpdateNode}
                onClose={() => setShowProperties(false)}
              />
            </div>
          )}

          {/* Empty state */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <Workflow className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Start Building Your Approval Workflow</h3>
                <p className="text-muted-foreground mb-4">
                  Drag components from the sidebar to start designing your workflow
                </p>
                <Button onClick={() => handleAddNode('approval')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Step
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper function to generate connection paths
function generateConnectionPath(source: any, target: any): string {
  // Simplified path generation - in a real implementation, 
  // this would calculate the actual path between nodes
  return `M ${source.x + 100} ${source.y + 50} L ${target.x} ${target.y + 50}`;
}