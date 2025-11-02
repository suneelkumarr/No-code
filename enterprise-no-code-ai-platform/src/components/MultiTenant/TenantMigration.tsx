import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Database, 
  Download, 
  Upload, 
  Settings, 
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  HardDrive,
  Users,
  Trash2,
  Play,
  Pause,
  RefreshCw,
  ArrowRight,
  Package
} from 'lucide-react';
import { MigrationPlan, BackupInfo } from '../../types/multiTenant';

interface TenantMigrationProps {
  tenantId: string;
  tenantName?: string;
}

interface ExportRequest {
  format: 'json' | 'csv' | 'sql';
  includeUsers: boolean;
  includeWorkflows: boolean;
  includeModels: boolean;
  includeSettings: boolean;
  includeAuditLogs: boolean;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

const TenantMigration: React.FC<TenantMigrationProps> = ({ tenantId, tenantName = 'Tenant' }) => {
  const [activeTab, setActiveTab] = useState('migration');
  const [loading, setLoading] = useState(false);
  
  // Migration state
  const [migrationPlans, setMigrationPlans] = useState<MigrationPlan[]>([]);
  const [newMigration, setNewMigration] = useState({
    targetEnvironment: '',
    description: '',
    includeData: true,
    includeConfig: true,
    includeUsers: true
  });
  const [executingMigration, setExecutingMigration] = useState<string | null>(null);

  // Backup state
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [restoreBackup, setRestoreBackup] = useState<string | null>(null);

  // Export state
  const [exportRequest, setExportRequest] = useState<ExportRequest>({
    format: 'json',
    includeUsers: true,
    includeWorkflows: true,
    includeModels: true,
    includeSettings: true,
    includeAuditLogs: false
  });
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadMigrationData();
  }, [tenantId]);

  const loadMigrationData = async () => {
    try {
      setLoading(true);
      // In a real implementation, this would call the API
      // const [migrationsResponse, backupsResponse] = await Promise.all([
      //   multiTenantAPI.getMigrationPlans(tenantId),
      //   multiTenantAPI.getBackupList(tenantId)
      // ]);
      // setMigrationPlans(migrationsResponse.data);
      // setBackups(backupsResponse.data);

      // Mock data for demonstration
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMigrationPlans([
        {
          id: 'migration_1',
          tenantId,
          sourceEnvironment: 'production',
          targetEnvironment: 'staging',
          status: 'completed',
          createdAt: new Date('2024-01-10T10:00:00'),
          estimatedCompletion: new Date('2024-01-10T11:30:00'),
          actualCompletion: new Date('2024-01-10T11:25:00'),
          dataSize: 2.5, // GB
          records: 12500,
          operations: [
            {
              type: 'schema',
              status: 'completed',
              progress: 100,
              details: 'Database schema migrated successfully'
            },
            {
              type: 'data',
              status: 'completed',
              progress: 100,
              details: '12,500 records migrated'
            },
            {
              type: 'config',
              status: 'completed',
              progress: 100,
              details: 'Configuration settings copied'
            }
          ]
        },
        {
          id: 'migration_2',
          tenantId,
          sourceEnvironment: 'staging',
          targetEnvironment: 'development',
          status: 'in-progress',
          createdAt: new Date('2024-01-15T14:00:00'),
          estimatedCompletion: new Date('2024-01-15T15:30:00'),
          dataSize: 1.8,
          records: 8500,
          operations: [
            {
              type: 'schema',
              status: 'completed',
              progress: 100,
              details: 'Database schema migrated successfully'
            },
            {
              type: 'data',
              status: 'running',
              progress: 65,
              details: 'Migrating user data...'
            },
            {
              type: 'config',
              status: 'pending',
              progress: 0,
              details: 'Waiting for data migration'
            }
          ]
        }
      ]);

      setBackups([
        {
          tenantId,
          backupId: 'backup_1',
          createdAt: new Date('2024-01-15T12:00:00'),
          size: 3.2, // GB
          type: 'full',
          status: 'completed',
          retention: 30,
          location: '/backups/tenant_123/backup_1_20240115.bak',
          checksum: 'a1b2c3d4e5f6...'
        },
        {
          tenantId,
          backupId: 'backup_2',
          createdAt: new Date('2024-01-14T12:00:00'),
          size: 1.1,
          type: 'incremental',
          status: 'completed',
          retention: 30,
          location: '/backups/tenant_123/backup_2_20240114.bak',
          checksum: 'e6f7g8h9i0j...'
        }
      ]);
    } catch (error) {
      console.error('Failed to load migration data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createMigrationPlan = async () => {
    try {
      setLoading(true);
      const plan: MigrationPlan = {
        id: `migration_${Date.now()}`,
        tenantId,
        sourceEnvironment: 'production',
        targetEnvironment: newMigration.targetEnvironment,
        status: 'planned',
        createdAt: new Date(),
        estimatedCompletion: new Date(Date.now() + 90 * 60 * 1000), // 90 minutes
        dataSize: 0,
        records: 0,
        operations: [
          {
            type: 'schema',
            status: 'pending',
            progress: 0,
            details: 'Prepare database schema'
          },
          {
            type: 'data',
            status: 'pending',
            progress: 0,
            details: 'Migrate tenant data'
          },
          {
            type: 'config',
            status: 'pending',
            progress: 0,
            details: 'Copy configuration settings'
          },
          {
            type: 'users',
            status: 'pending',
            progress: 0,
            details: 'Migrate user accounts'
          }
        ]
      };

      // In a real implementation, this would call the API
      // await multiTenantAPI.createMigrationPlan(plan);
      
      setMigrationPlans([...migrationPlans, plan]);
      setNewMigration({
        targetEnvironment: '',
        description: '',
        includeData: true,
        includeConfig: true,
        includeUsers: true
      });
      
      console.log('Migration plan created successfully');
    } catch (error) {
      console.error('Failed to create migration plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const executeMigration = async (migrationId: string) => {
    try {
      setExecutingMigration(migrationId);
      // In a real implementation, this would call the API
      // await multiTenantAPI.executeMigration(migrationId);
      
      // Simulate execution
      setTimeout(() => {
        setMigrationPlans(prev => prev.map(plan => 
          plan.id === migrationId 
            ? { ...plan, status: 'completed', actualCompletion: new Date() }
            : plan
        ));
        setExecutingMigration(null);
      }, 5000);
      
      console.log(`Migration ${migrationId} started`);
    } catch (error) {
      console.error('Failed to execute migration:', error);
      setExecutingMigration(null);
    }
  };

  const createBackup = async (type: 'full' | 'incremental' | 'differential') => {
    try {
      setCreatingBackup(true);
      const backup: BackupInfo = {
        tenantId,
        backupId: `backup_${Date.now()}`,
        createdAt: new Date(),
        size: 0,
        type,
        status: 'in-progress',
        retention: 30,
        location: '',
        checksum: ''
      };

      // In a real implementation, this would call the API
      // await multiTenantAPI.createBackup(tenantId, type);
      
      setBackups([backup, ...backups]);
      
      // Simulate backup creation
      setTimeout(() => {
        setBackups(prev => prev.map(b => 
          b.backupId === backup.backupId 
            ? { 
                ...b, 
                status: 'completed',
                size: Math.random() * 5 + 1, // 1-6 GB
                location: `/backups/tenant_${tenantId}/${b.backupId}_${Date.now()}.bak`,
                checksum: 'a1b2c3d4e5f6789012345678901234567890abcd'
              }
            : b
        ));
        setCreatingBackup(false);
      }, 10000);
      
      console.log(`${type} backup started`);
    } catch (error) {
      console.error('Failed to create backup:', error);
      setCreatingBackup(false);
    }
  };

  const restoreFromBackup = async (backupId: string) => {
    try {
      setRestoreBackup(backupId);
      // In a real implementation, this would call the API
      // await multiTenantAPI.restoreFromBackup(tenantId, backupId);
      
      console.log(`Restoring from backup ${backupId}`);
      setTimeout(() => {
        setRestoreBackup(null);
        alert('Backup restored successfully');
      }, 8000);
    } catch (error) {
      console.error('Failed to restore from backup:', error);
      setRestoreBackup(null);
    }
  };

  const exportData = async () => {
    try {
      setExporting(true);
      // In a real implementation, this would call the API
      // const response = await multiTenantAPI.exportTenantData(tenantId, exportRequest);
      
      // Simulate export
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const exportData = {
        tenantId,
        format: exportRequest.format,
        exportedAt: new Date().toISOString(),
        includes: {
          users: exportRequest.includeUsers,
          workflows: exportRequest.includeWorkflows,
          models: exportRequest.includeModels,
          settings: exportRequest.includeSettings,
          auditLogs: exportRequest.includeAuditLogs
        }
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
        type: 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tenant-${tenantId}-export-${exportRequest.format}.${exportRequest.format === 'json' ? 'json' : 'csv'}`;
      a.click();
      URL.revokeObjectURL(url);
      
      setExporting(false);
      console.log('Data exported successfully');
    } catch (error) {
      console.error('Failed to export data:', error);
      setExporting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in-progress':
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'planned':
      case 'pending':
        return <Clock className="h-4 w-4 text-gray-400" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'running': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'failed': return 'bg-red-100 text-red-800 border-red-200';
      case 'planned': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Migration & Backup</h1>
          <p className="text-gray-600">{tenantName} • Manage data migration and backups</p>
        </div>
        <Button onClick={loadMigrationData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="migration">Migration</TabsTrigger>
          <TabsTrigger value="backup">Backup & Restore</TabsTrigger>
          <TabsTrigger value="export">Data Export</TabsTrigger>
        </TabsList>

        <TabsContent value="migration" className="space-y-6">
          {/* Create Migration Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>Create Migration Plan</span>
              </CardTitle>
              <CardDescription>Plan a new migration to another environment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="targetEnvironment">Target Environment</Label>
                  <Select 
                    value={newMigration.targetEnvironment} 
                    onValueChange={(value) => setNewMigration({ ...newMigration, targetEnvironment: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staging">Staging</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="production">Production</SelectItem>
                      <SelectItem value="disaster-recovery">Disaster Recovery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={newMigration.description}
                    onChange={(e) => setNewMigration({ ...newMigration, description: e.target.value })}
                    placeholder="Brief description of the migration"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-sm font-medium">Include in Migration</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newMigration.includeData}
                      onCheckedChange={(checked) => setNewMigration({ ...newMigration, includeData: checked })}
                    />
                    <Label>Data</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newMigration.includeConfig}
                      onCheckedChange={(checked) => setNewMigration({ ...newMigration, includeConfig: checked })}
                    />
                    <Label>Configuration</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={newMigration.includeUsers}
                      onCheckedChange={(checked) => setNewMigration({ ...newMigration, includeUsers: checked })}
                    />
                    <Label>Users</Label>
                  </div>
                </div>
              </div>

              <Button 
                onClick={createMigrationPlan} 
                disabled={!newMigration.targetEnvironment || loading}
                className="w-full"
              >
                <Package className="h-4 w-4 mr-2" />
                Create Migration Plan
              </Button>
            </CardContent>
          </Card>

          {/* Migration Plans */}
          <Card>
            <CardHeader>
              <CardTitle>Migration Plans</CardTitle>
              <CardDescription>View and manage migration plans</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {migrationPlans.map((plan) => (
                  <div key={plan.id} className="border rounded-lg p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(plan.status)}
                        <div>
                          <h3 className="font-medium">Migration to {plan.targetEnvironment}</h3>
                          <p className="text-sm text-gray-600">
                            {plan.sourceEnvironment} → {plan.targetEnvironment}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(plan.status)}>
                          {plan.status.replace('-', ' ')}
                        </Badge>
                        {plan.status === 'planned' && (
                          <Button 
                            size="sm"
                            onClick={() => executeMigration(plan.id)}
                            disabled={executingMigration === plan.id}
                          >
                            {executingMigration === plan.id ? (
                              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Play className="h-4 w-4 mr-2" />
                            )}
                            Execute
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Created:</span>
                        <p>{plan.createdAt.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Est. Completion:</span>
                        <p>{plan.estimatedCompletion.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Data Size:</span>
                        <p>{plan.dataSize.toFixed(1)} GB</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Records:</span>
                        <p>{plan.records.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Progress</Label>
                      {plan.operations.map((op, index) => (
                        <div key={index} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="capitalize">{op.type}</span>
                            <span>{op.progress}%</span>
                          </div>
                          <Progress value={op.progress} className="h-2" />
                          <p className="text-xs text-gray-600">{op.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backup" className="space-y-6">
          {/* Create Backup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <HardDrive className="h-5 w-5" />
                <span>Create Backup</span>
              </CardTitle>
              <CardDescription>Create a new backup of tenant data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col space-y-2"
                  onClick={() => createBackup('full')}
                  disabled={creatingBackup}
                >
                  {creatingBackup ? (
                    <RefreshCw className="h-6 w-6 animate-spin" />
                  ) : (
                    <Database className="h-6 w-6" />
                  )}
                  <span>Full Backup</span>
                  <span className="text-xs text-gray-600">Complete system backup</span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col space-y-2"
                  onClick={() => createBackup('incremental')}
                  disabled={creatingBackup}
                >
                  {creatingBackup ? (
                    <RefreshCw className="h-6 w-6 animate-spin" />
                  ) : (
                    <Upload className="h-6 w-6" />
                  )}
                  <span>Incremental</span>
                  <span className="text-xs text-gray-600">Changes since last backup</span>
                </Button>

                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col space-y-2"
                  onClick={() => createBackup('differential')}
                  disabled={creatingBackup}
                >
                  {creatingBackup ? (
                    <RefreshCw className="h-6 w-6 animate-spin" />
                  ) : (
                    <Download className="h-6 w-6" />
                  )}
                  <span>Differential</span>
                  <span className="text-xs text-gray-600">Changes since last full</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Backup List */}
          <Card>
            <CardHeader>
              <CardTitle>Backup History</CardTitle>
              <CardDescription>View and manage existing backups</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {backups.map((backup) => (
                  <div key={backup.backupId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(backup.status)}
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium capitalize">{backup.type} Backup</span>
                          <Badge className={getStatusColor(backup.status)}>
                            {backup.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600">
                          {backup.createdAt.toLocaleString()} • {formatBytes(backup.size * 1024 * 1024 * 1024)}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                          {backup.location}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => restoreFromBackup(backup.backupId)}
                        disabled={restoreBackup === backup.backupId}
                      >
                        {restoreBackup === backup.backupId ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4 mr-2" />
                        )}
                        Restore
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5" />
                <span>Export Tenant Data</span>
              </CardTitle>
              <CardDescription>Export tenant data in various formats</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="format">Export Format</Label>
                    <Select 
                      value={exportRequest.format} 
                      onValueChange={(value: 'json' | 'csv' | 'sql') => 
                        setExportRequest({ ...exportRequest, format: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="json">JSON</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="sql">SQL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Include in Export</Label>
                    <div className="space-y-3 mt-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={exportRequest.includeUsers}
                          onCheckedChange={(checked) => setExportRequest({ ...exportRequest, includeUsers: checked })}
                        />
                        <Label>Users</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={exportRequest.includeWorkflows}
                          onCheckedChange={(checked) => setExportRequest({ ...exportRequest, includeWorkflows: checked })}
                        />
                        <Label>Workflows</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={exportRequest.includeModels}
                          onCheckedChange={(checked) => setExportRequest({ ...exportRequest, includeModels: checked })}
                        />
                        <Label>Models</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={exportRequest.includeSettings}
                          onCheckedChange={(checked) => setExportRequest({ ...exportRequest, includeSettings: checked })}
                        />
                        <Label>Settings & Configuration</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={exportRequest.includeAuditLogs}
                          onCheckedChange={(checked) => setExportRequest({ ...exportRequest, includeAuditLogs: checked })}
                        />
                        <Label>Audit Logs</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Export Preview</Label>
                    <div className="mt-2 p-4 bg-gray-50 rounded-lg text-sm">
                      <h4 className="font-medium mb-2">This export will include:</h4>
                      <ul className="space-y-1 text-gray-600">
                        {exportRequest.includeUsers && <li>• User accounts and permissions</li>}
                        {exportRequest.includeWorkflows && <li>• Workflow definitions and configurations</li>}
                        {exportRequest.includeModels && <li>• AI models and training data</li>}
                        {exportRequest.includeSettings && <li>• Tenant settings and customizations</li>}
                        {exportRequest.includeAuditLogs && <li>• Audit log history</li>}
                      </ul>
                      <Separator className="my-3" />
                      <p className="text-xs text-gray-500">
                        Format: <strong>{exportRequest.format.toUpperCase()}</strong>
                      </p>
                    </div>
                  </div>

                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Large exports may take several minutes to process. You'll receive a download link when ready.
                    </AlertDescription>
                  </Alert>
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={exportData} 
                  disabled={exporting || (!exportRequest.includeUsers && !exportRequest.includeWorkflows && !exportRequest.includeModels && !exportRequest.includeSettings)}
                  className="min-w-32"
                >
                  {exporting ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Exporting...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Start Export
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TenantMigration;