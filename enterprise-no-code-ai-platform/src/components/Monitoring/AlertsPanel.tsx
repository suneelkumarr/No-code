// Alerts Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { AlertTriangle, CheckCircle, Clock, XCircle, Settings, Plus, Search, Filter } from 'lucide-react';

interface Alert {
  id: string;
  type: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  message: string;
  metricName?: string;
  thresholdValue?: number;
  currentValue?: number;
  condition?: string;
  serviceAffected?: string;
  hostAffected?: string;
  createdAt: string;
  isAcknowledged: boolean;
  isResolved: boolean;
  acknowledgedAt?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  resolutionNotes?: string;
}

interface NotificationChannel {
  id: string;
  name: string;
  type: string;
  active: boolean;
}

interface AlertsPanelProps {
  timeRange: string;
  detailed?: boolean;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ timeRange, detailed = false }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [channels, setChannels] = useState<NotificationChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    fetchAlertsData();
    const interval = setInterval(fetchAlertsData, 30000);
    return () => clearInterval(interval);
  }, [timeRange, severityFilter, statusFilter]);

  const fetchAlertsData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/alerts?timeRange=${timeRange}&severity=${severityFilter}&status=${statusFilter}`);
      const data = await response.json();
      
      setAlerts(data.alerts || []);
      setChannels(data.channels || []);
    } catch (error) {
      console.error('Error fetching alerts data:', error);
      // Mock data for demonstration
      setAlerts(generateMockAlerts());
      setChannels(generateMockChannels());
    } finally {
      setLoading(false);
    }
  };

  const generateMockAlerts = (): Alert[] => [
    {
      id: 'alert-1',
      type: 'high_response_time',
      severity: 'critical',
      title: 'High API Response Time Detected',
      message: 'API response time has exceeded the threshold of 500ms. Current response time: 650ms',
      metricName: 'api_response_time',
      thresholdValue: 500,
      currentValue: 650,
      condition: 'above',
      serviceAffected: 'api-gateway',
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      isAcknowledged: false,
      isResolved: false
    },
    {
      id: 'alert-2',
      type: 'high_cpu_usage',
      severity: 'warning',
      title: 'High CPU Usage Alert',
      message: 'CPU usage on server-01 has exceeded 80% threshold. Current usage: 85.5%',
      metricName: 'cpu_utilization',
      thresholdValue: 80,
      currentValue: 85.5,
      condition: 'above',
      hostAffected: 'server-01',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      isAcknowledged: true,
      acknowledgedAt: new Date(Date.now() - 3000000).toISOString(),
      isResolved: false
    },
    {
      id: 'alert-3',
      type: 'error_rate_spike',
      severity: 'critical',
      title: 'Error Rate Spike Detected',
      message: 'Error rate has increased significantly from 2.5% to 12.3%',
      metricName: 'error_rate',
      thresholdValue: 5,
      currentValue: 12.3,
      condition: 'above',
      serviceAffected: 'payment-service',
      createdAt: new Date(Date.now() - 900000).toISOString(),
      isAcknowledged: true,
      acknowledgedAt: new Date(Date.now() - 600000).toISOString(),
      isResolved: true,
      resolvedAt: new Date(Date.now() - 300000).toISOString(),
      resolvedBy: 'admin@example.com',
      resolutionNotes: 'Fixed database connection timeout issue'
    },
    {
      id: 'alert-4',
      type: 'low_memory',
      severity: 'warning',
      title: 'Low Memory Warning',
      message: 'Available memory on server-02 is running low. Current utilization: 78.2%',
      metricName: 'memory_utilization',
      thresholdValue: 80,
      currentValue: 78.2,
      condition: 'below',
      hostAffected: 'server-02',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      isAcknowledged: false,
      isResolved: false
    },
    {
      id: 'alert-5',
      type: 'database_slow',
      severity: 'warning',
      title: 'Slow Database Queries',
      message: 'Database query execution time is above normal. Average query time: 145ms',
      metricName: 'database_query_time',
      thresholdValue: 100,
      currentValue: 145,
      condition: 'above',
      serviceAffected: 'user-service',
      createdAt: new Date(Date.now() - 5400000).toISOString(),
      isAcknowledged: true,
      acknowledgedAt: new Date(Date.now() - 4800000).toISOString(),
      isResolved: true,
      resolvedAt: new Date(Date.now() - 3600000).toISOString(),
      resolvedBy: 'db-admin@example.com',
      resolutionNotes: 'Added missing database indexes'
    }
  ];

  const generateMockChannels = (): NotificationChannel[] => [
    { id: 'channel-1', name: 'Slack Alerts', type: 'slack', active: true },
    { id: 'channel-2', name: 'Email Notifications', type: 'email', active: true },
    { id: 'channel-3', name: 'Webhook', type: 'webhook', active: true },
    { id: 'channel-4', name: 'SMS Alerts', type: 'sms', active: false }
  ];

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (alert.serviceAffected?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                         (alert.hostAffected?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    
    const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && !alert.isResolved) ||
                         (statusFilter === 'resolved' && alert.isResolved) ||
                         (statusFilter === 'acknowledged' && alert.isAcknowledged && !alert.isResolved);
    
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getSeverityColor = (severity: string): string => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'emergency': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'info': return <CheckCircle className="h-4 w-4" />;
      case 'emergency': return <AlertTriangle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (alert: Alert) => {
    if (alert.isResolved) {
      return <Badge variant="outline" className="text-green-600">Resolved</Badge>;
    }
    if (alert.isAcknowledged) {
      return <Badge variant="outline" className="text-blue-600">Acknowledged</Badge>;
    }
    return <Badge variant="destructive">Active</Badge>;
  };

  const handleAcknowledge = async (alertId: string) => {
    try {
      const response = await fetch(`/api/monitoring/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        setAlerts(alerts.map(alert => 
          alert.id === alertId 
            ? { ...alert, isAcknowledged: true, acknowledgedAt: new Date().toISOString() }
            : alert
        ));
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      // Mock acknowledgment
      setAlerts(alerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, isAcknowledged: true, acknowledgedAt: new Date().toISOString() }
          : alert
      ));
    }
  };

  const handleResolve = async (alertId: string, notes?: string) => {
    try {
      const response = await fetch(`/api/monitoring/alerts/${alertId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      });
      
      if (response.ok) {
        setAlerts(alerts.map(alert => 
          alert.id === alertId 
            ? { 
                ...alert, 
                isResolved: true, 
                resolvedAt: new Date().toISOString(),
                resolutionNotes: notes || ''
              }
            : alert
        ));
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
      // Mock resolution
      setAlerts(alerts.map(alert => 
        alert.id === alertId 
          ? { 
              ...alert, 
              isResolved: true, 
              resolvedAt: new Date().toISOString(),
              resolutionNotes: notes || ''
            }
          : alert
      ));
    }
  };

  const getTimeAgo = (timestamp: string): string => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / 60000);
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const alertStats = {
    total: alerts.length,
    active: alerts.filter(a => !a.isResolved).length,
    critical: alerts.filter(a => a.severity === 'critical' && !a.isResolved).length,
    acknowledged: alerts.filter(a => a.isAcknowledged && !a.isResolved).length
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Alerts</CardTitle>
          <CardDescription>Loading alerts data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header and Stats */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Performance Alerts
              </CardTitle>
              <CardDescription>
                Monitor and manage system alerts and notifications
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowCreateForm(!showCreateForm)}>
                <Plus className="h-4 w-4 mr-2" />
                New Alert Rule
              </Button>
              <Badge variant="outline" className="text-green-600">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                Live
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Alert Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{alertStats.total}</div>
              <div className="text-sm text-gray-600">Total Alerts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{alertStats.active}</div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{alertStats.critical}</div>
              <div className="text-sm text-gray-600">Critical</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{alertStats.acknowledged}</div>
              <div className="text-sm text-gray-600">Acknowledged</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search alerts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="acknowledged">Acknowledged</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Alert Rules Creation Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Alert Rule</CardTitle>
            <CardDescription>Set up new monitoring alerts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Alert Name</label>
                <Input placeholder="High Memory Usage" />
              </div>
              <div>
                <label className="text-sm font-medium">Metric</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select metric" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cpu_usage">CPU Usage</SelectItem>
                    <SelectItem value="memory_usage">Memory Usage</SelectItem>
                    <SelectItem value="response_time">Response Time</SelectItem>
                    <SelectItem value="error_rate">Error Rate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Condition</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="above">Above</SelectItem>
                    <SelectItem value="below">Below</SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Threshold</label>
                <Input placeholder="80" />
              </div>
              <div>
                <label className="text-sm font-medium">Severity</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
              <Button>Create Rule</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alerts Table */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Active Alerts</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {filteredAlerts.length} of {alerts.length}
              </Badge>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alert</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Service/Host</TableHead>
                <TableHead>Metric</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlerts.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{alert.title}</div>
                      <div className="text-sm text-gray-600 max-w-md">{alert.message}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                      <div className="flex items-center gap-1">
                        {getSeverityIcon(alert.severity)}
                        {alert.severity}
                      </div>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {alert.serviceAffected && (
                        <div>Service: <span className="font-medium">{alert.serviceAffected}</span></div>
                      )}
                      {alert.hostAffected && (
                        <div>Host: <span className="font-medium">{alert.hostAffected}</span></div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{alert.metricName?.replace('_', ' ')}</div>
                      {alert.currentValue !== undefined && (
                        <div className="text-gray-600">
                          {alert.currentValue} {alert.condition} {alert.thresholdValue}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{getTimeAgo(alert.createdAt)}</div>
                      <div className="text-gray-500 text-xs">
                        {new Date(alert.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {getStatusBadge(alert)}
                      {alert.isAcknowledged && alert.acknowledgedAt && (
                        <div className="text-xs text-blue-600">
                          Ack {getTimeAgo(alert.acknowledgedAt)}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {!alert.isAcknowledged && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleAcknowledge(alert.id)}
                        >
                          Acknowledge
                        </Button>
                      )}
                      {!alert.isResolved && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleResolve(alert.id)}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Notification Channels */}
      {detailed && (
        <Card>
          <CardHeader>
            <CardTitle>Notification Channels</CardTitle>
            <CardDescription>Configure alert delivery methods</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {channels.map((channel) => (
                <div key={channel.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">{channel.name}</h4>
                    <Badge variant={channel.active ? "default" : "secondary"}>
                      {channel.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-600 capitalize">{channel.type}</div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Configure
                    </Button>
                    <Button variant={channel.active ? "secondary" : "default"} size="sm" className="flex-1">
                      {channel.active ? 'Disable' : 'Enable'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AlertsPanel;