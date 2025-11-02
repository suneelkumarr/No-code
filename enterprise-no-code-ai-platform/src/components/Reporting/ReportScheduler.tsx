/**
 * Report Scheduler Component
 * Automated report generation and delivery system
 */

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Send,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  Mail,
  FileText,
  Download,
  Settings,
  CheckCircle,
  AlertCircle,
  Users,
  Filter,
  RefreshCw
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Textarea } from '../../../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Switch } from '../../../ui/switch';
import { Separator } from '../../../ui/separator';
import { Calendar as CalendarComponent } from '../../../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../../../ui/popover';

interface ScheduledReport {
  id: string;
  reportId: string;
  reportName: string;
  name: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  time: string;
  timezone: string;
  isActive: boolean;
  nextRun: string;
  lastRun?: string;
  status: 'scheduled' | 'running' | 'completed' | 'failed' | 'paused';
  emailRecipients: string[];
  format: 'pdf' | 'excel' | 'csv' | 'json';
  conditions?: {
    onDataChange?: boolean;
    onThreshold?: boolean;
    threshold?: number;
    metric?: string;
  };
  filters?: Record<string, any>;
  metadata: {
    createdBy: string;
    createdAt: string;
    updatedAt: string;
    runCount: number;
    successCount: number;
    errorCount: number;
  };
  permissions: {
    canEdit: boolean;
    canDelete: boolean;
    canView: boolean;
  };
}

interface DeliveryLog {
  id: string;
  scheduledReportId: string;
  status: 'success' | 'failed' | 'partial';
  startTime: string;
  endTime?: string;
  format: string;
  recipients: string[];
  fileSize?: number;
  errorMessage?: string;
  recordsProcessed?: number;
}

interface ReportSchedulerProps {
  onCreateSchedule?: (schedule: Omit<ScheduledReport, 'id' | 'metadata' | 'status' | 'nextRun'>) => void;
}

