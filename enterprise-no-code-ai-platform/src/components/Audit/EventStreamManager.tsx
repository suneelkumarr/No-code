import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  RefreshCw,
  Webhook,
  Mail,
  MessageSquare,
  Smartphone,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Bell,
  Filter,
  MoreHorizontal,
  Eye
} from 'lucide-react';

interface EventStream {
  id: string;
  streamName: string;
  streamType: string;
  isActive: boolean;
  eventTypes: string[];
  severityFilter: string[];
  resourceFilters: any;
  customFilters: any;
  deliveryMethods: string[];
  webhookUrl?: string;
  emailRecipients: string[];
  notificationSettings: any;
  rateLimitPerHour: number;
  maxBatchSize: number;
  lastEventSent?: string;
  totalEventsSent: number;
  failedDeliveries: number;
  createdAt: string;
  updatedAt: string;
}

interface EventStreamManagerProps {
  teamId: string;
}

export const EventStreamManager: React.FC<EventStreamManagerProps> = ({ teamId }) => {
  const [streams, setStreams] = useState<EventStream[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStream, setSelectedStream] = useState<EventStream | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [stats, setStats] = useState({
    totalStreams: 0,
    activeStreams: 0,
    totalEventsSent: 0,
    failedDeliveries: 0
  });

  const [newStream, setNewStream] = useState({
    streamName: '',
    streamType: 'activity',
    isActive: true,
    eventTypes: [] as string[],
    severityFilter: [] as string[],
    deliveryMethods: [] as string[],
    webhookUrl: '',
    emailRecipients: [] as string[],
    rateLimitPerHour: 1000,
    maxBatchSize: 100,
    notificationSettings: {
      includeDetails: true,
      sendBatches: true,
      quietHours: { enabled: false, start: '22:00', end: '08:00' }
    }
  });

  useEffect(() => {
    loadEventStreams();
  }, [teamId]);

  const loadEventStreams = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/audit/event-streams?teamId=${teamId}`);
      if (response.ok) {
        const data = await response.json();
        setStreams(data.streams || []);
        setStats(data.stats || {});
      }
    } catch (error) {
      console.error('Failed to load event streams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStream = async () => {
    try {
      const response = await fetch('/api/audit/event-streams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          ...newStream
        })
      });

      if (response.ok) {
        setShowCreateDialog(false);
        setNewStream({
          streamName: '',
          streamType: 'activity',
          isActive: true,
          eventTypes: [],
          severityFilter: [],
          deliveryMethods: [],
          webhookUrl: '',
          emailRecipients: [],
          rateLimitPerHour: 1000,
          maxBatchSize: 100,
          notificationSettings: {
            includeDetails: true,
            sendBatches: true,
            quietHours: { enabled: false, start: '22:00', end: '08:00' }
          }
        });
        await loadEventStreams();
      }
    } catch (error) {
      console.error('Failed to create event stream:', error);
    }
  };

  const handleUpdateStream = async (streamId: string, updates: Partial<EventStream>) => {
    try {
      const response = await fetch(`/api/audit/event-streams/${streamId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        await loadEventStreams();
      }
    } catch (error) {
      console.error('Failed to update event stream:', error);
    }
  };

  const handleDeleteStream = async (streamId: string) => {
    try {
      const response = await fetch(`/api/audit/event-streams/${streamId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadEventStreams();
      }
    } catch (error) {
      console.error('Failed to delete event stream:', error);
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  const getDeliveryMethodIcon = (method: string) => {
    switch (method) {
      case 'webhook': return <Webhook className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'slack': return <MessageSquare className="h-4 w-4" />;
      case 'sms': return <Smartphone className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getStreamTypeColor = (type: string) => {
    switch (type) {
      case 'security': return 'bg-red-100 text-red-800';
      case 'activity': return 'bg-blue-100 text-blue-800';
      case 'system': return 'bg-purple-100 text-purple-800';
      case 'audit': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handleTestStream = async (streamId: string) => {
    try {
      const response = await fetch(`/api/audit/event-streams/${streamId}/test`, {
        method: 'POST'
      });

      if (response.ok) {
        alert('Test notification sent successfully!');
      }
    } catch (error) {
      console.error('Failed to test stream:', error);
      alert('Failed to send test notification');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Event Stream Manager
            </CardTitle>
            <CardDescription>
              Configure real-time notifications and event streaming
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadEventStreams} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Stream
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create Event Stream</DialogTitle>
                  <DialogDescription>
                    Set up a new real-time event stream for notifications
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="streamName">Stream Name</Label>
                      <Input
                        id="streamName"
                        value={newStream.streamName}
                        onChange={(e) => setNewStream({...newStream, streamName: e.target.value})}
                        placeholder="Security Alerts"
                      />
                    </div>
                    <div>
                      <Label htmlFor="streamType">Stream Type</Label>
                      <Select value={newStream.streamType} onValueChange={(value) => 
                        setNewStream({...newStream, streamType: value})
                      }>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="activity">Activity Events</SelectItem>
                          <SelectItem value="security">Security Events</SelectItem>
                          <SelectItem value="system">System Events</SelectItem>
                          <SelectItem value="audit">Audit Events</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isActive"
                      checked={newStream.isActive}
                      onCheckedChange={(checked) => setNewStream({...newStream, isActive: checked})}
                    />
                    <Label htmlFor="isActive">Enable stream immediately</Label>
                  </div>

                  <div>
                    <Label>Event Types to Monitor</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {['create', 'update', 'delete', 'login', 'logout', 'error', 'warning'].map(type => (
                        <div key={type} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`event-${type}`}
                            checked={newStream.eventTypes.includes(type)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewStream({
                                  ...newStream,
                                  eventTypes: [...newStream.eventTypes, type]
                                });
                              } else {
                                setNewStream({
                                  ...newStream,
                                  eventTypes: newStream.eventTypes.filter(t => t !== type)
                                });
                              }
                            }}
                          />
                          <Label htmlFor={`event-${type}`} className="text-sm capitalize">{type}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Severity Filter</Label>
                    <div className="flex gap-2 mt-2">
                      {['critical', 'error', 'warning', 'info'].map(severity => (
                        <div key={severity} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id={`severity-${severity}`}
                            checked={newStream.severityFilter.includes(severity)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewStream({
                                  ...newStream,
                                  severityFilter: [...newStream.severityFilter, severity]
                                });
                              } else {
                                setNewStream({
                                  ...newStream,
                                  severityFilter: newStream.severityFilter.filter(s => s !== severity)
                                });
                              }
                            }}
                          />
                          <Label htmlFor={`severity-${severity}`} className="text-sm capitalize">{severity}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Delivery Methods</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[
                        { value: 'webhook', label: 'Webhook', icon: Webhook },
                        { value: 'email', label: 'Email', icon: Mail },
                        { value: 'slack', label: 'Slack', icon: MessageSquare },
                        { value: 'sms', label: 'SMS', icon: Smartphone }
                      ].map(method => {
                        const Icon = method.icon;
                        return (
                          <div key={method.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`delivery-${method.value}`}
                              checked={newStream.deliveryMethods.includes(method.value)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewStream({
                                    ...newStream,
                                    deliveryMethods: [...newStream.deliveryMethods, method.value]
                                  });
                                } else {
                                  setNewStream({
                                    ...newStream,
                                    deliveryMethods: newStream.deliveryMethods.filter(m => m !== method.value)
                                  });
                                }
                              }}
                            />
                            <Icon className="h-4 w-4" />
                            <Label htmlFor={`delivery-${method.value}`} className="text-sm">{method.label}</Label>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {newStream.deliveryMethods.includes('webhook') && (
                    <div>
                      <Label htmlFor="webhookUrl">Webhook URL</Label>
                      <Input
                        id="webhookUrl"
                        value={newStream.webhookUrl}
                        onChange={(e) => setNewStream({...newStream, webhookUrl: e.target.value})}
                        placeholder="https://your-app.com/webhook"
                      />
                    </div>
                  )}

                  {newStream.deliveryMethods.includes('email') && (
                    <div>
                      <Label htmlFor="emailRecipients">Email Recipients</Label>
                      <Textarea
                        id="emailRecipients"
                        value={newStream.emailRecipients.join('\n')}
                        onChange={(e) => setNewStream({
                          ...newStream,
                          emailRecipients: e.target.value.split('\n').filter(email => email.trim())
                        })}
                        placeholder="admin@company.com&#10;security@company.com"
                        rows={3}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="rateLimit">Rate Limit (per hour)</Label>
                      <Input
                        id="rateLimit"
                        type="number"
                        value={newStream.rateLimitPerHour}
                        onChange={(e) => setNewStream({...newStream, rateLimitPerHour: parseInt(e.target.value)})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="batchSize">Max Batch Size</Label>
                      <Input
                        id="batchSize"
                        type="number"
                        value={newStream.maxBatchSize}
                        onChange={(e) => setNewStream({...newStream, maxBatchSize: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateStream}>
                      Create Stream
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Streams</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStreams}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Streams</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.activeStreams}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Events Sent</CardTitle>
              <Bell className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.totalEventsSent.toLocaleString()}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failed Deliveries</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.failedDeliveries}</div>
            </CardContent>
          </Card>
        </div>

        {/* Streams List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading event streams...
            </div>
          ) : streams.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No event streams configured</p>
              <p className="text-sm mt-2">Create your first stream to start receiving notifications</p>
            </div>
          ) : (
            streams.map((stream) => (
              <Card key={stream.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      {/* Header */}
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="font-medium">{stream.streamName}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getStreamTypeColor(stream.streamType)}>
                              {stream.streamType}
                            </Badge>
                            <Badge className={getStatusColor(stream.isActive)}>
                              {stream.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Filters */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Event Types:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {stream.eventTypes.slice(0, 3).map(type => (
                              <Badge key={type} variant="outline" className="text-xs">
                                {type}
                              </Badge>
                            ))}
                            {stream.eventTypes.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{stream.eventTypes.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <span className="text-gray-500">Severity Filter:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {stream.severityFilter.map(severity => (
                              <Badge key={severity} variant="outline" className="text-xs">
                                {severity}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <span className="text-gray-500">Delivery Methods:</span>
                          <div className="flex items-center gap-1 mt-1">
                            {stream.deliveryMethods.map(method => (
                              <div key={method} className="flex items-center gap-1">
                                {getDeliveryMethodIcon(method)}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Performance Stats */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Rate Limit:</span>
                          <p>{stream.rateLimitPerHour}/hour</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Events Sent:</span>
                          <p className="font-medium">{stream.totalEventsSent.toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Failed:</span>
                          <p className={`font-medium ${stream.failedDeliveries > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {stream.failedDeliveries}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Last Sent:</span>
                          <p>{stream.lastEventSent ? formatDateTime(stream.lastEventSent) : 'Never'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 ml-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={stream.isActive}
                          onCheckedChange={(checked) => handleUpdateStream(stream.id, { isActive: checked })}
                        />
                        <Label className="text-sm">{stream.isActive ? 'On' : 'Off'}</Label>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setSelectedStream(stream)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTestStream(stream.id)}>
                            <Bell className="h-4 w-4 mr-2" />
                            Send Test
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeleteStream(stream.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>

      {/* Stream Details Dialog */}
      {selectedStream && (
        <Dialog open={!!selectedStream} onOpenChange={() => setSelectedStream(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{selectedStream.streamName}</DialogTitle>
              <DialogDescription>
                Detailed configuration and performance metrics
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="config" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="config">Configuration</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="delivery">Delivery</TabsTrigger>
              </TabsList>
              
              <TabsContent value="config" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Stream Name</Label>
                    <p className="text-sm">{selectedStream.streamName}</p>
                  </div>
                  <div>
                    <Label>Stream Type</Label>
                    <Badge className={getStreamTypeColor(selectedStream.streamType)}>
                      {selectedStream.streamType}
                    </Badge>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge className={getStatusColor(selectedStream.isActive)}>
                      {selectedStream.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div>
                    <Label>Created</Label>
                    <p className="text-sm">{formatDateTime(selectedStream.createdAt)}</p>
                  </div>
                </div>
                
                <div>
                  <Label>Event Types</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedStream.eventTypes.map(type => (
                      <Badge key={type} variant="outline">{type}</Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <Label>Severity Filter</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedStream.severityFilter.map(severity => (
                      <Badge key={severity} variant="outline">{severity}</Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="performance" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Throughput</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Rate Limit:</span>
                          <span>{selectedStream.rateLimitPerHour}/hour</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Events Sent:</span>
                          <span className="font-medium">{selectedStream.totalEventsSent.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Max Batch:</span>
                          <span>{selectedStream.maxBatchSize}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Reliability</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Failed Deliveries:</span>
                          <span className={selectedStream.failedDeliveries > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                            {selectedStream.failedDeliveries}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Success Rate:</span>
                          <span className="font-medium">
                            {selectedStream.totalEventsSent > 0 
                              ? ((selectedStream.totalEventsSent - selectedStream.failedDeliveries) / selectedStream.totalEventsSent * 100).toFixed(1)
                              : 100
                            }%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Last Event:</span>
                          <span>{selectedStream.lastEventSent ? formatDateTime(selectedStream.lastEventSent) : 'Never'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="delivery" className="space-y-4">
                <div>
                  <Label>Delivery Methods</Label>
                  <div className="flex flex-wrap gap-4 mt-2">
                    {selectedStream.deliveryMethods.map(method => (
                      <div key={method} className="flex items-center gap-2 p-2 border rounded">
                        {getDeliveryMethodIcon(method)}
                        <span className="capitalize">{method}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {selectedStream.webhookUrl && (
                  <div>
                    <Label>Webhook URL</Label>
                    <div className="p-2 bg-gray-50 rounded border">
                      <code className="text-sm">{selectedStream.webhookUrl}</code>
                    </div>
                  </div>
                )}
                
                {selectedStream.emailRecipients.length > 0 && (
                  <div>
                    <Label>Email Recipients</Label>
                    <div className="mt-2 space-y-1">
                      {selectedStream.emailRecipients.map((email, index) => (
                        <div key={index} className="text-sm p-2 bg-gray-50 rounded border">
                          {email}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};