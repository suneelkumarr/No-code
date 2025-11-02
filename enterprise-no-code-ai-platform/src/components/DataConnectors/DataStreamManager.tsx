import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { 
  Activity, 
  Play, 
  Pause, 
  Square, 
  Plus,
  Settings,
  Clock,
  MessageSquare,
  Zap,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Progress } from '../ui/progress';

interface DataStream {
  id: string;
  name: string;
  description: string;
  data_source_id: string;
  data_source_name: string;
  stream_type: string;
  stream_config: any;
  is_active: boolean;
  is_running: boolean;
  last_poll_at?: string;
  last_data_received_at?: string;
  total_messages_processed: number;
  avg_processing_time_ms: number;
  error_count: number;
  batch_size: number;
  poll_interval_seconds: number;
  max_lag_seconds: number;
  created_at: string;
}

interface StreamMessage {
  id: string;
  stream_id: string;
  timestamp: string;
  data: any;
  processing_time_ms: number;
  status: 'success' | 'error' | 'pending';
}

interface DataStreamManagerProps {
  dataSourceId?: string | null;
  className?: string;
}

const STREAM_TYPES = [
  { 
    value: 'change_data_capture', 
    label: 'Change Data Capture', 
    description: 'Monitor database changes in real-time' 
  },
  { 
    value: 'query_poll', 
    label: 'Query Polling', 
    description: 'Execute queries at regular intervals' 
  },
  { 
    value: 'api_webhook', 
    label: 'API Webhook', 
    description: 'Receive real-time data from external APIs' 
  },
  { 
    value: 'file_watch', 
    label: 'File Watch', 
    description: 'Monitor file system for changes' 
  },
  { 
    value: 'message_queue', 
    label: 'Message Queue', 
    description: 'Subscribe to message queue topics' 
  },
];

