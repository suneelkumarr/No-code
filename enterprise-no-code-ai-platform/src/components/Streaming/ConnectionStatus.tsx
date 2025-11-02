import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Wifi, 
  WifiOff, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  RefreshCw,
  Network
} from 'lucide-react';

interface Connection {
  id: string;
  type: 'websocket' | 'sse' | 'mqtt';
  status: 'connected' | 'connecting' | 'disconnected' | 'error';
  endpoint: string;
  lastActivity: string;
  messageCount: number;
  errorCount: number;
  latency: number;
}

interface ServerStatus {
  overall: 'healthy' | 'degraded' | 'down';
  components: {
    streaming_service: boolean;
    websocket_server: boolean;
    redis_connection: boolean;
    database_connection: boolean;
    message_queues: boolean;
  };
  uptime: number;
  lastHealthCheck: string;
}

export const ConnectionStatus: React.FC = () => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    fetchConnectionStatus();
    fetchServerStatus();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      fetchConnectionStatus();
      fetchServerStatus();
      setLastUpdate(new Date());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchConnectionStatus = async () => {
    try {
      const response = await fetch('/api/streaming/connections');
      const data = await response.json();
      setConnections(data);
    } catch (error) {
      console.error('Failed to fetch connection status:', error);
    }
  };

  const fetchServerStatus = async () => {
    try {
      const response = await fetch('/api/streaming/server-status');
      const data = await response.json();
      setServerStatus(data);
    } catch (error) {
      console.error('Failed to fetch server status:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchConnectionStatus(), fetchServerStatus()]);
    setLastUpdate(new Date());
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleReconnect = async (connectionId: string) => {
    try {
      await fetch(`/api/streaming/connections/${connectionId}/reconnect`, {
        method: 'POST'
      });
      await fetchConnectionStatus();
    } catch (error) {
      console.error('Failed to reconnect:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'connecting':
        return <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />;
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-gray-600" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'text-green-600';
      case 'connecting':
        return 'text-yellow-600';
      case 'disconnected':
        return 'text-gray-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getProtocolIcon = (type: string) => {
    switch (type) {
      case 'websocket':
        return <Wifi className="h-4 w-4" />;
      case 'sse':
        return <Network className="h-4 w-4" />;
      case 'mqtt':
        return <Activity className="h-4 w-4" />;
      default:
        return <Wifi className="h-4 w-4" />;
    }
  };

  const getOverallStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'degraded':
        return 'text-yellow-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getComponentStatusColor = (status: boolean) => {
    return status ? 'text-green-600' : 'text-red-600';
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const connectedCount = connections.filter(c => c.status === 'connected').length;
  const totalConnections = connections.length;
  const activeConnections = connections.filter(c => 
    c.status === 'connected' || c.status === 'connecting'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Connection Status</h2>
          <p className="text-muted-foreground">
            Monitor streaming connections and server health
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-muted-foreground">
            Last update: {lastUpdate.toLocaleTimeString()}
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Server Status Overview */}
      {serverStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Server Status</span>
              <Badge 
                variant={serverStatus.overall === 'healthy' ? 'default' : 
                        serverStatus.overall === 'degraded' ? 'secondary' : 'destructive'}
                className={getOverallStatusColor(serverStatus.overall)}
              >
                {serverStatus.overall.toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription>
              Uptime: {formatUptime(serverStatus.uptime)} • 
              Last check: {new Date(serverStatus.lastHealthCheck).toLocaleString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(serverStatus.components).map(([component, isHealthy]) => (
                <div key={component} className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <div className={`w-2 h-2 rounded-full ${isHealthy ? 'bg-green-600' : 'bg-red-600'}`} />
                    <span className="text-sm font-medium capitalize">
                      {component.replace('_', ' ')}
                    </span>
                  </div>
                  <div className={`text-xs ${getComponentStatusColor(isHealthy)}`}>
                    {isHealthy ? 'Online' : 'Offline'}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Connection Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Connection Summary</CardTitle>
          <CardDescription>
            Overview of all streaming connections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{connectedCount}</div>
              <div className="text-sm text-muted-foreground">Connected</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">
                {totalConnections - connectedCount}
              </div>
              <div className="text-sm text-muted-foreground">Disconnected</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{activeConnections}</div>
              <div className="text-sm text-muted-foreground">Active</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600">{totalConnections}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Individual Connections */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Active Connections</h3>
        {connections.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <WifiOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No connections found</p>
              <p className="text-sm text-muted-foreground">
                Start streaming services to see connection status
              </p>
            </CardContent>
          </Card>
        ) : (
          connections.map((connection) => (
            <Card key={connection.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getProtocolIcon(connection.type)}
                    <div>
                      <h4 className="font-medium capitalize">{connection.type} Connection</h4>
                      <p className="text-sm text-muted-foreground">
                        {connection.endpoint}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className={`flex items-center space-x-1 ${getStatusColor(connection.status)}`}>
                      {getStatusIcon(connection.status)}
                      <span className="text-sm font-medium capitalize">
                        {connection.status}
                      </span>
                    </div>
                    
                    {connection.status === 'disconnected' || connection.status === 'error' ? (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleReconnect(connection.id)}
                      >
                        Reconnect
                      </Button>
                    ) : null}
                  </div>
                </div>
                
                <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t">
                  <div className="text-center">
                    <div className="text-lg font-semibold">{connection.messageCount}</div>
                    <div className="text-xs text-muted-foreground">Messages</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold text-red-600">{connection.errorCount}</div>
                    <div className="text-xs text-muted-foreground">Errors</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">{connection.latency}ms</div>
                    <div className="text-xs text-muted-foreground">Latency</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">
                      {new Date(connection.lastActivity).toLocaleTimeString()}
                    </div>
                    <div className="text-xs text-muted-foreground">Last Activity</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ConnectionStatus;