import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ChevronRight, ChevronLeft, Sparkles, History, AlertCircle } from 'lucide-react';
import { getComponentById } from '../../data/componentLibrary';

interface PropertiesPanelProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  isCollapsed,
  onToggleCollapse
}) => {
  const { selectedComponentId, currentProject, updateComponent } = useAppStore();
  const [activeTab, setActiveTab] = useState<'properties' | 'ai' | 'history'>('properties');

  const selectedComponent = currentProject?.components.find(c => c.id === selectedComponentId);
  const componentDefinition = selectedComponent ? getComponentById(selectedComponent.definitionId) : null;

  if (isCollapsed) {
    return (
      <div className="w-16 bg-bg-surface border-l border-neutral-200 flex flex-col items-center py-4">
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-neutral-200 rounded-md transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-neutral-700" />
        </button>
      </div>
    );
  }

  const handlePropertyChange = (propertyName: string, value: any) => {
    if (selectedComponent) {
      updateComponent(selectedComponent.id, {
        properties: {
          ...selectedComponent.properties,
          [propertyName]: value,
        },
      });
    }
  };

  return (
    <div className="w-96 bg-bg-surface border-l border-neutral-200 flex flex-col">
      {/* Header */}
      <div className="h-16 border-b border-neutral-200 flex items-center justify-between px-4">
        <h2 className="text-subtitle font-semibold text-neutral-900">Properties</h2>
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-neutral-200 rounded-md transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-neutral-700" />
        </button>
      </div>

      {selectedComponent ? (
        <>
          {/* Tabs */}
          <div className="flex border-b border-neutral-200">
            <button
              onClick={() => setActiveTab('properties')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'properties'
                  ? 'text-primary-500 border-b-2 border-primary-500'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              Properties
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'ai'
                  ? 'text-primary-500 border-b-2 border-primary-500'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              AI
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'history'
                  ? 'text-primary-500 border-b-2 border-primary-500'
                  : 'text-neutral-700 hover:text-neutral-900'
              }`}
            >
              <History className="w-4 h-4" />
              History
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'properties' && (
              <div className="space-y-6">
                {/* Component Info */}
                <div>
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2 block">
                    Component Type
                  </label>
                  <div className="text-sm font-medium text-neutral-900">{selectedComponent.type}</div>
                </div>

                {/* Component Name */}
                <div>
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2 block">
                    Name
                  </label>
                  <input
                    type="text"
                    value={selectedComponent.name}
                    onChange={(e) => updateComponent(selectedComponent.id, { name: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                  />
                </div>

                {/* Position */}
                <div>
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2 block">
                    Position
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block">X</label>
                      <input
                        type="number"
                        value={Math.round(selectedComponent.position.x)}
                        onChange={(e) => updateComponent(selectedComponent.id, {
                          position: { ...selectedComponent.position, x: parseInt(e.target.value) || 0 }
                        })}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block">Y</label>
                      <input
                        type="number"
                        value={Math.round(selectedComponent.position.y)}
                        onChange={(e) => updateComponent(selectedComponent.id, {
                          position: { ...selectedComponent.position, y: parseInt(e.target.value) || 0 }
                        })}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Size */}
                <div>
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2 block">
                    Size
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block">Width</label>
                      <input
                        type="number"
                        value={Math.round(selectedComponent.size.width)}
                        onChange={(e) => updateComponent(selectedComponent.id, {
                          size: { ...selectedComponent.size, width: parseInt(e.target.value) || 100 }
                        })}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-neutral-500 mb-1 block">Height</label>
                      <input
                        type="number"
                        value={Math.round(selectedComponent.size.height)}
                        onChange={(e) => updateComponent(selectedComponent.id, {
                          size: { ...selectedComponent.size, height: parseInt(e.target.value) || 100 }
                        })}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Component-specific properties */}
                {componentDefinition?.properties.map((prop) => (
                  <div key={prop.name}>
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wide mb-2 block">
                      {prop.label}
                    </label>
                    {prop.description && (
                      <p className="text-xs text-neutral-500 mb-2">{prop.description}</p>
                    )}
                    {prop.type === 'text' && (
                      <input
                        type="text"
                        value={selectedComponent.properties[prop.name] || ''}
                        onChange={(e) => handlePropertyChange(prop.name, e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    )}
                    {prop.type === 'number' && (
                      <input
                        type="number"
                        value={selectedComponent.properties[prop.name] || 0}
                        onChange={(e) => handlePropertyChange(prop.name, parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      />
                    )}
                    {prop.type === 'boolean' && (
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedComponent.properties[prop.name] || false}
                          onChange={(e) => handlePropertyChange(prop.name, e.target.checked)}
                          className="w-4 h-4 text-primary-500 border-neutral-300 rounded focus:ring-primary-500"
                        />
                        <span className="text-sm text-neutral-700">Enabled</span>
                      </label>
                    )}
                    {prop.type === 'select' && prop.options && (
                      <select
                        value={selectedComponent.properties[prop.name] || ''}
                        onChange={(e) => handlePropertyChange(prop.name, e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
                      >
                        {prop.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    )}
                    {prop.type === 'color' && (
                      <input
                        type="color"
                        value={selectedComponent.properties[prop.name] || '#000000'}
                        onChange={(e) => handlePropertyChange(prop.name, e.target.value)}
                        className="w-full h-10 border border-neutral-200 rounded-md cursor-pointer"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-4">
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-5 h-5 text-primary-500 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-primary-900 mb-1">AI Assistant</h3>
                      <p className="text-xs text-primary-700">
                        Get suggestions for improving your component configuration and layout.
                      </p>
                    </div>
                  </div>
                </div>
                <textarea
                  placeholder="Ask AI for help with this component..."
                  className="w-full px-3 py-2 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all resize-none"
                  rows={4}
                />
                <button className="w-full px-4 py-2 bg-primary-500 text-white rounded-md hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-card-hover transition-all duration-normal text-sm font-semibold">
                  Get AI Suggestions
                </button>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <div className="text-sm text-neutral-500 text-center py-8">
                  No history available for this component yet
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
            <div className="text-sm font-medium text-neutral-500">
              No component selected
            </div>
            <div className="text-xs text-neutral-400 mt-1">
              Select a component on the canvas to edit its properties
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
