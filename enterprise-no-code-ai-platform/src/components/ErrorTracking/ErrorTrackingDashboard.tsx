import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  AlertTriangle, 
  Bug, 
  TrendingUp, 
  Users, 
  Clock, 
  Filter,
  Search,
  RefreshCw,
  Plus,
  Settings,
  Download,
  Eye,
  MessageSquare
} from 'lucide-react';
import { ErrorList } from './ErrorList';
import { ErrorPatterns } from './ErrorPatterns';
import { DebuggingWorkspace } from './DebuggingWorkspace';
import { IncidentManagement } from './IncidentManagement';
import { PerformanceProfiling } from './PerformanceProfiling';
import { ErrorAnalytics } from './ErrorAnalytics';
import { RealTimeMonitoring } from './RealTimeMonitoring';

interface ErrorTrackingDashboardProps {
  teamId?: string;
  projectId?: string;
}

export const ErrorTrackingDashboard: React.FC<ErrorTrackingDashboardProps> = ({
  teamId,
  projectId
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    priority: 'all',
    timeRange: '24h',
    search: ''
  });
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalErrors: 0,
    criticalErrors: 0,
    resolvedErrors: 0,
    activeIncidents: 0,
    errorTrend: [] as any[],
    topCategories: [] as any[],
    affectedUsers: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, [filters, teamId, projectId]);

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      
      // In a real implementation, this would call the error tracking service
      // Mock data for demonstration
      setDashboardData({
        totalErrors: 1247,
        criticalErrors: 23,
        resolvedErrors: 1089,
        activeIncidents: 7,
        errorTrend: [
          { time: '00:00', errors: 45, critical: 2 },
          { time: '04:00', errors: 23, critical: 1 },
          { time: '08:00', errors: 89, critical: 5 },
          { time: '12:00', errors: 134, critical: 8 },
          { time: '16:00', errors: 156, critical: 4 },
          { time: '20:00', errors: 98, critical: 3 }
        ],
        topCategories: [
          { category: 'frontend', count: 567, percentage: 45.5 },
          { category: 'backend', count: 389, percentage: 31.2 },
          { category: 'database', count: 156, percentage: 12.5 },
          { category: 'api', count: 89, percentage: 7.1 },
          { category: 'performance', count: 46, percentage: 3.7 }
        ],
        affectedUsers: 2847
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getStatusColor = (status: string) => {
    const colors = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'frontend': return '🎨';
      case 'backend': return '⚙️';
      case 'database': return '🗄️';
      case 'api': return '🔌';
      case 'performance': return '⚡';
      default: return '🐛';
    }
  };

  return (
    <div className="flex-1 space-y-6 p-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Error Tracking & Debugging</h2>
          <p className="text-muted-foreground">
            Comprehensive error monitoring, debugging, and performance analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadDashboardData} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Debug Session
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Errors</CardTitle>
            <Bug className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.totalErrors.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{dashboardData.criticalErrors}</div>
            <p className="text-xs text-muted-foreground">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((dashboardData.resolvedErrors / dashboardData.totalErrors) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardData.resolvedErrors} errors resolved
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Incidents</CardTitle>
            <Users className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{dashboardData.activeIncidents}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardData.affectedUsers} users affected
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
          <TabsTrigger value="debug">Debug</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Filters */}
        <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-medium">Filters:</span>
          </div>
          
          <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="frontend">Frontend</SelectItem>
              <SelectItem value="backend">Backend</SelectItem>
              <SelectItem value="database">Database</SelectItem>
              <SelectItem value="api">API</SelectItem>
              <SelectItem value="performance">Performance</SelectItem>
              <SelectItem value="security">Security</SelectItem>
              <SelectItem value="network">Network</SelectItem>
              <SelectItem value="auth">Authentication</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.priority} onValueChange={(value) => handleFilterChange('priority', value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.timeRange} onValueChange={(value) => handleFilterChange('timeRange', value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="6h">Last 6 Hours</SelectItem>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex-1" />
          
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search errors..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-64"
            />
          </div>
        </div>

        {/* Tab Content */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Error Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Error Trend (24h)
                </CardTitle>
                <CardDescription>
                  Error occurrence over time with critical errors highlighted
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-end justify-between gap-1">
                  {dashboardData.errorTrend.map((point, index) => (
                    <div key={index} className="flex flex-col items-center gap-1 flex-1">
                      <div 
                        className="bg-blue-500 w-full rounded-t"
                        style={{ height: `${(point.errors / 160) * 200}px` }}
                      />
                      <div 
                        className="bg-red-500 w-full"
                        style={{ height: `${(point.critical / 10) * 60}px` }}
                      />
                      <span className="text-xs text-muted-foreground">{point.time}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-4 mt-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded" />
                    <span>Total Errors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded" />
                    <span>Critical</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Error Categories */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bug className="h-5 w-5" />
                  Error Categories
                </CardTitle>
                <CardDescription>
                  Distribution of errors by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dashboardData.topCategories.map((category, index) => (
                    <div key={category.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getCategoryIcon(category.category)}</span>
                          <span className="capitalize font-medium">{category.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{category.count}</span>
                          <span className="text-xs bg-muted px-2 py-1 rounded">
                            {category.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getStatusColor(category.category)}`}
                          style={{ width: `${category.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Real-time Monitoring */}
          <RealTimeMonitoring teamId={teamId} />

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common debugging and analysis tasks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Plus className="h-6 w-6" />
                  <span>New Error Report</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Eye className="h-6 w-6" />
                  <span>Start Debug Session</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <MessageSquare className="h-6 w-6" />
                  <span>Create Incident</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Download className="h-6 w-6" />
                  <span>Export Report</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Clock className="h-6 w-6" />
                  <span>Schedule Analysis</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Settings className="h-6 w-6" />
                  <span>Configure Alerts</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="errors">
          <ErrorList filters={filters} teamId={teamId} projectId={projectId} />
        </TabsContent>

        <TabsContent value="patterns">
          <ErrorPatterns teamId={teamId} timeRange={filters.timeRange} />
        </TabsContent>

        <TabsContent value="debug">
          <DebuggingWorkspace teamId={teamId} />
        </TabsContent>

        <TabsContent value="incidents">
          <IncidentManagement teamId={teamId} />
        </TabsContent>

        <TabsContent value="performance">
          <PerformanceProfiling teamId={teamId} />
        </TabsContent>

        <TabsContent value="analytics">
          <ErrorAnalytics teamId={teamId} timeRange={filters.timeRange} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ErrorTrackingDashboard;