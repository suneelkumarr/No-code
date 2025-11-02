import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings,
  TrendingUp,
  Activity,
  Zap
} from 'lucide-react';

interface DataPoint {
  timestamp: string;
  value: number;
  label?: string;
  metadata?: any;
}

interface ChartData {
  label: string;
  value: number;
  timestamp: string;
}

interface RealTimeChartProps {
  title?: string;
  data?: ChartData[];
  isRealtime?: boolean;
  chartType?: 'line' | 'area' | 'bar';
  height?: number;
  refreshInterval?: number;
  maxDataPoints?: number;
  showControls?: boolean;
  color?: string;
}

export const RealTimeChart: React.FC<RealTimeChartProps> = ({
  title = "Real-Time Data",
  data = [],
  isRealtime = true,
  chartType = 'line',
  height = 300,
  refreshInterval = 2000,
  maxDataPoints = 50,
  showControls = true,
  color = '#3b82f6'
}) => {
  const [chartData, setChartData] = useState<ChartData[]>(data);
  const [isStreaming, setIsStreaming] = useState(isRealtime);
  const [selectedMetric, setSelectedMetric] = useState('throughput');
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    setChartData(data);
  }, [data]);

  useEffect(() => {
    if (isStreaming) {
      connectWebSocket();
      startDataGeneration();
    } else {
      disconnectWebSocket();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      disconnectWebSocket();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, selectedMetric]);

  const connectWebSocket = () => {
    setConnectionStatus('connecting');
    
    try {
      const ws = new WebSocket(`ws://localhost:3001/streaming/metrics?metric=${selectedMetric}`);
      
      ws.onopen = () => {
        setConnectionStatus('connected');
        console.log('WebSocket connected for metrics');
      };
      
      ws.onmessage = (event) => {
        const newData = JSON.parse(event.data);
        addDataPoint(newData);
      };
      
      ws.onclose = () => {
        setConnectionStatus('disconnected');
        console.log('WebSocket disconnected');
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus('disconnected');
      };
      
      socketRef.current = ws;
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      setConnectionStatus('disconnected');
    }
  };

  const disconnectWebSocket = () => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    setConnectionStatus('disconnected');
  };

  const startDataGeneration = () => {
    // Generate sample data for demonstration
    intervalRef.current = setInterval(() => {
      const newDataPoint: ChartData = {
        label: selectedMetric,
        value: generateRandomValue(selectedMetric),
        timestamp: new Date().toISOString()
      };
      
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ metric: selectedMetric }));
      } else {
        addDataPoint(newDataPoint);
      }
    }, refreshInterval);
  };

  const addDataPoint = (newPoint: ChartData) => {
    setChartData(prevData => {
      const updated = [...prevData, newPoint];
      // Keep only the most recent data points
      return updated.slice(-maxDataPoints);
    });
  };

  const generateRandomValue = (metric: string): number => {
    switch (metric) {
      case 'throughput':
        return Math.random() * 1000 + 500; // 500-1500
      case 'latency':
        return Math.random() * 50 + 10; // 10-60ms
      case 'error_rate':
        return Math.random() * 5; // 0-5%
      case 'cpu_usage':
        return Math.random() * 80 + 10; // 10-90%
      case 'memory_usage':
        return Math.random() * 70 + 20; // 20-90%
      default:
        return Math.random() * 100;
    }
  };

  const handlePlayPause = () => {
    setIsStreaming(!isStreaming);
  };

  const handleReset = () => {
    setChartData([]);
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green-600';
      case 'connecting':
        return 'text-yellow-600';
      case 'disconnected':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <Activity className="h-4 w-4" />;
      case 'connecting':
        return <RotateCcw className="h-4 w-4 animate-spin" />;
      case 'disconnected':
        return <Zap className="h-4 w-4" />;
      default:
        return <Zap className="h-4 w-4" />;
    }
  };

  const formatDataForChart = () => {
    return chartData.map((point, index) => ({
      index,
      time: new Date(point.timestamp).toLocaleTimeString(),
      value: point.value,
      label: point.label
    }));
  };

  const renderChart = () => {
    const chartDataFormatted = formatDataForChart();
    const commonProps = {
      data: chartDataFormatted,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke={color}
              fill={color}
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </AreaChart>
        );
      
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
            />
            <Bar 
              dataKey="value" 
              fill={color}
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        );
      
      default: // line chart
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              stroke="#666"
              fontSize={12}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #ccc',
                borderRadius: '4px'
              }}
              labelFormatter={(value) => `Time: ${value}`}
              formatter={(value, name) => [value, 'Value']}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: color }}
            />
          </LineChart>
        );
    }
  };

  const latestValue = chartData.length > 0 ? chartData[chartData.length - 1].value : 0;
  const averageValue = chartData.length > 0 
    ? chartData.reduce((sum, point) => sum + point.value, 0) / chartData.length 
    : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>{title}</span>
            </CardTitle>
            <CardDescription>
              Real-time {selectedMetric} monitoring
            </CardDescription>
          </div>
          
          {showControls && (
            <div className="flex items-center space-x-2">
              <div className={`flex items-center space-x-1 ${getStatusColor()}`}>
                {getStatusIcon()}
                <span className="text-sm capitalize">{connectionStatus}</span>
              </div>
              
              <select 
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-2 py-1 text-sm border rounded"
              >
                <option value="throughput">Throughput</option>
                <option value="latency">Latency</option>
                <option value="error_rate">Error Rate</option>
                <option value="cpu_usage">CPU Usage</option>
                <option value="memory_usage">Memory Usage</option>
              </select>

              <Button
                variant="outline"
                size="sm"
                onClick={handlePlayPause}
              >
                {isStreaming ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold">{latestValue.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Latest Value</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{averageValue.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">Average</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{chartData.length}</div>
            <div className="text-sm text-muted-foreground">Data Points</div>
          </div>
        </div>

        {/* Chart */}
        <div style={{ height: height }}>
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>

        {/* Additional Info */}
        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <div>
            Chart Type: <Badge variant="outline" className="ml-1">{chartType}</Badge>
          </div>
          <div>
            Max Points: <Badge variant="outline" className="ml-1">{maxDataPoints}</Badge>
          </div>
          <div>
            Refresh: <Badge variant="outline" className="ml-1">{refreshInterval}ms</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealTimeChart;