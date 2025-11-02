import React, { useState, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreVertical, 
  Trash2, 
  Settings, 
  Copy, 
  Play,
  Square,
  Circle,
  Triangle,
  Diamond,
  Hexagon
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { WorkflowNode } from './WorkflowBuilder';

export interface NodeComponentProps {
  node: WorkflowNode;
  isSelected: boolean;
  isDragging: boolean;
  onSelect: (event: React.MouseEvent) => void;
  onMouseDown: (event: React.MouseEvent) => void;
  onConnectStart: (event: React.MouseEvent) => void;
  onConnectEnd: (event: React.MouseEvent) => void;
  onUpdate: (updates: Partial<WorkflowNode>) => void;
  onDelete: () => void;
  className?: string;
}

// Node type icons and colors
const NODE_TYPE_CONFIG = {
  trigger: {
    icon: Play,
    color: 'bg-blue-500',
    borderColor: 'border-blue-300',
    textColor: 'text-blue-700'
  },
  action: {
    icon: Circle,
    color: 'bg-green-500',
    borderColor: 'border-green-300',
    textColor: 'text-green-700'
  },
  condition: {
    icon: Diamond,
    color: 'bg-yellow-500',
    borderColor: 'border-yellow-300',
    textColor: 'text-yellow-700'
  },
  loop: {
    icon: Hexagon,
    color: 'bg-purple-500',
    borderColor: 'border-purple-300',
    textColor: 'text-purple-700'
  },
  logic: {
    icon: Triangle,
    color: 'bg-orange-500',
    borderColor: 'border-orange-300',
    textColor: 'text-orange-700'
  },
  utility: {
    icon: Square,
    color: 'bg-gray-500',
    borderColor: 'border-gray-300',
    textColor: 'text-gray-700'
  },
  default: {
    icon: Circle,
    color: 'bg-slate-500',
    borderColor: 'border-slate-300',
    textColor: 'text-slate-700'
  }
};

const getNodeConfig = (nodeType: string) => {
  const config = NODE_TYPE_CONFIG[nodeType as keyof typeof NODE_TYPE_CONFIG];
  return config || NODE_TYPE_CONFIG.default;
};

export const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  isSelected,
  isDragging,
  onSelect,
  onMouseDown,
  onConnectStart,
  onConnectEnd,
  onUpdate,
  onDelete,
  className
}) => {
  const nodeConfig = getNodeConfig(node.category);
  const IconComponent = nodeConfig.icon;
  const [showConnections, setShowConnections] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    // Right-click handled by dropdown menu
  };

  const handleDoubleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    // Double-click to edit node configuration
  };

  return (
    <div
      ref={nodeRef}
      className={cn(
        "absolute group cursor-pointer select-none",
        isDragging && "z-50",
        className
      )}
      style={{
        left: node.position_x,
        top: node.position_y,
        width: node.width,
        height: node.height,
        transform: isDragging ? 'scale(1.05)' : 'scale(1)',
        transition: isDragging ? 'none' : 'transform 0.2s ease'
      }}
      onClick={onSelect}
      onMouseDown={onMouseDown}
      onContextMenu={handleContextMenu}
      onDoubleClick={handleDoubleClick}
    >
      {/* Node Body */}
      <div
        className={cn(
          "relative w-full h-full rounded-lg border-2 shadow-lg transition-all duration-200",
          isSelected
            ? "border-blue-400 shadow-blue-200"
            : nodeConfig.borderColor,
          "bg-white hover:shadow-xl",
          node.is_active ? "" : "opacity-50"
        )}
      >
        {/* Node Header */}
        <div
          className={cn(
            "flex items-center justify-between p-2 rounded-t-lg",
            nodeConfig.color,
            "text-white"
          )}
          style={{ height: '32px' }}
        >
          <div className="flex items-center space-x-2">
            <IconComponent className="h-4 w-4" />
            <span className="text-xs font-medium truncate">{node.name}</span>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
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
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Node Content */}
        <div className="p-3 h-full flex flex-col justify-center">
          <div className="text-center">
            <Badge variant="outline" className={cn("text-xs", nodeConfig.textColor)}>
              {node.category}
            </Badge>
            {node.config?.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                {node.config.description}
              </p>
            )}
          </div>
        </div>

        {/* Connection Points */}
        <div className="absolute inset-y-0 -left-1 flex items-center">
          {/* Input Connection Point */}
          <div
            className="w-2 h-2 bg-green-400 rounded-full border-2 border-white shadow cursor-crosshair opacity-0 group-hover:opacity-100 transition-opacity"
            onMouseDown={(e) => {
              e.stopPropagation();
              onConnectStart(e);
            }}
            onMouseUp={(e) => {
              e.stopPropagation();
              onConnectEnd(e);
            }}
            title="Input"
          />
        </div>
        
        <div className="absolute inset-y-0 -right-1 flex items-center">
          {/* Output Connection Point */}
          <div
            className="w-2 h-2 bg-blue-400 rounded-full border-2 border-white shadow cursor-crosshair opacity-0 group-hover:opacity-100 transition-opacity"
            onMouseDown={(e) => {
              e.stopPropagation();
              onConnectStart(e);
            }}
            onMouseUp={(e) => {
              e.stopPropagation();
              onConnectEnd(e);
            }}
            title="Output"
          />
        </div>

        {/* Status Indicators */}
        {node.is_active && (
          <div className="absolute -top-1 -right-1">
            <div className="w-2 h-2 bg-green-500 rounded-full border border-white" />
          </div>
        )}

        {/* Error Indicator */}
        {node.error_handling?.strategy === 'fail' && (
          <div className="absolute -top-1 -left-1">
            <div className="w-2 h-2 bg-red-500 rounded-full border border-white" />
          </div>
        )}

        {/* Selection Indicator */}
        {isSelected && (
          <div className="absolute inset-0 rounded-lg border-2 border-blue-400 pointer-events-none" />
        )}
      </div>

      {/* Hover Effect */}
      <div
        className={cn(
          "absolute inset-0 rounded-lg border-2 border-blue-300 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity",
          isSelected && "opacity-100"
        )}
      />
    </div>
  );
};