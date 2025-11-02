import React, { useCallback, useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Database, 
  Filter, 
  Target, 
  Plus, 
  Play, 
  Pause, 
  Square, 
  Settings,
  MoreHorizontal,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { PipelineConfig, PipelineStep, DataSource, DataTarget, Transformation } from './types';

interface ETLBuilderCanvasProps {
  config: PipelineConfig;
  onConfigUpdate: (config: Partial<PipelineConfig>) => void;
  selectedStep: PipelineStep | null;
  onStepSelect: (step: PipelineStep | null) => void;
  isExecuting: boolean;
}

export function ETLPipelineBuilderCanvas({
  config,
  onConfigUpdate,
  selectedStep,
  onStepSelect,
  isExecuting
}: ETLBuilderCanvasProps) {
  const [draggedItem, setDraggedItem] = useState<{ type: string; data: any } | null>(null);
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Get step icon based on type
  const getStepIcon = (type: string) => {
    switch (type) {
      case 'source':
        return <Database className="h-5 w-5" />;
      case 'transform':
        return <Filter className="h-5 w-5" />;
      case 'target':
        return <Target className="h-5 w-5" />;
      default:
        return <Settings className="h-5 w-5" />;
    }
  };

  // Get step color based on type
  const getStepColor = (type: string) => {
    switch (type) {
      case 'source':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'transform':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'target':
        return 'bg-purple-100 border-purple-300 text-purple-800';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  // Handle canvas drag
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsDragging(true);
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        setCanvasOffset({
          x: e.clientX - rect.left - canvasOffset.x,
          y: e.clientY - rect.top - canvasOffset.y
        });
      }
    }
  }, [canvasOffset]);

  const handleCanvasMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setCanvasOffset({
        x: e.clientX - rect.left - canvasOffset.x,
        y: e.clientY - rect.top - canvasOffset.y
      });
    }
  }, [isDragging, canvasOffset]);

  const handleCanvasMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Handle drop on canvas
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    if (!draggedItem || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - canvasOffset.x) / canvasScale;
    const y = (e.clientY - rect.top - canvasOffset.y) / canvasScale;
    
    const newStep: PipelineStep = {
      id: `step_${Date.now()}`,
      name: draggedItem.data.name || 'New Step',
      type: draggedItem.type as 'source' | 'transform' | 'target',
      position: { x, y },
      transformations: [],
      config: draggedItem.data.config || {}
    };
    
    // Add step to pipeline
    const updatedSteps = [...config.steps, newStep];
    onConfigUpdate({ steps: updatedSteps });
    
    setDraggedItem(null);
  }, [draggedItem, config.steps, canvasOffset, canvasScale, onConfigUpdate]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  // Handle step selection
  const handleStepClick = useCallback((step: PipelineStep, e: React.MouseEvent) => {
    e.stopPropagation();
    onStepSelect(step.id === selectedStep?.id ? null : step);
  }, [selectedStep, onStepSelect]);

  // Handle step deletion
  const handleStepDelete = useCallback((stepId: string) => {
    const updatedSteps = config.steps.filter(step => step.id !== stepId);
    onConfigUpdate({ steps: updatedSteps });
    
    if (selectedStep?.id === stepId) {
      onStepSelect(null);
    }
  }, [config.steps, selectedStep, onStepSelect, onConfigUpdate]);

  // Handle step duplication
  const handleStepDuplicate = useCallback((step: PipelineStep) => {
    const duplicatedStep: PipelineStep = {
      ...step,
      id: `step_${Date.now()}`,
      name: `${step.name} (Copy)`,
      position: {
        x: step.position.x + 50,
        y: step.position.y + 50
      }
    };
    
    const updatedSteps = [...config.steps, duplicatedStep];
    onConfigUpdate({ steps: updatedSteps });
  }, [config.steps, onConfigUpdate]);

  // Handle step movement
  const handleStepMove = useCallback((stepId: string, newPosition: { x: number; y: number }) => {
    const updatedSteps = config.steps.map(step =>
      step.id === stepId
        ? { ...step, position: newPosition }
        : step
    );
    onConfigUpdate({ steps: updatedSteps });
  }, [config.steps, onConfigUpdate]);

  // Canvas zoom controls
  const handleZoomIn = () => setCanvasScale(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setCanvasScale(prev => Math.max(prev / 1.2, 0.3));
  const handleZoomReset = () => {
    setCanvasScale(1);
    setCanvasOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    document.addEventListener('mousemove', handleCanvasMouseMove);
    document.addEventListener('mouseup', handleCanvasMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleCanvasMouseMove);
      document.removeEventListener('mouseup', handleCanvasMouseUp);
    };
  }, [handleCanvasMouseMove, handleCanvasMouseUp]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Canvas Toolbar */}
      <div className="border-b bg-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomOut}
          >
            -
          </Button>
          <span className="text-sm font-medium min-w-12 text-center">
            {Math.round(canvasScale * 100)}%
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomIn}
          >
            +
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomReset}
            className="ml-2"
          >
            Reset
          </Button>
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant="outline">
            {config.steps.length} Steps
          </Badge>
          
          {config.steps.filter(s => s.source).length > 0 && (
            <Badge variant="secondary">
              {config.steps.filter(s => s.source).length} Sources
            </Badge>
          )}
          
          {config.steps.filter(s => s.transformations.length > 0).length > 0 && (
            <Badge variant="secondary">
              {config.steps.filter(s => s.transformations.length > 0).length} Transforms
            </Badge>
          )}
          
          {config.steps.filter(s => s.target).length > 0 && (
            <Badge variant="secondary">
              {config.steps.filter(s => s.target).length} Targets
            </Badge>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div 
        ref={canvasRef}
        className="flex-1 overflow-hidden relative cursor-grab active:cursor-grabbing"
        onMouseDown={handleCanvasMouseDown}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div 
          className="w-full h-full"
          style={{
            transform: `scale(${canvasScale}) translate(${canvasOffset.x}px, ${canvasOffset.y}px)`,
            transformOrigin: '0 0'
          }}
        >
          {/* Canvas Background Grid */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px'
            }}
          />
          
          {/* Pipeline Steps */}
          {config.steps.map((step) => (
            <StepNode
              key={step.id}
              step={step}
              isSelected={selectedStep?.id === step.id}
              isExecuting={isExecuting}
              onClick={(e) => handleStepClick(step, e)}
              onDelete={() => handleStepDelete(step.id)}
              onDuplicate={() => handleStepDuplicate(step)}
              onMove={(position) => handleStepMove(step.id, position)}
              getStepIcon={getStepIcon}
              getStepColor={getStepColor}
            />
          ))}

          {/* Connection Lines */}
          {config.steps.length > 1 && (
            <ConnectionLines steps={config.steps} />
          )}

          {/* Empty State */}
          {config.steps.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Card className="w-96">
                <CardContent className="p-8 text-center">
                  <div className="mb-4">
                    <Plus className="h-12 w-12 text-gray-400 mx-auto" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Start Building Your Pipeline</h3>
                  <p className="text-gray-600 mb-4">
                    Drag and drop components from the left panel to build your ETL pipeline
                  </p>
                  <div className="flex justify-center space-x-2">
                    <div className="flex items-center space-x-1">
                      <Database className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-gray-600">Sources</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Filter className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-gray-600">Transforms</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Target className="h-4 w-4 text-purple-600" />
                      <span className="text-sm text-gray-600">Targets</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Canvas Footer Info */}
      <div className="border-t bg-white px-4 py-2 text-xs text-gray-500">
        <div className="flex items-center justify-between">
          <div>
            Position: {canvasOffset.x.toFixed(0)}, {canvasOffset.y.toFixed(0)} | 
            Scale: {(canvasScale * 100).toFixed(0)}%
          </div>
          <div className="flex items-center space-x-4">
            {isExecuting && (
              <div className="flex items-center space-x-1 text-green-600">
                <div className="h-2 w-2 bg-green-600 rounded-full animate-pulse" />
                <span>Pipeline Running</span>
              </div>
            )}
            <span>Click and drag to move | Right-click for options</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Step Node Component
interface StepNodeProps {
  step: PipelineStep;
  isSelected: boolean;
  isExecuting: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (position: { x: number; y: number }) => void;
  getStepIcon: (type: string) => React.ReactNode;
  getStepColor: (type: string) => string;
}

function StepNode({
  step,
  isSelected,
  isExecuting,
  onClick,
  onDelete,
  onDuplicate,
  onMove,
  getStepIcon,
  getStepColor
}: StepNodeProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [stepStartPosition, setStepStartPosition] = useState(step.position);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onClick(e);
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY
    });
    setStepStartPosition(step.position);
  }, [onClick, step.position]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      onMove({
        x: stepStartPosition.x + deltaX,
        y: stepStartPosition.y + deltaY
      });
    }
  }, [isDragging, dragStart, stepStartPosition, onMove]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const stepColorClass = getStepColor(step.type);
  const isActive = isExecuting && step.type !== 'source';

  return (
    <div
      className={`absolute cursor-pointer transition-all duration-200 ${
        isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      } ${isDragging ? 'z-50' : 'z-10'}`}
      style={{
        left: step.position.x,
        top: step.position.y,
        transform: isDragging ? 'scale(1.05)' : 'scale(1)'
      }}
      onClick={onClick}
      onMouseDown={handleMouseDown}
    >
      <Card className={`w-64 ${stepColorClass} ${isActive ? 'shadow-lg' : 'shadow-md'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              {getStepIcon(step.type)}
              <h4 className="font-semibold text-sm">{step.name}</h4>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onDuplicate}>
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onDelete} className="text-red-600">
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Type</span>
              <Badge variant="outline" className="text-xs">
                {step.type}
              </Badge>
            </div>
            
            {step.source && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Source</span>
                <span className="font-medium">{step.source.name}</span>
              </div>
            )}
            
            {step.target && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Target</span>
                <span className="font-medium">{step.target.name}</span>
              </div>
            )}
            
            {step.transformations.length > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Transforms</span>
                <span className="font-medium">{step.transformations.length}</span>
              </div>
            )}
          </div>
          
          {isActive && (
            <div className="mt-2 flex items-center space-x-1 text-xs">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-600">Processing...</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Connection Lines Component
interface ConnectionLinesProps {
  steps: PipelineStep[];
}

function ConnectionLines({ steps }: ConnectionLinesProps) {
  // This would render SVG lines connecting pipeline steps
  // For now, it's a placeholder for the connection logic
  
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none">
      {/* Connection lines would be rendered here */}
      {/* This would require more complex logic to determine which steps should be connected */}
    </svg>
  );
}