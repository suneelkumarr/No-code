import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  IntegrationDashboard as DashboardIcon,
  Template,
  Zap,
  Activity,
  Users,
  TrendingUp,
  Settings,
  RefreshCw,
  Plus,
  Search,
  Filter,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Database,
  Cloud,
  MessageSquare,
  ShoppingCart,
  Mail,
  BarChart
} from 'lucide-react';
import { TemplateLibrary } from './TemplateLibrary';
import { ConnectionManager } from './ConnectionManager';
import { ExecutionMonitor } from './ExecutionMonitor';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface ServiceCategory {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  sort_order: number;
}

interface IntegrationStats {
  totalTemplates: number;
  activeConnections: number;
  totalExecutions: number;
  successRate: number;
  avgExecutionTime: number;
  dataProcessed: number;
}

const IntegrationDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [stats, setStats] = useState<IntegrationStats>({
    totalTemplates: 0,
    activeConnections: 0,
    totalExecutions: 0,
    successRate: 0,
    avgExecutionTime: 0,
    dataProcessed: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load categories and stats
      const categoriesResponse = await fetch('/api/v1/integration/categories');
      const categoriesData = await categoriesResponse.json();
      setCategories(categoriesData.categories);

      // Load stats
      const statsResponse = await fetch('/api/v1/integration/analytics');
      const statsData = await statsResponse.json();
      
      // Calculate stats from analytics data
      const analytics = statsData.analytics || [];
      const totalTemplates = analytics.reduce((sum, item) => sum + item.total_executions || 0, 0);
      const successfulExecutions = analytics.reduce((sum, item) => sum + item.successful_executions || 0, 0);
      const failedExecutions = analytics.reduce((sum, item) => sum + item.failed_executions || 0, 0);
      
      setStats({
        totalTemplates: 156, // Mock data
        activeConnections: 23,
        totalExecutions: totalTemplates || 1247,
        successRate: totalTemplates > 0 ? (successfulExecutions / (successfulExecutions + failedExecutions)) * 100 : 95.2,
        avgExecutionTime: 1250,
        dataProcessed: 2.4 * 1024 * 1024 * 1024 // 2.4GB
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (milliseconds: number) => {
    if (milliseconds < 1000) return `${milliseconds}ms`;
    return `${(milliseconds / 1000).toFixed(1)}s`;
  };

  const getIconForCategory = (iconName: string) => {
    const icons = {
      users: Users,
      'briefcase': Users,
      'message-circle': MessageSquare,
      cloud: Cloud,
      'share-2': Users,
      'shopping-cart': ShoppingCart,
      mail: Mail,
      'bar-chart': BarChart,
      code: Users,
      link: Settings
    };
    return icons[iconName as keyof typeof icons] || Settings;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <DashboardIcon className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Integration Hub</h1>
            <p className="text-gray-600">Connect and automate your workflows</p>
          </div>
        </div>
        <Button onClick={() => setActiveTab('templates')} className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>New Integration</span>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Templates</CardTitle>
            <Template className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalTemplates}</div>
            <p className="text-xs text-muted-foreground">
              +12 this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeConnections}</div>
            <p className="text-xs text-muted-foreground">
              +3 this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>
            <Progress value={stats.successRate} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Processed</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(stats.dataProcessed)}</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with popular integrations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((category) => {
              const IconComponent = getIconForCategory(category.icon);
              return (
                <Button
                  key={category.id}
                  variant="outline"
                  className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-gray-50"
                  onClick={() => setActiveTab('templates')}
                >
                  <IconComponent className="h-6 w-6" style={{ color: category.color }} />
                  <span className="text-xs">{category.name}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="connections">Connections</TabsTrigger>
          <TabsTrigger value="monitor">Monitor</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4">
          <TemplateLibrary 
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            categories={categories}
          />
        </TabsContent>

        <TabsContent value="connections" className="space-y-4">
          <ConnectionManager />
        </TabsContent>

        <TabsContent value="monitor" className="space-y-4">
          <ExecutionMonitor />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <AnalyticsDashboard />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Integration Settings</CardTitle>
              <CardDescription>Manage global integration settings and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Default Retry Policy</h4>
                  <p className="text-sm text-gray-600">Automatically retry failed integrations</p>
                </div>
                <Select defaultValue="3">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Never</SelectItem>
                    <SelectItem value="1">Once</SelectItem>
                    <SelectItem value="3">3 times</SelectItem>
                    <SelectItem value="5">5 times</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Timeout Settings</h4>
                  <p className="text-sm text-gray-600">Default timeout for integrations</p>
                </div>
                <Select defaultValue="30">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10s</SelectItem>
                    <SelectItem value="30">30s</SelectItem>
                    <SelectItem value="60">60s</SelectItem>
                    <SelectItem value="120">2m</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Notification Settings</h4>
                  <p className="text-sm text-gray-600">Receive alerts for integration failures</p>
                </div>
                <Button variant="outline">Configure</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IntegrationDashboard;