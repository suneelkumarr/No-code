import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Layers, 
  Eye, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw,
  Info,
  ArrowRight,
  ArrowDown,
  Cpu,
  Memory
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ModelConfig {
  dataset?: {
    name: string;
    type: 'image' | 'text' | 'tabular' | 'audio';
    size: number;
    path: string;
    validation_split: number;
    preprocessing?: any;
  };
  architecture?: {
    type: 'CNN' | 'RNN' | 'Transformer' | 'ResNet' | 'BERT' | 'GPT' | 'Custom';
    framework: 'pytorch' | 'tensorflow' | 'transformers';
    layers: Array<{
      type: string;
      name: string;
      config: Record<string, any>;
    }>;
    parameters: Record<string, any>;
  };
  hyperparameters?: {
    learning_rate: number;
    batch_size: number;
    epochs: number;
    optimizer: 'Adam' | 'SGD' | 'RMSprop';
    loss_function: string;
    metrics: string[];
    [key: string]: any;
  };
  distributed?: {
    enabled: boolean;
    strategy: 'data_parallel' | 'model_parallel' | 'pipeline_parallel';
    num_gpus: number;
    num_nodes: number;
  };
}

interface ArchitectureVisualizationProps {
  config: ModelConfig;
  trainingJobId?: string;
}

interface LayerNode {
  id: string;
  type: string;
  name: string;
  config: Record<string, any>;
  input_shape?: number[];
  output_shape?: number[];
  position: { x: number; y: number };
  parameters?: number;
  operations?: number;
}

interface Connection {
  from: string;
  to: string;
}

