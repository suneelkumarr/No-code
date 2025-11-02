import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import {
  Activity,
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Globe,
  Settings,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Zap
} from 'lucide-react';
import { PlatformIntegrationManager } from './PlatformIntegrationManager';
import { EventTrackingManager } from './EventTrackingManager';
import { ConsentManagement } from './ConsentManagement';
import { WebhookManager } from './WebhookManager';
import { SyncMonitor } from './SyncMonitor';
import { AttributionAnalysis } from './AttributionAnalysis';
import { DataPrivacyControls } from './DataPrivacyControls';

interface SyncHealth {
  platform_name: string;
  display_name: string;
  total_jobs: number;
  running_jobs: number;
  failed_jobs: number;
  avg_sync_time_seconds: number;
  last_sync_completion: string;
}

interface Platform {
  id: number;
  platform_name: string;
  display_name: string;
  description: string;
  is_enabled: boolean;
  supports_real_time: boolean;
  supports_ecommerce: boolean;
  supports_user_behavior: boolean;
  supports_customer_data: boolean;
}

interface AnalyticsData {
  platform_name: string;
  metric_type: string;
  metric_name: string;
  metric_value: number;
  date_recorded: string;
  dimensions: Record<string, any>;
}

export function ExternalAnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [syncHealth, setSyncHealth] = useState<SyncHealth[]>([]);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // In a real implementation, these would be actual API calls
      const mockPlatforms: Platform[] = [
        {
          id: 1,
          platform_name: 'google_analytics',
          display_name: 'Google Analytics 4',
          description: 'Advanced web analytics with ecommerce and user behavior tracking',
          is_enabled: true,
          supports_real_time: true,
          supports_ecommerce: true,
          supports_user_behavior: true,
          supports_customer_data: true
        },
        {
          id: 2,
          platform_name: 'mixpanel',
          display_name: 'Mixpanel',
          description: 'Event tracking and user behavior analytics platform',
          is_enabled: true,
          supports_real_time: true,
          supports_ecommerce: true,
          supports_user_behavior: true,
          supports_customer_data: true
        },
        {
          id: 3,
          platform_name: 'amplitude',
          display_name: 'Amplitude Analytics',
          description: 'Product analytics and user behavior tracking',
          is_enabled: true,
          supports_real_time: true,
          supports_ecommerce: true,
          supports_user_behavior: true,
          supports_customer_data: false
        },
        {
          id: 4,
          platform_name: 'segment',
          display_name: 'Segment CDP',
          description: 'Unified customer data platform for analytics, marketing, and more',
          is_enabled: true,
          supports_real_time: true,
          supports_ecommerce: true,
          supports_user_behavior: false,
          supports_customer_data: true
        },
        {
          id: 5,
          platform_name: 'facebook_pixel',
          display_name: 'Facebook Pixel',
          description: 'Facebook advertising and conversion tracking',
          is_enabled: true,
          supports_real_time: true,
          supports_ecommerce: true,
          supports_user_behavior: false,
          supports_customer_data: true
        }
      ];

      const mockSyncHealth: SyncHealth[] = [
        {
          platform_name: 'google_analytics',
          display_name: 'Google Analytics 4',
          total_jobs: 45,
          running_jobs: 2,
          failed_jobs: 1,
          avg_sync_time_seconds: 15.5,
          last_sync_completion: '2025-11-01T20:30:00Z'
        },
        {
          platform_name: 'mixpanel',
          display_name: 'Mixpanel',
          total_jobs: 32,
          running_jobs: 1,
          failed_jobs: 0,
          avg_sync_time_seconds: 8.2,
          last_sync_completion: '2025-11-01T20:35:00Z'
        },
        {
          platform_name: 'amplitude',
          display_name: 'Amplitude Analytics',
          total_jobs: 28,
          running_jobs: 0,
          failed_jobs: 2,
          avg_sync_time_seconds: 12.1,
          last_sync_completion: '2025-11-01T20:25:00Z'
        }
      ];

      const mockAnalyticsData: AnalyticsData[] = [
        {
          platform_name: 'google_analytics',
          metric_type: 'conversion',
          metric_name: 'Purchase Conversion Rate',
          metric_value: 3.2,
          date_recorded: '2025-11-01',
          dimensions: { country: 'US', device: 'desktop' }
        },
        {
          platform_name: 'mixpanel',
          metric_type: 'engagement',
          metric_name: 'Daily Active Users',
          metric_value: 1250,
          date_recorded: '2025-11-01',
          dimensions: { country: 'US' }
        },
        {
          platform_name: 'amplitude',
          metric_type: 'engagement',
          metric_name: 'Session Duration',
          metric_value: 245,
          date_recorded: '2025-11-01',
          dimensions: { platform: 'web' }
        }
      ];

      setPlatforms(mockPlatforms);
      setSyncHealth(mockSyncHealth);
      setAnalyticsData(mockAnalyticsData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformStatus = (platform: Platform) => {
    const health = syncHealth.find(h => h.platform_name === platform.platform_name);
    if (!health) return { status: 'unknown', color: 'gray', icon: Clock };
    
    const failureRate = health.total_jobs > 0 ? (health.failed_jobs / health.total_jobs) * 100 : 0;
    if (failureRate > 20) return { status: 'critical', color: 'red', icon: XCircle };
    if (health.running_jobs > 0) return { status: 'syncing', color: 'blue', icon: RefreshCw };
    if (failureRate > 5) return { status: 'warning', color: 'yellow', icon: AlertTriangle };
    return { status: 'healthy', color: 'green', icon: CheckCircle };
  };

  const renderOverviewTab = () => {
    const totalPlatforms = platforms.length;
    const activePlatforms = platforms.filter(p => p.is_enabled).length;
    const healthyPlatforms = syncHealth.filter(p => p.failed_jobs === 0).length;
    const totalJobs = syncHealth.reduce((sum, p) => sum + p.total_jobs, 0);
    const runningJobs = syncHealth.reduce((sum, p) => sum + p.running_jobs, 0);

    const platformHealthData = syncHealth.map(health => ({
      platform: health.display_name,
      success: health.total_jobs - health.failed_jobs - health.running_jobs,
      failed: health.failed_jobs,
      running: health.running_jobs
    }));

    const engagementData = analyticsData.map(data => ({
      platform: data.display_name,
      users: Math.floor(data.metric_value),
      date: data.date_recorded
    })).filter(d => !isNaN(d.users));

    const conversionData = analyticsData
      .filter(d => d.metric_type === 'conversion')
      .map(d => ({
        name: d.metric_name,
        value: d.metric_value,
        platform: d.platform_name
      }));

    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Platforms</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activePlatforms}/{totalPlatforms}</div>
              <p className="text-xs text-muted-foreground">
                {healthyPlatforms} healthy
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sync Jobs</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{runningJobs}</div>
              <p className="text-xs text-muted-foreground">
                {totalJobs} total this week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Sync Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.round(syncHealth.reduce((sum, h) => sum + h.avg_sync_time_seconds, 0) / Math.max(syncHealth.length, 1))}s
              </div>
              <p className="text-xs text-muted-foreground">
                Across all platforms
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Data Coverage</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {platforms.filter(p => p.supports_ecommerce).length}
              </div>
              <p className="text-xs text-muted-foreground">
                E-commerce tracking
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Health Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Sync Health</CardTitle>
            <CardDescription>Success vs failed sync operations by platform</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={platformHealthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="success" stackId="a" fill="#22c55e" name="Successful" />
                <Bar dataKey="running" stackId="a" fill="#3b82f6" name="Running" />
                <Bar dataKey="failed" stackId="a" fill="#ef4444" name="Failed" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Platform Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {platforms.map((platform) => {
            const status = getPlatformStatus(platform);
            const IconComponent = status.icon;
            
            return (
              <Card key={platform.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div>
                    <CardTitle className="text-base">{platform.display_name}</CardTitle>
                    <CardDescription className="text-xs">
                      {platform.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={status.color as any}>
                      <IconComponent className="h-3 w-3 mr-1" />
                      {status.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {platform.supports_real_time && (
                      <Badge variant="outline" className="text-xs">
                        <Zap className="h-3 w-3 mr-1" />
                        Real-time
                      </Badge>
                    )}
                    {platform.supports_ecommerce && (
                      <Badge variant="outline" className="text-xs">
                        <DollarSign className="h-3 w-3 mr-1" />
                        E-commerce
                      </Badge>
                    )}
                    {platform.supports_user_behavior && (
                      <Badge variant="outline" className="text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        User Behavior
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Last sync: {syncHealth.find(h => h.platform_name === platform.platform_name)?.last_sync_completion ? 
                      new Date(syncHealth.find(h => h.platform_name === platform.platform_name)!.last_sync_completion).toLocaleTimeString() : 
                      'Never'
                    }
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Analytics Data</CardTitle>
            <CardDescription>Latest synchronized data across platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analyticsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date_recorded" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="metric_value" stroke="#8884d8" fill="#8884d8" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading analytics dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">External Analytics</h1>
          <p className="text-muted-foreground">
            Manage integrations with external analytics platforms and track user behavior across channels.
          </p>
        </div>
        <Button onClick={loadDashboardData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Alert>
        <Eye className="h-4 w-4" />
        <AlertDescription>
          Last updated: {lastUpdated.toLocaleString()}
        </AlertDescription>
      </Alert>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="consent">Consent</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="sync">Sync Monitor</TabsTrigger>
          <TabsTrigger value="attribution">Attribution</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {renderOverviewTab()}
        </TabsContent>

        <TabsContent value="platforms" className="space-y-4">
          <PlatformIntegrationManager platforms={platforms} />
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <EventTrackingManager />
        </TabsContent>

        <TabsContent value="consent" className="space-y-4">
          <ConsentManagement />
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <WebhookManager />
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          <SyncMonitor syncHealth={syncHealth} />
        </TabsContent>

        <TabsContent value="attribution" className="space-y-4">
          <AttributionAnalysis />
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          <DataPrivacyControls />
        </TabsContent>
      </Tabs>
    </div>
  );
}