export function DataStreamManager({ dataSourceId, className }: DataStreamManagerProps) {
  const [streams, setStreams] = useState<DataStream[]>([]);
  const [messages, setMessages] = useState<StreamMessage[]>([]);
  const [selectedStream, setSelectedStream] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newStream, setNewStream] = useState({
    name: '',
    description: '',
    stream_type: 'change_data_capture',
    data_source_id: dataSourceId || '',
    stream_config: {},
    batch_size: 100,
    poll_interval_seconds: 60,
    max_lag_seconds: 300,
  });

  // Mock data
  useEffect(() => {
    const mockStreams: DataStream[] = [
      {
        id: '1',
        name: 'User Activity Stream',
        description: 'Real-time tracking of user activities',
        data_source_id: '1',
        data_source_name: 'Production PostgreSQL',
        stream_type: 'change_data_capture',
        stream_config: {
          table: 'user_activities',
          events: ['INSERT', 'UPDATE'],
        },
        is_active: true,
        is_running: true,
        last_poll_at: new Date(Date.now() - 60000).toISOString(),
        last_data_received_at: new Date(Date.now() - 30000).toISOString(),
        total_messages_processed: 1247,
        avg_processing_time_ms: 145,
        error_count: 3,
        batch_size: 50,
        poll_interval_seconds: 30,
        max_lag_seconds: 60,
        created_at: '2024-01-15T10:00:00Z',
      },
      {
        id: '2',
        name: 'Weather API Stream',
        description: 'Current weather data updates',
        data_source_id: '4',
        data_source_name: 'Weather API',
        stream_type: 'api_webhook',
        stream_config: {
          webhook_url: '/webhooks/weather',
          events: ['temperature_change', 'alert'],
        },
        is_active: true,
        is_running: false,
        last_poll_at: new Date(Date.now() - 300000).toISOString(),
        total_messages_processed: 89,
        avg_processing_time_ms: 234,
        error_count: 1,
        batch_size: 10,
        poll_interval_seconds: 600,
        max_lag_seconds: 300,
        created_at: '2024-01-12T14:20:00Z',
      },
      {
        id: '3',
        name: 'File Upload Monitor',
        description: 'Monitor new file uploads to S3',
        data_source_id: '5',
        data_source_name: 'Data Lake (S3)',
        stream_type: 'file_watch',
        stream_config: {
          bucket: 'uploads',
          prefix: 'incoming/',
          file_types: ['csv', 'json', 'parquet'],
        },
        is_active: false,
        is_running: false,
        last_poll_at: new Date(Date.now() - 1800000).toISOString(),
        total_messages_processed: 23,
        avg_processing_time_ms: 567,
        error_count: 2,
        batch_size: 25,
        poll_interval_seconds: 120,
        max_lag_seconds: 600,
        created_at: '2024-01-08T09:30:00Z',
      },
    ];

    const mockMessages: StreamMessage[] = [
      {
        id: '1',
        stream_id: '1',
        timestamp: new Date(Date.now() - 30000).toISOString(),
        data: { user_id: 123, action: 'login', timestamp: new Date().toISOString() },
        processing_time_ms: 45,
        status: 'success',
      },
      {
        id: '2',
        stream_id: '1',
        timestamp: new Date(Date.now() - 60000).toISOString(),
        data: { user_id: 456, action: 'view_page', page: '/dashboard' },
        processing_time_ms: 67,
        status: 'success',
      },
      {
        id: '3',
        stream_id: '1',
        timestamp: new Date(Date.now() - 120000).toISOString(),
        data: { user_id: 789, action: 'purchase', amount: 99.99 },
        processing_time_ms: 234,
        status: 'error',
      },
    ];

    setStreams(mockStreams);
    setMessages(mockMessages);
  }, [dataSourceId]);

  const startStream = async (streamId: string) => {
    setStreams(prev => prev.map(stream => 
      stream.id === streamId 
        ? { ...stream, is_running: true }
        : stream
    ));
  };

  const stopStream = async (streamId: string) => {
    setStreams(prev => prev.map(stream => 
      stream.id === streamId 
        ? { ...stream, is_running: false }
        : stream
    ));
  };

  const toggleStream = (streamId: string) => {
    const stream = streams.find(s => s.id === streamId);
    if (stream) {
      if (stream.is_running) {
        stopStream(streamId);
      } else {
        startStream(streamId);
      }
    }
  };

  const createStream = () => {
    const stream: DataStream = {
      id: Date.now().toString(),
      name: newStream.name,
      description: newStream.description,
      data_source_id: newStream.data_source_id,
      data_source_name: 'Selected Data Source',
      stream_type: newStream.stream_type,
      stream_config: newStream.stream_config,
      is_active: true,
      is_running: false,
      total_messages_processed: 0,
      avg_processing_time_ms: 0,
      error_count: 0,
      batch_size: newStream.batch_size,
      poll_interval_seconds: newStream.poll_interval_seconds,
      max_lag_seconds: newStream.max_lag_seconds,
      created_at: new Date().toISOString(),
    };

    setStreams(prev => [...prev, stream]);
    setIsCreating(false);
    setNewStream({
      name: '',
      description: '',
      stream_type: 'change_data_capture',
      data_source_id: dataSourceId || '',
      stream_config: {},
      batch_size: 100,
      poll_interval_seconds: 60,
      max_lag_seconds: 300,
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getStreamStatus = (stream: DataStream) => {
    if (!stream.is_active) return { status: 'inactive', color: 'bg-gray-100 text-gray-800', icon: Pause };
    if (!stream.is_running) return { status: 'stopped', color: 'bg-yellow-100 text-yellow-800', icon: Square };
    return { status: 'running', color: 'bg-green-100 text-green-800', icon: Play };
  };

  const filteredMessages = selectedStream 
    ? messages.filter(msg => msg.stream_id === selectedStream)
    : messages;

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Stream Manager</h2>
          <p className="text-muted-foreground">
            Configure and monitor real-time data streams from your data sources
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Stream
        </Button>
      </div>

      {/* Streams Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Streams</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{streams.length}</div>
            <p className="text-xs text-muted-foreground">
              {streams.filter(s => s.is_running).length} running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Processed</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {streams.reduce((acc, stream) => acc + stream.total_messages_processed, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Processing Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(streams.reduce((acc, stream) => acc + stream.avg_processing_time_ms, 0) / streams.length || 0)}ms
            </div>
            <p className="text-xs text-muted-foreground">
              Across all streams
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="streams" className="space-y-4">
        <TabsList>
          <TabsTrigger value="streams">Active Streams</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="create">Create Stream</TabsTrigger>
        </TabsList>

        <TabsContent value="streams" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Streams</CardTitle>
              <CardDescription>
                Manage your real-time data streams
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Stream</TableHead>
                      <TableHead>Data Source</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Messages</TableHead>
                      <TableHead>Processing Time</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {streams.map((stream) => {
                      const status = getStreamStatus(stream);
                      const StatusIcon = status.icon;
                      
                      return (
                        <TableRow key={stream.id}>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{stream.name}</div>
                              <div className="text-sm text-muted-foreground">{stream.description}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{stream.data_source_name}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{stream.stream_type}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={status.color}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {status.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{stream.total_messages_processed.toLocaleString()}</div>
                              {stream.error_count > 0 && (
                                <div className="text-xs text-red-600">
                                  {stream.error_count} errors
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{stream.avg_processing_time_ms}ms</TableCell>
                          <TableCell>
                            {stream.last_data_received_at ? (
                              <div className="text-sm">
                                {formatTimestamp(stream.last_data_received_at)}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">Never</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => toggleStream(stream.id)}
                              >
                                {stream.is_running ? (
                                  <Pause className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4" />
                                )}
                              </Button>
                              <Button variant="outline" size="sm">
                                <Settings className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stream Messages</CardTitle>
              <CardDescription>
                Recent messages from your data streams
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Stream</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Processing Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMessages.map((message) => {
                      const stream = streams.find(s => s.id === message.stream_id);
                      
                      return (
                        <TableRow key={message.id}>
                          <TableCell className="font-mono text-sm">
                            {formatTimestamp(message.timestamp)}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{stream?.name}</div>
                              <Badge variant="outline" className="text-xs">
                                {stream?.stream_type}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs truncate font-mono text-xs bg-muted p-2 rounded">
                              {JSON.stringify(message.data, null, 2)}
                            </div>
                          </TableCell>
                          <TableCell>{message.processing_time_ms}ms</TableCell>
                          <TableCell>
                            {message.status === 'success' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : message.status === 'error' ? (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            ) : (
                              <RefreshCw className="h-4 w-4 text-blue-500" />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Stream</CardTitle>
              <CardDescription>
                Configure a new real-time data stream
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stream_name">Stream Name</Label>
                  <Input
                    id="stream_name"
                    value={newStream.name}
                    onChange={(e) => setNewStream(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="My Data Stream"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stream_type">Stream Type</Label>
                  <Select value={newStream.stream_type} onValueChange={(value) => setNewStream(prev => ({ ...prev, stream_type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STREAM_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div>
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-muted-foreground">{type.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stream_description">Description</Label>
                <Input
                  id="stream_description"
                  value={newStream.description}
                  onChange={(e) => setNewStream(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe this stream..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="batch_size">Batch Size</Label>
                  <Input
                    id="batch_size"
                    type="number"
                    value={newStream.batch_size}
                    onChange={(e) => setNewStream(prev => ({ ...prev, batch_size: parseInt(e.target.value) }))}
                    min="1"
                    max="1000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="poll_interval">Poll Interval (seconds)</Label>
                  <Input
                    id="poll_interval"
                    type="number"
                    value={newStream.poll_interval_seconds}
                    onChange={(e) => setNewStream(prev => ({ ...prev, poll_interval_seconds: parseInt(e.target.value) }))}
                    min="10"
                    max="3600"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_lag">Max Lag (seconds)</Label>
                  <Input
                    id="max_lag"
                    type="number"
                    value={newStream.max_lag_seconds}
                    onChange={(e) => setNewStream(prev => ({ ...prev, max_lag_seconds: parseInt(e.target.value) }))}
                    min="60"
                    max="3600"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Stream Configuration (JSON)</Label>
                <textarea
                  className="w-full h-32 p-3 border rounded-md font-mono text-sm"
                  value={JSON.stringify(newStream.stream_config, null, 2)}
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      setNewStream(prev => ({ ...prev, stream_config: parsed }));
                    } catch (error) {
                      // Invalid JSON, ignore for now
                    }
                  }}
                  placeholder='{"key": "value"}'
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
                <Button onClick={createStream} disabled={!newStream.name}>
                  Create Stream
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}