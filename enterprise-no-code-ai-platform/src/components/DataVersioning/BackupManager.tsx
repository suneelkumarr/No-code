import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  Database, 
  Download, 
  Upload, 
  Clock, 
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  HardDrive,
  Cloud,
  Server,
  Activity,
  Calendar,
  Timer,
  BarChart3
} from 'lucide-react';
import { format } from 'date-fns';

interface BackupManagerProps {
  entityType: string;
  entityId?: string;
  onBackupComplete?: (backup: BackupJob) => void;
}

interface BackupJob {
  id: string;
  type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  startTime: string;
  endTime?: string;
  sourceVersion: string;
  backupLocation: string;
  size: number;
  compressionRatio?: number;
  checksum: string;
  retentionDays: number;
  metadata: {
    description: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    tags: string[];
    scheduled?: boolean;
    automation?: boolean;
  };
  progress?: number;
  currentPhase?: string;
  estimatedTimeRemaining?: number;
}

interface RecoveryPoint {
  id: string;
  timestamp: string;
  version: string;
  backupJobId: string;
  description: string;
  type: 'MANUAL' | 'AUTOMATIC' | 'PRE_DEPLOYMENT' | 'PRE_ROLLBACK' | 'SCHEMA_CHANGE';
  size: number;
  checksum: string;
  location: string;
  metadata: {
    entityCount: number;
    dataSize: number;
    compressionRatio: number;
    integrity: 'VERIFIED' | 'CORRUPTED' | 'UNKNOWN';
  };
}

interface BackupSchedule {
  id: string;
  name: string;
  type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  frequency: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  time?: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  retention: number;
  enabled: boolean;
  lastRun?: string;
  nextRun: string;
  entities: string[];
  description: string;
}

interface DisasterRecoveryPlan {
  id: string;
  name: string;
  rto: number; // Recovery Time Objective in hours
  rpo: number; // Recovery Point Objective in hours
  procedures: RecoveryProcedure[];
  testSchedule: {
    frequency: 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY';
    lastTest?: string;
    nextTest: string;
  };
  contacts: string[];
  status: 'ACTIVE' | 'TESTING' | 'OUTDATED';
}

interface RecoveryProcedure {
  id: string;
  order: number;
  description: string;
  estimatedTime: number;
  dependencies: string[];
  critical: boolean;
  automated: boolean;
}

