import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { Download, Upload, RotateCcw, Calendar, HardDrive, Shield, Clock, Trash2, Play } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface Backup {
  id: string;
  projectId: string;
  backupType: 'manual' | 'scheduled' | 'automatic' | 'pre_merge';
  backupUri: string;
  backupSizeBytes: number;
  compressionType: string;
  encryptionEnabled: boolean;
  checksum: string;
  status: 'in_progress' | 'completed' | 'failed' | 'expired';
  retentionPeriod: number;
  restorePointType: 'full' | 'incremental' | 'differential';
  backupMetadata: any;
  createdBy: string;
  createdByName: string;
  scheduledAt?: string;
  startedAt: string;
  completedAt?: string;
  expiresAt?: string;
  progress?: number;
}

interface BackupManagerProps {
  projectId: string;
  userId: string;
}

export const BackupManager: React.FC<BackupManagerProps> = ({
  projectId,
  userId
}) => {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scheduleConfig, setScheduleConfig] = useState({
    frequency: 'daily' as 'daily' | 'weekly' | 'monthly',
    retentionDays: 30,
    compressionType: 'gzip',
    encryptionEnabled: true
  });

  // Form state for creating backup
  const [newBackup, setNewBackup] = useState({
    backupType: 'manual' as 'manual' | 'scheduled' | 'automatic' | 'pre_merge',
    retentionPeriod: 30,
    compressionType: 'gzip',
    encryptionEnabled: true
  });

  useEffect(() => {
    loadBackups();
  }, [projectId]);

  const loadBackups = async () => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data - replace with actual API
      setBackups([
        {
          id: 'backup-1',
          projectId,
          backupType: 'automatic',
          backupUri: 's3://version-control-backups/project-123/daily-2025-11-01.zip',
          backupSizeBytes: 156780032,
          compressionType: 'gzip',
          encryptionEnabled: true,
          checksum: 'a1b2c3d4e5f6789',
          status: 'completed',
          retentionPeriod: 30,
          restorePointType: 'full',
          backupMetadata: {
            branchesCount: 5,
            commitsCount: 247,
            filesCount: 1247,
            databaseSize: '2.3GB'
          },
          createdBy: 'system',
          createdByName: 'System',
          startedAt: '2025-11-01T02:00:00Z',
          completedAt: '2025-11-01T02:15:32Z',
          expiresAt: '2025-12-01T02:15:32Z'
        },
        {
          id: 'backup-2',
          projectId,
          backupType: 'manual',
          backupUri: 's3://version-control-backups/project-123/manual-2025-10-31-15-30.zip',
          backupSizeBytes: 45239876,
          compressionType: 'gzip',
          encryptionEnabled: true,
          checksum: 'f9e8d7c6b5a432',
          status: 'completed',
          retentionPeriod: 90,
          restorePointType: 'incremental',
          backupMetadata: {
            branchesCount: 4,
            commitsCount: 15,
            filesCount: 67,
            databaseSize: '850MB'
          },
          createdBy: userId,
          createdByName: 'John Doe',
          scheduledAt: '2025-10-31T15:30:00Z',
          startedAt: '2025-10-31T15:30:15Z',
          completedAt: '2025-10-31T15:32:48Z',
          expiresAt: '2026-01-29T15:32:48Z'
        },
        {
          id: 'backup-3',
          projectId,
          backupType: 'pre_merge',
          backupUri: 's3://version-control-backups/project-123/merge-pre-2025-10-30.zip',
          backupSizeBytes: 89123456,
          compressionType: 'gzip',
          encryptionEnabled: true,
          checksum: '1234567890abcdef',
          status: 'completed',
          retentionPeriod: 7,
          restorePointType: 'differential',
          backupMetadata: {
            branchesCount: 3,
            commitsCount: 8,
            filesCount: 23,
            databaseSize: '450MB'
          },
          createdBy: userId,
          createdByName: 'John Doe',
          startedAt: '2025-10-30T14:22:11Z',
          completedAt: '2025-10-30T14:24:05Z',
          expiresAt: '2025-11-06T14:24:05Z'
        }
      ]);
    } catch (error) {
      setError('Failed to load backups');
      console.error('Load backups error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    setCreating(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation:
      // await fetch('/api/version-control/backup', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     projectId,
      //     backupType: newBackup.backupType,
      //     retentionPeriod: newBackup.retentionPeriod,
      //     compressionType: newBackup.compressionType,
      //     encryptionEnabled: newBackup.encryptionEnabled,
      //     createdBy: userId
      //   })
      // });

      setCreateDialogOpen(false);
      setNewBackup({
        backupType: 'manual',
        retentionPeriod: 30,
        compressionType: 'gzip',
        encryptionEnabled: true
      });
      loadBackups();

    } catch (error) {
      setError('Failed to create backup');
      console.error('Create backup error:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleRestoreBackup = async () => {
    if (!selectedBackup) return;

    setRestoring(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 3000));

      // In a real implementation:
      // await fetch('/api/version-control/backup/restore', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     backupId: selectedBackup.id,
      //     authorId: userId
      //   })
      // });

      setRestoreDialogOpen(false);
      setSelectedBackup(null);

    } catch (error) {
      setError('Failed to restore backup');
      console.error('Restore backup error:', error);
    } finally {
      setRestoring(false);
    }
  };

  const handleScheduleBackup = async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In a real implementation:
      // await fetch('/api/version-control/backup/schedule', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     projectId,
      //     frequency: scheduleConfig.frequency,
      //     retentionDays: scheduleConfig.retentionDays,
      //     compressionType: scheduleConfig.compressionType,
      //     encryptionEnabled: scheduleConfig.encryptionEnabled
      //   })
      // });

    } catch (error) {
      setError('Failed to schedule backup');
      console.error('Schedule backup error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      // In a real implementation:
      // await fetch(`/api/version-control/backup/${backupId}`, {
      //   method: 'DELETE'
      // });

      loadBackups();

    } catch (error) {
      setError('Failed to delete backup');
      console.error('Delete backup error:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getBackupTypeColor = (type: string) => {
    const colors = {
      manual: 'bg-blue-100 text-blue-800',
      scheduled: 'bg-green-100 text-green-800',
      automatic: 'bg-purple-100 text-purple-800',
      pre_merge: 'bg-orange-100 text-orange-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const isExpiringSoon = (expiresAt: string) => {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 3600 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  const getTimeUntilExpiry = (expiresAt: string) => {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) {
      return 'Expired';
    } else if (daysUntilExpiry === 0) {
      return 'Expires today';
    } else if (daysUntilExpiry === 1) {
      return 'Expires tomorrow';
    } else {
      return `Expires in ${daysUntilExpiry} days`;
    }
  };

  const completedBackups = backups.filter(b => b.status === 'completed');
  const inProgressBackups = backups.filter(b => b.status === 'in_progress');
  const failedBackups = backups.filter(b => b.status === 'failed');
  const expiringSoonBackups = completedBackups.filter(b => b.expiresAt && isExpiringSoon(b.expiresAt));
  const expiredBackups = backups.filter(b => b.status === 'expired' || (b.expiresAt && isExpired(b.expiresAt)));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Backup Management</h2>
          <p className="text-gray-600">Manage project backups and recovery</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" disabled={completedBackups.length === 0}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Restore from Backup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Restore from Backup</DialogTitle>
                <DialogDescription>
                  Select a backup to restore your project
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {completedBackups.map((backup) => (
                    <div
                      key={backup.id}
                      className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                        selectedBackup?.id === backup.id ? 'border-blue-500 bg-blue-50' : ''
                      }`}
                      onClick={() => setSelectedBackup(backup)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{new Date(backup.completedAt!).toLocaleDateString()}</p>
                          <p className="text-sm text-gray-600">
                            {formatFileSize(backup.backupSizeBytes)} • {backup.restorePointType}
                          </p>
                        </div>
                        <Badge className={getBackupTypeColor(backup.backupType)}>
                          {backup.backupType}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setRestoreDialogOpen(false)}>Cancel</Button>
                <Button 
                  onClick={handleRestoreBackup} 
                  disabled={!selectedBackup || restoring}
                >
                  {restoring ? 'Restoring...' : 'Restore Backup'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={creating}>
                <Download className="w-4 h-4 mr-2" />
                Create Backup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Backup</DialogTitle>
                <DialogDescription>
                  Create a backup of your current project state
                </DialogDescription>
              </DialogHeader>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Backup Type</label>
                  <Select value={newBackup.backupType} onValueChange={(value: any) => setNewBackup({...newBackup, backupType: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual Backup</SelectItem>
                      <SelectItem value="automatic">Automatic Backup</SelectItem>
                      <SelectItem value="pre_merge">Pre-Merge Backup</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Retention Period (days)</label>
                  <Input
                    type="number"
                    value={newBackup.retentionPeriod}
                    onChange={(e) => setNewBackup({...newBackup, retentionPeriod: parseInt(e.target.value)})}
                    min={1}
                    max={365}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Compression</label>
                  <Select value={newBackup.compressionType} onValueChange={(value) => setNewBackup({...newBackup, compressionType: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gzip">GZIP</SelectItem>
                      <SelectItem value="bzip2">BZIP2</SelectItem>
                      <SelectItem value="xz">XZ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="encrypt"
                    checked={newBackup.encryptionEnabled}
                    onChange={(e) => setNewBackup({...newBackup, encryptionEnabled: e.target.checked})}
                  />
                  <label htmlFor="encrypt" className="text-sm">
                    Enable encryption
                  </label>
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateBackup} disabled={creating}>
                    {creating ? 'Creating...' : 'Create Backup'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Backups</p>
                <p className="text-2xl font-bold">{backups.length}</p>
              </div>
              <HardDrive className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{completedBackups.length}</p>
              </div>
              <Shield className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-yellow-600">{inProgressBackups.length}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Expiring Soon</p>
                <p className="text-2xl font-bold text-red-600">{expiringSoonBackups.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Backup Scheduling */}
      <Card>
        <CardHeader>
          <CardTitle>Automatic Backup Schedule</CardTitle>
          <CardDescription>
            Configure automated backup schedules for your project
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium">Frequency</label>
              <Select value={scheduleConfig.frequency} onValueChange={(value: any) => setScheduleConfig({...scheduleConfig, frequency: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Retention (days)</label>
              <Input
                type="number"
                value={scheduleConfig.retentionDays}
                onChange={(e) => setScheduleConfig({...scheduleConfig, retentionDays: parseInt(e.target.value)})}
                min={1}
                max={365}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Compression</label>
              <Select value={scheduleConfig.compressionType} onValueChange={(value) => setScheduleConfig({...scheduleConfig, compressionType: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gzip">GZIP</SelectItem>
                  <SelectItem value="bzip2">BZIP2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleScheduleBackup} disabled={loading} className="w-full">
                <Play className="w-4 h-4 mr-2" />
                Schedule
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Backup List */}
      <Card>
        <CardHeader>
          <CardTitle>Project Backups</CardTitle>
          <CardDescription>
            All backups for this project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <div className="space-y-4">
              {/* In Progress Backups */}
              {inProgressBackups.map((backup) => (
                <div key={backup.id} className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Clock className="w-4 h-4 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-medium">Backup in progress...</p>
                      <p className="text-sm text-gray-600">
                        {backup.backupType} • Started {new Date(backup.startedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getBackupTypeColor(backup.backupType)}>
                      {backup.backupType}
                    </Badge>
                    <Progress value={backup.progress || 0} className="w-24" />
                  </div>
                </div>
              ))}

              {/* Completed Backups */}
              {completedBackups.map((backup) => (
                <div key={backup.id} className={`flex items-center justify-between p-4 border rounded-lg ${
                  backup.expiresAt && isExpiringSoon(backup.expiresAt) ? 'bg-red-50 border-red-200' : 'hover:bg-gray-50'
                }`}>
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Shield className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">
                          {new Date(backup.completedAt!).toLocaleDateString()} at {new Date(backup.completedAt!).toLocaleTimeString()}
                        </p>
                        {backup.expiresAt && isExpiringSoon(backup.expiresAt) && (
                          <Badge variant="destructive" className="text-xs">
                            {getTimeUntilExpiry(backup.expiresAt)}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>{formatFileSize(backup.backupSizeBytes)}</span>
                        <span>•</span>
                        <span>{backup.restorePointType}</span>
                        <span>•</span>
                        <span>{backup.createdByName}</span>
                        <span>•</span>
                        <span>{backup.backupMetadata.filesCount} files</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Retention: {backup.retentionPeriod} days • 
                        {backup.encryptionEnabled ? ' Encrypted' : ' Unencrypted'} • 
                        {backup.compressionType}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getBackupTypeColor(backup.backupType)}>
                      {backup.backupType}
                    </Badge>
                    <Badge className={getStatusColor(backup.status)}>
                      {backup.status}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBackup(backup);
                        setRestoreDialogOpen(true);
                      }}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteBackup(backup.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {/* Failed Backups */}
              {failedBackups.map((backup) => (
                <div key={backup.id} className="flex items-center justify-between p-4 border rounded-lg bg-red-50">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <XCircle className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-red-800">Backup failed</p>
                      <p className="text-sm text-gray-600">
                        {backup.backupType} • {new Date(backup.startedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(backup.status)}>
                      {backup.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      Retry
                    </Button>
                  </div>
                </div>
              ))}

              {/* Expired Backups */}
              {expiredBackups.map((backup) => (
                <div key={backup.id} className="flex items-center justify-between p-4 border rounded-lg bg-gray-100 opacity-75">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Clock className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-600">
                        {new Date(backup.completedAt!).toLocaleDateString()} (Expired)
                      </p>
                      <p className="text-sm text-gray-500">
                        {backup.backupType} • {formatFileSize(backup.backupSizeBytes)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">
                      Expired
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteBackup(backup.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {backups.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <HardDrive className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No backups created yet</p>
                  <p className="text-sm">Create your first backup to get started</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};