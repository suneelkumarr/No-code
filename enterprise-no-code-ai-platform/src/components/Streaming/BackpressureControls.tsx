import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Settings, 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  Zap,
  Database,
  RefreshCw,
  CheckCircle
} from 'lucide-react';

interface BackpressureConfig {
  id: string;
  name: string;
  max_buffer_size: number;
  flush_interval: number;
  drop_strategy: 'drop-oldest' | 'drop-newest' | 'throttle';
  recovery_timeout: number;
  enable_backpressure: boolean;
  threshold_percentage: number;
  is_active: boolean;
  created_at: string;
}

interface BackpressureMetrics {
  active_configurations: number;
  total_buffer_events: number;
  average_buffer_size: number;
  drop_events: number;
  throttling_events: number;
  recovery_events: number;
  system_load: number;
}

interface BufferStatus {
  subscription_id: string;
  buffer_size: number;
  max_size: number;
  fill_percentage: number;
  last_activity: string;
  is_throttling: boolean;
}

export const BackpressureControls: React.FC = () => {
  const [configs, setConfigs] = useState<BackpressureConfig[]>([]);
  const [metrics, setMetrics] = useState<BackpressureMetrics | null>(null);
  const [bufferStatuses, setBufferStatuses] = useState<BufferStatus[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<BackpressureConfig | null>(null);

  useEffect(() => {
    fetchConfigs();
    fetchMetrics();
    fetchBufferStatuses();
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      fetchMetrics();
      fetchBufferStatuses();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/streaming/backpressure/configs');
      const data = await response.json();
      setConfigs(data);
    } catch (error) {
      console.error('Failed to fetch backpressure configs:', error);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/streaming/backpressure/metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch backpressure metrics:', error);
    }
  };

  const fetchBufferStatuses = async () => {
    try {
      const response = await fetch('/api/streaming/backpressure/buffer-status');
      const data = await response.json();
      setBufferStatuses(data);
    } catch (error) {
      console.error('Failed to fetch buffer statuses:', error);
    }
  };

  const handleConfigUpdate = async (configId: string, updates: Partial<BackpressureConfig>) => {
    setIsLoading(true);
    try {
      await fetch(`/api/streaming/backpressure/configs/${configId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      await fetchConfigs();
      await fetchMetrics();
    } catch (error) {
      console.error('Failed to update config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateConfig = async () => {
    const newConfig = {
      name: `Backpressure Config ${configs.length + 1}`,
      max_buffer_size: 1000,
      flush_interval: 100,
      drop_strategy: 'drop-oldest' as const,
      recovery_timeout: 5000,
      enable_backpressure: true,
      threshold_percentage: 80,
      is_active: true
    };

    setIsLoading(true);
    try {
      await fetch('/api/streaming/backpressure/configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      });
      await fetchConfigs();
    } catch (error) {
      console.error('Failed to create config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleConfig = async (configId: string, isActive: boolean) => {
    await handleConfigUpdate(configId, { is_active: !isActive });
  };

  const getDropStrategyColor = (strategy: string) => {
    switch (strategy) {
      case 'drop-oldest':
        return 'bg-blue-100 text-blue-800';
      case 'drop-newest':
        return 'bg-orange-100 text-orange-800';
      case 'throttle':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getBufferStatusColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getLoadStatus = (load: number) => {
    if (load >= 90) return { status: 'Critical', color: 'text-red-600' };
    if (load >= 75) return { status: 'High', color: 'text-yellow-600' };
    if (load >= 50) return { status: 'Medium', color: 'text-blue-600' };
    return { status: 'Low', color: 'text-green-600' };
  };

  const formatInterval = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const activeConfigs = configs.filter(c => c.is_active);
  const totalBufferEvents = metrics?.total_buffer_events || 0;
  const loadStatus = metrics ? getLoadStatus(metrics.system_load) : { status: 'Unknown', color: 'text-gray-600' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Backpressure Controls</h2>
          <p className="text-muted-foreground">
            Manage flow control and buffer management for streaming systems
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={async () => {
              await Promise.all([fetchConfigs(), fetchMetrics(), fetchBufferStatuses()]);
            }}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={handleCreateConfig} disabled={isLoading}>
            <Settings className="h-4 w-4 mr-2" />
            Create Config
          </Button>
        </div>
      </div>

      {/* System Overview */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Configs</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.active_configurations}</div>
              <p className="text-xs text-muted-foreground">
                {configs.length} total configurations
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Load</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${loadStatus.color}`}>
                {metrics.system_load.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground">
                {loadStatus.status} load
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Buffer Events</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBufferEvents.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Avg: {metrics.average_buffer_size.toFixed(0)} items
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Drop/Throttle Events</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {(metrics.drop_events + metrics.throttling_events).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Recovery: {metrics.recovery_events}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="configs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="configs">Configurations</TabsTrigger>
          <TabsTrigger value="buffers">Buffer Status</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="configs" className="space-y-4">
          <div className="grid gap-4">
            {configs.map((config) => (
              <Card key={config.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Settings className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{config.name}</CardTitle>
                        <CardDescription>
                          Created: {new Date(config.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={config.is_active ? "default" : "secondary"}>
                        {config.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Switch
                        checked={config.is_active}
                        onCheckedChange={() => handleToggleConfig(config.id, config.is_active)}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Max Buffer Size</Label>
                      <div className="text-lg font-bold">{config.max_buffer_size.toLocaleString()}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Flush Interval</Label>
                      <div className="text-lg font-bold">{formatInterval(config.flush_interval)}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Drop Strategy</Label>
                      <div>
                        <Badge className={getDropStrategyColor(config.drop_strategy)} variant="secondary">
                          {config.drop_strategy.replace('-', ' ')}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Recovery Timeout</Label>
                      <div className="text-lg font-bold">{formatInterval(config.recovery_timeout)}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Threshold</Label>
                      <div className="flex items-center space-x-2">
                        <Slider
                          value={[config.threshold_percentage]}
                          max={100}
                          step={5}
                          className="flex-1"
                          disabled
                        />
                        <span className="text-sm font-medium">{config.threshold_percentage}%</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Label className="text-xs text-muted-foreground">Backpressure Enabled</Label>
                      <CheckCircle className={`h-4 w-4 ${config.enable_backpressure ? 'text-green-600' : 'text-gray-400'}`} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedConfig(config)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Edit Configuration
                    </Button>
                    <div className="text-xs text-muted-foreground">
                      Last updated: {new Date(config.created_at).toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="buffers" className="space-y-4">
          <div className="space-y-4">
            {bufferStatuses.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No active buffer status</p>
                  <p className="text-sm text-muted-foreground">
                    Buffer status will appear when streaming is active
                  </p>
                </CardContent>
              </Card>
            ) : (
              bufferStatuses.map((status) => (
                <Card key={status.subscription_id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-medium">Subscription: {status.subscription_id}</h4>
                        <p className="text-sm text-muted-foreground">
                          Last activity: {new Date(status.last_activity).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {status.is_throttling && (
                          <Badge variant="destructive">
                            <Zap className="h-3 w-3 mr-1" />
                            Throttling
                          </Badge>
                        )}
                        <Badge variant={status.fill_percentage >= 90 ? "destructive" : 
                                       status.fill_percentage >= 75 ? "secondary" : "default"}>
                          {status.fill_percentage.toFixed(1)}% Full
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Buffer Usage</span>
                        <span className={getBufferStatusColor(status.fill_percentage)}>
                          {status.buffer_size.toLocaleString()} / {status.max_size.toLocaleString()}
                        </span>
                      </div>
                      <Progress 
                        value={status.fill_percentage} 
                        className="h-3"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          {metrics && (
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Monitoring</CardTitle>
                  <CardDescription>
                    Real-time backpressure performance metrics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{metrics.total_buffer_events.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Total Events</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{metrics.drop_events.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Drop Events</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{metrics.throttling_events.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Throttle Events</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{metrics.recovery_events.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Recovery Events</div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">System Load</Label>
                        <span className={`text-sm font-bold ${loadStatus.color}`}>
                          {metrics.system_load.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={metrics.system_load} className="h-4" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">Average Buffer Size</Label>
                        <span className="text-sm font-bold">
                          {metrics.average_buffer_size.toFixed(0)} items
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Configuration Edit Dialog */}
      {selectedConfig && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader>
              <CardTitle>Edit Backpressure Configuration</CardTitle>
              <CardDescription>
                Adjust backpressure settings for {selectedConfig.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="max_buffer_size">Max Buffer Size</Label>
                  <Input
                    id="max_buffer_size"
                    type="number"
                    value={selectedConfig.max_buffer_size}
                    onChange={(e) => setSelectedConfig({
                      ...selectedConfig,
                      max_buffer_size: parseInt(e.target.value) || 1000
                    })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="flush_interval">Flush Interval (ms)</Label>
                  <Input
                    id="flush_interval"
                    type="number"
                    value={selectedConfig.flush_interval}
                    onChange={(e) => setSelectedConfig({
                      ...selectedConfig,
                      flush_interval: parseInt(e.target.value) || 100
                    })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recovery_timeout">Recovery Timeout (ms)</Label>
                  <Input
                    id="recovery_timeout"
                    type="number"
                    value={selectedConfig.recovery_timeout}
                    onChange={(e) => setSelectedConfig({
                      ...selectedConfig,
                      recovery_timeout: parseInt(e.target.value) || 5000
                    })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="drop_strategy">Drop Strategy</Label>
                  <Select
                    value={selectedConfig.drop_strategy}
                    onValueChange={(value: any) => setSelectedConfig({
                      ...selectedConfig,
                      drop_strategy: value
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="drop-oldest">Drop Oldest</SelectItem>
                      <SelectItem value="drop-newest">Drop Newest</SelectItem>
                      <SelectItem value="throttle">Throttle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="threshold_percentage">Threshold Percentage</Label>
                <div className="flex items-center space-x-4">
                  <Slider
                    value={[selectedConfig.threshold_percentage]}
                    onValueChange={(value) => setSelectedConfig({
                      ...selectedConfig,
                      threshold_percentage: value[0]
                    })}
                    max={100}
                    step={5}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium w-12">
                    {selectedConfig.threshold_percentage}%
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={selectedConfig.enable_backpressure}
                  onCheckedChange={(checked) => setSelectedConfig({
                    ...selectedConfig,
                    enable_backpressure: checked
                  })}
                />
                <Label>Enable Backpressure Control</Label>
              </div>
            </CardContent>
            <div className="flex items-center justify-end space-x-2 p-6 border-t">
              <Button variant="outline" onClick={() => setSelectedConfig(null)}>
                Cancel
              </Button>
              <Button 
                onClick={async () => {
                  await handleConfigUpdate(selectedConfig.id, selectedConfig);
                  setSelectedConfig(null);
                }}
                disabled={isLoading}
              >
                Save Changes
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BackpressureControls;