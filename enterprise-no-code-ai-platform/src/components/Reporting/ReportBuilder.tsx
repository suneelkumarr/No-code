/**
 * Report Builder Component with Drag-and-Drop Interface
 * Enables users to create custom reports visually
 */

import React, { useState, useCallback, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Save, 
  Play, 
  Settings, 
  BarChart3,
  PieChart,
  LineChart,
  Table,
  Map,
  Gauge,
  Filter,
  Download,
  Share,
  Clock,
  Eye
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Textarea } from '../../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Switch } from '../../../ui/switch';
import { Separator } from '../../../ui/separator';

interface Visualization {
  id: string;
  type: 'chart' | 'table' | 'kpi' | 'map' | 'gauge' | 'funnel' | 'heatmap';
  title: string;
  config: {
    chartType?: string;
    xAxis?: string;
    yAxis?: string;
    aggregation?: string;
    colorScheme?: string;
    height?: number;
    width?: number;
    position: { x: number; y: number; w: number; h: number };
  };
  dataSource: {
    query: string;
    parameters: Record<string, any>;
  };
}

interface Filter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
  value: any;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect';
}

interface ReportConfig {
  name: string;
  description: string;
  type: 'standard' | 'dashboard' | 'executive' | 'scheduled';
  dataSourceId: string;
  query: string;
  parameters: Record<string, any>;
  visualizations: Visualization[];
  filters: Filter[];
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    time: string;
    timezone: string;
    emailRecipients: string[];
    format: 'pdf' | 'excel' | 'csv' | 'json';
  };
  metadata: {
    tags: string[];
    category: string;
    refreshRate: number;
    cacheEnabled: boolean;
  };
}

interface ReportBuilderProps {
  onClose: () => void;
  onSave: (report: any) => void;
  initialConfig?: Partial<ReportConfig>;
  mode?: 'create' | 'edit';
}

