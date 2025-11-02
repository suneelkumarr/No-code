import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Settings, 
  Play, 
  Pause, 
  RefreshCw, 
  Save, 
  Share, 
  Download,
  BarChart3,
  PieChart,
  TrendingUp,
  Globe,
  Grid3X3,
  Filter,
  Calculator,
  Clock,
  FileText,
  Database,
  Layers,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { 
  ReportBuilder,
  ChartLibrary,
  SQLBuilder,
  DashboardTemplates,
  RealTimeDashboard,
  ReportScheduler,
  InteractiveFilters,
  CalculationFields,
  ExportManager,
  AnalyticsConfig,
  WidgetLibrary,
  DataSourceManager
} from './index';
import { 
  AnalyticsDashboardState, 
  DashboardLayout, 
  WidgetConfig, 
  FilterConfig,
  ReportDefinition,
  DashboardTemplate
} from './types';

interface AdvancedAnalyticsDashboardProps {
  dashboardId?: number;
  userId?: number;
  initialTemplate?: DashboardTemplate;
  className?: string;
}

const AdvancedAnalyticsDashboard: React.FC<AdvancedAnalyticsDashboardProps> = ({
  dashboardId,
  userId = 1,
  initialTemplate,
  className = ''
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardState, setDashboardState] = useState<AnalyticsDashboardState>({
    layout: {
      layout_data: { widgets: [], grid: { cols: 12, rows: 8 } },
      widget_config: {},
      filters_config: {},
      theme_config: {},
      is_template: false,
      created_by: userId
    },
    widgets: new Map(),
    filters: [],
    realtime_enabled: false,
    is_loading: false
  });
  const [reports, setReports] = useState<ReportDefinition[]>([]);
  const [templates, setTemplates] = useState<DashboardTemplate[]>([]);
  const [isRealTimeActive, setIsRealTimeActive] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
    if (initialTemplate) {
      applyTemplate(initialTemplate);
    }
  }, [dashboardId]);

  const loadDashboardData = async () => {
    try {
      setDashboardState(prev => ({ ...prev, is_loading: true }));
      
      // Load dashboard layout
      if (dashboardId) {
        const layoutResponse = await fetch(`/api/analytics/dashboard/${dashboardId}`);
        const layoutData = await layoutResponse.json();
        
        if (layoutData.layout) {
          setDashboardState(prev => ({
            ...prev,
            layout: layoutData.layout,
            widgets: new Map(Object.entries(layoutData.layout.widget_config || {})),
            filters: layoutData.layout.filters_config?.filters || []
          }));
        }
      }

      // Load reports
      const reportsResponse = await fetch(`/api/analytics/reports?userId=${userId}`);
      const reportsData = await reportsResponse.json();
      setReports(reportsData);

      // Load templates
      const templatesResponse = await fetch(`/api/analytics/templates`);
      const templatesData = await templatesResponse.json();
      setTemplates(templatesData);

    } catch (error) {
      toast({
        title: "Error Loading Dashboard",
        description: "Failed to load dashboard data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setDashboardState(prev => ({ ...prev, is_loading: false }));
    }
  };

  const applyTemplate = (template: DashboardTemplate) => {
    if (template.template_data.widgets) {
      const widgets = new Map<string, WidgetConfig>();
      template.template_data.widgets.forEach((widget: any) => {
        widgets.set(widget.id, widget);
      });

      setDashboardState(prev => ({
        ...prev,
        layout: {
          ...prev.layout,
          template_data: template.template_data,
          widget_config: Object.fromEntries(widgets),
          filters_config: template.template_data.filters || {}
        },
        widgets,
        filters: template.template_data.filters || []
      }));
    }
  };

  const saveDashboard = async () => {
    try {
      setDashboardState(prev => ({ ...prev, is_loading: true }));
      
      const payload = {
        dashboard_id: dashboardId,
        layout_data: dashboardState.layout.layout_data,
        widget_config: Object.fromEntries(dashboardState.widgets),
        filters_config: { filters: dashboardState.filters },
        theme_config: dashboardState.layout.theme_config,
        created_by: userId
      };

      const response = await fetch('/api/analytics/dashboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setLastSaved(new Date());
        setHasUnsavedChanges(false);
        toast({
          title: "Dashboard Saved",
          description: "Your dashboard has been saved successfully.",
        });
      } else {
        throw new Error('Save failed');
      }
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Failed to save dashboard. Please try again.",
        variant: "destructive"
      });
    } finally {
      setDashboardState(prev => ({ ...prev, is_loading: false }));
    }
  };

  const exportDashboard = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      const response = await fetch(`/api/analytics/dashboard/${dashboardId}/export?format=${format}`, {
        method: 'POST'
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        toast({
          title: "Export Successful",
          description: `Dashboard exported as ${format.toUpperCase()}.`,
        });
      }
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export dashboard. Please try again.",
        variant: "destructive"
      });
    }
  };

  const shareDashboard = async () => {
    try {
      const response = await fetch(`/api/analytics/dashboard/${dashboardId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions: ['view'] })
      });

      const data = await response.json();
      if (response.ok && data.share_url) {
        await navigator.clipboard.writeText(data.share_url);
        toast({
          title: "Share Link Copied",
          description: "Dashboard share link copied to clipboard.",
        });
      }
    } catch (error) {
      toast({
        title: "Share Failed",
        description: "Failed to create share link. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleWidgetUpdate = useCallback((widgetId: string, widget: WidgetConfig) => {
    setDashboardState(prev => {
      const newWidgets = new Map(prev.widgets);
      newWidgets.set(widgetId, widget);
      return {
        ...prev,
        widgets: newWidgets,
        layout: {
          ...prev.layout,
          widget_config: Object.fromEntries(newWidgets)
        }
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  const handleFilterUpdate = useCallback((filters: FilterConfig[]) => {
    setDashboardState(prev => ({
      ...prev,
      filters,
      layout: {
        ...prev.layout,
        filters_config: { filters }
      }
    }));
    setHasUnsavedChanges(true);
  }, []);

  const getWidgetCount = () => dashboardState.widgets.size;
  const getFilterCount = () => dashboardState.filters.length;

  if (dashboardState.is_loading && dashboardState.widgets.size === 0) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600">Loading Analytics Dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Advanced Analytics Dashboard</h1>
          <p className="text-gray-600">
            Build custom reports with drag-and-drop components and real-time insights
          </p>
          {lastSaved && (
            <p className="text-sm text-gray-500">
              Last saved: {lastSaved.toLocaleString()}
              {hasUnsavedChanges && <span className="text-orange-600 ml-2">• Unsaved changes</span>}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Button
              variant={isRealTimeActive ? "default" : "outline"}
              size="sm"
              onClick={() => setIsRealTimeActive(!isRealTimeActive)}
            >
              {isRealTimeActive ? (
                <Pause className="h-4 w-4 mr-2" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Real-time
            </Button>
          </div>
          
          <Button variant="outline" size="sm" onClick={() => exportDashboard('pdf')}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          
          <Button variant="outline" size="sm" onClick={shareDashboard}>
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
          
          <Button 
            variant={hasUnsavedChanges ? "default" : "outline"} 
            size="sm" 
            onClick={saveDashboard}
            disabled={!hasUnsavedChanges}
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Grid3X3 className="h-4 w-4 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{getWidgetCount()}</div>
                <div className="text-sm text-gray-600">Widgets</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{getFilterCount()}</div>
                <div className="text-sm text-gray-600">Filters</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">{reports.length}</div>
                <div className="text-sm text-gray-600">Reports</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Layers className="h-4 w-4 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">{templates.length}</div>
                <div className="text-sm text-gray-600">Templates</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-10">
          <TabsTrigger value="dashboard" className="flex items-center space-x-1">
            <BarChart3 className="h-3 w-3" />
            <span>Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="builder" className="flex items-center space-x-1">
            <Plus className="h-3 w-3" />
            <span>Builder</span>
          </TabsTrigger>
          <TabsTrigger value="charts" className="flex items-center space-x-1">
            <PieChart className="h-3 w-3" />
            <span>Charts</span>
          </TabsTrigger>
          <TabsTrigger value="sql" className="flex items-center space-x-1">
            <Database className="h-3 w-3" />
            <span>SQL</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center space-x-1">
            <Layers className="h-3 w-3" />
            <span>Templates</span>
          </TabsTrigger>
          <TabsTrigger value="realtime" className="flex items-center space-x-1">
            <Zap className="h-3 w-3" />
            <span>Real-time</span>
          </TabsTrigger>
          <TabsTrigger value="scheduler" className="flex items-center space-x-1">
            <Clock className="h-3 w-3" />
            <span>Scheduler</span>
          </TabsTrigger>
          <TabsTrigger value="filters" className="flex items-center space-x-1">
            <Filter className="h-3 w-3" />
            <span>Filters</span>
          </TabsTrigger>
          <TabsTrigger value="calculations" className="flex items-center space-x-1">
            <Calculator className="h-3 w-3" />
            <span>Calculations</span>
          </TabsTrigger>
          <TabsTrigger value="export" className="flex items-center space-x-1">
            <Download className="h-3 w-3" />
            <span>Export</span>
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab - Main Canvas */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Widget Library Sidebar */}
            <div className="lg:col-span-1">
              <WidgetLibrary
                onWidgetAdd={(widget) => handleWidgetUpdate(widget.id, widget)}
                className="h-fit"
              />
            </div>

            {/* Main Dashboard Canvas */}
            <div className="lg:col-span-3">
              <RealTimeDashboard
                dashboardState={dashboardState}
                onWidgetUpdate={handleWidgetUpdate}
                onFilterUpdate={handleFilterUpdate}
                isRealTimeActive={isRealTimeActive}
                userId={userId}
                className="min-h-[600px]"
              />
            </div>
          </div>
        </TabsContent>

        {/* Report Builder Tab */}
        <TabsContent value="builder">
          <ReportBuilder
            reports={reports}
            onReportCreate={(report) => {
              setReports(prev => [...prev, report]);
              toast({
                title: "Report Created",
                description: `${report.name} has been created successfully.`,
              });
            }}
            onReportUpdate={(report) => {
              setReports(prev => prev.map(r => r.id === report.id ? report : r));
            }}
            userId={userId}
          />
        </TabsContent>

        {/* Chart Library Tab */}
        <TabsContent value="charts">
          <ChartLibrary
            onChartCreate={(chartConfig) => {
              const widgetId = `chart-${Date.now()}`;
              handleWidgetUpdate(widgetId, {
                id: widgetId,
                type: 'chart',
                position: { x: 0, y: 0, w: 6, h: 4 },
                config: chartConfig
              });
            }}
          />
        </TabsContent>

        {/* SQL Builder Tab */}
        <TabsContent value="sql">
          <SQLBuilder
            onQueryBuild={(sql) => {
              toast({
                title: "SQL Query Built",
                description: "Query has been generated successfully.",
              });
            }}
          />
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <DashboardTemplates
            templates={templates}
            onTemplateApply={applyTemplate}
            onTemplateCreate={(template) => {
              setTemplates(prev => [...prev, template]);
              toast({
                title: "Template Created",
                description: `${template.name} has been created successfully.`,
              });
            }}
            userId={userId}
          />
        </TabsContent>

        {/* Real-time Tab */}
        <TabsContent value="realtime">
          <RealTimeDashboard
            dashboardState={dashboardState}
            onWidgetUpdate={handleWidgetUpdate}
            onFilterUpdate={handleFilterUpdate}
            isRealTimeActive={isRealTimeActive}
            userId={userId}
            showControls={true}
          />
        </TabsContent>

        {/* Scheduler Tab */}
        <TabsContent value="scheduler">
          <ReportScheduler
            reports={reports}
            userId={userId}
          />
        </TabsContent>

        {/* Filters Tab */}
        <TabsContent value="filters">
          <InteractiveFilters
            filters={dashboardState.filters}
            onFiltersUpdate={handleFilterUpdate}
          />
        </TabsContent>

        {/* Calculations Tab */}
        <TabsContent value="calculations">
          <CalculationFields
            userId={userId}
            onCalculationCreate={(field) => {
              toast({
                title: "Calculation Field Created",
                description: `${field.name} has been created successfully.`,
              });
            }}
          />
        </TabsContent>

        {/* Export Tab */}
        <TabsContent value="export">
          <ExportManager
            dashboardId={dashboardId}
            reports={reports}
            onExport={(format) => exportDashboard(format)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedAnalyticsDashboard;