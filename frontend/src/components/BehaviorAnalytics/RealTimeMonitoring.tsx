import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Activity,
  Users,
  AlertTriangle,
  Zap,
  TrendingUp,
  Monitor,
  RefreshCw,
} from 'lucide-react';

interface RealTimeMonitoringProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

interface RealtimeMetric {
  name: string;
  value: number;
  change: number;
  status: 'normal' | 'warning' | 'critical';
}

const RealTimeMonitoring: React.FC<RealTimeMonitoringProps> = ({
  enabled,
  onToggle,
}) => {
  const [metrics, setMetrics] = useState<RealtimeMetric[]>([]);
  const [activeUsers, setActiveUsers] = useState(0);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!enabled) return;

    // Simulate real-time updates
    const interval = setInterval(() => {
      // Update metrics
      setMetrics([
        {
          name: 'Active Sessions',
          value: Math.floor(Math.random() * 50) + 100,
          change: Math.random() * 10 - 5,
          status: 'normal'
        },
        {
          name: 'Page Views/min',
          value: Math.floor(Math.random() * 200) + 500,
          change: Math.random() * 20 - 10,
          status: 'normal'
        },
        {
          name: 'Conversion Rate',
          value: Math.random() * 5 + 15,
          change: Math.random() * 2 - 1,
          status: 'normal'
        },
        {
          name: 'Error Rate',
          value: Math.random() * 2 + 0.5,
          change: Math.random() * 1 - 0.5,
          status: Math.random() > 0.8 ? 'warning' : 'normal'
        }
      ]);

      setActiveUsers(Math.floor(Math.random() * 25) + 50);
    }, 2000);

    return () => clearInterval(interval);
  }, [enabled]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'critical': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-time Monitoring
              </CardTitle>
              <CardDescription>
                Live user behavior monitoring and alerts
              </CardDescription>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="text-gray-500">Active Users: </span>
                <span className="font-bold text-green-600">{activeUsers}</span>
              </div>
              <Button
                variant={enabled ? "default" : "outline"}
                onClick={() => onToggle(!enabled)}
                className="flex items-center gap-2"
              >
                {enabled ? <Zap className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                {enabled ? 'Monitoring ON' : 'Monitoring OFF'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {enabled && (
        <>
          {/* Real-time Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${getStatusColor(metric.status)}`}>
                    {metric.name === 'Conversion Rate' || metric.name === 'Error Rate' 
                      ? `${metric.value.toFixed(1)}%`
                      : metric.value.toLocaleString()
                    }
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <TrendingUp className={`h-3 w-3 ${metric.change > 0 ? 'text-green-500' : 'text-red-500'}`} />
                    <span className={`text-xs ${metric.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {metric.change > 0 ? '+' : ''}{metric.change.toFixed(1)}%
                    </span>
                    <Badge variant={getStatusBadgeColor(metric.status)} className="ml-auto">
                      {metric.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Live Activity Feed */}
          <Card>
            <CardHeader>
              <CardTitle>Live Activity Feed</CardTitle>
              <CardDescription>
                Recent user interactions and system events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div className="flex-1">
                      <div className="text-sm">
                        <span className="font-medium">User session started</span> • Page: /dashboard
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(Date.now() - i * 30000).toLocaleTimeString()}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Desktop
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alert Status */}
          <Card>
            <CardHeader>
              <CardTitle>System Alerts</CardTitle>
              <CardDescription>
                Active monitoring alerts and notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <div className="text-sm font-medium text-green-800">All systems operational</div>
                      <div className="text-xs text-green-600">No active alerts</div>
                    </div>
                  </div>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    Normal
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!enabled && (
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <Monitor className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Real-time monitoring is currently disabled</p>
              <Button onClick={() => onToggle(true)}>
                <Zap className="h-4 w-4 mr-2" />
                Enable Monitoring
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RealTimeMonitoring;