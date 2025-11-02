/**
 * Interactive Dashboard Component with Drill-Down Capabilities
 * Real-time dashboards with interactive filtering and navigation
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Filter,
  Maximize,
  Settings,
  Download,
  Share,
  Calendar,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Users,
  DollarSign,
  Eye,
  ChevronDown,
  X
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '../../../ui/popover';
import { Calendar as CalendarComponent } from '../../../ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../../ui/dropdown-menu';

import { BarChart } from './charts/BarChart';
import { LineChart } from './charts/LineChart';
import { PieChart } from './charts/PieChart';
import { KPICard } from './charts/KPICard';
import { GeographicChart } from './charts/GeographicChart';
import { HeatmapChart } from './charts/HeatmapChart';
import { ScatterChart } from './charts/ScatterChart';

interface DashboardFilter {
  id: string;
  name: string;
  type: 'global' | 'local';
  field: string;
  operator: string;
  value: any;
  options?: { label: string; value: any }[];
}

interface Widget {
  id: string;
  type: 'chart' | 'kpi' | 'table' | 'map' | 'heatmap';
  title: string;
  position: { x: number; y: number; w: number; h: number };
  config: {
    chartType?: string;
    xAxis?: string;
    yAxis?: string;
    aggregation?: string;
    colorScheme?: string;
    dataSource: string;
    query: string;
  };
  drillDownConfig?: {
    enabled: boolean;
    targetDashboard?: string;
    filters?: string[];
  };
  refreshInterval?: number;
  isExpanded?: boolean;
}

interface DashboardData {
  widgets: Widget[];
  filters: DashboardFilter[];
  refreshInterval: number;
  lastUpdated: string;
  layout: 'grid' | 'freeform';
}

interface DrillDownContext {
  sourceWidget: string;
  sourceData: any;
  appliedFilters: Record<string, any>;
  breadcrumbs: Breadcrumb[];
}

interface Breadcrumb {
  label: string;
  dashboardId: string;
  filters: Record<string, any>;
}

interface DashboardProps {
  dashboardId?: string;
  config?: Partial<DashboardData>;
  onDrillDown?: (context: DrillDownContext) => void;
}

export const InteractiveDashboard: React.FC<DashboardProps> = ({
  dashboardId,
  config,
  onDrillDown
}) => {
  const [dashboard, setDashboard] = useState<DashboardData>({
    widgets: [],
    filters: [],
    refreshInterval: 300000, // 5 minutes
    lastUpdated: new Date().toISOString(),
    layout: 'grid',
    ...config
  });
  const [drillDownContext, setDrillDownContext] = useState<DrillDownContext | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (dashboardId) {
      loadDashboard(dashboardId);
    } else {
      setLoading(false);
    }
  }, [dashboardId]);

  useEffect(() => {
    if (dashboard.refreshInterval > 0) {
      const interval = setInterval(() => {
        refreshDashboard();
      }, dashboard.refreshInterval);
      
      return () => clearInterval(interval);
    }
  }, [dashboard.refreshInterval]);

  const loadDashboard = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/dashboards/${id}`);
      if (response.ok) {
        const dashboardData = await response.json();
        setDashboard(dashboardData);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshDashboard = useCallback(async () => {
    setIsRefreshing(true);
    try {
      // Refresh all widgets
      await Promise.all(
        dashboard.widgets.map(widget => refreshWidget(widget))
      );
      
      setDashboard(prev => ({
        ...prev,
        lastUpdated: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Failed to refresh dashboard:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [dashboard.widgets]);

  const refreshWidget = async (widget: Widget) => {
    try {
      const response = await fetch(`/api/widgets/${widget.id}/data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: activeFilters,
          drillDownContext: drillDownContext
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        // Update widget with new data
        // This would typically be handled by the individual widget components
      }
    } catch (error) {
      console.error(`Failed to refresh widget ${widget.id}:`, error);
    }
  };

  const handleWidgetClick = (widget: Widget, data: any) => {
    if (widget.drillDownConfig?.enabled) {
      const newContext: DrillDownContext = {
        sourceWidget: widget.id,
        sourceData: data,
        appliedFilters: { ...activeFilters, ...getWidgetFilters(widget, data) },
        breadcrumbs: drillDownContext ? 
          [...drillDownContext.breadcrumbs, {
            label: widget.title,
            dashboardId: dashboardId || '',
            filters: activeFilters
          }] : [{
            label: widget.title,
            dashboardId: dashboardId || '',
            filters: activeFilters
          }]
      };
      
      setDrillDownContext(newContext);
      onDrillDown?.(newContext);
      
      // Navigate to drill-down dashboard if specified
      if (widget.drillDownConfig.targetDashboard) {
        // This would typically use React Router for navigation
        window.location.href = `/dashboard/${widget.drillDownConfig.targetDashboard}`;
      }
    }
  };

  const getWidgetFilters = (widget: Widget, data: any): Record<string, any> => {
    const filters: Record<string, any> = {};
    
    if (widget.drillDownConfig?.filters) {
      widget.drillDownConfig.filters.forEach(filterField => {
        if (data[filterField]) {
          filters[filterField] = data[filterField];
        }
      });
    }
    
    return filters;
  };

  const handleFilterChange = (filterId: string, value: any) => {
    const updatedFilters = { ...activeFilters, [filterId]: value };
    setActiveFilters(updatedFilters);
    
    // Refresh dashboard with new filters
    refreshDashboardWithFilters(updatedFilters);
  };

  const removeFilter = (filterId: string) => {
    const updatedFilters = { ...activeFilters };
    delete updatedFilters[filterId];
    setActiveFilters(updatedFilters);
    
    refreshDashboardWithFilters(updatedFilters);
  };

  const refreshDashboardWithFilters = async (filters: Record<string, any>) => {
    // Re-fetch data with new filters
    await Promise.all(
      dashboard.widgets.map(widget => {
        // Update widget queries with new filters
        const updatedWidget = { ...widget };
        // This would involve updating the query parameters
        return refreshWidget(updatedWidget);
      })
    );
  };

  const exportDashboard = async (format: 'pdf' | 'excel' | 'png') => {
    try {
      const response = await fetch(`/api/dashboards/${dashboardId}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          format, 
          filters: activeFilters,
          drillDownContext: drillDownContext
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `dashboard-${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Failed to export dashboard:', error);
    }
  };

  const shareDashboard = async () => {
    try {
      const response = await fetch(`/api/dashboards/${dashboardId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters: activeFilters,
          drillDownContext: drillDownContext
        })
      });
      
      if (response.ok) {
        const { shareUrl } = await response.json();
        navigator.clipboard.writeText(shareUrl);
        alert('Dashboard link copied to clipboard!');
      }
    } catch (error) {
      console.error('Failed to share dashboard:', error);
    }
  };

  const renderWidget = (widget: Widget) => {
    const commonProps = {
      key: widget.id,
      title: widget.title,
      data: {}, // This would be populated with actual data
      onDrillDown: (data: any) => handleWidgetClick(widget, data),
      isExpanded: expandedWidget === widget.id,
      onExpand: () => setExpandedWidget(expandedWidget === widget.id ? null : widget.id)
    };

    switch (widget.type) {
      case 'chart':
        return (
          <Card 
            key={widget.id} 
            className="relative overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleWidgetClick(widget, {})}
          >
            <div className="p-4 border-b">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-900">{widget.title}</h3>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedWidget(expandedWidget === widget.id ? null : widget.id);
                    }}
                  >
                    <Maximize className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="p-4">
              {widget.config.chartType === 'bar' && <BarChart {...commonProps} />}
              {widget.config.chartType === 'line' && <LineChart {...commonProps} />}
              {widget.config.chartType === 'pie' && <PieChart {...commonProps} />}
              {widget.config.chartType === 'scatter' && <ScatterChart {...commonProps} />}
              {widget.config.chartType === 'heatmap' && <HeatmapChart {...commonProps} />}
              {!widget.config.chartType && <BarChart {...commonProps} />}
            </div>
          </Card>
        );
      
      case 'kpi':
        return <KPICard {...commonProps} />;
      
      case 'map':
        return <GeographicChart {...commonProps} />;
      
      default:
        return (
          <Card key={widget.id} className="p-4">
            <div className="text-center text-gray-500">
              <BarChart3 className="h-8 w-8 mx-auto mb-2" />
              <p>{widget.title}</p>
              <p className="text-sm">Widget type: {widget.type}</p>
            </div>
          </Card>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="interactive-dashboard space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {drillDownContext ? drillDownContext.breadcrumbs[drillDownContext.breadcrumbs.length - 1]?.label : 'Dashboard'}
          </h1>
          <div className="flex items-center gap-4 mt-1">
            <p className="text-sm text-gray-600">
              Last updated: {new Date(dashboard.lastUpdated).toLocaleString()}
            </p>
            {isRefreshing && (
              <div className="flex items-center gap-1 text-sm text-blue-600">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Refreshing...
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
            {Object.keys(activeFilters).length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {Object.keys(activeFilters).length}
              </Badge>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportDashboard('pdf')}>
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportDashboard('excel')}>
                Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportDashboard('png')}>
                Export as PNG
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" onClick={shareDashboard} className="flex items-center gap-2">
            <Share className="h-4 w-4" />
            Share
          </Button>

          <Button
            variant="outline"
            onClick={refreshDashboard}
            disabled={isRefreshing}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Breadcrumb Navigation for Drill-Down */}
      {drillDownContext && (
        <div className="flex items-center gap-2 text-sm">
          {drillDownContext.breadcrumbs.map((breadcrumb, index) => (
            <React.Fragment key={index}>
              {index > 0 && <span className="text-gray-400">/</span>}
              <Button
                variant="link"
                className="p-0 h-auto text-blue-600"
                onClick={() => {
                  // Navigate to previous breadcrumb level
                  setDrillDownContext(prev => prev ? {
                    ...prev,
                    breadcrumbs: prev.breadcrumbs.slice(0, index + 1)
                  } : null);
                }}
              >
                {breadcrumb.label}
              </Button>
            </React.Fragment>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDrillDownContext(null)}
            className="ml-auto"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Active Filters Panel */}
      {showFilters && (
        <Card className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Active Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {dashboard.filters.filter(f => f.type === 'global').map((filter) => (
              <div key={filter.id}>
                <Label>{filter.name}</Label>
                {filter.type === 'select' ? (
                  <Select
                    value={activeFilters[filter.id] || ''}
                    onValueChange={(value) => handleFilterChange(filter.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${filter.name}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {filter.options?.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : filter.type === 'date' ? (
                  <CalendarComponent
                    mode="single"
                    selected={activeFilters[filter.id] ? new Date(activeFilters[filter.id]) : undefined}
                    onSelect={(date) => handleFilterChange(filter.id, date?.toISOString())}
                    className="rounded-md border"
                  />
                ) : (
                  <Input
                    value={activeFilters[filter.id] || ''}
                    onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                    placeholder={`Enter ${filter.name}`}
                  />
                )}
              </div>
            ))}
          </div>

          {Object.keys(activeFilters).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {Object.entries(activeFilters).map(([filterId, value]) => {
                const filter = dashboard.filters.find(f => f.id === filterId);
                return (
                  <Badge
                    key={filterId}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {filter?.name}: {value}
                    <button
                      onClick={() => removeFilter(filterId)}
                      className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Widget Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboard.widgets.map((widget) => renderWidget(widget))}
      </div>

      {/* Empty State */}
      {dashboard.widgets.length === 0 && (
        <Card className="p-12 text-center">
          <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No widgets configured</h3>
          <p className="text-gray-600 mb-4">
            Add charts, KPIs, and other visualizations to build your dashboard.
          </p>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Configure Dashboard
          </Button>
        </Card>
      )}

      {/* Expanded Widget Modal */}
      {expandedWidget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">
                  {dashboard.widgets.find(w => w.id === expandedWidget)?.title}
                </h2>
                <Button variant="ghost" onClick={() => setExpandedWidget(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="p-6">
              {/* Expanded widget content would go here */}
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">
                  Expanded view for {dashboard.widgets.find(w => w.id === expandedWidget)?.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};