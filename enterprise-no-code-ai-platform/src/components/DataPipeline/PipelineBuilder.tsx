/**
 * Pipeline Builder Component
 * Visual pipeline builder for creating and configuring data pipelines
 */

import React, { useState, useCallback, useRef } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Plus, 
  Play, 
  Save, 
  Settings, 
  Zap, 
  Database, 
  Filter, 
  ArrowRight, 
  Trash2,
  Copy,
  Eye,
  EyeOff,
  Grid,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Upload
} from 'lucide-react';

interface PipelineNode {
  id: string;
  type: 'source' | 'transformation' | 'target' | 'validation' | 'condition';
  subtype?: string;
  name: string;
  config: Record<string, any>;
  position: { x: number; y: number };
  inputs: string[];
  outputs: string[];
  status?: 'active' | 'inactive' | 'error' | 'warning';
}

interface PipelineConnection {
  id: string;
  sourceNodeId: string;
  sourcePort: string;
  targetNodeId: string;
  targetPort: string;
}

interface TransformationFunction {
  id: string;
  name: string;
  displayName: string;
  category: string;
  description: string;
  icon: string;
  configSchema: Record<string, any>;
}

const PipelineBuilder: React.FC = () => {
  const [nodes, setNodes] = useState<PipelineNode[]>([]);
  const [connections, setConnections] = useState<PipelineConnection[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('canvas');
  const [zoom, setZoom] = useState(1);
  const [gridSize, setGridSize] = useState(20);
  const [pipelineName, setPipelineName] = useState('New Pipeline');
  const [pipelineDescription, setPipelineDescription] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<{ fromNode?: string; fromPort?: string } | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Mock transformation functions
  const transformationFunctions: TransformationFunction[] = [
    {
      id: 'filter',
      name: 'filter',
      displayName: 'Filter Rows',
      category: 'Data Quality',
      description: 'Filter rows based on conditions',
      icon: 'filter',
      configSchema: {
        condition: { type: 'string', enum: ['equals', 'not_equals', 'greater_than', 'less_than'] },
        field: { type: 'string' },
        value: { type: 'string' }
      }
    },
    {
      id: 'aggregate',
      name: 'aggregate',
      displayName: 'Aggregate Data',
      category: 'Analytics',
      description: 'Group and aggregate data',
      icon: 'bar-chart',
      configSchema: {
        groupBy: { type: 'array', items: { type: 'string' } },
        aggregations: { type: 'array' }
      }
    },
    {
      id: 'join',
      name: 'join',
      displayName: 'Join Data',
      category: 'Data Combining',
      description: 'Join two datasets',
      icon: 'merge',
      configSchema: {
        joinType: { type: 'string', enum: ['inner', 'left', 'right', 'full'] },
        leftKey: { type: 'string' },
        rightKey: { type: 'string' }
      }
    },
    {
      id: 'clean',
      name: 'clean',
      displayName: 'Data Cleaning',
      category: 'Data Quality',
      description: 'Clean and normalize data',
      icon: 'sparkles',
      configSchema: {
        operations: { type: 'array' },
        fields: { type: 'array' }
      }
    },
    {
      id: 'validate',
      name: 'validate',
      displayName: 'Data Validation',
      category: 'Data Quality',
      description: 'Validate data against rules',
      icon: 'check-circle',
      configSchema: {
        rules: { type: 'array' }
      }
    }
  ];

  const dataSources = [
    { id: 'csv', name: 'CSV File', icon: 'file-text' },
    { id: 'json', name: 'JSON File', icon: 'braces' },
    { id: 'database', name: 'Database', icon: 'database' },
    { id: 'api', name: 'API', icon: 'globe' },
    { id: 'kafka', name: 'Kafka Stream', icon: 'activity' },
    { id: 's3', name: 'AWS S3', icon: 'cloud' }
  ];

  const dataTargets = [
    { id: 'csv', name: 'CSV File', icon: 'file-text' },
    { id: 'json', name: 'JSON File', icon: 'braces' },
    { id: 'database', name: 'Database', icon: 'database' },
    { id: 'data-warehouse', name: 'Data Warehouse', icon: 'layers' },
    { id: 'elasticsearch', name: 'Elasticsearch', icon: 'search' }
  ];

  const getNodeIcon = (node: PipelineNode) => {
    switch (node.type) {
      case 'source':
        return <Database className="h-4 w-4" />;
      case 'transformation':
        return <Zap className="h-4 w-4" />;
      case 'target':
        return <ArrowRight className="h-4 w-4" />;
      case 'validation':
        return <Filter className="h-4 w-4" />;
      default:
        return <div className="h-4 w-4 bg-gray-400 rounded" />;
    }
  };

  const getNodeColor = (node: PipelineNode) => {
    const colors = {
      source: 'bg-blue-100 border-blue-300 text-blue-800',
      transformation: 'bg-green-100 border-green-300 text-green-800',
      target: 'bg-purple-100 border-purple-300 text-purple-800',
      validation: 'bg-yellow-100 border-yellow-300 text-yellow-800',
      condition: 'bg-gray-100 border-gray-300 text-gray-800'
    };
    return colors[node.type] || colors.condition;
  };

  const addNode = useCallback((type: PipelineNode['type'], subtype?: string) => {
    const newNode: PipelineNode = {
      id: `${type}-${Date.now()}`,
      type,
      subtype,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`,
      config: {},
      position: { x: 100, y: 100 },
      inputs: type === 'source' ? [] : ['input'],
      outputs: type === 'target' ? [] : ['output']
    };

    setNodes(prev => [...prev, newNode]);
  }, []);

  const handleNodeDrag = useCallback((nodeId: string, deltaX: number, deltaY: number) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId 
        ? { ...node, position: { x: node.position.x + deltaX, y: node.position.y + deltaY } }
        : node
    ));
  }, []);

  const handleNodeSelect = useCallback((nodeId: string) => {
    setSelectedNode(nodeId);
  }, []);

  const handleDeleteNode = useCallback((nodeId: string) => {
    setNodes(prev => prev.filter(node => node.id !== nodeId));
    setConnections(prev => prev.filter(conn => 
      conn.sourceNodeId !== nodeId && conn.targetNodeId !== nodeId
    ));
    if (selectedNode === nodeId) {
      setSelectedNode(null);
    }
  }, [selectedNode]);

  const handleConnectNodes = useCallback((sourceNodeId: string, targetNodeId: string) => {
    if (sourceNodeId === targetNodeId) return;

    const newConnection: PipelineConnection = {
      id: `${sourceNodeId}-${targetNodeId}-${Date.now()}`,
      sourceNodeId,
      sourcePort: 'output',
      targetNodeId,
      targetPort: 'input'
    };

    setConnections(prev => [...prev, newConnection]);
    setConnecting(null);
  }, []);

  const NodeComponent: React.FC<{ node: PipelineNode }> = ({ node }) => {
    const isSelected = selectedNode === node.id;
    
    return (
      <div
        className={`
          absolute cursor-move select-none p-3 rounded-lg border-2 min-w-32
          ${getNodeColor(node)}
          ${isSelected ? 'ring-2 ring-blue-500' : ''}
          ${node.status === 'error' ? 'bg-red-100 border-red-300' : ''}
          ${node.status === 'warning' ? 'bg-yellow-100 border-yellow-300' : ''}
        `}
        style={{
          left: node.position.x,
          top: node.position.y,
          transform: `scale(${zoom})`
        }}
        onClick={() => handleNodeSelect(node.id)}
      >
        <div className="flex items-center space-x-2 mb-2">
          {getNodeIcon(node)}
          <span className="text-sm font-medium">{node.name}</span>
          {node.status && (
            <div className={`
              w-2 h-2 rounded-full
              ${node.status === 'active' ? 'bg-green-500' : ''}
              ${node.status === 'error' ? 'bg-red-500' : ''}
              ${node.status === 'warning' ? 'bg-yellow-500' : ''}
            `} />
          )}
        </div>
        
        {/* Connection Ports */}
        {node.inputs.length > 0 && (
          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
            <div className="w-2 h-2 bg-white border-2 border-gray-400 rounded-full" />
          </div>
        )}
        
        {node.outputs.length > 0 && (
          <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1">
            <div className="w-2 h-2 bg-white border-2 border-gray-400 rounded-full" />
          </div>
        )}

        {/* Node Actions */}
        <div className="absolute -top-2 -right-2 flex space-x-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 w-6 p-0"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteNode(node.id);
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  };

  const ConnectionComponent: React.FC<{ connection: PipelineConnection }> = ({ connection }) => {
    const sourceNode = nodes.find(n => n.id === connection.sourceNodeId);
    const targetNode = nodes.find(n => n.id === connection.targetNodeId);

    if (!sourceNode || !targetNode) return null;

    const sourceX = sourceNode.position.x + (200 * zoom); // Adjust based on node width
    const sourceY = sourceNode.position.y + (40 * zoom);  // Adjust based on node height
    const targetX = targetNode.position.x;
    const targetY = targetNode.position.y + (40 * zoom);

    return (
      <svg
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      >
        <path
          d={`M ${sourceX} ${sourceY} C ${sourceX + 50} ${sourceY}, ${targetX - 50} ${targetY}, ${targetX} ${targetY}`}
          stroke="#6B7280"
          strokeWidth="2"
          fill="none"
          markerEnd="url(#arrowhead)"
        />
      </svg>
    );
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <h1 className="text-2xl font-bold">Pipeline Builder</h1>
              <p className="text-muted-foreground text-sm">
                Design and configure your data pipeline visually
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Input
              value={pipelineName}
              onChange={(e) => setPipelineName(e.target.value)}
              className="w-48"
              placeholder="Pipeline name"
            />
            <Button variant="outline">
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button>
              <Play className="h-4 w-4 mr-2" />
              Run Pipeline
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Components */}
        <div className="w-80 border-r bg-gray-50 overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="canvas">Canvas</TabsTrigger>
              <TabsTrigger value="sources">Sources</TabsTrigger>
              <TabsTrigger value="transforms">Transforms</TabsTrigger>
              <TabsTrigger value="targets">Targets</TabsTrigger>
            </TabsList>

            <TabsContent value="canvas" className="p-4 space-y-4">
              <div>
                <h3 className="font-medium mb-2">Canvas Tools</h3>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setShowGrid(!showGrid)}
                  >
                    {showGrid ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                    Toggle Grid
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                  >
                    <ZoomIn className="h-4 w-4 mr-2" />
                    Zoom In
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                  >
                    <ZoomOut className="h-4 w-4 mr-2" />
                    Zoom Out
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => {
                      setZoom(1);
                      setNodes([]);
                      setConnections([]);
                    }}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Clear Canvas
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="sources" className="p-4">
              <div>
                <h3 className="font-medium mb-3">Data Sources</h3>
                <div className="space-y-2">
                  {dataSources.map((source) => (
                    <Button
                      key={source.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addNode('source', source.id)}
                    >
                      <Database className="h-4 w-4 mr-2" />
                      {source.name}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="transforms" className="p-4">
              <div>
                <h3 className="font-medium mb-3">Transformations</h3>
                <div className="space-y-2">
                  {transformationFunctions.map((transform) => (
                    <Button
                      key={transform.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addNode('transformation', transform.id)}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      {transform.displayName}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="targets" className="p-4">
              <div>
                <h3 className="font-medium mb-3">Data Targets</h3>
                <div className="space-y-2">
                  {dataTargets.map((target) => (
                    <Button
                      key={target.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => addNode('target', target.id)}
                    >
                      <ArrowRight className="h-4 w-4 mr-2" />
                      {target.name}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden bg-white">
          <div
            ref={canvasRef}
            className="w-full h-full relative overflow-auto"
            style={{
              backgroundImage: showGrid 
                ? `radial-gradient(circle, #e5e7eb 1px, transparent 1px)` 
                : undefined,
              backgroundSize: `${gridSize * zoom}px ${gridSize * zoom}px`,
              backgroundPosition: '0 0'
            }}
          >
            {/* SVG for connections */}
            <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 7"
                    fill="#6B7280"
                  />
                </marker>
              </defs>
              {connections.map((connection) => (
                <ConnectionComponent key={connection.id} connection={connection} />
              ))}
            </svg>

            {/* Nodes */}
            {nodes.map((node) => (
              <NodeComponent key={node.id} node={node} />
            ))}
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        {selectedNode && (
          <div className="w-80 border-l bg-gray-50 overflow-y-auto p-4">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Node Properties</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Name</label>
                    <Input
                      value={nodes.find(n => n.id === selectedNode)?.name || ''}
                      onChange={(e) => {
                        setNodes(prev => prev.map(node =>
                          node.id === selectedNode
                            ? { ...node, name: e.target.value }
                            : node
                        ));
                      }}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Type</label>
                    <Input
                      value={nodes.find(n => n.id === selectedNode)?.type || ''}
                      disabled
                    />
                  </div>

                  {nodes.find(n => n.id === selectedNode)?.type === 'transformation' && (
                    <div>
                      <label className="text-sm font-medium">Transformation</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select transformation" />
                        </SelectTrigger>
                        <SelectContent>
                          {transformationFunctions.map((transform) => (
                            <SelectItem key={transform.id} value={transform.id}>
                              {transform.displayName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="warning">Warning</SelectItem>
                        <SelectItem value="error">Error</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Configuration</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Node
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Eye className="h-4 w-4 mr-2" />
                    Preview Data
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-red-600"
                    onClick={() => handleDeleteNode(selectedNode)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Node
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pipeline Settings Dialog */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Pipeline Settings
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pipeline Settings</DialogTitle>
            <DialogDescription>
              Configure pipeline-level settings and scheduling
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={pipelineDescription}
                onChange={(e) => setPipelineDescription(e.target.value)}
                placeholder="Describe the purpose of this pipeline"
                rows={3}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Schedule Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select schedule" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="cron">Cron Expression</SelectItem>
                    <SelectItem value="interval">Interval</SelectItem>
                    <SelectItem value="event">Event Driven</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Error Handling</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select error handling" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stop">Stop on Error</SelectItem>
                    <SelectItem value="continue">Continue on Error</SelectItem>
                    <SelectItem value="retry">Retry on Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PipelineBuilder;