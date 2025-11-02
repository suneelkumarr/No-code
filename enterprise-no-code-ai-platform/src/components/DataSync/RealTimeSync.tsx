import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Switch } from '../ui/switch';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Zap,
  Activity,
  Database,
  Wifi,
  WifiOff,
  Clock,
  RefreshCw,
  Play,
  Pause,
  Square,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Settings,
  Webhook
} from 'lucide-react';

interface RealTimeSync {
  id: string;
  sync_config_id: string;
  config_name: string;
  is_active: boolean;
  status: 'connected' | 'disconnected' | 'error' | 'connecting';
  sync_method: 'webhook' | 'change_data_capture' | 'polling' | 'streaming';
  webhook_url?: string;
  events_per_second: number;
  total_events_processed: number;
  last_event_timestamp?: string;
  buffer_size: number;
  processing_lag_ms: number;
  error_rate: number;
  uptime_percentage: number;
  subscription_details: Record<string, any>;
}

interface EventStream {
  id: string;
  sync_id: string;
  event_type: 'INSERT' | 'UPDATE' | 'DELETE';
  table_name: string;
  record_id: string;
  event_data: Record<string, any>;
  timestamp: string;
  processed: boolean;
  processing_time_ms?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

interface WebhookEndpoint {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  is_active: boolean;
  last_used?: string;
  success_rate: number;
  response_time_ms: number;
}

export const RealTimeSync: React.FC = () => {
  const [syncs, setSyncs] = useState<RealTimeSync[]>([]);
  const [events, setEvents] = useState<EventStream[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSync, setSelectedSync] = useState<RealTimeSync | null>(null);
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const eventStreamRef = useRef<EventSource | null>(null);

  useEffect(() => {
    fetchRealTimeSyncs();
    fetchEvents();
    fetchWebhooks();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchRealTimeSyncs();
        fetchEvents();
        fetchWebhooks();
      }, 2000); // Refresh every 2 seconds for real-time feel

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const fetchRealTimeSyncs = async () => {
    try {
      // Mock data for demonstration
      setSyncs([
        {
          id: '1',
          sync_config_id: '1',
          config_name: 'User Database Real-Time Sync',
          is_active: true,
          status: 'connected',
          sync_method: 'change_data_capture',
          events_per_second: 45,
          total_events_processed: 125000,
          last_event_timestamp: new Date(Date.now() - 5000).toISOString(),
          buffer_size: 0,
          processing_lag_ms: 125,
          error_rate: 0.2,
          uptime_percentage: 99.8,
          subscription_details: {
            source: 'Main PostgreSQL',
            streams: ['users', 'user_profiles'],
            replication_slot: 'realtime_sync_slot'
          }
        },
        {
          id: '2',
          sync_config_id: '2',
          config_name: 'Product API Webhook Sync',
          is_active: true,
          status: 'connected',
          sync_method: 'webhook',
          webhook_url: 'https://api.company.com/webhooks/products',
          events_per_second: 12,
          total_events_processed: 45000,
          last_event_timestamp: new Date(Date.now() - 3000).toISOString(),
          buffer_size: 2,
          processing_lag_ms: 85,
          error_rate: 1.2,
          uptime_percentage: 98.5,
          subscription_details: {
            events: ['product.created', 'product.updated', 'product.deleted'],
            secret: 'whsec_***',
            retries: 3
          }
        },
        {
          id: '3',
          sync_config_id: '3',
          config_name: 'Analytics Streaming Sync',
          is_active: false,
          status: 'disconnected',
          sync_method: 'streaming',
          events_per_second: 0,
          total_events_processed: 89000,
          last_event_timestamp: new Date(Date.now() - 3600000).toISOString(),
          buffer_size: 0,
          processing_lag_ms: 0,
          error_rate: 0,
          uptime_percentage: 0,
          subscription_details: {
            stream_name: 'analytics_events',
            consumer_group: 'sync_consumer',
            brokers: ['kafka1:9092', 'kafka2:9092']
          }
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch real-time syncs:', error);
    }
  };

  const fetchEvents = async () => {
    try {
      // Mock event stream data
      const mockEvents: EventStream[] = [
        {
          id: '1',
          sync_id: '1',
          event_type: 'UPDATE',
          table_name: 'users',
          record_id: 'user_123',
          event_data: {
            name: 'John Doe',
            email: 'john@example.com',
            last_login: new Date().toISOString()
          },
          timestamp: new Date(Date.now() - 1000).toISOString(),
          processed: true,
          processing_time_ms: 45,
          status: 'completed'
        },
        {
          id: '2',
          sync_id: '2',
          event_type: 'INSERT',
          table_name: 'products',
          record_id: 'product_456',
          event_data: {
            name: 'New Product',
            price: 99.99,
            category: 'electronics'
          },
          timestamp: new Date(Date.now() - 2000).toISOString(),
          processed: true,
          processing_time_ms: 78,
          status: 'completed'
        },
        {
          id: '3',
          sync_id: '1',
          event_type: 'DELETE',
          table_name: 'users',
          record_id: 'user_789',
          event_data: {
            id: 'user_789',
            deleted_at: new Date().toISOString()
          },
          timestamp: new Date(Date.now() - 3000).toISOString(),
          processed: false,
          status: 'pending'
        }
      ];
      setEvents(mockEvents);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    }
  };

  const fetchWebhooks = async () => {
    try {
      // Mock webhook endpoints
      setWebhooks([
        {
          id: '1',
          url: 'https://api.company.com/webhooks/users',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer token123'
          },
          is_active: true,
          last_used: new Date(Date.now() - 5000).toISOString(),
          success_rate: 99.2,
          response_time_ms: 145
        },
        {
          id: '2',
          url: 'https://analytics.company.com/webhooks/events',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Secret': 'secret123'
          },
          is_active: true,
          last_used: new Date(Date.now() - 15000).toISOString(),
          success_rate: 97.8,
          response_time_ms: 230
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch webhooks:', error);
    }
  };

  const toggleRealTimeSync = async (syncId: string, isActive: boolean) => {
    try {
      // API call to toggle real-time sync
      console.log('Toggling real-time sync:', syncId, isActive);
      
      setSyncs(prev => prev.map(sync => 
        sync.id === syncId 
          ? { 
              ...sync, 
              is_active: isActive, 
              status: isActive ? 'connecting' as const : 'disconnected' as const 
            }
          : sync
      ));
      
      // Simulate connection establishment
      setTimeout(() => {
        setSyncs(prev => prev.map(sync => 
          sync.id === syncId 
            ? { 
                ...sync, 
                status: isActive ? 'connected' as const : 'disconnected' as const,
                uptime_percentage: isActive ? 100 : 0
              }
            : sync
        ));
      }, 2000);
      
    } catch (error) {
      console.error('Failed to toggle real-time sync:', error);
    }
  };

  const testWebhook = async (webhookId: string) => {
    try {
      // API call to test webhook
      console.log('Testing webhook:', webhookId);
      
      // Simulate webhook test
      setWebhooks(prev => prev.map(w => 
        w.id === webhookId 
          ? { 
              ...w, 
              last_used: new Date().toISOString(),
              response_time_ms: Math.floor(Math.random() * 500) + 100
            }
          : w
      ));
      
    } catch (error) {
      console.error('Failed to test webhook:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      connected: "default",
      connecting: "secondary",
      disconnected: "outline",
      error: "destructive"
    };
    
    const colors: Record<string, string> = {
      connected: 'bg-green-100 text-green-800',
      connecting: 'bg-blue-100 text-blue-800',
      disconnected: 'bg-gray-100 text-gray-800',
      error: 'bg-red-100 text-red-800'
    };
    
    const icon = {
      connected: <Wifi className="h-3 w-3" />,
      connecting: <RefreshCw className="h-3 w-3 animate-spin" />,
      disconnected: <WifiOff className="h-3 w-3" />,
      error: <AlertTriangle className="h-3 w-3" />
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {icon[status] || <Activity className="h-3 w-3" />}
        <span>{status}</span>
      </span>
    );
  };

  const getEventTypeBadge = (eventType: string) => {
    const colors: Record<string, string> = {
      INSERT: 'bg-green-100 text-green-800',
      UPDATE: 'bg-blue-100 text-blue-800',
      DELETE: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[eventType] || 'bg-gray-100 text-gray-800'}`}>
        {eventType}
      </span>
    );
  };

  const getMethodIcon = (method: string) => {
    const colors: Record<string, string> = {
      GET: 'text-green-600',
      POST: 'text-blue-600',
      PUT: 'text-yellow-600',
      DELETE: 'text-red-600'
    };
    
    return (
      <span className={`text-xs font-mono ${colors[method] || 'text-gray-600'}`}>
        {method}
      </span>
    );
  };

  const formatLatency = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const filteredEvents = events.filter(event => {
    if (eventFilter === 'all') return true;
    return event.event_type === eventFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Real-Time Synchronization</h2>
          <p className="text-muted-foreground">
            Monitor and manage real-time data synchronization events
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <Label htmlFor="auto-refresh">Auto Refresh</Label>
            <Switch
              id="auto-refresh"
              checked={autoRefresh}
              onCheckedChange={setAutoRefresh}
            />
          </div>
          <Button variant="outline" onClick={fetchRealTimeSyncs}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Real-Time Sync Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Streams</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {syncs.filter(s => s.is_active && s.status === 'connected').length}
            </div>
            <p className="text-xs text-muted-foreground">
              of {syncs.length} total syncs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Events/sec</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {syncs.reduce((sum, s) => sum + s.events_per_second, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Processing rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing Lag</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatLatency(
                syncs.length > 0 
                  ? syncs.reduce((sum, s) => sum + s.processing_lag_ms, 0) / syncs.length
                  : 0
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Average latency
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {syncs.length > 0 
                ? (syncs.reduce((sum, s) => sum + s.uptime_percentage, 0) / syncs.length).toFixed(1)
                : 0
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall availability
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="streams" className="space-y-4">
        <TabsList>
          <TabsTrigger value="streams">Active Streams</TabsTrigger>
          <TabsTrigger value="events">Event Stream</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="streams" className="space-y-4">
          <div className="grid gap-4">
            {syncs.map((sync) => (
              <Card key={sync.id} className="transition-all hover:shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${sync.is_active ? 'bg-green-100' : 'bg-gray-100'}`}>
                        {sync.is_active ? (
                          <Zap className="h-5 w-5 text-green-600" />
                        ) : (
                          <Pause className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{sync.config_name}</h3>
                        <p className="text-sm text-muted-foreground capitalize">
                          {sync.sync_method.replace('_', ' ')} method
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getStatusBadge(sync.status)}
                      <Switch
                        checked={sync.is_active}
                        onCheckedChange={(checked) => toggleRealTimeSync(sync.id, checked)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Events/sec</Label>
                      <div className="text-lg font-bold">{sync.events_per_second}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Total Processed</Label>
                      <div className="text-lg font-bold">{sync.total_events_processed.toLocaleString()}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Processing Lag</Label>
                      <div className="text-lg font-bold">{formatLatency(sync.processing_lag_ms)}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Error Rate</Label>
                      <div className="text-lg font-bold">{sync.error_rate.toFixed(1)}%</div>
                    </div>
                  </div>

                  {sync.buffer_size > 0 && (
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Event Buffer</span>
                        <span>{sync.buffer_size} events</span>
                      </div>
                      <Progress value={(sync.buffer_size / 1000) * 100} className="h-2" />
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Last event: {sync.last_event_timestamp 
                          ? new Date(sync.last_event_timestamp).toLocaleTimeString()
                          : 'Never'
                        }
                      </span>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Activity className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Live Event Stream</CardTitle>
                  <CardDescription>
                    Real-time synchronization events and their processing status
                  </CardDescription>
                </div>
                <Select value={eventFilter} onValueChange={setEventFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="INSERT">INSERT</SelectItem>
                    <SelectItem value="UPDATE">UPDATE</SelectItem>
                    <SelectItem value="DELETE">DELETE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getEventTypeBadge(event.event_type)}
                      <div>
                        <div className="font-medium">{event.table_name}</div>
                        <div className="text-sm text-muted-foreground">
                          Record: {event.record_id}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-sm">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </div>
                        {event.processing_time_ms && (
                          <div className="text-xs text-muted-foreground">
                            {formatLatency(event.processing_time_ms)}
                          </div>
                        )}
                      </div>
                      <Badge variant={event.processed ? "default" : "secondary"}>
                        {event.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                
                {filteredEvents.length === 0 && (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No events</h3>
                    <p className="text-muted-foreground">
                      No real-time events match the current filter
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Webhook Endpoints</CardTitle>
              <CardDescription>
                Manage webhook endpoints for real-time synchronization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {webhooks.map((webhook) => (
                  <div key={webhook.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {getMethodIcon(webhook.method)}
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          {webhook.url}
                        </code>
                        <Badge variant={webhook.is_active ? "default" : "secondary"}>
                          {webhook.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                        <div>
                          <span className="font-medium">Success Rate:</span> {webhook.success_rate.toFixed(1)}%
                        </div>
                        <div>
                          <span className="font-medium">Avg Response:</span> {formatLatency(webhook.response_time_ms)}
                        </div>
                        <div>
                          <span className="font-medium">Last Used:</span> {webhook.last_used 
                            ? new Date(webhook.last_used).toLocaleTimeString()
                            : 'Never'
                          }
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => testWebhook(webhook.id)}
                      >
                        Test
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>
                  Real-time performance and health monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-4">
                    <h4 className="font-medium">System Health</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Overall Health</span>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium">Good</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Event Processing</span>
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium">Optimal</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Network Latency</span>
                        <div className="flex items-center space-x-1">
                          <TrendingDown className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm font-medium">Elevated</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-medium">Recent Alerts</h4>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm">High latency detected on sync #2</span>
                      </div>
                      <div className="flex items-center space-x-2 p-2 bg-green-50 rounded">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm">All systems operational</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};