import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { CanvasComponent as CanvasComponentType, ComponentDefinition } from '../../types';
import { CanvasComponent } from '../builder/CanvasComponent';

export const BuilderCanvas = () => {
  const {
    currentProject,
    zoom,
    setZoom,
    selectedComponentId,
    setSelectedComponent,
    addComponent,
    updateComponent,
  } = useAppStore();

  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);

    const componentData = e.dataTransfer.getData('component');
    if (!componentData) return;

    const definition: ComponentDefinition = JSON.parse(componentData);
    const canvas = e.currentTarget.getBoundingClientRect();
    
    // Calculate position relative to canvas
    const x = (e.clientX - canvas.left) / (zoom / 100);
    const y = (e.clientY - canvas.top) / (zoom / 100);

    const newComponent: CanvasComponentType = {
      id: uuidv4(),
      definitionId: definition.id,
      type: definition.name,
      name: `${definition.name} ${Date.now()}`,
      position: { x, y },
      size: { width: 200, height: 100 },
      properties: { ...definition.defaultProps },
    };

    addComponent(newComponent);
    setSelectedComponent(newComponent.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedComponent(null);
    }
  };

  const zoomLevels = [25, 50, 75, 100, 150, 200, 400];
  const currentZoomIndex = zoomLevels.indexOf(zoom);

  const handleZoomIn = () => {
    const nextIndex = Math.min(currentZoomIndex + 1, zoomLevels.length - 1);
    setZoom(zoomLevels[nextIndex]);
  };

  const handleZoomOut = () => {
    const nextIndex = Math.max(currentZoomIndex - 1, 0);
    setZoom(zoomLevels[nextIndex]);
  };

  const handleResetZoom = () => {
    setZoom(100);
  };

  return (
    <div className="flex-1 bg-bg-page relative flex flex-col">
      {/* Canvas Area */}
      <div
        className={`flex-1 overflow-auto canvas-grid ${
          isDraggingOver ? 'bg-primary-50' : ''
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleCanvasClick}
      >
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top left',
            minWidth: '100%',
            minHeight: '100%',
            position: 'relative',
          }}
        >
          {/* Render Components */}
          {currentProject?.components.map((component) => (
            <CanvasComponent
              key={component.id}
              component={component}
              isSelected={selectedComponentId === component.id}
              onSelect={() => setSelectedComponent(component.id)}
              onUpdate={(updates) => updateComponent(component.id, updates)}
            />
          ))}

          {/* Empty State */}
          {(!currentProject?.components || currentProject.components.length === 0) && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-lg font-semibold text-neutral-500 mb-2">
                  Drag a component to start building
                </div>
                <div className="text-sm text-neutral-400">
                  Select from the component library on the left
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-white rounded-lg shadow-card border border-neutral-200 p-2">
        <button
          onClick={handleZoomOut}
          disabled={currentZoomIndex === 0}
          className="p-2 hover:bg-neutral-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4 text-neutral-700" />
        </button>
        
        <button
          onClick={handleResetZoom}
          className="px-3 py-1 hover:bg-neutral-100 rounded-md transition-colors text-sm font-medium text-neutral-700 min-w-[60px]"
        >
          {zoom}%
        </button>
        
        <button
          onClick={handleZoomIn}
          disabled={currentZoomIndex === zoomLevels.length - 1}
          className="p-2 hover:bg-neutral-100 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4 text-neutral-700" />
        </button>
        
        <div className="w-px h-6 bg-neutral-200 mx-1" />
        
        <button
          onClick={handleResetZoom}
          className="p-2 hover:bg-neutral-100 rounded-md transition-colors"
          title="Fit to Screen"
        >
          <Maximize2 className="w-4 h-4 text-neutral-700" />
        </button>
      </div>
    </div>
  );
};
