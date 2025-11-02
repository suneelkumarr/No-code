import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Minimize, 
  Grid3X3, 
  MousePointer, 
  Move,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Copy,
  Trash2,
  RotateCw,
  Settings
} from 'lucide-react';
import { useBuilderState } from '../../stores/builderStore';
import { CanvasComponent } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import ComponentRendererRegistry from '../renderers/index';

export function CanvasWorkspace() {
  const {
    components,
    selectedComponent,
    canvasState,
    setCanvasState,
    selectComponent,
    clearSelection,
    addComponent,
    updateComponent,
    deleteComponent,
    duplicateComponent,
    collaboration,
    setShowDebugConsole
  } = useBuilderState();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(true);
      }
      if (e.key === 'Escape') {
        clearSelection();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        // Handle undo
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        // Handle redo
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
        e.preventDefault();
        // Select all
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        if (selectedComponent) {
          duplicateComponent(selectedComponent.id);
        }
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedComponent) {
          deleteComponent(selectedComponent.id);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedComponent, duplicateComponent, deleteComponent, clearSelection]);

  // Handle drag and drop from component library
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    const componentData = e.dataTransfer.getData('component');
    if (!componentData) return;

    try {
      const component = JSON.parse(componentData);
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = (e.clientX - rect.left - canvasState.panX) / canvasState.zoom;
      const y = (e.clientY - rect.top - canvasState.panY) / canvasState.zoom;

      const newComponent: CanvasComponent = {
        id: `component-${Date.now()}`,
        type: component.type,
        name: component.name,
        x: Math.round(x / 8) * 8, // Snap to 8px grid
        y: Math.round(y / 8) * 8,
        width: 160,
        height: 80,
        zIndex: components.length + 1,
        props: {
          text: component.name,
          ...component.defaultProps,
        },
        visible: true,
        locked: false,
      };

      addComponent(newComponent);
      selectComponent(newComponent.id);
    } catch (error) {
      console.error('Error parsing dropped component:', error);
    }
  }, [canvasState, components.length, addComponent, selectComponent]);

  // Handle canvas mouse events
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
      // Middle mouse button or space + left mouse = pan
      setIsPanning(true);
      setPanStart({
        x: e.clientX - canvasState.panX,
        y: e.clientY - canvasState.panY,
      });
      return;
    }

    if (e.button === 0) {
      // Left click for selection or starting drag
      if (e.target === e.currentTarget) {
        // Click on empty canvas
        clearSelection();
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });

    if (isPanning) {
      setCanvasState({
        panX: e.clientX - panStart.x,
        panY: e.clientY - panStart.y,
      });
      return;
    }

    if (isDragging && selectedComponent) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = (e.clientX - rect.left - canvasState.panX - dragOffset.x) / canvasState.zoom;
      const y = (e.clientY - rect.top - canvasState.panY - dragOffset.y) / canvasState.zoom;

      updateComponent(selectedComponent.id, {
        x: canvasState.snapToGrid ? Math.round(x / 8) * 8 : x,
        y: canvasState.snapToGrid ? Math.round(y / 8) * 8 : y,
      });
    }
  };

  const handleCanvasMouseUp = (e: React.MouseEvent) => {
    setIsDragging(false);
    setIsPanning(false);
  };

  // Handle component interactions
  const handleComponentMouseDown = (e: React.MouseEvent, component: CanvasComponent) => {
    e.stopPropagation();
    
    selectComponent(component.id);
    
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  const handleZoomIn = () => {
    const newZoom = Math.min(canvasState.zoom * 1.2, 4);
    setCanvasState({ zoom: newZoom });
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(canvasState.zoom / 1.2, 0.25);
    setCanvasState({ zoom: newZoom });
  };

  const handleZoomFit = () => {
    setCanvasState({ 
      zoom: 1, 
      panX: 0, 
      panY: 0 
    });
  };

  const toggleGrid = () => {
    setCanvasState({ gridVisible: !canvasState.gridVisible });
  };

  const toggleSnapToGrid = () => {
    setCanvasState({ snapToGrid: !canvasState.snapToGrid });
  };

  const selectedComponents = components.filter(comp => 
    canvasState.selectedComponents.includes(comp.id)
  );

  const getComponentStyle = (component: CanvasComponent) => {
    const isSelected = canvasState.selectedComponents.includes(component.id);
    const isDragged = isDragging && selectedComponent?.id === component.id;

    return {
      transform: `translate(${component.x}px, ${component.y}px)`,
      width: component.width,
      height: component.height,
      zIndex: component.zIndex,
      opacity: isDragged ? 0.6 : 1,
      cursor: isDragged ? 'grabbing' : 'grab',
    };
  };

  const getGridStyle = () => {
    if (!canvasState.gridVisible) return {};
    
    return {
      backgroundImage: `
        radial-gradient(circle, ${canvasState.gridColor || '#E5E5E5'} 1px, transparent 1px)
      `,
      backgroundSize: `${canvasState.gridSize}px ${canvasState.gridSize}px`,
    };
  };

  return (
    <div className="h-full bg-bg-page relative overflow-hidden">
      {/* Canvas Controls */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
        <Card className="p-2 bg-bg-elevated/90 backdrop-blur backdrop-blur-md border-neutral-200">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomOut}
              className="p-2"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomFit}
              className="px-3 py-1 text-sm font-medium"
              title="Fit to Screen"
            >
              {Math.round(canvasState.zoom * 100)}%
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleZoomIn}
              className="p-2"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        <Card className="p-2 bg-bg-elevated/90 backdrop-blur backdrop-blur-md border-neutral-200">
          <div className="flex items-center gap-2">
            <Button
              variant={canvasState.gridVisible ? "default" : "ghost"}
              size="sm"
              onClick={toggleGrid}
              className="p-2"
              title="Toggle Grid"
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            
            <Button
              variant={canvasState.snapToGrid ? "default" : "ghost"}
              size="sm"
              onClick={toggleSnapToGrid}
              className="p-2"
              title="Snap to Grid"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Component Actions Toolbar */}
      {selectedComponents.length > 0 && (
        <div className="absolute top-4 right-4 z-20">
          <Card className="p-2 bg-bg-elevated/90 backdrop-blur backdrop-blur-md border-neutral-200">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  selectedComponents.forEach(comp => duplicateComponent(comp.id));
                }}
                className="p-2"
                title="Duplicate"
              >
                <Copy className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  selectedComponents.forEach(comp => updateComponent(comp.id, {
                    visible: !comp.props.visible
                  }));
                }}
                className="p-2"
                title="Toggle Visibility"
              >
                {selectedComponents.some(comp => comp.props.visible !== false) ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  selectedComponents.forEach(comp => {
                    const locked = comp.props.locked;
                    updateComponent(comp.id, { locked: !locked });
                  });
                }}
                className="p-2"
                title="Toggle Lock"
              >
                {selectedComponents.some(comp => !comp.props.locked) ? (
                  <Unlock className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
              </Button>
              
              <div className="w-px h-6 bg-neutral-200" />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  selectedComponents.forEach(comp => deleteComponent(comp.id));
                }}
                className="p-2 text-error-600 hover:text-error-700"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Selection Info */}
      {selectedComponents.length > 0 && (
        <div className="absolute bottom-4 left-4 z-20">
          <Card className="px-3 py-2 bg-bg-elevated/90 backdrop-blur backdrop-blur-md border-neutral-200">
            <div className="flex items-center gap-3 text-sm">
              <Badge variant="secondary">
                {selectedComponents.length} selected
              </Badge>
              {selectedComponents.length === 1 && (
                <>
                  <span className="text-text-secondary">
                    {selectedComponent?.width} × {selectedComponent?.height}
                  </span>
                  <span className="text-text-secondary">
                    {selectedComponent?.x}, {selectedComponent?.y}
                  </span>
                </>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Collaboration Cursors */}
      {Array.from(collaboration.cursors.entries()).map(([userId, cursor]) => {
        const user = collaboration.users.find(u => u.id === userId);
        if (!user || user.id === 'current-user') return null;
        
        return (
          <div
            key={userId}
            className="absolute pointer-events-none z-30"
            style={{
              transform: `translate(${(cursor.x + canvasState.panX) * canvasState.zoom}px, ${(cursor.y + canvasState.panY) * canvasState.zoom}px)`,
            }}
          >
            <div 
              className="w-4 h-4 rounded-full border-2 border-white shadow-lg"
              style={{ backgroundColor: user.color }}
            />
            <div className="absolute top-6 left-0 px-2 py-1 bg-black text-white text-xs rounded whitespace-nowrap">
              {user.name}
            </div>
          </div>
        );
      })}

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-full relative overflow-hidden cursor-crosshair"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        style={{
          backgroundColor: '#FAFAFA',
          ...getGridStyle(),
        }}
      >
        {/* Canvas Components */}
        <div className="absolute inset-0" style={{ transform: `translate(${canvasState.panX}px, ${canvasState.panY}px) scale(${canvasState.zoom})` }}>
          {components.map((component) => {
            const isSelected = canvasState.selectedComponents.includes(component.id);
            const isLocked = component.props.locked;
            
            return (
              <div
                key={component.id}
                style={getComponentStyle(component)}
                className={`absolute border-2 rounded-lg transition-all duration-150 ${
                  isSelected 
                    ? 'border-primary-500 shadow-focus' 
                    : 'border-neutral-200 hover:border-primary-300'
                } ${isLocked ? 'opacity-75' : ''} bg-white shadow-card`}
                onMouseDown={(e) => !isLocked && handleComponentMouseDown(e, component)}
              >
                {/* Component Content */}
                <div className="w-full h-full relative">
                  {ComponentRendererRegistry.renderComponent(component)}
                </div>

                {/* Selection Handles */}
                {isSelected && !isLocked && (
                  <>
                    {/* Corner handles */}
                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-nw-resize" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-ne-resize" />
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-sw-resize" />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-se-resize" />
                    
                    {/* Side handles */}
                    <div className="absolute top-1/2 -left-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-w-resize transform -translate-y-1/2" />
                    <div className="absolute top-1/2 -right-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-e-resize transform -translate-y-1/2" />
                    <div className="absolute -top-1 left-1/2 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-n-resize transform -translate-x-1/2" />
                    <div className="absolute -bottom-1 left-1/2 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-s-resize transform -translate-x-1/2" />
                  </>
                )}

                {/* Lock Indicator */}
                {isLocked && (
                  <div className="absolute top-2 right-2">
                    <Lock className="w-4 h-4 text-neutral-400" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Canvas Instructions */}
      {components.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Card className="p-8 bg-bg-elevated/95 backdrop-blur backdrop-blur-md border-neutral-200 max-w-md text-center">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-lg font-semibold mb-2">Start Building</h3>
            <p className="text-text-secondary mb-4">
              Drag components from the library to start building your application.
            </p>
            <div className="text-sm text-text-secondary space-y-1">
              <p><kbd className="px-2 py-1 bg-neutral-100 rounded text-xs">Space + Drag</kbd> Pan canvas</p>
              <p><kbd className="px-2 py-1 bg-neutral-100 rounded text-xs">Ctrl/Cmd + Click</kbd> Multi-select</p>
              <p><kbd className="px-2 py-1 bg-neutral-100 rounded text-xs">Delete</kbd> Remove selection</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