export const ArchitectureVisualization: React.FC<ArchitectureVisualizationProps> = ({
  config,
  trainingJobId
}) => {
  const [nodes, setNodes] = useState<LayerNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNode, setSelectedNode] = useState<LayerNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<'layers' | 'dataflow' | 'memory'>('layers');
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    generateArchitectureGraph();
  }, [config]);

  const generateArchitectureGraph = () => {
    if (!config.architecture?.layers) return;

    const newNodes: LayerNode[] = [];
    const newConnections: Connection[] = [];

    config.architecture.layers.forEach((layer, index) => {
      const node: LayerNode = {
        id: `layer-${index}`,
        type: layer.type,
        name: layer.name,
        config: layer.config,
        position: calculateLayerPosition(index, config.architecture!.layers.length),
        input_shape: calculateInputShape(index, config.architecture!.layers, layer.config),
        output_shape: calculateOutputShape(index, config.architecture!.layers, layer.config),
        parameters: calculateParameters(layer, index, config.architecture!.layers),
        operations: calculateOperations(layer, index, config.architecture!.layers)
      };

      newNodes.push(node);

      if (index > 0) {
        newConnections.push({
          from: `layer-${index - 1}`,
          to: `layer-${index}`
        });
      }
    });

    setNodes(newNodes);
    setConnections(newConnections);
  };

  const calculateLayerPosition = (index: number, totalLayers: number) => {
    const layerWidth = 120;
    const layerHeight = 80;
    const spacing = 40;
    
    const cols = Math.ceil(Math.sqrt(totalLayers));
    const rows = Math.ceil(totalLayers / cols);
    
    const col = index % cols;
    const row = Math.floor(index / cols);
    
    return {
      x: col * (layerWidth + spacing) + 50,
      y: row * (layerHeight + spacing) + 50
    };
  };

  const calculateInputShape = (index: number, layers: any[], config: any) => {
    if (index === 0) {
      // Input layer
      switch (config.dataset?.type) {
        case 'image':
          return [3, 224, 224]; // RGB, height, width
        case 'text':
          return [config.max_length || 512];
        case 'tabular':
          return [config.num_features || 10];
        case 'audio':
          return [config.num_features || 80, config.time_steps || 1000];
        default:
          return [config.input_size || 784];
      }
    } else {
      // Use previous layer's output shape
      const prevLayer = layers[index - 1];
      return calculateOutputShape(index - 1, layers, prevLayer.config);
    }
  };

  const calculateOutputShape = (index: number, layers: any[], config: any) => {
    const layer = layers[index];
    
    switch (layer.type) {
      case 'Conv2d':
        const inputChannels = config.input_channels || 3;
        const outputChannels = config.out_channels || 64;
        const kernelSize = config.kernel_size || 3;
        const padding = config.padding || 0;
        const stride = config.stride || 1;
        
        const height = Math.floor((config.input_height || 224 + 2 * padding - kernelSize) / stride + 1);
        const width = Math.floor((config.input_width || 224 + 2 * padding - kernelSize) / stride + 1);
        
        return [outputChannels, height, width];
        
      case 'Linear':
        return [config.out_features || 10];
        
      case 'LSTM':
        return [config.hidden_size || 128];
        
      case 'Embedding':
        return [config.num_embeddings || 10000, config.embedding_dim || 128];
        
      case 'TransformerLayer':
        return [config.d_model || 512];
        
      default:
        return [config.out_features || 128];
    }
  };

  const calculateParameters = (layer: any, index: number, allLayers: any[]) => {
    const config = layer.config;
    
    switch (layer.type) {
      case 'Conv2d':
        const kernelSize = config.kernel_size || 3;
        const inputChannels = config.in_channels || 3;
        const outputChannels = config.out_channels || 64;
        return kernelSize * kernelSize * inputChannels * outputChannels;
        
      case 'Linear':
        const inputFeatures = config.in_features || 784;
        const outputFeatures = config.out_features || 10;
        return inputFeatures * outputFeatures;
        
      case 'Embedding':
        return (config.num_embeddings || 10000) * (config.embedding_dim || 128);
        
      case 'LSTM':
        const hiddenSize = config.hidden_size || 128;
        const numLayers = config.num_layers || 1;
        return 4 * hiddenSize * hiddenSize * numLayers;
        
      case 'BatchNorm2d':
        return config.num_features || 64;
        
      default:
        return 0;
    }
  };

  const calculateOperations = (layer: any, index: number, allLayers: any[]) => {
    const config = layer.config;
    
    switch (layer.type) {
      case 'Conv2d':
        const inputChannels = config.in_channels || 3;
        const outputChannels = config.out_channels || 64;
        const kernelSize = config.kernel_size || 3;
        const outputHeight = config.output_height || 224;
        const outputWidth = config.output_width || 224;
        
        return kernelSize * kernelSize * inputChannels * outputChannels * outputHeight * outputWidth;
        
      case 'Linear':
        return calculateParameters(layer, index, allLayers);
        
      case 'ReLU':
        const inputSize = config.input_size || 784;
        return inputSize;
        
      default:
        return 0;
    }
  };

  const getLayerColor = (type: string) => {
    const colorMap: Record<string, string> = {
      'Input': '#3b82f6',
      'Conv2d': '#8b5cf6',
      'Linear': '#f59e0b',
      'ReLU': '#10b981',
      'Dropout': '#ef4444',
      'MaxPool2d': '#06b6d4',
      'LSTM': '#f97316',
      'Embedding': '#84cc16',
      'TransformerLayer': '#6366f1',
      'BatchNorm2d': '#ec4899'
    };
    
    return colorMap[type] || '#6b7280';
  };

  const formatNumber = (num: number) => {
    if (num >= 1e6) {
      return (num / 1e6).toFixed(1) + 'M';
    } else if (num >= 1e3) {
      return (num / 1e3).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - panOffset.x,
      y: e.clientY - panOffset.y
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prev => Math.max(0.1, Math.min(3, prev * delta)));
  };

  const resetView = () => {
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const exportDiagram = () => {
    if (!svgRef.current) return;

    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'architecture-diagram.svg';
    link.click();
    
    URL.revokeObjectURL(url);
    
    toast({
      title: "Diagram exported",
      description: "Architecture diagram saved as SVG",
    });
  };

  const totalParameters = nodes.reduce((sum, node) => sum + (node.parameters || 0), 0);
  const totalOperations = nodes.reduce((sum, node) => sum + (node.operations || 0), 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Layers className="w-5 h-5" />
              <span>Architecture Visualization</span>
            </CardTitle>
            
            <div className="flex items-center space-x-2">
              <Badge variant="outline">
                {nodes.length} layers
              </Badge>
              
              <Button size="sm" variant="outline" onClick={exportDiagram}>
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="layers">Layer View</TabsTrigger>
              <TabsTrigger value="dataflow">Data Flow</TabsTrigger>
              <TabsTrigger value="memory">Memory</TabsTrigger>
            </TabsList>

            <TabsContent value="layers" className="space-y-4">
              {/* Controls */}
              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={() => setZoom(prev => Math.min(3, prev * 1.2))}>
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setZoom(prev => Math.max(0.1, prev * 0.8))}>
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={resetView}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Zoom: {Math.round(zoom * 100)}%</span>
                </div>
              </div>

              {/* Architecture Diagram */}
              <div 
                ref={containerRef}
                className="border rounded-lg bg-gray-50 overflow-hidden relative"
                style={{ height: '500px' }}
              >
                <svg
                  ref={svgRef}
                  className="w-full h-full cursor-move"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onWheel={handleWheel}
                  viewBox={`${-panOffset.x / zoom} ${-panOffset.y / zoom} ${1000 / zoom} ${600 / zoom}`}
                >
                  {/* Connections */}
                  {connections.map((connection, index) => {
                    const fromNode = nodes.find(n => n.id === connection.from);
                    const toNode = nodes.find(n => n.id === connection.to);
                    
                    if (!fromNode || !toNode) return null;
                    
                    return (
                      <g key={index}>
                        <line
                          x1={fromNode.position.x + 60}
                          y1={fromNode.position.y + 40}
                          x2={toNode.position.x + 60}
                          y2={toNode.position.y + 40}
                          stroke="#6b7280"
                          strokeWidth="2"
                          markerEnd="url(#arrowhead)"
                        />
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
                              fill="#6b7280"
                            />
                          </marker>
                        </defs>
                      </g>
                    );
                  })}

                  {/* Layer Nodes */}
                  {nodes.map((node, index) => (
                    <g key={node.id}>
                      <rect
                        x={node.position.x}
                        y={node.position.y}
                        width="120"
                        height="80"
                        rx="8"
                        fill={getLayerColor(node.type)}
                        fillOpacity="0.8"
                        stroke="#374151"
                        strokeWidth="1"
                        className="cursor-pointer hover:fill-opacity-100 transition-all"
                        onClick={() => setSelectedNode(node)}
                      />
                      
                      <text
                        x={node.position.x + 60}
                        y={node.position.y + 25}
                        textAnchor="middle"
                        className="fill-white text-sm font-medium"
                        style={{ fontSize: `${12 / zoom}px` }}
                      >
                        {node.type}
                      </text>
                      
                      <text
                        x={node.position.x + 60}
                        y={node.position.y + 40}
                        textAnchor="middle"
                        className="fill-white text-xs"
                        style={{ fontSize: `${10 / zoom}px` }}
                      >
                        {node.name}
                      </text>
                      
                      {node.parameters && (
                        <text
                          x={node.position.x + 60}
                          y={node.position.y + 60}
                          textAnchor="middle"
                          className="fill-white text-xs"
                          style={{ fontSize: `${9 / zoom}px` }}
                        >
                          {formatNumber(node.parameters)} params
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {['Conv2d', 'Linear', 'ReLU', 'LSTM', 'Dropout'].map(type => (
                  <div key={type} className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: getLayerColor(type) }}
                    />
                    <span className="text-sm">{type}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="dataflow" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {nodes.map((node, index) => (
                  <Card key={node.id} className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <div 
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: getLayerColor(node.type) }}
                      />
                      <h4 className="font-medium text-sm">{node.name}</h4>
                    </div>
                    
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <span>{node.type}</span>
                      </div>
                      
                      {node.input_shape && (
                        <div className="flex justify-between">
                          <span>Input:</span>
                          <span>[{node.input_shape.join(', ')}]</span>
                        </div>
                      )}
                      
                      {node.output_shape && (
                        <div className="flex justify-between">
                          <span>Output:</span>
                          <span>[{node.output_shape.join(', ')}]</span>
                        </div>
                      )}
                      
                      {node.parameters !== undefined && (
                        <div className="flex justify-between">
                          <span>Params:</span>
                          <span>{formatNumber(node.parameters)}</span>
                        </div>
                      )}
                      
                      {node.operations !== undefined && (
                        <div className="flex justify-between">
                          <span>Ops:</span>
                          <span>{formatNumber(node.operations)}</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="memory" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <Cpu className="w-4 h-4" />
                    <span>Model Summary</span>
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Parameters:</span>
                      <span className="font-mono">{formatNumber(totalParameters)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Total Operations:</span>
                      <span className="font-mono">{formatNumber(totalOperations)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Model Size:</span>
                      <span className="font-mono">
                        {(totalParameters * 4 / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Architecture Type:</span>
                      <Badge>{config.architecture?.type || 'Custom'}</Badge>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Framework:</span>
                      <Badge variant="outline">{config.architecture?.framework}</Badge>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <Memory className="w-4 h-4" />
                    <span>Memory Estimates</span>
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Model Parameters:</span>
                      <span className="font-mono">
                        {(totalParameters * 4 / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Forward Pass:</span>
                      <span className="font-mono">
                        {(totalParameters * 8 / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Training (with grads):</span>
                      <span className="font-mono">
                        {(totalParameters * 12 / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Estimated Batch Size:</span>
                      <span className="font-mono">
                        {Math.max(1, Math.floor(8192 / (totalParameters / 1000000)))} samples
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Node Details Panel */}
      {selectedNode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Info className="w-4 h-4" />
              <span>Layer Details</span>
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <span className="font-medium">Name:</span>
                  <span className="ml-2">{selectedNode.name}</span>
                </div>
                
                <div>
                  <span className="font-medium">Type:</span>
                  <span className="ml-2">{selectedNode.type}</span>
                </div>
                
                {selectedNode.parameters !== undefined && (
                  <div>
                    <span className="font-medium">Parameters:</span>
                    <span className="ml-2 font-mono">{formatNumber(selectedNode.parameters)}</span>
                  </div>
                )}
                
                {selectedNode.operations !== undefined && (
                  <div>
                    <span className="font-medium">Operations:</span>
                    <span className="ml-2 font-mono">{formatNumber(selectedNode.operations)}</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-3">
                {selectedNode.input_shape && (
                  <div>
                    <span className="font-medium">Input Shape:</span>
                    <div className="ml-2 text-sm font-mono">
                      [{selectedNode.input_shape.join(', ')}]
                    </div>
                  </div>
                )}
                
                {selectedNode.output_shape && (
                  <div>
                    <span className="font-medium">Output Shape:</span>
                    <div className="ml-2 text-sm font-mono">
                      [{selectedNode.output_shape.join(', ')}]
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {Object.keys(selectedNode.config).length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h5 className="font-medium mb-2">Configuration</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {Object.entries(selectedNode.config).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-600">{key}:</span>
                      <span className="font-mono">{JSON.stringify(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex justify-end mt-4">
              <Button onClick={() => setSelectedNode(null)} variant="outline">
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};