import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Play, 
  Pause, 
  RefreshCw, 
  Settings, 
  Activity,
  Zap,
  Clock,
  Database,
  Wifi,
  WifiOff
} from 'lucide-react';
import { LineChart, BarChart, PieChart, KPICard } from './charts';
import { AnalyticsDashboardState, WidgetConfig } from './types';

interface RealTimeDashboardProps {
  dashboardState: AnalyticsDashboardState;
  onWidgetUpdate: (widgetId: string, widget: WidgetConfig) => void;
  onFilterUpdate: (filters: any[]) => void;
  isRealTimeActive: boolean;
  userId: number;
  showControls?: boolean;
  className?: string;
}

const RealTimeDashboard: React.FC<RealTimeDashboardProps> = ({
  dashboardState,
  onWidgetUpdate,
  onFilterUpdate,
  isRealTimeActive,
  userId,
  showControls = false,
  className = ''
}) => {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected');
  const [updateInterval, setUpdateInterval] = useState(30); // seconds

  // Simulate real-time data updates
  useEffect(() => {
    if (!isRealTimeActive) return;

    setConnectionStatus('connected');
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      // Here you would fetch fresh data from your API
      console.log('Updating dashboard data...');
    }, updateInterval * 1000);

    return () => {
      clearInterval(interval);
      setConnectionStatus('disconnected');
    };
  }, [isRealTimeActive, updateInterval]);

  const mockData = {
    sales: [
      { x: 'Jan', y: 1200 },
      { x: 'Feb', y: 1350 },
      { x: 'Mar', y: 1180 },
      { x: 'Apr', y: 1420 },
      { x: 'May', y: 1560 },
      { x: 'Jun', y: 1690 }
    ],
    categories: [
      { label: 'Electronics', value: 35 },
      { label: 'Clothing', value: 25 },
      { label: 'Books', value: 20 },
      { label: 'Home', value: 20 }
    ],
    kpis: {
      revenue: 125000,
      orders: 1247,
      customers: 892,
      conversion: 3.4
    }
  };

  const renderWidget = (widget: WidgetConfig) => {
    const commonProps = {
      key: widget.id,
      className: "mb-4"
    };

    switch (widget.type) {
      case 'kpi':
        return (
          <Card {...commonProps}>
            <CardContent className="p-6">
              <div className="text-2xl font-bold">{widget.config.title}</div>
              <div className="text-sm text-gray-600">Value: {widget.config.value || 'N/A'}</div>
            </CardContent>
          </Card>
        );

      case 'chart':
        switch (widget.config.type) {
          case 'line':
            return (
              <LineChart
                key={widget.id}
                data={mockData.sales}
                config={widget.config}
                onDataPointClick={(data) => console.log('Data point clicked:', data)}
              />
            );
          
          case 'bar':
            return (
              <BarChart
                key={widget.id}
                data={mockData.sales}
                config={widget.config}
              />
            );
          
          case 'pie':
            return (
              <PieChart
                key={widget.id}
                data={mockData.categories}
                config={widget.config}
              />
            );
          
          default:
            return (
              <Card key={widget.id} className="p-6">
                <div className="text-center text-gray-500">
                  <p>Unsupported chart type: {widget.config.type}</p>
                </div>
              </Card>
            );
        }

      case 'table':
        return (
          <Card key={widget.id} className="mb-4">
            <CardHeader>
              <CardTitle>{widget.config.title || 'Data Table'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Month</th>
                      <th className="text-left p-2">Sales</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.sales.map((row, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{row.x}</td>
                        <td className="p-2">${row.y.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return (
          <Card key={widget.id} className="mb-4 p-6">
            <div className="text-center text-gray-500">
              <p>Unknown widget type: {widget.type}</p>
            </div>
          </Card>
        );
    }
  };

  const defaultWidgets = [
    {
      id: 'revenue-kpi',
      type: 'kpi',
      position: { x: 0, y: 0, w: 3, h: 2 },
      config: { title: 'Total Revenue', value: `$${mockData.kpis.revenue.toLocaleString()}` }
    },
    {
      id: 'orders-kpi',
      type: 'kpi',
      position: { x: 3, y: 0, w: 3, h: 2 },
      config: { title: 'Orders', value: mockData.kpis.orders.toLocaleString() }
    },
    {
      id: 'sales-chart',
      type: 'chart',
      position: { x: 0, y: 2, w: 8, h: 4 },
      config: { 
        type: 'line', 
        title: 'Sales Trend',
        x_axis: 'Month',
        y_axis: 'Sales ($)'
      }
    },
    {
      id: 'category-pie',
      type: 'chart',
      position: { x: 8, y: 2, w: 4, h: 4 },
      config: { 
        type: 'pie', 
        title: 'Sales by Category'
      }
    }
  ];

  const widgets = Array.from(dashboardState.widgets.values());
  const displayWidgets = widgets.length > 0 ? widgets : defaultWidgets;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Real-time Controls */}
      {showControls && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Real-time Dashboard</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  {connectionStatus === 'connected' ? (
                    <Wifi className="h-4 w-4 text-green-500" />
                  ) : connectionStatus === 'connecting' ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-yellow-500" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-500" />
                  )}
                  <span className="text-sm">
                    {connectionStatus === 'connected' && 'Live'}
                    {connectionStatus === 'connecting' && 'Connecting...'}
                    {connectionStatus === 'disconnected' && 'Offline'}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    Last update: {lastUpdate.toLocaleTimeString()}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Label htmlFor="realtime">Real-time updates</Label>
                  <Switch
                    id="realtime"
                    checked={isRealTimeActive}
                    onCheckedChange={(checked) => {
                      // This would be handled by parent component
                      console.log('Toggle real-time:', checked);
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  Update every {updateInterval}s
                </Badge>
                <Button size="sm" variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Widgets Grid */}
      <div className="grid grid-cols-12 gap-4">
        {displayWidgets.map((widget) => (
          <div 
            key={widget.id}
            className={`col-span-${Math.min(widget.position.w, 12)} row-span-${Math.min(widget.position.h, 8)}`}
            style={{
              gridColumn: `span ${Math.min(widget.position.w, 12)}`,
              gridRow: `span ${Math.min(widget.position.h, 8)}`
            }}
          >
            {renderWidget(widget)}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {displayWidgets.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="space-y-4">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Activity className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Widgets Added</h3>
                <p className="text-gray-600 mb-4">
                  Start building your dashboard by adding widgets from the library
                </p>
                <Button>
                  <Zap className="h-4 w-4 mr-2" />
                  Add Widgets
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Bar */}
      <Card className="bg-gray-50">
        <CardContent className="py-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                Dashboard ID: {dashboardState.dashboard_id || 'New'}
              </span>
              <span className="text-gray-600">
                Widgets: {displayWidgets.length}
              </span>
              <span className="text-gray-600">
                Filters: {dashboardState.filters.length}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {isRealTimeActive && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-green-600">Live</span>
                </div>
              )}
              <span className="text-gray-500">
                Updated: {new Date().toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealTimeDashboard;