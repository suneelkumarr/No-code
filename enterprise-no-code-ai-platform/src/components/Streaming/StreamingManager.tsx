import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  Settings, 
  Network,
  Database,
  Wifi,
  Webhook
} from 'lucide-react';

interface StreamingConfig {
  id: string;
  name: string;
  description: string;
  protocol_type: 'websocket' | 'sse' | 'http-stream' | 'mqtt';
  source_type: 'database' | 'api' | 'file' | 'redis' | 'kafka' | 'iot-device';
  source_config: any;
  destination_type: 'web' | 'mobile' | 'api' | 'webhook';
  destination_config: any;
  filters: any[];
  transformations: any[];
  is_active: boolean;
  created_at: string;
}

interface StreamingSubscription {
  id: string;
  subscription_name: string;
  stream_config_id: string;
  consumer_id: string;
  consumer_type: 'web' | 'mobile' | 'api' | 'iot-device';
  delivery_guarantee: 'at-most-once' | 'at-least-once' | 'exactly-once';
  is_active: boolean;
  created_at: string;
}

interface NewStreamingConfig {
  name: string;
  description: string;
  protocol_type: string;
  source_type: string;
  source_config: string;
  destination_type: string;
  destination_config: string;
}

export const StreamingManager: React.FC = () => {
  const [configs, setConfigs] = useState<StreamingConfig[]>([]);
  const [subscriptions, setSubscriptions] = useState<StreamingSubscription[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<StreamingConfig | null>(null);
  const [newConfig, setNewConfig] = useState<NewStreamingConfig>({
    name: '',
    description: '',
    protocol_type: 'websocket',
    source_type: 'database',
    source_config: '{}',
    destination_type: 'web',
    destination_config: '{}'
  });

  useEffect(() => {
    fetchConfigs();
    fetchSubscriptions();
  }, []);

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/streaming/configs');
      const data = await response.json();
      setConfigs(data);
    } catch (error) {
      console.error('Failed to fetch streaming configs:', error);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/streaming/subscriptions');
      const data = await response.json();
      setSubscriptions(data);
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
    }
  };

  const handleCreateConfig = async () => {
    try {
      const configData = {
        ...newConfig,
        source_config: JSON.parse(newConfig.source_config),
        destination_config: JSON.parse(newConfig.destination_config),
        filters: [],
        transformations: [],
        is_active: true
      };

      const response = await fetch('/api/streaming/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configData)
      });

      if (response.ok) {
        await fetchConfigs();
        setIsCreateDialogOpen(false);
        setNewConfig({
          name: '',
          description: '',
          protocol_type: 'websocket',
          source_type: 'database',
          source_config: '{}',
          destination_type: 'web',
          destination_config: '{}'
        });
      }
    } catch (error) {
      console.error('Failed to create config:', error);
    }
  };

  const handleToggleConfig = async (configId: string, isActive: boolean) => {
    try {
      await fetch(`/api/streaming/configs/${configId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive })
      });
      await fetchConfigs();
    } catch (error) {
      console.error('Failed to toggle config:', error);
    }
  };

  const handleDeleteConfig = async (configId: string) => {
    try {
      await fetch(`/api/streaming/configs/${configId}`, {
        method: 'DELETE'
      });
      await fetchConfigs();
    } catch (error) {
      console.error('Failed to delete config:', error);
    }
  };

  const getProtocolIcon = (protocol: string) => {
    switch (protocol) {
      case 'websocket':
        return <Wifi className="h-4 w-4" />;
      case 'sse':
        return <Network className="h-4 w-4" />;
      case 'http-stream':
        return <Webhook className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getSourceTypeColor = (sourceType: string) => {
    const colors = {
      'database': 'bg-blue-100 text-blue-800',
      'api': 'bg-green-100 text-green-800',
      'file': 'bg-gray-100 text-gray-800',
      'redis': 'bg-red-100 text-red-800',
      'kafka': 'bg-purple-100 text-purple-800',
      'iot-device': 'bg-orange-100 text-orange-800'
    };
    return colors[sourceType as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Streaming Manager</h2>
          <p className="text-muted-foreground">
            Create and manage streaming configurations and subscriptions
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Streaming Configuration</DialogTitle>
              <DialogDescription>
                Configure a new real-time data streaming pipeline
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={newConfig.name}
                  onChange={(e) => setNewConfig({...newConfig, name: e.target.value})}
                  placeholder="Enter configuration name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="protocol">Protocol Type</Label>
                <Select 
                  value={newConfig.protocol_type}
                  onValueChange={(value) => setNewConfig({...newConfig, protocol_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="websocket">WebSocket</SelectItem>
                    <SelectItem value="sse">Server-Sent Events</SelectItem>
                    <SelectItem value="http-stream">HTTP Streaming</SelectItem>
                    <SelectItem value="mqtt">MQTT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="source_type">Source Type</Label>
                <Select 
                  value={newConfig.source_type}
                  onValueChange={(value) => setNewConfig({...newConfig, source_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="file">File</SelectItem>
                    <SelectItem value="redis">Redis</SelectItem>
                    <SelectItem value="kafka">Kafka</SelectItem>
                    <SelectItem value="iot-device">IoT Device</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="destination_type">Destination Type</Label>
                <Select 
                  value={newConfig.destination_type}
                  onValueChange={(value) => setNewConfig({...newConfig, destination_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web">Web</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="api">API</SelectItem>
                    <SelectItem value="webhook">Webhook</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newConfig.description}
                  onChange={(e) => setNewConfig({...newConfig, description: e.target.value})}
                  placeholder="Describe the streaming configuration"
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="source_config">Source Configuration (JSON)</Label>
                <Textarea
                  id="source_config"
                  value={newConfig.source_config}
                  onChange={(e) => setNewConfig({...newConfig, source_config: e.target.value})}
                  placeholder='{"table": "data", "polling_interval": "1s"}'
                  rows={3}
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="destination_config">Destination Configuration (JSON)</Label>
                <Textarea
                  id="destination_config"
                  value={newConfig.destination_config}
                  onChange={(e) => setNewConfig({...newConfig, destination_config: e.target.value})}
                  placeholder='{"channels": ["data"], "compression": true}'
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateConfig}>
                Create Configuration
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="configs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="configs">Streaming Configurations</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
        </TabsList>

        <TabsContent value="configs" className="space-y-4">
          <div className="grid gap-4">
            {configs.map((config) => (
              <Card key={config.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getProtocolIcon(config.protocol_type)}
                      <div>
                        <CardTitle className="text-lg">{config.name}</CardTitle>
                        <CardDescription>{config.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={config.is_active ? "default" : "secondary"}>
                        {config.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleConfig(config.id, config.is_active)}
                      >
                        {config.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteConfig(config.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Protocol</Label>
                      <p className="font-medium">{config.protocol_type}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Source Type</Label>
                      <div className="mt-1">
                        <Badge className={getSourceTypeColor(config.source_type)}>
                          {config.source_type}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Destination</Label>
                      <p className="font-medium">{config.destination_type}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Created</Label>
                      <p className="font-medium">
                        {new Date(config.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="subscriptions" className="space-y-4">
          <div className="grid gap-4">
            {subscriptions.map((subscription) => (
              <Card key={subscription.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{subscription.subscription_name}</CardTitle>
                      <CardDescription>
                        Consumer: {subscription.consumer_id} ({subscription.consumer_type})
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={subscription.is_active ? "default" : "secondary"}>
                        {subscription.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">
                        {subscription.delivery_guarantee}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Stream Config</Label>
                      <p className="font-medium">{subscription.stream_config_id}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Consumer Type</Label>
                      <p className="font-medium">{subscription.consumer_type}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Created</Label>
                      <p className="font-medium">
                        {new Date(subscription.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};