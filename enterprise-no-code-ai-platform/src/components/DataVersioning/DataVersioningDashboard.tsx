import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  GitBranch, 
  GitCommit, 
  GitMerge, 
  RotateCcw, 
  Clock, 
  Database,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Activity
} from 'lucide-react';
import VersionTimeline from './VersionTimeline';
import ChangeDetection from './ChangeDetection';
import RollbackManager from './RollbackManager';
import BranchVisualization from './BranchVisualization';
import ImpactAnalysis from './ImpactAnalysis';
import BackupManager from './BackupManager';

interface DataVersioningDashboardProps {
  entityType?: string;
  entityId?: string;
}

interface VersionStats {
  totalVersions: number;
  totalChanges: number;
  activeBranches: number;
  recentBackups: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  systemHealth: number;
}

const DataVersioningDashboard: React.FC<DataVersioningDashboardProps> = ({ 
  entityType = 'all',
  entityId 
}) => {
  const [stats, setStats] = useState<VersionStats>({
    totalVersions: 0,
    totalChanges: 0,
    activeBranches: 0,
    recentBackups: 0,
    riskLevel: 'LOW',
    systemHealth: 95
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    loadVersioningStats();
    const interval = setInterval(loadVersioningStats, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [entityType, entityId]);

  const loadVersioningStats = async () => {
    try {
      setIsLoading(true);
      
      // Simulate API call to backend service
      const mockStats: VersionStats = {
        totalVersions: Math.floor(Math.random() * 1000) + 500,
        totalChanges: Math.floor(Math.random() * 5000) + 2000,
        activeBranches: Math.floor(Math.random() * 10) + 3,
        recentBackups: Math.floor(Math.random() * 24) + 12,
        riskLevel: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][Math.floor(Math.random() * 4)] as any,
        systemHealth: Math.floor(Math.random() * 20) + 80
      };
      
      setStats(mockStats);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to load versioning stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return 'bg-green-500';
      case 'MEDIUM': return 'bg-yellow-500';
      case 'HIGH': return 'bg-orange-500';
      case 'CRITICAL': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'LOW': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'MEDIUM': return <Activity className="h-4 w-4 text-yellow-500" />;
      case 'HIGH': return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'CRITICAL': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <CheckCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-2">Loading versioning dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Versioning & Change Tracking</h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive version control for your data with advanced change detection and rollback capabilities
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center space-x-1">
            <Clock className="h-3 w-3" />
            <span>Last updated: {lastRefresh.toLocaleTimeString()}</span>
          </Badge>
          <Button onClick={loadVersioningStats} variant="outline" size="sm">
            <TrendingUp className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Risk Level Alert */}
      {(stats.riskLevel === 'HIGH' || stats.riskLevel === 'CRITICAL') && (
        <Alert className={`border-l-4 ${getRiskColor(stats.riskLevel)} border-l-red-500`}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Attention Required:</strong> Current risk level is {stats.riskLevel}. 
            Review recent changes and consider creating backup points before making additional modifications.
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Versions</CardTitle>
            <GitCommit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVersions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Changes</CardTitle>
            <GitMerge className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalChanges.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +8% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Branches</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeBranches}</div>
            <p className="text-xs text-muted-foreground">
              2 production-ready
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.systemHealth}%</div>
            <Progress value={stats.systemHealth} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Risk Level Indicator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {getRiskIcon(stats.riskLevel)}
            <span>Current Risk Level: {stats.riskLevel}</span>
          </CardTitle>
          <CardDescription>
            Based on recent changes, system complexity, and dependency analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">Risk Assessment:</span>
            <Badge className={getRiskColor(stats.riskLevel)}>
              {stats.riskLevel}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {stats.riskLevel === 'LOW' && 'System is stable, proceed with normal operations'}
              {stats.riskLevel === 'MEDIUM' && 'Monitor changes closely, some attention required'}
              {stats.riskLevel === 'HIGH' && 'Additional review and testing recommended'}
              {stats.riskLevel === 'CRITICAL' && 'Immediate review required, consider rollback'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="changes">Changes</TabsTrigger>
          <TabsTrigger value="rollback">Rollback</TabsTrigger>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="impact">Impact</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-4">
          <VersionTimeline 
            entityType={entityType}
            entityId={entityId}
            onVersionSelect={(version) => console.log('Selected version:', version)}
          />
        </TabsContent>

        <TabsContent value="changes" className="space-y-4">
          <ChangeDetection 
            entityType={entityType}
            entityId={entityId}
            onChangesDetected={(changes) => console.log('Changes detected:', changes)}
          />
        </TabsContent>

        <TabsContent value="rollback" className="space-y-4">
          <RollbackManager 
            entityType={entityType}
            entityId={entityId}
            onRollbackComplete={(result) => console.log('Rollback completed:', result)}
          />
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <BranchVisualization 
            entityType={entityType}
            entityId={entityId}
            onBranchMerge={(mergeOperation) => console.log('Branch merge:', mergeOperation)}
          />
        </TabsContent>

        <TabsContent value="impact" className="space-y-4">
          <ImpactAnalysis 
            entityType={entityType}
            entityId={entityId}
            onAnalysisComplete={(analysis) => console.log('Impact analysis:', analysis)}
          />
        </TabsContent>

        <TabsContent value="backups" className="space-y-4">
          <BackupManager 
            entityType={entityType}
            entityId={entityId}
            onBackupComplete={(backup) => console.log('Backup completed:', backup)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataVersioningDashboard;