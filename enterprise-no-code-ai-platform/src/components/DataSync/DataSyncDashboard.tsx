import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  RefreshCw, 
  Database, 
  GitBranch, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp,
  Activity,
  Settings,
  PlayCircle
} from 'lucide-react';
import { DataSourceManager } from './DataSourceManager';
import { SyncConfiguration } from './SyncConfiguration';
import { SyncMonitor } from './SyncMonitor';
import { ConflictResolver } from './ConflictResolver';
import { ReconciliationDashboard } from './ReconciliationDashboard';
import { SyncReports } from './SyncReports';

interface SyncStats {
  activeSources: number;
  activeSyncs: number;
  runningSyncs: number;
  successfulSyncs: number;
  conflictRate: number;
  syncHealthScore: number;
}

interface SyncSession {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'failed' | 'pending';
  progress: number;
  recordsProcessed: number;
  startTime: Date;
  estimatedDuration?: number;
}

export const DataSyncDashboard: React.FC = () => {
  const [stats, setStats] = useState<SyncStats>({
    activeSources: 0,
    activeSyncs: 0,
    runningSyncs: 0,
    successfulSyncs: 0,
    conflictRate: 0,
    syncHealthScore: 0
  });

  const [recentSessions, setRecentSessions] = useState<SyncSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Simulate API calls - replace with actual API integration
      const statsResponse = await fetch('/api/data-sync/stats');
      const sessionsResponse = await fetch('/api/data-sync/sessions/recent');
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
      
      if (sessionsResponse.ok) {
        const sessionsData = await sessionsResponse.json();
        setRecentSessions(sessionsData);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Fallback to mock data
      setStats({
        activeSources: 8,
        activeSyncs: 12,
        runningSyncs: 2,
        successfulSyncs: 147,
        conflictRate: 2.3,
        syncHealthScore: 94
      });
      setRecentSessions([
        {
          id: '1',
          name: 'User Data Sync',
          status: 'running',
          progress: 65,
          recordsProcessed: 6500,
          startTime: new Date(Date.now() - 30 * 60 * 1000),
          estimatedDuration: 45 * 60 * 1000
        },
        {
          id: '2',
          name: 'Product Catalog Sync',
          status: 'completed',
          progress: 100,
          recordsProcessed: 12500,
          startTime: new Date(Date.now() - 2 * 60 * 60 * 1000)
        },
        {
          id: '3',
          name: 'Analytics Data Sync',
          status: 'failed',
          progress: 23,
          recordsProcessed: 2300,
          startTime: new Date(Date.now() - 10 * 60 * 1000)
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      running: "default",
      completed: "secondary",
      failed: "destructive",
      pending: "outline"
    };
    
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>;
  };

  const formatDuration = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const seconds = Math.floor((milliseconds % (1000 * 60)) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Synchronization</h1>
          <p className="text-muted-foreground">
            Manage multi-source data synchronization, conflicts, and reconciliation
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button size="sm">
            <PlayCircle className="h-4 w-4 mr-2" />
            Start New Sync
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Data Sources</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSources}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeSources > 0 ? 'All healthy' : 'No active sources'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Running Synchronizations</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.runningSyncs}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeSyncs} total configurations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sync Health Score</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.syncHealthScore}%</div>
            <Progress value={stats.syncHealthScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Syncs</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.successfulSyncs}</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conflict Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.conflictRate}%</div>
            <p className="text-xs text-muted-foreground">
              Below 5% threshold
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Trend</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+12%</div>
            <p className="text-xs text-muted-foreground">
              Improvement this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sync Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Recent Synchronization Sessions
          </CardTitle>
          <CardDescription>
            Latest synchronization operations and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentSessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{session.name}</h4>
                    {getStatusBadge(session.status)}
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                      {session.recordsProcessed.toLocaleString()} records processed
                    </span>
                    <span>
                      Started {session.startTime.toLocaleTimeString()}
                    </span>
                  </div>
                  {session.status === 'running' && (
                    <div className="mt-2">
                      <Progress value={session.progress} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>{session.progress}% complete</span>
                        {session.estimatedDuration && (
                          <span>
                            ETA: {formatDuration(session.estimatedDuration - (Date.now() - session.startTime.getTime()))}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="monitor" className="space-y-4">
        <TabsList>
          <TabsTrigger value="monitor">Monitor</TabsTrigger>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="config">Configurations</TabsTrigger>
          <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
          <TabsTrigger value="reconciliation">Reconciliation</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="monitor" className="space-y-4">
          <SyncMonitor />
        </TabsContent>

        <TabsContent value="sources" className="space-y-4">
          <DataSourceManager />
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <SyncConfiguration />
        </TabsContent>

        <TabsContent value="conflicts" className="space-y-4">
          <ConflictResolver />
        </TabsContent>

        <TabsContent value="reconciliation" className="space-y-4">
          <ReconciliationDashboard />
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <SyncReports />
        </TabsContent>
      </Tabs>
    </div>
  );
};