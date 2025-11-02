import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity, 
  Globe, 
  Grid3X3, 
  Table, 
  FileText, 
  Image, 
  Calculator,
  Target,
  Layers,
  Zap,
  Plus,
  Search,
  Filter,
  Star
} from 'lucide-react';
import { WidgetConfig } from './types';

interface WidgetLibraryProps {
  onWidgetAdd: (widget: WidgetConfig) => void;
  className?: string;
}

const WidgetLibrary: React.FC<WidgetLibraryProps> = ({
  onWidgetAdd,
  className = ''
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const widgetCategories = [
    { id: 'all', name: 'All Widgets', icon: Grid3X3 },
    { id: 'charts', name: 'Charts', icon: BarChart3 },
    { id: 'kpi', name: 'KPI Cards', icon: Target },
    { id: 'tables', name: 'Tables', icon: Table },
    { id: 'filters', name: 'Filters', icon: Filter },
    { id: 'calculations', name: 'Calculations', icon: Calculator }
  ];

  const availableWidgets = [
    // Chart Widgets
    {
      id: 'line-chart',
      name: 'Line Chart',
      description: 'Display trends over time with connected data points',
      icon: TrendingUp,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'line',
        title: 'Line Chart',
        x_axis: 'date',
        y_axis: 'value',
        colors: ['#3B82F6']
      },
      size: { w: 6, h: 4 }
    },
    {
      id: 'bar-chart',
      name: 'Bar Chart',
      description: 'Compare values across categories with vertical bars',
      icon: BarChart3,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'bar',
        title: 'Bar Chart',
        x_axis: 'category',
        y_axis: 'value',
        colors: ['#10B981', '#3B82F6', '#F59E0B']
      },
      size: { w: 6, h: 4 }
    },
    {
      id: 'pie-chart',
      name: 'Pie Chart',
      description: 'Show proportions and percentages of a whole',
      icon: PieChart,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'pie',
        title: 'Pie Chart',
        value_field: 'value',
        label_field: 'label',
        colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
      },
      size: { w: 4, h: 4 }
    },
    {
      id: 'scatter-chart',
      name: 'Scatter Plot',
      description: 'Visualize relationships between two variables',
      icon: Activity,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'scatter',
        title: 'Scatter Plot',
        x_axis: 'x_value',
        y_axis: 'y_value',
        colors: ['#8B5CF6']
      },
      size: { w: 6, h: 4 }
    },
    {
      id: 'heatmap-chart',
      name: 'Heatmap',
      description: 'Display data density and patterns with color intensity',
      icon: Grid3X3,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'heatmap',
        title: 'Heatmap',
        x_axis: 'x_value',
        y_axis: 'y_value',
        value_field: 'intensity',
        colorScale: 'viridis'
      },
      size: { w: 6, h: 4 }
    },
    {
      id: 'geographic-chart',
      name: 'Geographic Map',
      description: 'Display data on geographical maps',
      icon: Globe,
      category: 'charts',
      type: 'chart',
      defaultConfig: {
        type: 'geographic',
        title: 'Geographic Map',
        geo_field: 'location',
        value_field: 'value',
        map_type: 'world'
      },
      size: { w: 8, h: 6 }
    },

    // KPI Widgets
    {
      id: 'kpi-number',
      name: 'Number KPI',
      description: 'Display a key metric as a large number',
      icon: Target,
      category: 'kpi',
      type: 'kpi',
      defaultConfig: {
        title: 'Total Sales',
        format: 'number',
        prefix: '',
        suffix: '',
        decimals: 0
      },
      size: { w: 3, h: 2 }
    },
    {
      id: 'kpi-currency',
      name: 'Currency KPI',
      description: 'Display monetary values with proper formatting',
      icon: Calculator,
      category: 'kpi',
      type: 'kpi',
      defaultConfig: {
        title: 'Revenue',
        format: 'currency',
        currency: 'USD',
        decimals: 2
      },
      size: { w: 3, h: 2 }
    },
    {
      id: 'kpi-percentage',
      name: 'Percentage KPI',
      description: 'Display percentage values with visual indicators',
      icon: Zap,
      category: 'kpi',
      type: 'kpi',
      defaultConfig: {
        title: 'Conversion Rate',
        format: 'percentage',
        decimals: 1,
        showTrend: true
      },
      size: { w: 3, h: 2 }
    },
    {
      id: 'kpi-trend',
      name: 'Trend KPI',
      description: 'Display metrics with trend indicators and sparklines',
      icon: TrendingUp,
      category: 'kpi',
      type: 'kpi',
      defaultConfig: {
        title: 'Monthly Growth',
        format: 'percentage',
        decimals: 1,
        showTrend: true,
        showSparkline: true
      },
      size: { w: 4, h: 2 }
    },

    // Table Widgets
    {
      id: 'data-table',
      name: 'Data Table',
      description: 'Display tabular data with sorting and filtering',
      icon: Table,
      category: 'tables',
      type: 'table',
      defaultConfig: {
        title: 'Data Table',
        sortable: true,
        filterable: true,
        pageSize: 10
      },
      size: { w: 8, h: 6 }
    },
    {
      id: 'summary-table',
      name: 'Summary Table',
      description: 'Aggregated summary table with totals',
      icon: Layers,
      category: 'tables',
      type: 'table',
      defaultConfig: {
        title: 'Summary',
        showTotals: true,
        showAverages: true,
        groupBy: 'category'
      },
      size: { w: 6, h: 4 }
    },

    // Filter Widgets
    {
      id: 'date-filter',
      name: 'Date Filter',
      description: 'Filter data by date range',
      icon: Filter,
      category: 'filters',
      type: 'filter',
      defaultConfig: {
        title: 'Date Range',
        filter_type: 'date_range',
        defaultPreset: 'last_30_days'
      },
      size: { w: 4, h: 2 }
    },
    {
      id: 'category-filter',
      name: 'Category Filter',
      description: 'Filter data by categories',
      icon: Layers,
      category: 'filters',
      type: 'filter',
      defaultConfig: {
        title: 'Category',
        filter_type: 'select',
        allowMultiple: true,
        options: []
      },
      size: { w: 3, h: 2 }
    },
    {
      id: 'text-filter',
      name: 'Text Filter',
      description: 'Filter data by text search',
      icon: Search,
      category: 'filters',
      type: 'filter',
      defaultConfig: {
        title: 'Search',
        filter_type: 'text',
        placeholder: 'Search...'
      },
      size: { w: 4, h: 1 }
    },

    // Text and Media Widgets
    {
      id: 'text-widget',
      name: 'Text Widget',
      description: 'Display rich text content and notes',
      icon: FileText,
      category: 'other',
      type: 'text',
      defaultConfig: {
        title: 'Notes',
        content: 'Add your notes here...',
        format: 'markdown'
      },
      size: { w: 6, h: 3 }
    },
    {
      id: 'image-widget',
      name: 'Image Widget',
      description: 'Display images and logos',
      icon: Image,
      category: 'other',
      type: 'image',
      defaultConfig: {
        title: 'Image',
        src: '',
        alt: '',
        fit: 'contain'
      },
      size: { w: 4, h: 4 }
    },

    // Calculation Widgets
    {
      id: 'calculated-field',
      name: 'Calculated Field',
      description: 'Display calculated metrics and formulas',
      icon: Calculator,
      category: 'calculations',
      type: 'calculation',
      defaultConfig: {
        title: 'Calculated Metric',
        formula: '',
        format: 'number',
        decimals: 2
      },
      size: { w: 4, h: 2 }
    },
    {
      id: 'formula-widget',
      name: 'Formula Widget',
      description: 'Complex formulas with multiple data sources',
      icon: Layers,
      category: 'calculations',
      type: 'calculation',
      defaultConfig: {
        title: 'Formula Result',
        formula: '',
        dataSources: [],
        format: 'number'
      },
      size: { w: 6, h: 3 }
    }
  ];

  const filteredWidgets = availableWidgets.filter(widget => {
    const matchesSearch = widget.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         widget.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || widget.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleWidgetAdd = (widget: any) => {
    const newWidget: WidgetConfig = {
      id: `${widget.id}-${Date.now()}`,
      type: widget.type as any,
      position: { x: 0, y: 0, w: widget.size.w, h: widget.size.h },
      config: widget.defaultConfig,
      data_binding: {},
      interactions: {}
    };
    
    onWidgetAdd(newWidget);
  };

  const getWidgetTypeIcon = (type: string) => {
    switch (type) {
      case 'chart': return BarChart3;
      case 'kpi': return Target;
      case 'table': return Table;
      case 'filter': return Filter;
      case 'calculation': return Calculator;
      case 'text': return FileText;
      case 'image': return Image;
      default: return Grid3X3;
    }
  };

  const getSizeBadge = (w: number, h: number) => {
    return `${w}×${h}`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Grid3X3 className="h-5 w-5" />
            <span>Widget Library</span>
          </CardTitle>
          <CardDescription>
            Drag and drop widgets to build your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search widgets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {widgetCategories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="flex items-center space-x-1"
                >
                  <category.icon className="h-3 w-3" />
                  <span>{category.name}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Widget Grid */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredWidgets.map((widget) => {
              const IconComponent = widget.icon;
              const TypeIcon = getWidgetTypeIcon(widget.type);
              
              return (
                <div
                  key={widget.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 cursor-grab active:cursor-grabbing transition-colors"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/json', JSON.stringify(widget));
                  }}
                  onClick={() => handleWidgetAdd(widget)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="flex flex-col items-center space-y-1">
                        <IconComponent className="h-5 w-5 text-blue-500" />
                        <TypeIcon className="h-3 w-3 text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-sm">{widget.name}</h4>
                          <Badge variant="outline" className="text-xs">
                            {getSizeBadge(widget.size.w, widget.size.h)}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">
                          {widget.description}
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {widget.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleWidgetAdd(widget);
                      }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredWidgets.length === 0 && (
            <div className="text-center py-8">
              <Search className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-gray-600">No widgets found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Add Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Star className="h-4 w-4" />
            <span>Quick Add</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const kpiWidget = availableWidgets.find(w => w.id === 'kpi-number');
              if (kpiWidget) handleWidgetAdd(kpiWidget);
            }}
            className="justify-start"
          >
            <Target className="h-4 w-4 mr-2" />
            KPI Card
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const chartWidget = availableWidgets.find(w => w.id === 'line-chart');
              if (chartWidget) handleWidgetAdd(chartWidget);
            }}
            className="justify-start"
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Line Chart
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const tableWidget = availableWidgets.find(w => w.id === 'data-table');
              if (tableWidget) handleWidgetAdd(tableWidget);
            }}
            className="justify-start"
          >
            <Table className="h-4 w-4 mr-2" />
            Data Table
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const filterWidget = availableWidgets.find(w => w.id === 'date-filter');
              if (filterWidget) handleWidgetAdd(filterWidget);
            }}
            className="justify-start"
          >
            <Filter className="h-4 w-4 mr-2" />
            Date Filter
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default WidgetLibrary;