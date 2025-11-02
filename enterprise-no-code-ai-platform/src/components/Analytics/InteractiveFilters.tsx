import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Filter, 
  Plus, 
  Search, 
  X, 
  Calendar,
  Tag,
  Sliders,
  RefreshCw
} from 'lucide-react';
import { FilterConfig } from './types';

interface InteractiveFiltersProps {
  filters: FilterConfig[];
  onFiltersUpdate: (filters: FilterConfig[]) => void;
}

const InteractiveFilters: React.FC<InteractiveFiltersProps> = ({
  filters,
  onFiltersUpdate
}) => {
  const [newFilter, setNewFilter] = useState<Partial<FilterConfig>>({
    field: '',
    type: 'text',
    label: '',
    placeholder: ''
  });

  const filterTypes = [
    { value: 'text', label: 'Text Search', icon: Search },
    { value: 'number', label: 'Number Range', icon: Sliders },
    { value: 'date', label: 'Date Picker', icon: Calendar },
    { value: 'date_range', label: 'Date Range', icon: Calendar },
    { value: 'select', label: 'Dropdown', icon: Tag },
    { value: 'multiselect', label: 'Multi-Select', icon: Tag },
    { value: 'boolean', label: 'True/False', icon: Filter }
  ];

  const predefinedFilters = [
    {
      name: 'Date Range Filter',
      description: 'Filter data by date range',
      config: {
        field: 'date_range',
        type: 'date_range' as const,
        label: 'Date Range',
        required: true
      }
    },
    {
      name: 'Category Filter',
      description: 'Filter by categories',
      config: {
        field: 'category',
        type: 'select' as const,
        label: 'Category',
        options: ['All', 'Electronics', 'Clothing', 'Books', 'Home'],
        required: false
      }
    },
    {
      name: 'Status Filter',
      description: 'Filter by status',
      config: {
        field: 'status',
        type: 'select' as const,
        label: 'Status',
        options: ['Active', 'Inactive', 'Pending'],
        required: false
      }
    },
    {
      name: 'Price Range',
      description: 'Filter by price range',
      config: {
        field: 'price',
        type: 'number' as const,
        label: 'Price Range',
        required: false
      }
    }
  ];

  const addFilter = () => {
    if (!newFilter.field || !newFilter.label) return;

    const filter: FilterConfig = {
      field: newFilter.field,
      type: newFilter.type as any,
      label: newFilter.label,
      options: newFilter.options,
      default_value: newFilter.default_value,
      placeholder: newFilter.placeholder,
      required: newFilter.required || false
    };

    onFiltersUpdate([...filters, filter]);
    setNewFilter({
      field: '',
      type: 'text',
      label: '',
      placeholder: ''
    });
  };

  const removeFilter = (index: number) => {
    onFiltersUpdate(filters.filter((_, i) => i !== index));
  };

  const addPredefinedFilter = (config: any) => {
    onFiltersUpdate([...filters, config]);
  };

  const renderFilterInput = (filter: FilterConfig) => {
    switch (filter.type) {
      case 'text':
        return (
          <Input 
            placeholder={filter.placeholder || `Search ${filter.label.toLowerCase()}...`}
            className="w-full"
          />
        );
      
      case 'select':
        return (
          <Select>
            <SelectTrigger>
              <SelectValue placeholder={`Select ${filter.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {filter.options?.map((option, index) => (
                <SelectItem key={index} value={option}>{option}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      case 'multiselect':
        return (
          <div className="border rounded p-2">
            <div className="text-sm text-gray-600 mb-2">Select multiple:</div>
            <div className="space-y-1">
              {filter.options?.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input type="checkbox" id={`${filter.field}-${index}`} />
                  <label htmlFor={`${filter.field}-${index}`} className="text-sm">{option}</label>
                </div>
              ))}
            </div>
          </div>
        );
      
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <input type="checkbox" id={filter.field} />
            <label htmlFor={filter.field} className="text-sm">{filter.label}</label>
          </div>
        );
      
      default:
        return (
          <Input 
            placeholder={`Enter ${filter.label.toLowerCase()}...`}
            className="w-full"
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Interactive Filters</h2>
          <p className="text-gray-600">Create dynamic filters for your dashboard</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Filters */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Filters ({filters.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {filters.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Filter className="h-8 w-8 mx-auto mb-2" />
                  <p>No filters added yet</p>
                  <p className="text-sm">Add filters to make your dashboard interactive</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filters.map((filter, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{filter.label}</span>
                          <span className="text-sm text-gray-600">({filter.type})</span>
                          {filter.required && (
                            <span className="text-xs bg-red-100 text-red-600 px-1 rounded">Required</span>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFilter(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="mb-3">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Filter Input:
                        </label>
                        {renderFilterInput(filter)}
                      </div>
                      
                      <div className="text-xs text-gray-600">
                        Field: {filter.field}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Filter Preview */}
          {filters.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Filter Preview</CardTitle>
                <CardDescription>How your filters will appear on the dashboard</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex flex-wrap gap-4">
                    {filters.map((filter, index) => (
                      <div key={index} className="bg-white rounded border p-2 min-w-[200px]">
                        <div className="text-sm font-medium mb-2">{filter.label}</div>
                        <div className="text-xs text-gray-600 mb-2">{filter.type}</div>
                        <div className="w-full h-8 bg-gray-100 rounded flex items-center px-2">
                          <span className="text-xs text-gray-500">
                            {filter.placeholder || `Filter ${filter.label}...`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Create New Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5" />
                <span>Create Filter</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Field Name</label>
                <Input
                  value={newFilter.field || ''}
                  onChange={(e) => setNewFilter(prev => ({ ...prev, field: e.target.value }))}
                  placeholder="e.g., date, category, price"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Label</label>
                <Input
                  value={newFilter.label || ''}
                  onChange={(e) => setNewFilter(prev => ({ ...prev, label: e.target.value }))}
                  placeholder="e.g., Date Range, Category"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Filter Type</label>
                <Select 
                  value={newFilter.type} 
                  onValueChange={(value: any) => setNewFilter(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filterTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center space-x-2">
                          <type.icon className="h-4 w-4" />
                          <span>{type.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Placeholder</label>
                <Input
                  value={newFilter.placeholder || ''}
                  onChange={(e) => setNewFilter(prev => ({ ...prev, placeholder: e.target.value }))}
                  placeholder="Placeholder text"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input 
                  type="checkbox" 
                  id="required"
                  checked={newFilter.required || false}
                  onChange={(e) => setNewFilter(prev => ({ ...prev, required: e.target.checked }))}
                />
                <label htmlFor="required" className="text-sm">Required field</label>
              </div>

              <Button onClick={addFilter} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Filter
              </Button>
            </CardContent>
          </Card>

          {/* Predefined Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {predefinedFilters.map((predefined, index) => (
                <div 
                  key={index}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => addPredefinedFilter(predefined.config)}
                >
                  <div className="font-medium text-sm">{predefined.name}</div>
                  <div className="text-xs text-gray-600">{predefined.description}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Filter Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start">
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset All Filters
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start">
                <Sliders className="h-4 w-4 mr-2" />
                Configure Advanced
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InteractiveFilters;