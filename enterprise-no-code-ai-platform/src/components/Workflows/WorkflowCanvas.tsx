import React, { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { cn } from '@/lib/utils';
import { WorkflowNode, WorkflowConnection, Workflow } from './WorkflowBuilder';
import { NodeComponent } from './NodeComponent';
import { ConnectionComponent } from './ConnectionComponent';

export interface WorkflowCanvasProps {
  workflow: Workflow;
  selectedNodes: string[];
  selectedConnection: string | null;
  onSelectNodes: (nodeIds: string[]) => void;
  onSelectConnection: (connectionId: string | null) => void;
  onUpdateNode: (nodeId: string, updates: Partial<WorkflowNode>) => void;
  onDeleteNode: (nodeId: string) => void;
  onAddConnection: (connectionData: Partial<WorkflowConnection>) => void;
  onDeleteConnection: (connectionId: string) => void;
  zoom: number;
  panOffset: { x: number; y: number };
  onPanOffsetChange: (offset: { x: number; y: number }) => void;
  className?: string;
}

export interface WorkflowCanvasRef {
  addNodeAtPosition: (nodeType: string, position: { x: number; y: number }) => void;
  centerOnNodes: () => void;
  exportCanvas: () => string;
  fitToView: () => void;
}

const GRID_SIZE = 20;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 3;

export const WorkflowCanvas = forwardRef<WorkflowCanvasRef, WorkflowCanvasProps>(
  ({
    workflow,
    selectedNodes,
    selectedConnection,
    onSelectNodes,
    onSelectConnection,
    onUpdateNode,
    onDeleteNode,
    onAddConnection,
    onDeleteConnection,
    zoom,
    panOffset,
    onPanOffsetChange,
    className
  }, ref) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const [connectionStart, setConnectionStart] = useState<{ nodeId: string; x: number; y: number } | null>(null);
    const [draggedNode, setDraggedNode] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    // Expose methods to parent component
    useImperativeHandle(ref, () => ({
      addNodeAtPosition: (nodeType: string, position: { x: number; y: number }) => {
        // Implementation would add a node at the specified position
        console.log('Add node:', nodeType, 'at position:', position);
      },
      centerOnNodes: () => {
        // Implementation would center the canvas on all nodes
        console.log('Center on nodes');
      },
      exportCanvas: () => {
        // Implementation would export canvas as image
        return '';
      },
      fitToView: () => {
        // Implementation would fit all content to view
        console.log('Fit to view');
      }
    }));

    // Handle mouse events
    const handleMouseDown = useCallback((event: React.MouseEvent) => {
      if (event.target === canvasRef.current) {
        // Click on empty canvas - clear selection
        onSelectNodes([]);
        onSelectConnection(null);
        setIsDragging(true);
      }
    }, [onSelectNodes, onSelectConnection]);

    const handleMouseMove = useCallback((event: React.MouseEvent) => {
      if (isDragging && !draggedNode) {
        // Pan the canvas
        const deltaX = event.movementX;
        const deltaY = event.movementY;
        
        onPanOffsetChange({
          x: panOffset.x + deltaX,
          y: panOffset.y + deltaY
        });
      }
    }, [isDragging, draggedNode, panOffset, onPanOffsetChange]);

    const handleMouseUp = useCallback(() => {
      setIsDragging(false);
      setDraggedNode(null);
    }, []);

    // Handle node dragging
    const handleNodeMouseDown = useCallback((event: React.MouseEvent, nodeId: string) => {
      event.stopPropagation();
      
      const node = workflow.nodes.find(n => n.id === nodeId);
      if (!node) return;

      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;

      const mouseX = (event.clientX - canvasRect.left - panOffset.x) / zoom;
      const mouseY = (event.clientY - canvasRect.top - panOffset.y) / zoom;

      setDraggedNode(nodeId);
      setDragOffset({
        x: mouseX - node.position_x,
        y: mouseY - node.position_y
      });

      // Select the node if it's not already selected
      if (!selectedNodes.includes(nodeId)) {
        onSelectNodes([nodeId]);
      }
    }, [workflow.nodes, panOffset, zoom, selectedNodes, onSelectNodes]);

    // Handle connection creation
    const handleConnectionStart = useCallback((event: React.MouseEvent, nodeId: string) => {
      event.stopPropagation();
      
      const node = workflow.nodes.find(n => n.id === nodeId);
      if (!node) return;

      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;

      const mouseX = (event.clientX - canvasRect.left - panOffset.x) / zoom;
      const mouseY = (event.clientY - canvasRect.top - panOffset.y) / zoom;

      setIsConnecting(true);
      setConnectionStart({ nodeId, x: mouseX, y: mouseY });
    }, [workflow.nodes, panOffset, zoom]);

    const handleConnectionEnd = useCallback((event: React.MouseEvent, targetNodeId: string) => {
      event.stopPropagation();
      
      if (isConnecting && connectionStart && connectionStart.nodeId !== targetNodeId) {
        // Create connection
        onAddConnection({
          source_node_id: connectionStart.nodeId,
          target_node_id: targetNodeId,
          connection_type: 'success'
        });
      }

      setIsConnecting(false);
      setConnectionStart(null);
    }, [isConnecting, connectionStart, onAddConnection]);

    // Handle node updates during dragging
    useEffect(() => {
      if (!draggedNode || !canvasRef.current) return;

      const handleDragMouseMove = (event: MouseEvent) => {
        const canvasRect = canvasRef.current!.getBoundingClientRect();
        const mouseX = (event.clientX - canvasRect.left - panOffset.x) / zoom;
        const mouseY = (event.clientY - canvasRect.top - panOffset.y) / zoom;

        const newX = Math.max(0, Math.round((mouseX - dragOffset.x) / GRID_SIZE) * GRID_SIZE);
        const newY = Math.max(0, Math.round((mouseY - dragOffset.y) / GRID_SIZE) * GRID_SIZE);

        onUpdateNode(draggedNode, { position_x: newX, position_y: newY });
      };

      const handleDragMouseUp = () => {
        setDraggedNode(null);
        document.removeEventListener('mousemove', handleDragMouseMove);
        document.removeEventListener('mouseup', handleDragMouseUp);
      };

      document.addEventListener('mousemove', handleDragMouseMove);
      document.addEventListener('mouseup', handleDragMouseUp);

      return () => {
        document.removeEventListener('mousemove', handleDragMouseMove);
        document.removeEventListener('mouseup', handleDragMouseUp);
      };
    }, [draggedNode, dragOffset, panOffset, zoom, onUpdateNode]);

    // Generate grid pattern
    const gridPattern = (
      <pattern id="grid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
        <path
          d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="1"
          opacity="0.3"
        />
      </pattern>
    );

    return (
      <div
        ref={canvasRef}
        className={cn(
          "relative w-full h-full overflow-hidden bg-gray-50 cursor-grab",
          isDragging && "cursor-grabbing",
          className
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Grid Background */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`
          }}
        >
          <defs>{gridPattern}</defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Connections Layer */}
        <svg
          ref={svgRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`
          }}
        >
          {workflow.connections.map(connection => (
            <ConnectionComponent
              key={connection.id}
              connection={connection}
              sourceNode={workflow.nodes.find(n => n.id === connection.source_node_id)!}
              targetNode={workflow.nodes.find(n => n.id === connection.target_node_id)!}
              isSelected={selectedConnection === connection.id}
              onSelect={() => onSelectConnection(connection.id)}
              onDelete={() => onDeleteConnection(connection.id)}
            />
          ))}

          {/* Preview connection while dragging */}
          {isConnecting && connectionStart && (
            <ConnectionComponent
              connection={{
                id: 'preview',
                source_node_id: connectionStart.nodeId,
                target_node_id: '',
                connection_type: 'success',
                curved: true
              } as any}
              sourceNode={workflow.nodes.find(n => n.id === connectionStart.nodeId)!}
              targetNode={null}
              isPreview={true}
            />
          )}
        </svg>

        {/* Nodes Layer */}
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${zoom}) translate(${panOffset.x / zoom}px, ${panOffset.y / zoom}px)`
          }}
        >
          {workflow.nodes.map(node => (
            <NodeComponent
              key={node.id}
              node={node}
              isSelected={selectedNodes.includes(node.id)}
              isDragging={draggedNode === node.id}
              onSelect={(event) => {
                event.stopPropagation();
                if (event.ctrlKey || event.metaKey) {
                  // Multi-select with ctrl/cmd
                  const newSelection = selectedNodes.includes(node.id)
                    ? selectedNodes.filter(id => id !== node.id)
                    : [...selectedNodes, node.id];
                  onSelectNodes(newSelection);
                } else {
                  onSelectNodes([node.id]);
                }
              }}
              onMouseDown={(event) => handleNodeMouseDown(event, node.id)}
              onConnectStart={(event) => handleConnectionStart(event, node.id)}
              onConnectEnd={(event) => handleConnectionEnd(event, node.id)}
              onUpdate={(updates) => onUpdateNode(node.id, updates)}
              onDelete={() => onDeleteNode(node.id)}
            />
          ))}
        </div>

        {/* Minimap */}
        <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-2 border">
          <div className="text-xs font-medium mb-2">Overview</div>
          <div className="relative w-32 h-20 bg-gray-100 rounded">
            {/* Simplified node representation in minimap */}
            {workflow.nodes.map(node => (
              <div
                key={node.id}
                className={cn(
                  "absolute w-1 h-1 rounded-full",
                  selectedNodes.includes(node.id) ? "bg-blue-500" : "bg-gray-400"
                )}
                style={{
                  left: `${(node.position_x / 1000) * 100}%`,
                  top: `${(node.position_y / 600) * 100}%`
                }}
              />
            ))}
          </div>
        </div>

        {/* Zoom Indicator */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg px-3 py-1 text-sm font-medium">
          {Math.round(zoom * 100)}%
        </div>

        {/* Instructions */}
        {workflow.nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-2xl mb-4">🚀</div>
              <h3 className="text-lg font-semibold mb-2">Start Building Your Workflow</h3>
              <p className="text-sm mb-4">
                Drag nodes from the left panel to create your automation workflow
              </p>
              <div className="text-xs space-y-1">
                <div>• Click and drag to move nodes</div>
                <div>• Connect nodes by dragging from the connection point</div>
                <div>• Use Ctrl/Cmd to multi-select nodes</div>
                <div>• Right-click nodes for more options</div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

WorkflowCanvas.displayName = 'WorkflowCanvas';