export const ReportScheduler: React.FC<ReportSchedulerProps> = ({ onCreateSchedule }) => {
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([]);
  const [deliveryLogs, setDeliveryLogs] = useState<DeliveryLog[]>([]);
  const [selectedReport, setSelectedReport] = useState<ScheduledReport | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduledReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadScheduledReports();
    loadDeliveryLogs();
    
    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      loadScheduledReports();
      loadDeliveryLogs();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadScheduledReports = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/reports/scheduled');
      const data = await response.json();
      setScheduledReports(data.scheduledReports || []);
    } catch (error) {
      console.error('Failed to load scheduled reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadDeliveryLogs = async () => {
    try {
      const response = await fetch('/api/reports/scheduled/logs');
      const data = await response.json();
      setDeliveryLogs(data.logs || []);
    } catch (error) {
      console.error('Failed to load delivery logs:', error);
    }
  };

  const handleCreateSchedule = async (scheduleData: Omit<ScheduledReport, 'id' | 'metadata' | 'status' | 'nextRun'>) => {
    try {
      const response = await fetch('/api/reports/scheduled', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scheduleData)
      });
      
      if (response.ok) {
        await loadScheduledReports();
        setShowCreateDialog(false);
        setEditingSchedule(null);
        onCreateSchedule?.(scheduleData);
      }
    } catch (error) {
      console.error('Failed to create schedule:', error);
    }
  };

  const handleToggleSchedule = async (scheduleId: string, isActive: boolean) => {
    try {
      await fetch(`/api/reports/scheduled/${scheduleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });
      
      await loadScheduledReports();
    } catch (error) {
      console.error('Failed to toggle schedule:', error);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!confirm('Are you sure you want to delete this scheduled report?')) return;
    
    try {
      await fetch(`/api/reports/scheduled/${scheduleId}`, {
        method: 'DELETE'
      });
      
      await loadScheduledReports();
    } catch (error) {
      console.error('Failed to delete schedule:', error);
    }
  };

  const handleRunNow = async (scheduleId: string) => {
    try {
      await fetch(`/api/reports/scheduled/${scheduleId}/run`, {
        method: 'POST'
      });
      
      // Refresh after a delay
      setTimeout(() => {
        loadDeliveryLogs();
        loadScheduledReports();
      }, 2000);
    } catch (error) {
      console.error('Failed to run schedule:', error);
    }
  };

  const getStatusColor = (status: ScheduledReport['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'running': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'paused': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: ScheduledReport['status']) => {
    switch (status) {
      case 'scheduled': return <Clock className="h-4 w-4" />;
      case 'running': return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      case 'paused': return <Pause className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getFrequencyLabel = (frequency: ScheduledReport['frequency']) => {
    const labels = {
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      yearly: 'Yearly',
      custom: 'Custom'
    };
    return labels[frequency];
  };

  const calculateNextRun = (schedule: ScheduledReport): string => {
    const now = new Date();
    const [hours, minutes] = schedule.time.split(':').map(Number);
    let nextRun = new Date();
    
    nextRun.setHours(hours, minutes, 0, 0);
    
    switch (schedule.frequency) {
      case 'daily':
        if (nextRun <= now) nextRun.setDate(nextRun.getDate() + 1);
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + (7 - now.getDay() + 1)); // Next Monday
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + 1, 1);
        break;
      case 'quarterly':
        nextRun.setMonth(nextRun.getMonth() + 3, 1);
        break;
      case 'yearly':
        nextRun.setFullYear(nextRun.getFullYear() + 1, 0, 1);
        break;
    }
    
    return nextRun.toISOString();
  };

  const filteredReports = scheduledReports.filter(report => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return report.isActive;
    if (filterStatus === 'inactive') return !report.isActive;
    return report.status === filterStatus;
  });

  const activeSchedules = scheduledReports.filter(r => r.isActive).length;
  const runningSchedules = scheduledReports.filter(r => r.status === 'running').length;
  const failedSchedules = scheduledReports.filter(r => r.status === 'failed').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="report-scheduler space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Report Scheduler</h1>
          <p className="text-gray-600 mt-1">
            Automate report generation and delivery to stakeholders
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <ScheduleForm
              onSave={handleCreateSchedule}
              onClose={() => {
                setShowCreateDialog(false);
                setEditingSchedule(null);
              }}
              editingSchedule={editingSchedule}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Schedules</p>
              <p className="text-3xl font-bold text-gray-900">{scheduledReports.length}</p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-3xl font-bold text-gray-900">{activeSchedules}</p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Play className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Running</p>
              <p className="text-3xl font-bold text-gray-900">{runningSchedules}</p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <RefreshCw className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Failed</p>
              <p className="text-3xl font-bold text-gray-900">{failedSchedules}</p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="schedules" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schedules">Scheduled Reports</TabsTrigger>
          <TabsTrigger value="delivery-logs">Delivery Logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="schedules" className="space-y-6">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <Label>Filter by status:</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Schedules</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={() => loadScheduledReports()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </Card>

          {/* Scheduled Reports List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredReports.map((schedule) => (
              <Card key={schedule.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{schedule.name}</h3>
                        <p className="text-sm text-gray-500">{schedule.reportName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(schedule.status)}>
                        {getStatusIcon(schedule.status)}
                        <span className="ml-1">{schedule.status}</span>
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Frequency:</span>
                      <p className="font-medium">{getFrequencyLabel(schedule.frequency)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Time:</span>
                      <p className="font-medium">{schedule.time}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Format:</span>
                      <p className="font-medium">{schedule.format.toUpperCase()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Recipients:</span>
                      <p className="font-medium">{schedule.emailRecipients.length} users</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Next Run:</span>
                      <span className="font-medium">
                        {new Date(calculateNextRun(schedule)).toLocaleString()}
                      </span>
                    </div>
                    {schedule.lastRun && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Run:</span>
                        <span className="font-medium">
                          {new Date(schedule.lastRun).toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Success Rate:</span>
                      <span className="font-medium">
                        {schedule.metadata.runCount > 0 
                          ? ((schedule.metadata.successCount / schedule.metadata.runCount) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {schedule.conditions?.onDataChange && (
                      <Badge variant="secondary" className="text-xs">Data Change</Badge>
                    )}
                    {schedule.conditions?.onThreshold && (
                      <Badge variant="secondary" className="text-xs">Threshold</Badge>
                    )}
                    {schedule.filters && Object.keys(schedule.filters).length > 0 && (
                      <Badge variant="secondary" className="text-xs">Filtered</Badge>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={schedule.isActive}
                        onCheckedChange={(checked) => handleToggleSchedule(schedule.id, checked)}
                      />
                      <span className="text-sm text-gray-600">
                        {schedule.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRunNow(schedule.id)}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingSchedule(schedule);
                          setShowCreateDialog(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteSchedule(schedule.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {filteredReports.length === 0 && (
            <Card className="p-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled reports</h3>
              <p className="text-gray-600 mb-4">
                Create automated schedules to deliver reports to stakeholders on a regular basis.
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Schedule
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="delivery-logs" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delivery History</h3>
            <div className="space-y-3">
              {deliveryLogs.slice(0, 20).map((log) => (
                <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`h-3 w-3 rounded-full ${
                      log.status === 'success' ? 'bg-green-500' :
                      log.status === 'partial' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <p className="font-medium text-gray-900">
                        {scheduledReports.find(r => r.id === log.scheduledReportId)?.name || 'Unknown Schedule'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(log.startTime).toLocaleString()} - {log.format.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                        {log.status}
                      </Badge>
                      {log.recipients.length > 0 && (
                        <span className="text-sm text-gray-600">
                          {log.recipients.length} recipients
                        </span>
                      )}
                    </div>
                    {log.errorMessage && (
                      <p className="text-xs text-red-600 mt-1">{log.errorMessage}</p>
                    )}
                  </div>
                </div>
              ))}
              
              {deliveryLogs.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-8 w-8 mx-auto mb-2" />
                  <p>No delivery logs available</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule Performance</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Runs</span>
                  <span className="font-semibold">
                    {scheduledReports.reduce((sum, r) => sum + r.metadata.runCount, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Successful</span>
                  <span className="font-semibold text-green-600">
                    {scheduledReports.reduce((sum, r) => sum + r.metadata.successCount, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Failed</span>
                  <span className="font-semibold text-red-600">
                    {scheduledReports.reduce((sum, r) => sum + r.metadata.errorCount, 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Success Rate</span>
                  <span className="font-semibold">
                    {(() => {
                      const total = scheduledReports.reduce((sum, r) => sum + r.metadata.runCount, 0);
                      const successful = scheduledReports.reduce((sum, r) => sum + r.metadata.successCount, 0);
                      return total > 0 ? ((successful / total) * 100).toFixed(1) : 0;
                    })()}%
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Formats</h3>
              <div className="space-y-3">
                {['pdf', 'excel', 'csv', 'json'].map((format) => {
                  const count = scheduledReports.filter(r => r.format === format).length;
                  const percentage = scheduledReports.length > 0 ? (count / scheduledReports.length) * 100 : 0;
                  
                  return (
                    <div key={format} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize">{format}</span>
                        <span>{count} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Schedule Form Component
interface ScheduleFormProps {
  onSave: (schedule: any) => void;
  onClose: () => void;
  editingSchedule?: ScheduledReport | null;
}

const ScheduleForm: React.FC<ScheduleFormProps> = ({ onSave, onClose, editingSchedule }) => {
  const [formData, setFormData] = useState({
    name: editingSchedule?.name || '',
    description: editingSchedule?.description || '',
    reportId: editingSchedule?.reportId || '',
    frequency: editingSchedule?.frequency || 'daily',
    time: editingSchedule?.time || '09:00',
    timezone: editingSchedule?.timezone || 'UTC',
    isActive: editingSchedule?.isActive ?? true,
    emailRecipients: editingSchedule?.emailRecipients || [''],
    format: editingSchedule?.format || 'pdf',
    conditions: editingSchedule?.conditions || {
      onDataChange: false,
      onThreshold: false,
      threshold: undefined,
      metric: ''
    },
    filters: editingSchedule?.filters || {}
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Filter out empty email addresses
    const recipients = formData.emailRecipients.filter(email => email.trim() !== '');
    
    onSave({
      ...formData,
      emailRecipients: recipients
    });
  };

  const addEmailRecipient = () => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: [...prev.emailRecipients, '']
    }));
  };

  const updateEmailRecipient = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: prev.emailRecipients.map((email, i) => 
        i === index ? value : email
      )
    }));
  };

  const removeEmailRecipient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      emailRecipients: prev.emailRecipients.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DialogHeader>
        <DialogTitle>
          {editingSchedule ? 'Edit Schedule' : 'Create New Schedule'}
        </DialogTitle>
      </DialogHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="name">Schedule Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter schedule name"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter description"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="report">Report</Label>
            <Select
              value={formData.reportId}
              onValueChange={(value) => setFormData(prev => ({ ...prev, reportId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a report" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="report1">Monthly Sales Report</SelectItem>
                <SelectItem value="report2">Customer Analytics</SelectItem>
                <SelectItem value="report3">Financial Dashboard</SelectItem>
                <SelectItem value="report4">Marketing Campaign Report</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="frequency">Frequency</Label>
            <Select
              value={formData.frequency}
              onValueChange={(value) => setFormData(prev => ({ ...prev, frequency: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="time">Time</Label>
            <Input
              id="time"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="timezone">Timezone</Label>
            <Select
              value={formData.timezone}
              onValueChange={(value) => setFormData(prev => ({ ...prev, timezone: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UTC">UTC</SelectItem>
                <SelectItem value="America/New_York">Eastern Time</SelectItem>
                <SelectItem value="America/Chicago">Central Time</SelectItem>
                <SelectItem value="America/Denver">Mountain Time</SelectItem>
                <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                <SelectItem value="Europe/London">London</SelectItem>
                <SelectItem value="Europe/Paris">Paris</SelectItem>
                <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="format">Export Format</Label>
            <Select
              value={formData.format}
              onValueChange={(value) => setFormData(prev => ({ ...prev, format: value as any }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="excel">Excel</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Email Recipients</Label>
            <div className="space-y-2">
              {formData.emailRecipients.map((email, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => updateEmailRecipient(index, e.target.value)}
                    placeholder="email@example.com"
                  />
                  {formData.emailRecipients.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeEmailRecipient(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addEmailRecipient}>
                <Plus className="h-4 w-4 mr-2" />
                Add Recipient
              </Button>
            </div>
          </div>

          <Separator />

          <div>
            <Label className="text-base font-semibold">Advanced Options</Label>
            <div className="space-y-3 mt-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="onDataChange" className="text-sm">
                  Trigger on data change
                </Label>
                <Switch
                  id="onDataChange"
                  checked={formData.conditions.onDataChange}
                  onCheckedChange={(checked) => setFormData(prev => ({
                    ...prev,
                    conditions: { ...prev.conditions, onDataChange: checked }
                  }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="onThreshold" className="text-sm">
                  Trigger on threshold
                </Label>
                <Switch
                  id="onThreshold"
                  checked={formData.conditions.onThreshold}
                  onCheckedChange={(checked) => setFormData(prev => ({
                    ...prev,
                    conditions: { ...prev.conditions, onThreshold: checked }
                  }))}
                />
              </div>

              {formData.conditions.onThreshold && (
                <div className="space-y-2">
                  <Input
                    placeholder="Metric name"
                    value={formData.conditions.metric || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      conditions: { ...prev.conditions, metric: e.target.value }
                    }))}
                  />
                  <Input
                    type="number"
                    placeholder="Threshold value"
                    value={formData.conditions.threshold || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      conditions: { ...prev.conditions, threshold: parseFloat(e.target.value) }
                    }))}
                  />
                </div>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
            />
            <Label htmlFor="isActive">Active</Label>
          </div>
        </div>
      </div>

      <Separator />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          {editingSchedule ? 'Update Schedule' : 'Create Schedule'}
        </Button>
      </div>
    </form>
  );
};