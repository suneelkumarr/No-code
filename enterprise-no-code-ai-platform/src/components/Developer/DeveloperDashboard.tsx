/**
 * Developer Portal Dashboard
 * Main dashboard for developers to manage API keys, view analytics, and access tools
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Activity, 
  Key, 
  BarChart3, 
  Webhook, 
  Code, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Zap,
  Globe
} from 'lucide-react';
import { ApiKeyManager } from './ApiKeyManager';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { WebhookManager } from './WebhookManager';
import { SdkGenerator } from './SdkGenerator';
import { TestingTools } from './TestingTools';
import { DocumentationViewer } from './DocumentationViewer';
import { OnboardingWizard } from './OnboardingWizard';

interface DeveloperDashboardProps {
  developerAccountId: string;
  userId: string;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({
  developerAccountId,
  userId
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    account: null,
    apiKeys: [],
    analytics: null,
    recentActivity: [],
    healthMetrics: null
  });

  useEffect(() => {
    loadDashboardData();
  }, [developerAccountId]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, this would fetch from the API service
      const mockData = {
        account: {
          id: developerAccountId,
          company_name: 'Acme Corp',
          status: 'approved',
          tier: 'professional',
          created_at: new Date('2025-01-15')
        },
        apiKeys: [
          {
            id: 'key-1',
            name: 'Production API Key',
            status: 'active',
            usage_count: 15420,
            rate_limit_daily: 10000,
            last_used_at: new Date(),
            created_at: new Date('2025-01-20')
          },
          {
            id: 'key-2',
            name: 'Development API Key',
            status: 'active',
            usage_count: 2340,
            rate_limit_daily: 5000,
            last_used_at: new Date(Date.now() - 3600000),
            created_at: new Date('2025-01-25')
          }
        ],
        analytics: {
          totalRequests: 17760,
          successfulRequests: 17425,
          failedRequests: 335,
          averageResponseTime: 142,
          errorRate: 1.89,
          bandwidthUsed: 2.4
        },
        recentActivity: [
          {
            id: 'log-1',
            method: 'GET',
            path: '/api/v1/models',
            status_code: 200,
            response_time_ms: 89,
            timestamp: new Date(),
            ip_address: '192.168.1.100'
          },
          {
            id: 'log-2',
            method: 'POST',
            path: '/api/v1/models/claude-3/predict',
            status_code: 200,
            response_time_ms: 234,
            timestamp: new Date(Date.now() - 60000),
            ip_address: '192.168.1.100'
          }
        ],
        healthMetrics: {
          activeConnections: 12,
          requestsPerSecond: 4.2,
          errorRate: 1.5,
          averageResponseTime: 138
        }
      };
      
      setTimeout(() => {
        setDashboardData(mockData);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      inactive: { variant: 'secondary' as const, icon: Clock, color: 'text-gray-600' },
      revoked: { variant: 'destructive' as const, icon: AlertTriangle, color: 'text-red-600' },
      approved: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      pending: { variant: 'secondary' as const, icon: Clock, color: 'text-yellow-600' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTierBadge = (tier: string) => {
    const tierConfig = {
      free: { variant: 'secondary' as const, color: 'bg-gray-100 text-gray-800' },
      basic: { variant: 'default' as const, color: 'bg-blue-100 text-blue-800' },
      professional: { variant: 'default' as const, color: 'bg-purple-100 text-purple-800' },
      enterprise: { variant: 'default' as const, color: 'bg-gold-100 text-gold-800' }
    };

    const config = tierConfig[tier as keyof typeof tierConfig] || tierConfig.free;

    return (
      <Badge variant={config.variant} className={config.color}>
        {tier.charAt(0).toUpperCase() + tier.slice(1)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Developer Portal</h1>
          <p className="text-gray-600 mt-1">
            Manage your API keys, monitor usage, and access developer tools
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {getStatusBadge(dashboardData.account?.status)}
          {getTierBadge(dashboardData.account?.tier)}
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.analytics?.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12.5% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Keys</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.apiKeys?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardData.apiKeys?.filter(key => key.status === 'active').length || 0} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.analytics?.errorRate}%</div>
            <p className="text-xs text-muted-foreground">
              -0.3% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.analytics?.averageResponseTime}ms</div>
            <p className="text-xs text-muted-foreground">
              +5ms from yesterday
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center space-x-2">
            <Key className="w-4 h-4" />
            <span className="hidden sm:inline">API Keys</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2">
            <Activity className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="flex items-center space-x-2">
            <Webhook className="w-4 h-4" />
            <span className="hidden sm:inline">Webhooks</span>
          </TabsTrigger>
          <TabsTrigger value="sdk" className="flex items-center space-x-2">
            <Code className="w-4 h-4" />
            <span className="hidden sm:inline">SDK</span>
          </TabsTrigger>
          <TabsTrigger value="testing" className="flex items-center space-x-2">
            <Zap className="w-4 h-4" />
            <span className="hidden sm:inline">Testing</span>
          </TabsTrigger>
          <TabsTrigger value="docs" className="flex items-center space-x-2">
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">Docs</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent API Activity</CardTitle>
                <CardDescription>Your latest API requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.recentActivity?.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Badge variant={activity.status_code < 400 ? 'default' : 'destructive'}>
                          {activity.method}
                        </Badge>
                        <span className="font-mono text-sm">{activity.path}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <span>{activity.response_time_ms}ms</span>
                        <span>{activity.timestamp.toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* API Keys Summary */}
            <Card>
              <CardHeader>
                <CardTitle>API Keys Summary</CardTitle>
                <CardDescription>Overview of your API keys and usage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.apiKeys?.map((key) => (
                    <div key={key.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{key.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {key.usage_count.toLocaleString()} / {key.rate_limit_daily.toLocaleString()} requests today
                          </p>
                        </div>
                        {getStatusBadge(key.status)}
                      </div>
                      <Progress 
                        value={(key.usage_count / key.rate_limit_daily) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Health */}
          <Card>
            <CardHeader>
              <CardTitle>System Health</CardTitle>
              <CardDescription>Real-time API performance metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {dashboardData.healthMetrics?.activeConnections}
                  </div>
                  <p className="text-sm text-muted-foreground">Active Connections</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {dashboardData.healthMetrics?.requestsPerSecond.toFixed(1)}
                  </div>
                  <p className="text-sm text-muted-foreground">Requests/Second</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {dashboardData.healthMetrics?.errorRate}%
                  </div>
                  <p className="text-sm text-muted-foreground">Error Rate</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {dashboardData.healthMetrics?.averageResponseTime}ms
                  </div>
                  <p className="text-sm text-muted-foreground">Avg Response</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api-keys">
          <ApiKeyManager developerAccountId={developerAccountId} />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <AnalyticsDashboard developerAccountId={developerAccountId} />
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks">
          <WebhookManager developerAccountId={developerAccountId} />
        </TabsContent>

        {/* SDK Tab */}
        <TabsContent value="sdk">
          <SdkGenerator developerAccountId={developerAccountId} />
        </TabsContent>

        {/* Testing Tab */}
        <TabsContent value="testing">
          <TestingTools developerAccountId={developerAccountId} />
        </TabsContent>

        {/* Documentation Tab */}
        <TabsContent value="docs">
          <DocumentationViewer />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeveloperDashboard;
