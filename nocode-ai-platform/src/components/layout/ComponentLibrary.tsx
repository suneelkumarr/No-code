import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import * as Icons from 'lucide-react';
import { componentLibrary, categories } from '../../data/componentLibrary';
import { ComponentDefinition } from '../../types';

interface ComponentLibraryProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const ComponentLibrary: React.FC<ComponentLibraryProps> = ({
  isCollapsed,
  onToggleCollapse
}) => {
  const [selectedCategory, setSelectedCategory] = useState('UI Components');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredComponents = componentLibrary.filter(component => {
    const matchesCategory = component.category === selectedCategory;
    const matchesSearch = component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         component.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleDragStart = (e: React.DragEvent, component: ComponentDefinition) => {
    e.dataTransfer.setData('component', JSON.stringify(component));
  };

  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className="w-6 h-6" /> : null;
  };

  if (isCollapsed) {
    return (
      <div className="w-16 bg-bg-surface border-r border-neutral-200 flex flex-col items-center py-4">
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-neutral-200 rounded-md transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-neutral-700" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-bg-surface border-r border-neutral-200 flex flex-col">
      {/* Header */}
      <div className="h-16 border-b border-neutral-200 flex items-center justify-between px-4">
        <h2 className="text-subtitle font-semibold text-neutral-900">Components</h2>
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-neutral-200 rounded-md transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-neutral-700" />
        </button>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-neutral-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
          <input
            type="text"
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-neutral-200 rounded-md text-sm focus:outline-none focus:shadow-focus transition-all"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-4 py-2 border-b border-neutral-200 overflow-x-auto">
        <div className="flex gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {category.replace(' Components', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Component Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredComponents.map((component) => (
            <div
              key={component.id}
              draggable
              onDragStart={(e) => handleDragStart(e, component)}
              className="bg-white border border-neutral-200 rounded-lg p-4 cursor-grab active:cursor-grabbing hover:-translate-y-1 hover:scale-[1.02] hover:shadow-card-hover transition-all duration-normal"
            >
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center text-primary-500">
                  {getIcon(component.icon)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-neutral-900 line-clamp-1">
                    {component.name}
                  </div>
                  <div className="text-xs text-neutral-500 line-clamp-2 mt-1">
                    {component.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