export const ReportBuilder: React.FC<ReportBuilderProps> = ({ 
  onClose, 
  onSave, 
  initialConfig, 
  mode = 'create' 
}) => {
  const [activeTab, setActiveTab] = useState('design');
  const [config, setConfig] = useState<ReportConfig>({
    name: initialConfig?.name || '',
    description: initialConfig?.description || '',
    type: initialConfig?.type || 'standard',
    dataSourceId: initialConfig?.dataSourceId || '',
    query: initialConfig?.query || '',
    parameters: initialConfig?.parameters || {},
    visualizations: initialConfig?.visualizations || [],
    filters: initialConfig?.filters || [],
    schedule: initialConfig?.schedule,
    metadata: {
      tags: initialConfig?.metadata?.tags || [],
      category: initialConfig?.metadata?.category || '',
      refreshRate: initialConfig?.metadata?.refreshRate || 300,
      cacheEnabled: initialConfig?.metadata?.cacheEnabled || true
    }
  });
  const [selectedVisualization, setSelectedVisualization] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Drag and drop functionality
  const handleDragStart = useCallback((e: React.DragEvent, visualizationType: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ type: visualizationType }));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('application/json'));
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      addVisualization(data.type, { x, y });
    }
  }, [config.visualizations]);

  const addVisualization = (type: string, position: { x: number; y: number }) => {
    const newViz: Visualization = {
      id: `viz_${Date.now()}`,
      type: type as Visualization['type'],
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} ${config.visualizations.length + 1}`,
      config: {
        chartType: getDefaultChartType(type),
        position: { x: position.x, y: position.y, w: 300, h: 200 },
        colorScheme: 'blue',
        aggregation: 'sum'
      },
      dataSource: {
        query: '',
        parameters: {}
      }
    };

    setConfig(prev => ({
      ...prev,
      visualizations: [...prev.visualizations, newViz]
    }));
  };

  const getDefaultChartType = (type: string) => {
    const chartMap: Record<string, string> = {
      'chart': 'bar',
      'table': 'table',
      'kpi': 'kpi',
      'map': 'geographic',
      'gauge': 'gauge',
      'funnel': 'funnel',
      'heatmap': 'heatmap'
    };
    return chartMap[type] || 'bar';
  };

  const updateVisualization = (id: string, updates: Partial<Visualization>) => {
    setConfig(prev => ({
      ...prev,
      visualizations: prev.visualizations.map(viz =>
        viz.id === id ? { ...viz, ...updates } : viz
      )
    }));
  };

  const removeVisualization = (id: string) => {
    setConfig(prev => ({
      ...prev,
      visualizations: prev.visualizations.filter(viz => viz.id !== id)
    }));
    if (selectedVisualization === id) {
      setSelectedVisualization(null);
    }
  };

  const handleSave = async () => {
    try {
      // Validate configuration
      if (!config.name || !config.dataSourceId) {
        alert('Please fill in required fields');
        return;
      }

      // Send to API
      const response = await fetch('/api/reports', {
        method: mode === 'edit' ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        const savedReport = await response.json();
        onSave(savedReport);
      } else {
        throw new Error('Failed to save report');
      }
    } catch (error) {
      console.error('Failed to save report:', error);
      alert('Failed to save report');
    }
  };

  const handleRunPreview = async () => {
    try {
      const response = await fetch(`/api/reports/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: config.query, dataSourceId: config.dataSourceId })
      });

      if (response.ok) {
        const data = await response.json();
        setPreviewMode(true);
        // Handle preview data
      }
    } catch (error) {
      console.error('Failed to preview report:', error);
    }
  };

  const visualizationTypes = [
    { type: 'chart', label: 'Chart', icon: BarChart3, color: 'bg-blue-100 text-blue-600' },
    { type: 'table', label: 'Table', icon: Table, color: 'bg-green-100 text-green-600' },
    { type: 'kpi', label: 'KPI Card', icon: Gauge, color: 'bg-purple-100 text-purple-600' },
    { type: 'map', label: 'Map', icon: Map, color: 'bg-orange-100 text-orange-600' },
    { type: 'funnel', label: 'Funnel', icon: Filter, color: 'bg-red-100 text-red-600' },
    { type: 'heatmap', label: 'Heatmap', icon: PieChart, color: 'bg-pink-100 text-pink-600' }
  ];

  return (
    <div className="report-builder h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b">
        <div>
          <h2 className="text-2xl font-bold">{mode === 'edit' ? 'Edit Report' : 'Create New Report'}</h2>
          <p className="text-gray-600">Design your report with drag-and-drop components</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onRunPreview} className="flex items-center gap-2">
            <Play className="h-4 w-4" />
            Preview
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            Save Report
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Sidebar - Components & Properties */}
        <div className="w-80 border-r bg-gray-50 overflow-y-auto">
          <Tabs defaultValue="components" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="components">Components</TabsTrigger>
              <TabsTrigger value="properties">Properties</TabsTrigger>
              <TabsTrigger value="data">Data</TabsTrigger>
            </TabsList>

            <TabsContent value="components" className="p-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Visualization Types</h3>
                <div className="grid grid-cols-2 gap-2">
                  {visualizationTypes.map((viz) => (
                    <div
                      key={viz.type}
                      draggable
                      onDragStart={(e) => handleDragStart(e, viz.type)}
                      className="p-3 border border-gray-200 rounded-lg cursor-move hover:bg-gray-50 transition-colors"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${viz.color}`}>
                        <viz.icon className="h-4 w-4" />
                      </div>
                      <p className="text-sm font-medium text-gray-900">{viz.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Filters</h3>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Filter
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="properties" className="p-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Report Settings</h3>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="report-name">Report Name</Label>
                    <Input
                      id="report-name"
                      value={config.name}
                      onChange={(e) => setConfig(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter report name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="report-description">Description</Label>
                    <Textarea
                      id="report-description"
                      value={config.description}
                      onChange={(e) => setConfig(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter report description"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="report-type">Type</Label>
                    <Select 
                      value={config.type} 
                      onValueChange={(value) => setConfig(prev => ({ ...prev, type: value as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard Report</SelectItem>
                        <SelectItem value="dashboard">Dashboard</SelectItem>
                        <SelectItem value="executive">Executive Dashboard</SelectItem>
                        <SelectItem value="scheduled">Scheduled Report</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="report-category">Category</Label>
                    <Input
                      id="report-category"
                      value={config.metadata.category}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        metadata: { ...prev.metadata, category: e.target.value }
                      }))}
                      placeholder="e.g., Sales, Finance, Marketing"
                    />
                  </div>

                  <div>
                    <Label htmlFor="tags">Tags</Label>
                    <Input
                      id="tags"
                      value={config.metadata.tags.join(', ')}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        metadata: { 
                          ...prev.metadata, 
                          tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
                        }
                      }))}
                      placeholder="Enter tags separated by commas"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Performance</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="cache-enabled">Enable Caching</Label>
                    <Switch
                      id="cache-enabled"
                      checked={config.metadata.cacheEnabled}
                      onCheckedChange={(checked) => setConfig(prev => ({
                        ...prev,
                        metadata: { ...prev.metadata, cacheEnabled: checked }
                      }))}
                    />
                  </div>

                  <div>
                    <Label htmlFor="refresh-rate">Refresh Rate (seconds)</Label>
                    <Input
                      id="refresh-rate"
                      type="number"
                      value={config.metadata.refreshRate}
                      onChange={(e) => setConfig(prev => ({
                        ...prev,
                        metadata: { ...prev.metadata, refreshRate: parseInt(e.target.value) }
                      }))}
                      min={60}
                      max={3600}
                    />
                  </div>
                </div>
              </div>

              {selectedVisualization && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Selected Visualization</h3>
                    {renderVisualizationProperties(selectedVisualization)}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="data" className="p-4 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Data Source</h3>
                <Select 
                  value={config.dataSourceId} 
                  onValueChange={(value) => setConfig(prev => ({ ...prev, dataSourceId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select data source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="postgres_main">PostgreSQL - Main Database</SelectItem>
                    <SelectItem value="analytics_db">Analytics Warehouse</SelectItem>
                    <SelectItem value="api_external">External API</SelectItem>
                    <SelectItem value="csv_upload">CSV Upload</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Query Builder</h3>
                <Textarea
                  value={config.query}
                  onChange={(e) => setConfig(prev => ({ ...prev, query: e.target.value }))}
                  placeholder="Enter your SQL query or use the visual query builder"
                  rows={8}
                  className="font-mono text-sm"
                />
                <Button variant="outline" size="sm" className="mt-2">
                  <Settings className="h-4 w-4 mr-2" />
                  Visual Query Builder
                </Button>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Parameters</h3>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Parameter
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Main Canvas */}
        <div className="flex-1 relative">
          <div
            ref={canvasRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="h-full p-6 bg-white overflow-auto"
            style={{ minHeight: '600px' }}
          >
            {config.visualizations.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium">Start building your report</p>
                  <p className="text-sm">Drag visualization components from the left panel</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Report Title */}
                <div className="text-center pb-4 border-b">
                  <h1 className="text-2xl font-bold text-gray-900">{config.name || 'Untitled Report'}</h1>
                  {config.description && (
                    <p className="text-gray-600 mt-1">{config.description}</p>
                  )}
                </div>

                {/* Visualizations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {config.visualizations.map((viz) => (
                    <Card
                      key={viz.id}
                      className={`p-4 cursor-pointer transition-all ${
                        selectedVisualization === viz.id ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
                      }`}
                      onClick={() => setSelectedVisualization(viz.id)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-gray-900">{viz.title}</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeVisualization(viz.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="aspect-video bg-gray-50 rounded-lg flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          {viz.config.chartType && (
                            <div className="w-8 h-8 mx-auto mb-2">
                              {renderVisualizationIcon(viz.type)}
                            </div>
                          )}
                          <p className="text-sm">{viz.type.charAt(0).toUpperCase() + viz.type.slice(1)}</p>
                          <p className="text-xs text-gray-400">Click to configure</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Preview/Schedule */}
        {activeTab === 'design' && (
          <div className="w-80 border-l bg-gray-50 p-4">
            <Tabs defaultValue="preview" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="schedule">Schedule</TabsTrigger>
              </TabsList>

              <TabsContent value="preview" className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Report Preview</h3>
                  <div className="space-y-3">
                    <Button onClick={handleRunPreview} className="w-full">
                      <Play className="h-4 w-4 mr-2" />
                      Run Report
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                    <Button variant="outline" className="w-full">
                      <Share className="h-4 w-4 mr-2" />
                      Share
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Performance</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Last Run:</span>
                      <span className="text-gray-600">2 hours ago</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Time:</span>
                      <span className="text-gray-600">1.2s</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Rows:</span>
                      <span className="text-gray-600">1,247</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Schedule Report</h3>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full">
                      <Clock className="h-4 w-4 mr-2" />
                      Setup Schedule
                    </Button>
                    
                    <div className="text-sm text-gray-600">
                      <p>Automatically generate and deliver this report on a schedule.</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
};

const renderVisualizationProperties = (vizId: string) => {
  // This would render specific properties based on the selected visualization
  return (
    <div className="space-y-3">
      <div>
        <Label>Chart Type</Label>
        <Select defaultValue="bar">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bar">Bar Chart</SelectItem>
            <SelectItem value="line">Line Chart</SelectItem>
            <SelectItem value="pie">Pie Chart</SelectItem>
            <SelectItem value="area">Area Chart</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label>X-Axis</Label>
        <Select defaultValue="date">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date">Date</SelectItem>
            <SelectItem value="category">Category</SelectItem>
            <SelectItem value="region">Region</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label>Y-Axis</Label>
        <Select defaultValue="value">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="value">Value</SelectItem>
            <SelectItem value="revenue">Revenue</SelectItem>
            <SelectItem value="count">Count</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label>Aggregation</Label>
        <Select defaultValue="sum">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="sum">Sum</SelectItem>
            <SelectItem value="avg">Average</SelectItem>
            <SelectItem value="count">Count</SelectItem>
            <SelectItem value="max">Maximum</SelectItem>
            <SelectItem value="min">Minimum</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

const renderVisualizationIcon = (type: string) => {
  const iconProps = { className: "h-5 w-5" };
  
  switch (type) {
    case 'chart':
      return <BarChart3 {...iconProps} />;
    case 'table':
      return <Table {...iconProps} />;
    case 'kpi':
      return <Gauge {...iconProps} />;
    case 'map':
      return <Map {...iconProps} />;
    case 'funnel':
      return <Filter {...iconProps} />;
    case 'heatmap':
      return <PieChart {...iconProps} />;
    default:
      return <BarChart3 {...iconProps} />;
  }
};