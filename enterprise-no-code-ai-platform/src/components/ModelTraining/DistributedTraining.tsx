import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Cpu, 
  Server, 
  Network, 
  Zap, 
  Monitor,
  Users,
  HardDrive,
  Wifi,
  WifiOff,
  Play,
  Pause,
  Square,
  Settings,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface DistributedConfig {
  enabled: boolean;
  strategy: 'data_parallel' | 'model_parallel' | 'pipeline_parallel';
  num_gpus: number;
  num_nodes: number;
  node_rank: number;
  master_address: string;
  master_port: number;
  world_size: number;
  backend: 'nccl' | 'gloo' | 'mpi';
  timeout: number;
}

interface NodeInfo {
  node_id: string;
  rank: number;
  address: string;
  gpu_count: number;
  gpu_info: Array<{
    id: number;
    name: string;
    memory: number;
    utilization: number;
    temperature: number;
  }>;
  status: 'online' | 'offline' | 'busy' | 'error';
  last_heartbeat: string;
}

interface DistributedTrainingProps {
  onConfigChange: (config: DistributedConfig) => void;
  currentConfig?: DistributedConfig;
}

const STRATEGY_DESCRIPTIONS = {
  'data_parallel': 'Split batch across multiple GPUs - good for most models',
  'model_parallel': 'Split model across GPUs - for very large models',
  'pipeline_parallel': 'Split model into layers across GPUs - for deep models'
};

const BACKEND_DESCRIPTIONS = {
  'nccl': 'NVIDIA NCCL - optimized for NVIDIA GPUs',
  'gloo': 'Facebook Gloo - CPU and multi-GPU support',
  'mpi': 'MPI - HPC clusters and specialized setups'
};

