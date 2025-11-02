import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Activity,
  Users,
  MousePointer,
  TrendingUp,
  Target,
  Eye,
  BarChart3,
  Clock,
  AlertTriangle,
  RefreshCw,
  Download,
  Filter,
  Calendar,
  Map,
  Zap,
  Settings,
  Play,
  Pause,
  Square,
} from 'lucide-react';

// Import sub-components
import SessionRecordingViewer from './SessionRecordingViewer';
import HeatmapVisualization from './HeatmapVisualization';
import ConversionFunnelAnalyzer from './ConversionFunnelAnalyzer';
import UserJourneyMapper from './UserJourneyMapper';
import ABTestManager from './ABTestManager';
import UserSegmentation from './UserSegmentation';
import FeedbackCollector from './FeedbackCollector';
import RealTimeMonitoring from './RealTimeMonitoring';
import ReportGenerator from './ReportGenerator';

interface BehaviorAnalyticsDashboardProps {
  tenantId?: string;
  userId?: string;
}

interface DashboardMetrics {
  totalSessions: number;
  uniqueUsers: number;
  avgSessionDuration: number;
  bounceRate: number;
  totalEvents: number;
  conversionRate: number;
  activeUsers: number;
  pageViews: number;
}

interface AlertData {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

const BehaviorAnalyticsDashboard: React.FC<BehaviorAnalyticsDashboardProps> = ({
  tenantId,
  userId,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    end: new Date(),
  });
  const [filters, setFilters] = useState({
    deviceType: 'all',
    browserType: 'all',
    sourceChannel: 'all',
  });
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);

  // State for dashboard data
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalSessions: 0,
    uniqueUsers: 0,
    avgSessionDuration: 0,
    bounceRate: 0,
    totalEvents: 0,
    conversionRate: 0,
    activeUsers: 0,
    pageViews: 0,
  });

  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [topPages, setTopPages] = useState<any[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  // Load dashboard data
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // Simulate API calls - replace with actual service calls
      const [metricsRes, pagesRes, sessionsRes, alertsRes] = await Promise.all([
        fetchBehaviorMetrics(dateRange, filters),
        fetchTopPages(dateRange, filters),
        fetchRecentSessions(dateRange, filters),
        fetchActiveAlerts(),
      ]);

      setMetrics(metricsRes);
      setTopPages(pagesRes);
      setRecentSessions(sessionsRes);
      setAlerts(alertsRes);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [dateRange, filters]);

  useEffect(() => {
    loadDashboardData();
    
    // Set up real-time updates if enabled
    let interval: NodeJS.Timeout;
    if (realTimeEnabled) {
      interval = setInterval(loadDashboardData, 30000); // Update every 30 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loadDashboardData, realTimeEnabled]);

  // Mock API functions - replace with actual service calls
  const fetchBehaviorMetrics = async (dateRange: any, filters: any) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      totalSessions: 1247,
      uniqueUsers: 892,
      avgSessionDuration: 245,
      bounceRate: 32.5,
      totalEvents: 5432,
      conversionRate: 4.8,
      activeUsers: 23,
      pageViews: 3891,
    };
  };

  const fetchTopPages = async (dateRange: any, filters: any) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return [
      { page_url: '/dashboard', page_title: 'Dashboard', views: 1247, unique_visitors: 892, avg_time: 185 },
      { page_url: '/analytics', page_title: 'Analytics', views: 1089, unique_visitors: 765, avg_time: 234 },
      { page_url: '/settings', page_title: 'Settings', views: 456, unique_visitors: 234, avg_time: 156 },
      { page_url: '/reports', page_title: 'Reports', views: 387, unique_visitors: 298, avg_time: 289 },
      { page_url: '/help', page_title: 'Help Center', views: 234, unique_visitors: 187, avg_time: 345 },
    ];
  };

  const fetchRecentSessions = async (dateRange: any, filters: any) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    
    return [
      {
        session_id: 'sess_001',
        user_id: 'user_123',
        start_time: new Date(),
        duration_seconds: 185,
        page_views_count: 8,
        events_count: 24,
        device_info: { type: 'desktop', browser: 'Chrome' },
        location_info: { country: 'US', city: 'New York' },
      },
      {
        session_id: 'sess_002',
        user_id: 'user_456',
        start_time: new Date(Date.now() - 300000),
        duration_seconds: 92,
        page_views_count: 3,
        events_count: 8,
        device_info: { type: 'mobile', browser: 'Safari' },
        location_info: { country: 'UK', city: 'London' },
      },
      {
        session_id: 'sess_003',
        user_id: null,
        start_time: new Date(Date.now() - 600000),
        duration_seconds: 45,
        page_views_count: 1,
        events_count: 2,
        device_info: { type: 'tablet', browser: 'Firefox' },
        location_info: { country: 'DE', city: 'Berlin' },
      },
    ];
  };

  const fetchActiveAlerts = async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    return [
      {
        id: 'alert_001',
        name: 'High Bounce Rate',
        severity: 'medium' as const,
        message: 'Bounce rate increased to 45% in the last hour',
        timestamp: new Date(Date.now() - 300000),
        acknowledged: false,
      },
      {
        id: 'alert_002',
        name: 'Page Load Time',
        severity: 'high' as const,
        message: 'Average page load time exceeded 3 seconds',
        timestamp: new Date(Date.now() - 600000),
        acknowledged: false,
      },
    ];
  };

  const handleDateRangeChange = (range: { start: Date; end: Date }) => {
    setDateRange(range);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  const exportReport = async () => {
    try {
      const reportData = await generateBehaviorReport(dateRange, filters);
      // Implement export logic (CSV, PDF, Excel)
      console.log('Exporting report:', reportData);
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="h-8 w-8 text-blue-600" />
              User Behavior Analytics
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive user behavior tracking and analysis
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Real-time Toggle */}
            <Button
              variant={realTimeEnabled ? "default" : "outline"}
              size="sm"
              onClick={() => setRealTimeEnabled(!realTimeEnabled)}
              className="flex items-center gap-2"
            >
              {realTimeEnabled ? (
                <Zap className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
              Real-time {realTimeEnabled ? 'ON' : 'OFF'}
            </Button>

            {/* Refresh Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={loadDashboardData}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            {/* Export Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={exportReport}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Active Alerts */}
        {alerts.filter(alert => !alert.acknowledged).length > 0 && (
          <div className="mb-6 space-y-2">
            {alerts.filter(alert => !alert.acknowledged).map(alert => (
              <Alert 
                key={alert.id}
                className={`${
                  alert.severity === 'critical' ? 'border-red-500 bg-red-50' :
                  alert.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                  alert.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-blue-500 bg-blue-50'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <div>
                    <strong>{alert.name}</strong>: {alert.message}
                    <span className="text-sm text-gray-500 ml-2">
                      {alert.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    Acknowledge
                  </Button>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={dateRange.start.toISOString().split('T')[0]}
                    onChange={(e) => setDateRange(prev => ({
                      ...prev,
                      start: new Date(e.target.value)
                    }))}
                  />
                  <span className="text-gray-500">to</span>
                  <Input
                    type="date"
                    value={dateRange.end.toISOString().split('T')[0]}
                    onChange={(e) => setDateRange(prev => ({
                      ...prev,
                      end: new Date(e.target.value)
                    }))}
                  />
                </div>
              </div>

              {/* Device Type Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Device Type</label>
                <Select
                  value={filters.deviceType}
                  onValueChange={(value) => handleFilterChange('deviceType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All devices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Devices</SelectItem>
                    <SelectItem value="desktop">Desktop</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="tablet">Tablet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Browser Type Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Browser</label>
                <Select
                  value={filters.browserType}
                  onValueChange={(value) => handleFilterChange('browserType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All browsers" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Browsers</SelectItem>
                    <SelectItem value="chrome">Chrome</SelectItem>
                    <SelectItem value="firefox">Firefox</SelectItem>
                    <SelectItem value="safari">Safari</SelectItem>
                    <SelectItem value="edge">Edge</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Source Channel Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Source Channel</label>
                <Select
                  value={filters.sourceChannel}
                  onValueChange={(value) => handleFilterChange('sourceChannel', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All sources" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="direct">Direct</SelectItem>
                    <SelectItem value="search">Search</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="referral">Referral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-10">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="sessions" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Sessions
            </TabsTrigger>
            <TabsTrigger value="heatmaps" className="flex items-center gap-2">
              <MousePointer className="h-4 w-4" />
              Heatmaps
            </TabsTrigger>
            <TabsTrigger value="funnels" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Funnels
            </TabsTrigger>
            <TabsTrigger value="journeys" className="flex items-center gap-2">
              <Map className="h-4 w-4" />
              Journeys
            </TabsTrigger>
            <TabsTrigger value="abtests" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              A/B Tests
            </TabsTrigger>
            <TabsTrigger value="segments" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Segments
            </TabsTrigger>
            <TabsTrigger value="feedback" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Feedback
            </TabsTrigger>
            <TabsTrigger value="monitoring" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Monitoring
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Reports
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.totalSessions.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    +12% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.uniqueUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    +8% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Session Duration</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{Math.round(metrics.avgSessionDuration / 60)}m {metrics.avgSessionDuration % 60}s</div>
                  <p className="text-xs text-muted-foreground">
                    +5% from last month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.bounceRate.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">
                    -3% from last month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Top Pages */}
            <Card>
              <CardHeader>
                <CardTitle>Top Pages</CardTitle>
                <CardDescription>
                  Most visited pages in the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page</TableHead>
                      <TableHead>Views</TableHead>
                      <TableHead>Unique Visitors</TableHead>
                      <TableHead>Avg. Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topPages.map((page, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{page.page_title}</div>
                            <div className="text-sm text-gray-500">{page.page_url}</div>
                          </div>
                        </TableCell>
                        <TableCell>{page.views.toLocaleString()}</TableCell>
                        <TableCell>{page.unique_visitors.toLocaleString()}</TableCell>
                        <TableCell>{Math.floor(page.avg_time / 60)}m {page.avg_time % 60}s</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Recent Sessions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Sessions</CardTitle>
                <CardDescription>
                  Latest user sessions and interactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Session ID</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Pages</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentSessions.map((session) => (
                      <TableRow key={session.session_id}>
                        <TableCell className="font-mono text-sm">
                          {session.session_id.substring(0, 8)}...
                        </TableCell>
                        <TableCell>
                          {session.user_id ? (
                            <Badge variant="outline">{session.user_id.substring(0, 8)}</Badge>
                          ) : (
                            <Badge variant="secondary">Anonymous</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{session.device_info.type}</div>
                            <div className="text-gray-500">{session.device_info.browser}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{session.location_info.city}</div>
                            <div className="text-gray-500">{session.location_info.country}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {Math.floor(session.duration_seconds / 60)}m {session.duration_seconds % 60}s
                        </TableCell>
                        <TableCell>{session.page_views_count}</TableCell>
                        <TableCell>
                          <Badge variant={session.is_bounce ? "destructive" : "default"}>
                            {session.is_bounce ? "Bounce" : "Engaged"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other Tab Contents */}
          <TabsContent value="sessions">
            <SessionRecordingViewer
              dateRange={dateRange}
              filters={filters}
              onSessionSelect={(sessionId) => console.log('Selected session:', sessionId)}
            />
          </TabsContent>

          <TabsContent value="heatmaps">
            <HeatmapVisualization
              dateRange={dateRange}
              filters={filters}
            />
          </TabsContent>

          <TabsContent value="funnels">
            <ConversionFunnelAnalyzer
              dateRange={dateRange}
              filters={filters}
            />
          </TabsContent>

          <TabsContent value="journeys">
            <UserJourneyMapper
              dateRange={dateRange}
              filters={filters}
            />
          </TabsContent>

          <TabsContent value="abtests">
            <ABTestManager />
          </TabsContent>

          <TabsContent value="segments">
            <UserSegmentation />
          </TabsContent>

          <TabsContent value="feedback">
            <FeedbackCollector />
          </TabsContent>

          <TabsContent value="monitoring">
            <RealTimeMonitoring
              enabled={realTimeEnabled}
              onToggle={(enabled) => setRealTimeEnabled(enabled)}
            />
          </TabsContent>

          <TabsContent value="reports">
            <ReportGenerator
              dateRange={dateRange}
              filters={filters}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default BehaviorAnalyticsDashboard;