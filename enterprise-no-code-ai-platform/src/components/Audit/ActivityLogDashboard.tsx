import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { ActivityLogDashboard } from './ActivityLogDashboard';
import { SecurityEventsMonitor } from './SecurityEventsMonitor';
import { ComplianceReportsPanel } from './ComplianceReportsPanel';
import { ActivityAnalyticsPanel } from './ActivityAnalyticsPanel';
import { RealTimeActivityStream } from './RealTimeActivityStream';
import { AuditTrailViewer } from './AuditTrailViewer';
import { ActivityFilters } from './ActivityFilters';
import { 
  Shield, 
  Activity, 
  FileText, 
  BarChart3, 
  AlertTriangle, 
  Clock,
  Search,
  Download,
  Settings,
  RefreshCw
} from 'lucide-react';

interface AuditDashboardProps {
  teamId: string;
  userId: string;
}

export const ActivityLogDashboard: React.FC<AuditDashboardProps> = ({ teamId, userId }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    actionType: '',
    category: '',
    severity: ''
  });
  const [stats, setStats] = useState({
    totalActivities: 0,
    securityEvents: 0,
    failedLogins: 0,
    uniqueUsers: 0,
    criticalAlerts: 0
  });

  // Load dashboard stats
  useEffect(() => {
    loadDashboardStats();
  }, [teamId, filters]);

  const loadDashboardStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/audit/dashboard-stats?teamId=${teamId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(filters),
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardStats();
  };

  const handleExport = async (format: 'csv' | 'json' | 'pdf') => {
    try {
      const response = await fetch('/api/audit/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          teamId,
          filters,
          format,
        }),
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-report-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const severityColors = {
    debug: 'bg-gray-100 text-gray-800',
    info: 'bg-blue-100 text-blue-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    critical: 'bg-purple-100 text-purple-800'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor activities, security events, and compliance across your organization
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={() => handleExport('csv')}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalActivities.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Events</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.securityEvents}</div>
            <p className="text-xs text-muted-foreground">
              {stats.criticalAlerts > 0 && (
                <span className="text-red-600">{stats.criticalAlerts} critical</span>
              )}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Logins</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.failedLogins}</div>
            <p className="text-xs text-muted-foreground">
              -8% from last week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uniqueUsers}</div>
            <p className="text-xs text-muted-foreground">
              +3% from last week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {stats.criticalAlerts > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            You have {stats.criticalAlerts} critical security {stats.criticalAlerts === 1 ? 'alert' : 'alerts'} 
            that require immediate attention.
            <Button variant="link" className="p-0 h-auto ml-2">
              View Details
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="streams">Streams</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
                <CardDescription>
                  Latest activity across your organization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RealTimeActivityStream teamId={teamId} limit={10} />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Security Events</CardTitle>
                <CardDescription>
                  Recent security-related events and alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SecurityEventsMonitor teamId={teamId} limit={5} showHeader={false} />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Activity Trends</CardTitle>
                <CardDescription>
                  Activity patterns over the last 7 days
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityAnalyticsPanel 
                  teamId={teamId} 
                  period="week"
                  compact={true}
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Compliance Status</CardTitle>
                <CardDescription>
                  Current compliance status and recent reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ComplianceReportsPanel 
                  teamId={teamId} 
                  compact={true}
                  showCreateButton={false}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <ActivityFilters 
            filters={filters}
            onFiltersChange={setFilters}
            teamId={teamId}
          />
          
          <AuditTrailViewer 
            teamId={teamId}
            filters={filters}
            showActions={true}
            showExport={true}
          />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <SecurityEventsMonitor 
            teamId={teamId}
            showInvestigation={true}
          />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <ActivityAnalyticsPanel 
            teamId={teamId}
            showDetailed={true}
          />
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <ComplianceReportsPanel 
            teamId={teamId}
            showCreateButton={true}
          />
        </TabsContent>

        <TabsContent value="streams" className="space-y-4">
          <EventStreamManager teamId={teamId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};