export const DistributedTraining: React.FC<DistributedTrainingProps> = ({
  onConfigChange,
  currentConfig
}) => {
  const [config, setConfig] = useState<DistributedConfig>({
    enabled: false,
    strategy: 'data_parallel',
    num_gpus: 1,
    num_nodes: 1,
    node_rank: 0,
    master_address: 'localhost',
    master_port: 29500,
    world_size: 1,
    backend: 'nccl',
    timeout: 600,
    ...currentConfig
  });

  const [availableNodes, setAvailableNodes] = useState<NodeInfo[]>([]);
  const [systemInfo, setSystemInfo] = useState({
    total_gpus: 0,
    available_gpus: 0,
    total_memory: 0,
    cluster_status: 'unknown' as 'healthy' | 'degraded' | 'unhealthy'
  });

  const [trainingStatus, setTrainingStatus] = useState<'idle' | 'initializing' | 'training' | 'paused' | 'stopped'>('idle');
  const [selectedTab, setSelectedTab] = useState('configuration');

  // Load system and cluster information
  useEffect(() => {
    loadSystemInfo();
    loadAvailableNodes();
  }, []);

  // Update config when changed
  useEffect(() => {
    onConfigChange(config);
  }, [config, onConfigChange]);

  const loadSystemInfo = async () => {
    try {
      const response = await fetch('/api/training/distributed/system-info');
      if (response.ok) {
        const data = await response.json();
        setSystemInfo(data);
      }
    } catch (error) {
      console.error('Failed to load system info:', error);
    }
  };

  const loadAvailableNodes = async () => {
    try {
      const response = await fetch('/api/training/distributed/nodes');
      if (response.ok) {
        const data = await response.json();
        setAvailableNodes(data.nodes || []);
      }
    } catch (error) {
      console.error('Failed to load nodes:', error);
    }
  };

  const updateConfig = (key: keyof DistributedConfig, value: any) => {
    setConfig(prev => {
      const updated = { ...prev, [key]: value };
      
      // Auto-calculate world_size
      if (key === 'num_gpus' || key === 'num_nodes') {
        updated.world_size = updated.num_gpus * updated.num_nodes;
      }
      
      return updated;
    });
  };

  const startCluster = async () => {
    if (config.num_nodes > 1 && availableNodes.length < config.num_nodes) {
      toast({
        title: "Insufficient nodes",
        description: `Need ${config.num_nodes} nodes, only ${availableNodes.length} available`,
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await fetch('/api/training/distributed/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (!response.ok) throw new Error('Failed to start cluster');
      
      setTrainingStatus('initializing');
      toast({
        title: "Cluster starting",
        description: "Initializing distributed training environment",
      });

    } catch (error) {
      console.error('Start cluster error:', error);
      toast({
        title: "Failed to start cluster",
        description: "Could not initialize distributed training",
        variant: "destructive"
      });
    }
  };

  const stopCluster = async () => {
    try {
      const response = await fetch('/api/training/distributed/stop', {
        method: 'POST'
      });

      if (!response.ok) throw new Error('Failed to stop cluster');
      
      setTrainingStatus('stopped');
      toast({
        title: "Cluster stopped",
        description: "Distributed training environment stopped",
      });

    } catch (error) {
      console.error('Stop cluster error:', error);
      toast({
        title: "Failed to stop cluster",
        description: "Could not stop cluster properly",
        variant: "destructive"
      });
    }
  };

  const testConnectivity = async () => {
    try {
      const response = await fetch('/api/training/distributed/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Connectivity test passed",
          description: `All ${result.nodes_tested} nodes are reachable`,
        });
      } else {
        toast({
          title: "Connectivity test failed",
          description: `Issues detected: ${result.issues.join(', ')}`,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Test connectivity error:', error);
      toast({
        title: "Test failed",
        description: "Could not test cluster connectivity",
        variant: "destructive"
      });
    }
  };

  const getNodeStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'offline': return <WifiOff className="w-4 h-4 text-red-500" />;
      case 'busy': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-100 text-green-800';
      case 'busy': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'offline': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getClusterHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'degraded': return 'text-yellow-600';
      case 'unhealthy': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Network className="w-5 h-5" />
            <span>Distributed Training</span>
            <Badge className={getStatusColor(trainingStatus)}>
              {trainingStatus}
            </Badge>
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="configuration">Configuration</TabsTrigger>
              <TabsTrigger value="cluster">Cluster</TabsTrigger>
              <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
              <TabsTrigger value="troubleshooting">Troubleshooting</TabsTrigger>
            </TabsList>

            <TabsContent value="configuration" className="space-y-4">
              {/* Enable/Disable Distributed Training */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Enable Distributed Training</h4>
                  <p className="text-sm text-gray-600">
                    Scale training across multiple GPUs and nodes
                  </p>
                </div>
                <Switch
                  checked={config.enabled}
                  onCheckedChange={(checked) => updateConfig('enabled', checked)}
                />
              </div>

              {config.enabled && (
                <div className="space-y-6">
                  {/* Strategy Selection */}
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Parallelization Strategy</h4>
                    <Select value={config.strategy} onValueChange={(value: any) => updateConfig('strategy', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(STRATEGY_DESCRIPTIONS).map(([strategy, description]) => (
                          <SelectItem key={strategy} value={strategy}>
                            <div>
                              <div className="font-medium">{strategy.replace('_', ' ').toUpperCase()}</div>
                              <div className="text-xs text-gray-500">{description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Card>

                  {/* Resource Configuration */}
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Resource Configuration</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Number of GPUs</Label>
                        <Input
                          type="number"
                          min="1"
                          max={systemInfo.available_gpus || 1}
                          value={config.num_gpus}
                          onChange={(e) => updateConfig('num_gpus', parseInt(e.target.value))}
                        />
                        <p className="text-xs text-gray-500">
                          Available: {systemInfo.available_gpus} GPUs
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Number of Nodes</Label>
                        <Input
                          type="number"
                          min="1"
                          max="10"
                          value={config.num_nodes}
                          onChange={(e) => updateConfig('num_nodes', parseInt(e.target.value))}
                        />
                        <p className="text-xs text-gray-500">
                          Available: {availableNodes.length} nodes
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Node Rank (this node)</Label>
                        <Input
                          type="number"
                          min="0"
                          max={config.num_nodes - 1}
                          value={config.node_rank}
                          onChange={(e) => updateConfig('node_rank', parseInt(e.target.value))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>World Size</Label>
                        <Input
                          type="number"
                          value={config.world_size}
                          readOnly
                          className="bg-gray-50"
                        />
                        <p className="text-xs text-gray-500">
                          Total processes: GPUs × Nodes
                        </p>
                      </div>
                    </div>
                  </Card>

                  {/* Communication Backend */}
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Communication Backend</h4>
                    
                    <div className="space-y-4">
                      <Select value={config.backend} onValueChange={(value: any) => updateConfig('backend', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(BACKEND_DESCRIPTIONS).map(([backend, description]) => (
                            <SelectItem key={backend} value={backend}>
                              <div>
                                <div className="font-medium">{backend.toUpperCase()}</div>
                                <div className="text-xs text-gray-500">{description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Master Address</Label>
                          <Input
                            type="text"
                            value={config.master_address}
                            onChange={(e) => updateConfig('master_address', e.target.value)}
                            placeholder="localhost or IP address"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Master Port</Label>
                          <Input
                            type="number"
                            min="1024"
                            max="65535"
                            value={config.master_port}
                            onChange={(e) => updateConfig('master_port', parseInt(e.target.value))}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* Performance Settings */}
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Performance Settings</h4>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Timeout (seconds)</Label>
                        <Input
                          type="number"
                          min="60"
                          max="3600"
                          value={config.timeout}
                          onChange={(e) => updateConfig('timeout', parseInt(e.target.value))}
                        />
                        <p className="text-xs text-gray-500">
                          Communication timeout between nodes
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="cluster" className="space-y-4">
              {/* Cluster Status */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium">Cluster Status</h4>
                  <Badge className={`${getClusterHealthColor(systemInfo.cluster_status)} bg-transparent border`}>
                    {systemInfo.cluster_status.toUpperCase()}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {systemInfo.total_gpus}
                    </div>
                    <div className="text-sm text-gray-600">Total GPUs</div>
                  </div>
                  
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {systemInfo.available_gpus}
                    </div>
                    <div className="text-sm text-gray-600">Available GPUs</div>
                  </div>
                  
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {availableNodes.filter(n => n.status === 'online').length}
                    </div>
                    <div className="text-sm text-gray-600">Online Nodes</div>
                  </div>
                </div>
              </Card>

              {/* Available Nodes */}
              <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium">Available Nodes</h4>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" onClick={testConnectivity}>
                      Test Connectivity
                    </Button>
                    <Button size="sm" variant="outline" onClick={loadAvailableNodes}>
                      Refresh
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {availableNodes.length > 0 ? (
                    availableNodes.map((node) => (
                      <div key={node.node_id} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center space-x-3">
                          {getNodeStatusIcon(node.status)}
                          <div>
                            <div className="font-medium">Node {node.rank}</div>
                            <div className="text-sm text-gray-600">{node.address}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <div className="text-sm">
                            <span className="text-gray-600">GPUs:</span>
                            <span className="ml-1 font-medium">{node.gpu_count}</span>
                          </div>
                          
                          <Badge className={getStatusColor(node.status)}>
                            {node.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Server className="w-12 h-12 mx-auto mb-2" />
                      <p>No nodes detected</p>
                      <p className="text-sm">Configure node discovery or add nodes manually</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Cluster Controls */}
              {config.enabled && (
                <Card className="p-4">
                  <h4 className="font-medium mb-3">Cluster Controls</h4>
                  
                  <div className="flex space-x-3">
                    <Button 
                      onClick={startCluster}
                      disabled={trainingStatus !== 'idle' && trainingStatus !== 'stopped'}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Cluster
                    </Button>
                    
                    <Button 
                      variant="outline"
                      onClick={stopCluster}
                      disabled={trainingStatus === 'idle'}
                    >
                      <Square className="w-4 h-4 mr-2" />
                      Stop Cluster
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="monitoring" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <Monitor className="w-4 h-4" />
                    <span>GPU Utilization</span>
                  </h4>
                  
                  <div className="space-y-3">
                    {availableNodes.slice(0, 4).map((node) => (
                      <div key={node.node_id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Node {node.rank}</span>
                          <span>{node.gpu_info.reduce((avg, gpu) => avg + gpu.utilization, 0) / node.gpu_info.length}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded">
                          <div 
                            className="h-full bg-blue-500 rounded"
                            style={{ 
                              width: `${node.gpu_info.reduce((avg, gpu) => avg + gpu.utilization, 0) / node.gpu_info.length}%` 
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center space-x-2">
                    <HardDrive className="w-4 h-4" />
                    <span>Memory Usage</span>
                  </h4>
                  
                  <div className="space-y-3">
                    {availableNodes.slice(0, 4).map((node) => (
                      <div key={node.node_id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Node {node.rank}</span>
                          <span>{node.gpu_info.reduce((avg, gpu) => avg + gpu.utilization, 0) / node.gpu_info.length}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded">
                          <div 
                            className="h-full bg-green-500 rounded"
                            style={{ 
                              width: `${node.gpu_info.reduce((avg, gpu) => avg + gpu.utilization, 0) / node.gpu_info.length}%` 
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="troubleshooting" className="space-y-4">
              <Card className="p-4">
                <h4 className="font-medium mb-3 flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Common Issues</span>
                </h4>
                
                <div className="space-y-4">
                  <div className="p-3 border rounded">
                    <h5 className="font-medium text-yellow-600 mb-2">NCCL Errors</h5>
                    <p className="text-sm text-gray-600 mb-2">
                      Often related to GPU communication. Try switching to Gloo backend for CPU-based training.
                    </p>
                    <Button size="sm" variant="outline" onClick={() => updateConfig('backend', 'gloo')}>
                      Switch to Gloo
                    </Button>
                  </div>
                  
                  <div className="p-3 border rounded">
                    <h5 className="font-medium text-red-600 mb-2">Connection Timeouts</h5>
                    <p className="text-sm text-gray-600 mb-2">
                      Nodes can't communicate. Check firewall settings and network connectivity.
                    </p>
                    <Button size="sm" variant="outline" onClick={testConnectivity}>
                      Test Connectivity
                    </Button>
                  </div>
                  
                  <div className="p-3 border rounded">
                    <h5 className="font-medium text-blue-600 mb-2">Memory Issues</h5>
                    <p className="text-sm text-gray-600 mb-2">
                      Reduce batch size or use gradient checkpointing for memory optimization.
                    </p>
                    <Button size="sm" variant="outline">
                      Optimize Memory
                    </Button>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};