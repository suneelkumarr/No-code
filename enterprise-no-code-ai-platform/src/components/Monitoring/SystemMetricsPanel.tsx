// System Metrics Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Cpu, HardDrive, MemoryStick, Network, Server, Activity } from 'lucide-react';

interface SystemMetricsData {
  timestamp: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkIn: number;
  networkOut: number;
  loadAverage: number[];
  uptime: number;
  processCount: number;
}

interface SystemMetricsPanelProps {
  timeRange: string;
  detailed?: boolean;
}

const SystemMetricsPanel: React.FC<SystemMetricsPanelProps> = ({ timeRange, detailed = false }) => {
  const [metrics, setMetrics] = useState<SystemMetricsData[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<SystemMetricsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [hosts, setHosts] = useState<string[]>([]);
  const [selectedHost, setSelectedHost] = useState<string>('all');

  useEffect(() => {
    fetchSystemMetrics();
    const interval = setInterval(fetchSystemMetrics, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [timeRange, selectedHost]);

  const fetchSystemMetrics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/system-metrics?timeRange=${timeRange}&host=${selectedHost}`);
      const data = await response.json();
      
      setMetrics(data.historical || []);
      setCurrentMetrics(data.current || null);
      setHosts(data.hosts || ['server-01', 'server-02', 'server-03']);
    } catch (error) {
      console.error('Error fetching system metrics:', error);
      // Mock data for demonstration
      setMetrics(generateMockData());
      setCurrentMetrics(generateMockCurrentMetrics());
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (): SystemMetricsData[] => {
    const data: SystemMetricsData[] = [];
    const now = Date.now();
    
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000).toISOString();
      data.push({
        timestamp,
        cpuUsage: 20 + Math.random() * 60,
        memoryUsage: 40 + Math.random() * 40,
        diskUsage: 30 + Math.random() * 40,
        networkIn: Math.random() * 200,
        networkOut: Math.random() * 150,
        loadAverage: [Math.random() * 2, Math.random() * 3, Math.random() * 4],
        uptime: 86400 + Math.random() * 86400,
        processCount: 100 + Math.floor(Math.random() * 50)
      });
    }
    
    return data;
  };

  const generateMockCurrentMetrics = (): SystemMetricsData => ({
    timestamp: new Date().toISOString(),
    cpuUsage: 45 + Math.random() * 30,
    memoryUsage: 60 + Math.random() * 20,
    diskUsage: 50 + Math.random() * 30,
    networkIn: Math.random() * 150,
    networkOut: Math.random() * 100,
    loadAverage: [1.2, 1.5, 1.8],
    uptime: 172800,
    processCount: 125
  });

  const getUsageColor = (usage: number): string => {
    if (usage < 50) return 'text-green-600';
    if (usage < 80) return 'text-yellow-600';
    if (usage < 95) return 'text-orange-600';
    return 'text-red-600';
  };

  const getUsageBarColor = (usage: number): string => {
    if (usage < 50) return 'bg-green-500';
    if (usage < 80) return 'bg-yellow-500';
    if (usage < 95) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number): string => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>System Metrics</CardTitle>
          <CardDescription>Loading system performance data...</CardDescription>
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
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                System Metrics
              </CardTitle>
              <CardDescription>
                Real-time system performance across all hosts
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {hosts.length > 1 && (
                <select 
                  value={selectedHost} 
                  onChange={(e) => setSelectedHost(e.target.value)}
                  className="text-sm border rounded px-2 py-1"
                >
                  <option value="all">All Hosts</option>
                  {hosts.map(host => (
                    <option key={host} value={host}>{host}</option>
                  ))}
                </select>
              )}
              <Badge variant="outline" className="text-green-600">
                Live
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentMetrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* CPU Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4" />
                    <span className="text-sm font-medium">CPU</span>
                  </div>
                  <span className={`text-sm font-bold ${getUsageColor(currentMetrics.cpuUsage)}`}>
                    {currentMetrics.cpuUsage.toFixed(1)}%
                  </span>
                </div>
                <Progress 
                  value={currentMetrics.cpuUsage} 
                  className="h-2"
                />
                <div className="text-xs text-gray-500">
                  Load: {currentMetrics.loadAverage.map(l => l.toFixed(1)).join(', ')}
                </div>
              </div>

              {/* Memory Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MemoryStick className="h-4 w-4" />
                    <span className="text-sm font-medium">Memory</span>
                  </div>
                  <span className={`text-sm font-bold ${getUsageColor(currentMetrics.memoryUsage)}`}>
                    {currentMetrics.memoryUsage.toFixed(1)}%
                  </span>
                </div>
                <Progress 
                  value={currentMetrics.memoryUsage} 
                  className="h-2"
                />
                <div className="text-xs text-gray-500">
                  {currentMetrics.processCount} processes
                </div>
              </div>

              {/* Disk Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4" />
                    <span className="text-sm font-medium">Disk</span>
                  </div>
                  <span className={`text-sm font-bold ${getUsageColor(currentMetrics.diskUsage)}`}>
                    {currentMetrics.diskUsage.toFixed(1)}%
                  </span>
                </div>
                <Progress 
                  value={currentMetrics.diskUsage} 
                  className="h-2"
                />
                <div className="text-xs text-gray-500">
                  Used: {formatBytes(1024 * 1024 * 1024 * (currentMetrics.diskUsage / 100))}
                </div>
              </div>

              {/* Network Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4" />
                    <span className="text-sm font-medium">Network</span>
                  </div>
                  <span className="text-sm font-bold text-blue-600">
                    {(currentMetrics.networkIn + currentMetrics.networkOut).toFixed(1)} MB/s
                  </span>
                </div>
                <div className="flex space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${Math.min(currentMetrics.networkIn / 2, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  ↑{currentMetrics.networkOut.toFixed(1)} ↓{currentMetrics.networkIn.toFixed(1)}
                </div>
              </div>
            </div>
          )}

          {detailed && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* CPU Usage Chart */}
              <div className="h-64">
                <h4 className="text-sm font-medium mb-2">CPU Usage Over Time</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [`${value.toFixed(1)}%`, 'CPU Usage']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="cpuUsage" 
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Memory Usage Chart */}
              <div className="h-64">
                <h4 className="text-sm font-medium mb-2">Memory Usage Over Time</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [`${value.toFixed(1)}%`, 'Memory Usage']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="memoryUsage" 
                      stroke="#10b981" 
                      fill="#10b981" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Network Traffic Chart */}
              <div className="h-64 lg:col-span-2">
                <h4 className="text-sm font-medium mb-2">Network Traffic</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any, name: string) => [
                        `${value.toFixed(1)} MB/s`, 
                        name === 'networkIn' ? 'Download' : 'Upload'
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="networkIn" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="networkIn"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="networkOut" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      name="networkOut"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Information */}
      {detailed && currentMetrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Uptime:</span>
                <div className="text-gray-600">{formatUptime(currentMetrics.uptime)}</div>
              </div>
              <div>
                <span className="font-medium">Processes:</span>
                <div className="text-gray-600">{currentMetrics.processCount}</div>
              </div>
              <div>
                <span className="font-medium">Load Average:</span>
                <div className="text-gray-600">
                  {currentMetrics.loadAverage.map(l => l.toFixed(2)).join(', ')}
                </div>
              </div>
              <div>
                <span className="font-medium">Host:</span>
                <div className="text-gray-600">{selectedHost}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SystemMetricsPanel;