import React, { useState, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreVertical, 
  Trash2, 
  Edit3,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { WorkflowConnection, WorkflowNode } from './WorkflowBuilder';

export interface ConnectionComponentProps {
  connection: WorkflowConnection;
  sourceNode: WorkflowNode;
  targetNode: WorkflowNode | null;
  isSelected?: boolean;
  isPreview?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  className?: string;
}

// Connection type styles
const CONNECTION_TYPE_CONFIG = {
  success: {
    color: '#10B981', // green-500
    strokeColor: '#065F46', // green-800
    icon: CheckCircle,
    label: 'Success'
  },
  error: {
    color: '#EF4444', // red-500
    strokeColor: '#991B1B', // red-800
    icon: XCircle,
    label: 'Error'
  },
  default: {
    color: '#6B7280', // gray-500
    strokeColor: '#374151', // gray-700
    icon: AlertCircle,
    label: 'Default'
  },
  conditional: {
    color: '#F59E0B', // yellow-500
    strokeColor: '#92400E', // yellow-800
    icon: AlertCircle,
    label: 'Conditional'
  }
};

interface ConnectionPathData {
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourceNode: WorkflowNode;
  targetNode: WorkflowNode | null;
}

// Generate SVG path for curved connection
const generateConnectionPath = (data: ConnectionPathData): string => {
  const { sourceX, sourceY, targetX, targetY, sourceNode, targetNode } = data;
  
  if (!targetNode) {
    // Preview connection - draw to mouse position
    const midX = (sourceX + targetX) / 2;
    return `M ${sourceX} ${sourceY} Q ${midX} ${sourceY} ${targetX} ${targetY}`;
  }

  // Calculate control points for smooth curve
  const dx = Math.abs(targetX - sourceX);
  const curveOffset = Math.min(dx * 0.5, 100);

  const sourceControlX = sourceX + curveOffset;
  const targetControlX = targetX - curveOffset;

  if (sourceX < targetX) {
    // Left to right
    return `M ${sourceX} ${sourceY} C ${sourceControlX} ${sourceY} ${targetControlX} ${targetY} ${targetX} ${targetY}`;
  } else {
    // Right to left
    return `M ${sourceX} ${sourceY} C ${sourceControlX} ${sourceY} ${targetControlX} ${targetY} ${targetX} ${targetY}`;
  }
};

// Calculate connection points
const getConnectionPoints = (sourceNode: WorkflowNode, targetNode: WorkflowNode | null) => {
  const sourceCenterX = sourceNode.position_x + sourceNode.width / 2;
  const sourceCenterY = sourceNode.position_y + sourceNode.height / 2;
  
  let targetCenterX, targetCenterY;
  
  if (targetNode) {
    targetCenterX = targetNode.position_x + targetNode.width / 2;
    targetCenterY = targetNode.position_y + targetNode.height / 2;
  } else {
    // Preview connection - use source center
    targetCenterX = sourceCenterX;
    targetCenterY = sourceCenterY;
  }

  return {
    sourceX: sourceCenterX,
    sourceY: sourceCenterY,
    targetX: targetCenterX,
    targetY: targetCenterY
  };
};

export const ConnectionComponent: React.FC<ConnectionComponentProps> = ({
  connection,
  sourceNode,
  targetNode,
  isSelected = false,
  isPreview = false,
  onSelect,
  onDelete,
  className
}) => {
  const [hovered, setHovered] = useState(false);
  const pathRef = useRef<SVGPathElement>(null);
  
  const connectionConfig = CONNECTION_TYPE_CONFIG[connection.connection_type as keyof typeof CONNECTION_TYPE_CONFIG] || CONNECTION_TYPE_CONFIG.default;
  const IconComponent = connectionConfig.icon;
  
  const connectionPoints = getConnectionPoints(sourceNode, targetNode);
  const pathData = generateConnectionPath({
    ...connectionPoints,
    sourceNode,
    targetNode
  });

  // Calculate midpoint for label positioning
  const midX = (connectionPoints.sourceX + connectionPoints.targetX) / 2;
  const midY = (connectionPoints.sourceY + connectionPoints.targetY) / 2;

  const handleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    onSelect?.();
  };

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  if (isPreview) {
    return (
      <path
        ref={pathRef}
        d={pathData}
        stroke={connectionConfig.color}
        strokeWidth="2"
        strokeDasharray="5,5"
        fill="none"
        opacity="0.7"
        className="pointer-events-none"
      />
    );
  }

  return (
    <g
      className={cn("cursor-pointer", className)}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Connection Path */}
      <path
        ref={pathRef}
        d={pathData}
        stroke={connectionConfig.color}
        strokeWidth={isSelected || hovered ? "3" : "2"}
        fill="none"
        opacity={isSelected || hovered ? 1 : 0.8}
        className="transition-all duration-200"
        markerEnd={`url(#arrow-${connection.connection_type})`}
      />
      
      {/* Connection Label */}
      {(connection.label || connection.condition_expression) && (isSelected || hovered) && (
        <g>
          <rect
            x={midX - 30}
            y={midY - 10}
            width="60"
            height="20"
            fill="white"
            stroke={connectionConfig.strokeColor}
            strokeWidth="1"
            rx="4"
            opacity="0.95"
          />
          <text
            x={midX}
            y={midY + 3}
            textAnchor="middle"
            className="text-xs fill-gray-700 font-medium"
          >
            {connection.label || 'Conditional'}
          </text>
        </g>
      )}

      {/* Connection Actions */}
      {(isSelected || hovered) && (
        <g>
          {/* Action Button */}
          <circle
            cx={midX}
            cy={midY}
            r="12"
            fill="white"
            stroke={connectionConfig.strokeColor}
            strokeWidth="2"
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              // Handle connection action
            }}
          />
          <text
            x={midX}
            y={midY + 4}
            textAnchor="middle"
            className="text-xs fill-gray-600 pointer-events-none"
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <foreignObject
                  x={midX - 8}
                  y={midY - 8}
                  width="16"
                  height="16"
                  className="pointer-events-auto"
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-4 h-4 p-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="h-3 w-3" />
                  </Button>
                </foreignObject>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-32">
                <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </text>
        </g>
      )}

      {/* Arrow Marker Definition */}
      <defs>
        <marker
          id={`arrow-${connection.connection_type}`}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path
            d="M 0 0 L 10 5 L 0 10 z"
            fill={connectionConfig.color}
            opacity={isSelected || hovered ? 1 : 0.8}
          />
        </marker>
      </defs>

      {/* Connection Type Badge */}
      {isSelected && (
        <g>
          <rect
            x={midX - 20}
            y={midY + 15}
            width="40"
            height="16"
            fill={connectionConfig.color}
            rx="8"
          />
          <text
            x={midX}
            y={midY + 26}
            textAnchor="middle"
            className="text-xs fill-white font-medium"
          >
            {connectionConfig.label}
          </text>
        </g>
      )}
    </g>
  );
};