const BackupManager: React.FC<BackupManagerProps> = ({
  entityType,
  entityId,
  onBackupComplete
}) => {
  const [backupJobs, setBackupJobs] = useState<BackupJob[]>([]);
  const [recoveryPoints, setRecoveryPoints] = useState<RecoveryPoint[]>([]);
  const [schedules, setSchedules] = useState<BackupSchedule[]>([]);
  const [recoveryPlans, setRecoveryPlans] = useState<DisasterRecoveryPlan[]>([]);
  const [selectedTab, setSelectedTab] = useState('backups');
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isCreatingSchedule, setIsCreatingSchedule] = useState(false);
  const [newBackup, setNewBackup] = useState({
    type: 'FULL' as 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL',
    description: '',
    retentionDays: 30,
    priority: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    sourceVersion: ''
  });
  const [newSchedule, setNewSchedule] = useState({
    name: '',
    type: 'FULL' as 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL',
    frequency: 'DAILY' as 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY',
    time: '02:00',
    retention: 30,
    description: '',
    enabled: true
  });
  const [storageUsage, setStorageUsage] = useState({
    used: 1024 * 1024 * 1024 * 2.5, // 2.5 GB
    total: 1024 * 1024 * 1024 * 10, // 10 GB
    backupCount: 47,
    oldestBackup: '2025-09-01T10:00:00Z'
  });

  useEffect(() => {
    loadBackupData();
    const interval = setInterval(loadBackupData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [entityType, entityId]);

  const loadBackupData = async () => {
    try {
      // Mock backup jobs
      const mockBackups: BackupJob[] = [
        {
          id: 'backup1',
          type: 'FULL',
          status: 'completed',
          startTime: '2025-10-30T02:00:00Z',
          endTime: '2025-10-30T02:45:00Z',
          sourceVersion: 'v2.1.0',
          backupLocation: '/backups/full/2025-10-30/backup1.full',
          size: 2048576000,
          compressionRatio: 0.65,
          checksum: 'a1b2c3d4e5f6',
          retentionDays: 30,
          metadata: {
            description: 'Daily full backup',
            priority: 'HIGH',
            tags: ['automated', 'daily'],
            scheduled: true,
            automation: true
          }
        },
        {
          id: 'backup2',
          type: 'INCREMENTAL',
          status: 'running',
          startTime: '2025-10-31T02:00:00Z',
          sourceVersion: 'v2.1.0',
          backupLocation: '/backups/incremental/2025-10-31/backup2.inc',
          size: 512000000,
          checksum: 'pending',
          retentionDays: 7,
          metadata: {
            description: 'Daily incremental backup',
            priority: 'MEDIUM',
            tags: ['automated', 'incremental'],
            scheduled: true,
            automation: true
          },
          progress: 65,
          currentPhase: 'Compressing data',
          estimatedTimeRemaining: 450 // seconds
        },
        {
          id: 'backup3',
          type: 'FULL',
          status: 'failed',
          startTime: '2025-10-29T02:00:00Z',
          sourceVersion: 'v2.0.5',
          backupLocation: '/backups/full/2025-10-29/backup3.full',
          size: 0,
          checksum: '',
          retentionDays: 30,
          metadata: {
            description: 'Manual backup before deployment',
            priority: 'CRITICAL',
            tags: ['manual', 'pre-deployment'],
            scheduled: false,
            automation: false
          }
        }
      ];

      // Mock recovery points
      const mockRecoveryPoints: RecoveryPoint[] = [
        {
          id: 'rp1',
          timestamp: '2025-10-30T02:45:00Z',
          version: 'v2.1.0',
          backupJobId: 'backup1',
          description: 'Last successful backup',
          type: 'AUTOMATIC',
          size: 2048576000,
          checksum: 'a1b2c3d4e5f6',
          location: '/backups/full/2025-10-30/backup1.full',
          metadata: {
            entityCount: 125000,
            dataSize: 2150000000,
            compressionRatio: 0.65,
            integrity: 'VERIFIED'
          }
        },
        {
          id: 'rp2',
          timestamp: '2025-10-28T14:22:00Z',
          version: 'v2.0.4',
          backupJobId: 'backup4',
          description: 'Pre-rollback recovery point',
          type: 'PRE_ROLLBACK',
          size: 1876543000,
          checksum: 'x9y8z7w6v5u4',
          location: '/backups/full/2025-10-28/backup4.full',
          metadata: {
            entityCount: 118000,
            dataSize: 1980000000,
            compressionRatio: 0.68,
            integrity: 'VERIFIED'
          }
        }
      ];

      // Mock schedules
      const mockSchedules: BackupSchedule[] = [
        {
          id: 'schedule1',
          name: 'Daily Full Backup',
          type: 'FULL',
          frequency: 'DAILY',
          time: '02:00',
          retention: 30,
          enabled: true,
          lastRun: '2025-10-30T02:00:00Z',
          nextRun: '2025-10-31T02:00:00Z',
          entities: [entityType],
          description: 'Complete daily backup of all data'
        },
        {
          id: 'schedule2',
          name: 'Hourly Incremental',
          type: 'INCREMENTAL',
          frequency: 'HOURLY',
          retention: 7,
          enabled: false,
          nextRun: '2025-11-01T10:00:00Z',
          entities: [entityType],
          description: 'Hourly incremental backups during business hours'
        }
      ];

      // Mock recovery plans
      const mockRecoveryPlans: DisasterRecoveryPlan[] = [
        {
          id: 'drp1',
          name: 'Standard Recovery Plan',
          rto: 4,
          rpo: 1,
          procedures: [
            {
              id: 'proc1',
              order: 1,
              description: 'Assess disaster scope and impact',
              estimatedTime: 30,
              dependencies: [],
              critical: true,
              automated: false
            },
            {
              id: 'proc2',
              order: 2,
              description: 'Activate disaster recovery team',
              estimatedTime: 15,
              dependencies: [],
              critical: true,
              automated: false
            },
            {
              id: 'proc3',
              order: 3,
              description: 'Restore from latest backup',
              estimatedTime: 120,
              dependencies: ['proc2'],
              critical: true,
              automated: true
            }
          ],
          testSchedule: {
            frequency: 'QUARTERLY',
            lastTest: '2025-07-15T10:00:00Z',
            nextTest: '2025-10-15T10:00:00Z'
          },
          contacts: ['admin@company.com', 'emergency@company.com'],
          status: 'ACTIVE'
        }
      ];

      setBackupJobs(mockBackups);
      setRecoveryPoints(mockRecoveryPoints);
      setSchedules(mockSchedules);
      setRecoveryPlans(mockRecoveryPlans);
    } catch (error) {
      console.error('Failed to load backup data:', error);
    }
  };

  const createBackup = async () => {
    if (!newBackup.description.trim()) {
      alert('Description is required for backup');
      return;
    }

    setIsCreatingBackup(true);
    try {
      const backupJob: BackupJob = {
        id: `backup_${Date.now()}`,
        type: newBackup.type,
        status: 'pending',
        startTime: new Date().toISOString(),
        sourceVersion: newBackup.sourceVersion || 'latest',
        backupLocation: `/backups/${newBackup.type.toLowerCase()}/${format(new Date(), 'yyyy-MM-dd')}/backup_${Date.now()}.${newBackup.type.toLowerCase() === 'full' ? 'full' : 'inc'}`,
        size: 0,
        checksum: '',
        retentionDays: newBackup.retentionDays,
        metadata: {
          description: newBackup.description,
          priority: newBackup.priority,
          tags: ['manual'],
          scheduled: false,
          automation: false
        }
      };

      setBackupJobs(prev => [backupJob, ...prev]);
      
      // Simulate backup execution
      setTimeout(() => {
        setBackupJobs(prev => prev.map(b => 
          b.id === backupJob.id 
            ? { ...b, status: 'running', progress: 0, currentPhase: 'Initializing' }
            : b
        ));
      }, 1000);

      // Simulate backup progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          setBackupJobs(prev => prev.map(b => 
            b.id === backupJob.id 
              ? { 
                  ...b, 
                  status: 'completed', 
                  endTime: new Date().toISOString(),
                  progress: 100,
                  currentPhase: 'Completed',
                  size: Math.floor(Math.random() * 1000000000) + 500000000,
                  compressionRatio: 0.6 + Math.random() * 0.3,
                  checksum: Math.random().toString(16).substr(2, 12)
                }
              : b
          ));
          
          onBackupComplete?.(backupJob);
        } else {
          setBackupJobs(prev => prev.map(b => 
            b.id === backupJob.id 
              ? { 
                  ...b, 
                  progress, 
                  currentPhase: progress < 30 ? 'Creating snapshot' : 
                                 progress < 70 ? 'Compressing data' : 'Finalizing'
                }
              : b
          ));
        }
      }, 500);

    } catch (error) {
      console.error('Failed to create backup:', error);
      alert('Failed to create backup');
    } finally {
      setIsCreatingBackup(false);
      setNewBackup({
        type: 'FULL',
        description: '',
        retentionDays: 30,
        priority: 'MEDIUM',
        sourceVersion: ''
      });
    }
  };

  const restoreFromBackup = async (recoveryPoint: RecoveryPoint) => {
    if (!confirm(`Are you sure you want to restore from backup ${recoveryPoint.id}? This will overwrite current data.`)) {
      return;
    }

    try {
      // Simulate restore process
      alert(`Restore initiated from ${recoveryPoint.version}. This process may take several minutes.`);
    } catch (error) {
      console.error('Restore failed:', error);
      alert('Restore operation failed');
    }
  };

  const deleteBackup = async (backupId: string) => {
    if (!confirm('Are you sure you want to delete this backup? This action cannot be undone.')) {
      return;
    }

    setBackupJobs(prev => prev.filter(b => b.id !== backupId));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'running': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'bg-gray-100 text-gray-800';
      case 'MEDIUM': return 'bg-blue-100 text-blue-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStorageUsagePercentage = () => {
    return Math.round((storageUsage.used / storageUsage.total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Storage Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5" />
              <span>Backup & Disaster Recovery</span>
              <Badge variant="secondary">{backupJobs.length} backups</Badge>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingBackup(true)}
              >
                <Download className="h-4 w-4 mr-2" />
                Create Backup
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreatingSchedule(true)}
              >
                <Settings className="h-4 w-4 mr-2" />
                Schedule Backup
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Automated backup management with point-in-time recovery and disaster recovery planning
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Storage Usage Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {getStorageUsagePercentage()}%
              </div>
              <div className="text-sm text-gray-500 mt-1">Storage Used</div>
              <Progress value={getStorageUsagePercentage()} className="mt-2" />
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {formatFileSize(storageUsage.total - storageUsage.used)}
              </div>
              <div className="text-sm text-gray-500 mt-1">Available Space</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {storageUsage.backupCount}
              </div>
              <div className="text-sm text-gray-500 mt-1">Total Backups</div>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {format(new Date(storageUsage.oldestBackup), 'MMM d')}
              </div>
              <div className="text-sm text-gray-500 mt-1">Oldest Backup</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="backups">Backup Jobs</TabsTrigger>
          <TabsTrigger value="recovery">Recovery Points</TabsTrigger>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
          <TabsTrigger value="disaster">Disaster Recovery</TabsTrigger>
        </TabsList>

        <TabsContent value="backups" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Backup Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {backupJobs.map((backup) => (
                    <div key={backup.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${
                            backup.status === 'completed' ? 'bg-green-500' :
                            backup.status === 'running' ? 'bg-blue-500 animate-pulse' :
                            backup.status === 'failed' ? 'bg-red-500' :
                            backup.status === 'cancelled' ? 'bg-gray-400' :
                            'bg-yellow-500'
                          }`}></div>
                          <div>
                            <div className="font-medium">
                              {backup.type} Backup - {backup.metadata.description}
                            </div>
                            <div className="text-sm text-gray-500">
                              {format(new Date(backup.startTime), 'MMM d, yyyy HH:mm')}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(backup.metadata.priority)}>
                            {backup.metadata.priority}
                          </Badge>
                          <Badge className={getStatusColor(backup.status)}>
                            {backup.status}
                          </Badge>
                          {backup.status === 'running' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {/* Cancel backup */}}
                            >
                              <Pause className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteBackup(backup.id)}
                            disabled={backup.status === 'running'}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      {backup.status === 'running' && (
                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>{backup.currentPhase}</span>
                            <span>{Math.round(backup.progress || 0)}%</span>
                          </div>
                          <Progress value={backup.progress || 0} className="w-full" />
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Source Version</div>
                          <div className="font-mono">{backup.sourceVersion}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Size</div>
                          <div className="font-mono">{formatFileSize(backup.size)}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Retention</div>
                          <div className="font-mono">{backup.retentionDays} days</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Checksum</div>
                          <div className="font-mono text-xs">{backup.checksum}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recovery" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recovery Points</CardTitle>
              <CardDescription>
                Verified backup points available for point-in-time recovery
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {recoveryPoints.map((point) => (
                    <div key={point.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Shield className="h-5 w-5 text-green-500" />
                          <div>
                            <div className="font-medium">{point.description}</div>
                            <div className="text-sm text-gray-500">
                              Version {point.version} • {format(new Date(point.timestamp), 'MMM d, yyyy HH:mm')}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{point.type}</Badge>
                          <Badge className={
                            point.metadata.integrity === 'VERIFIED' ? 'bg-green-100 text-green-800' :
                            point.metadata.integrity === 'CORRUPTED' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {point.metadata.integrity}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-gray-500">Size</div>
                          <div className="font-mono">{formatFileSize(point.size)}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Entities</div>
                          <div className="font-mono">{point.metadata.entityCount.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Compression</div>
                          <div className="font-mono">{Math.round(point.metadata.compressionRatio * 100)}%</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Checksum</div>
                          <div className="font-mono text-xs">{point.checksum}</div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => restoreFromBackup(point)}
                          disabled={point.metadata.integrity !== 'VERIFIED'}
                        >
                          <RotateCcw className="h-3 w-3 mr-1" />
                          Restore
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Backup Schedules</CardTitle>
              <CardDescription>
                Automated backup schedules and their execution status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {schedules.map((schedule) => (
                    <div key={schedule.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Timer className="h-5 w-5 text-blue-500" />
                          <div>
                            <div className="font-medium">{schedule.name}</div>
                            <div className="text-sm text-gray-500">{schedule.description}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{schedule.frequency}</Badge>
                          <Badge variant="outline">{schedule.type}</Badge>
                          <div className={`w-3 h-3 rounded-full ${
                            schedule.enabled ? 'bg-green-500' : 'bg-gray-400'
                          }`}></div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-gray-500">Next Run</div>
                          <div className="font-mono">
                            {format(new Date(schedule.nextRun), 'MMM d, HH:mm')}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Last Run</div>
                          <div className="font-mono">
                            {schedule.lastRun ? format(new Date(schedule.lastRun), 'MMM d, HH:mm') : 'Never'}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Retention</div>
                          <div className="font-mono">{schedule.retention} days</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Entities</div>
                          <div className="font-mono">{schedule.entities.length} selected</div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {/* Edit schedule */}}
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {/* Toggle enabled */}}
                        >
                          {schedule.enabled ? 'Disable' : 'Enable'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disaster" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Disaster Recovery Plans</CardTitle>
              <CardDescription>
                Comprehensive disaster recovery procedures and testing schedules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {recoveryPlans.map((plan) => (
                    <div key={plan.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Shield className="h-5 w-5 text-red-500" />
                          <div>
                            <div className="font-medium">{plan.name}</div>
                            <div className="text-sm text-gray-500">
                              RTO: {plan.rto}h • RPO: {plan.rpo}h
                            </div>
                          </div>
                        </div>
                        <Badge className={
                          plan.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          plan.status === 'TESTING' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          {plan.status}
                        </Badge>
                      </div>
                      
                      <div className="mb-3">
                        <div className="text-sm font-medium mb-2">Recovery Procedures</div>
                        <div className="space-y-2">
                          {plan.procedures.map((procedure) => (
                            <div key={procedure.id} className="flex items-center space-x-2 text-sm">
                              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs">
                                {procedure.order}
                              </div>
                              <div className="flex-1">
                                <span>{procedure.description}</span>
                                {procedure.critical && (
                                  <Badge variant="destructive" className="ml-2 text-xs">Critical</Badge>
                                )}
                                {procedure.automated && (
                                  <Badge variant="outline" className="ml-2 text-xs">Automated</Badge>
                                )}
                              </div>
                              <div className="text-xs text-gray-500">
                                {procedure.estimatedTime}min
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-gray-500">Last Test</div>
                          <div className="font-mono">
                            {plan.testSchedule.lastTest ? 
                              format(new Date(plan.testSchedule.lastTest), 'MMM d, yyyy') : 
                              'Never'
                            }
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Next Test</div>
                          <div className="font-mono">
                            {format(new Date(plan.testSchedule.nextTest), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {/* Test recovery plan */}}
                        >
                          <Play className="h-3 w-3 mr-1" />
                          Test Plan
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Backup Modal */}
      {isCreatingBackup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Create New Backup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Backup Type</Label>
                <Select
                  value={newBackup.type}
                  onValueChange={(v: any) => setNewBackup(prev => ({ ...prev, type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FULL">Full Backup</SelectItem>
                    <SelectItem value="INCREMENTAL">Incremental Backup</SelectItem>
                    <SelectItem value="DIFFERENTIAL">Differential Backup</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={newBackup.description}
                  onChange={(e) => setNewBackup(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the purpose of this backup..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Retention (Days)</Label>
                  <Input
                    type="number"
                    value={newBackup.retentionDays}
                    onChange={(e) => setNewBackup(prev => ({ ...prev, retentionDays: parseInt(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select
                    value={newBackup.priority}
                    onValueChange={(v: any) => setNewBackup(prev => ({ ...prev, priority: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="CRITICAL">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreatingBackup(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={createBackup}
                  disabled={isCreatingBackup || !newBackup.description.trim()}
                >
                  {isCreatingBackup ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Create Backup
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create Schedule Modal */}
      {isCreatingSchedule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Create Backup Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Schedule Name</Label>
                <Input
                  value={newSchedule.name}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Daily Full Backup"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Type</Label>
                  <Select
                    value={newSchedule.type}
                    onValueChange={(v: any) => setNewSchedule(prev => ({ ...prev, type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FULL">Full Backup</SelectItem>
                      <SelectItem value="INCREMENTAL">Incremental Backup</SelectItem>
                      <SelectItem value="DIFFERENTIAL">Differential Backup</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Frequency</Label>
                  <Select
                    value={newSchedule.frequency}
                    onValueChange={(v: any) => setNewSchedule(prev => ({ ...prev, frequency: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HOURLY">Hourly</SelectItem>
                      <SelectItem value="DAILY">Daily</SelectItem>
                      <SelectItem value="WEEKLY">Weekly</SelectItem>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newSchedule.frequency !== 'HOURLY' && (
                <div>
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={newSchedule.time}
                    onChange={(e) => setNewSchedule(prev => ({ ...prev, time: e.target.value }))}
                  />
                </div>
              )}

              <div>
                <Label>Retention (Days)</Label>
                <Input
                  type="number"
                  value={newSchedule.retention}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, retention: parseInt(e.target.value) }))}
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={newSchedule.description}
                  onChange={(e) => setNewSchedule(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description of the schedule..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreatingSchedule(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    // Create schedule logic here
                    setIsCreatingSchedule(false);
                  }}
                >
                  Create Schedule
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BackupManager;