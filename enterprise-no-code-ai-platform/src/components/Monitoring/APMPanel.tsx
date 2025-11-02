// APM Panel Component - Application Performance Monitoring
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Activity, Clock, AlertCircle, TrendingUp, Eye, Filter } from 'lucide-react';

interface APMMetric {
  id: string;
  serviceName: string;
  endpoint: string;
  method: string;
  totalRequests: number;
  avgResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  errorRate: number;
  cacheHitRate: number;
  throughput: number;
  lastUpdated: string;
}

interface APMResponseTimeData {
  timestamp: string;
  responseTime: number;
  status: number;
  endpoint: string;
}

interface APMErrorData {
  timestamp: string;
  errorCount: number;
  serviceName: string;
  statusCode: number;
}

interface APMPanelProps {
  timeRange: string;
  detailed?: boolean;
}

const APMPanel: React.FC<APMPanelProps> = ({ timeRange, detailed = false }) => {
  const [metrics, setMetrics] = useState<APMMetric[]>([]);
  const [responseTimeData, setResponseTimeData] = useState<APMResponseTimeData[]>([]);
  const [errorData, setErrorData] = useState<APMErrorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string>('all');
  const [services, setServices] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('totalRequests');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchAPMData();
    const interval = setInterval(fetchAPMData, 30000);
    return () => clearInterval(interval);
  }, [timeRange, selectedService]);

  const fetchAPMData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/apm?timeRange=${timeRange}&service=${selectedService}`);
      const data = await response.json();
      
      setMetrics(data.metrics || []);
      setResponseTimeData(data.responseTimeData || []);
      setErrorData(data.errorData || []);
      setServices(data.services || []);
    } catch (error) {
      console.error('Error fetching APM data:', error);
      // Mock data for demonstration
      setMetrics(generateMockAPMMetrics());
      setResponseTimeData(generateMockResponseTimeData());
      setErrorData(generateMockErrorData());
      setServices(['api-gateway', 'user-service', 'payment-service', 'notification-service']);
    } finally {
      setLoading(false);
    }
  };

  const generateMockAPMMetrics = (): APMMetric[] => [
    {
      id: '1',
      serviceName: 'api-gateway',
      endpoint: '/api/users',
      method: 'GET',
      totalRequests: 12540,
      avgResponseTime: 120,
      p95ResponseTime: 280,
      p99ResponseTime: 450,
      errorRate: 0.5,
      cacheHitRate: 75.2,
      throughput: 348.3,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '2',
      serviceName: 'user-service',
      endpoint: '/users/profile',
      method: 'GET',
      totalRequests: 8930,
      avgResponseTime: 85,
      p95ResponseTime: 180,
      p99ResponseTime: 320,
      errorRate: 0.2,
      cacheHitRate: 68.5,
      throughput: 248.1,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '3',
      serviceName: 'payment-service',
      endpoint: '/payments/process',
      method: 'POST',
      totalRequests: 3450,
      avgResponseTime: 320,
      p95ResponseTime: 680,
      p99ResponseTime: 1200,
      errorRate: 1.8,
      cacheHitRate: 0,
      throughput: 95.8,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '4',
      serviceName: 'notification-service',
      endpoint: '/notifications/send',
      method: 'POST',
      totalRequests: 6780,
      avgResponseTime: 75,
      p95ResponseTime: 145,
      p99ResponseTime: 280,
      errorRate: 0.1,
      cacheHitRate: 0,
      throughput: 188.3,
      lastUpdated: new Date().toISOString()
    }
  ];

  const generateMockResponseTimeData = (): APMResponseTimeData[] => {
    const data: APMResponseTimeData[] = [];
    const now = Date.now();
    
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000).toISOString();
      data.push({
        timestamp,
        responseTime: 50 + Math.random() * 300,
        status: 200,
        endpoint: '/api/users'
      });
    }
    return data;
  };

  const generateMockErrorData = (): APMErrorData[] => {
    const data: APMErrorData[] = [];
    const now = Date.now();
    
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000).toISOString();
      data.push({
        timestamp,
        errorCount: Math.floor(Math.random() * 10),
        serviceName: 'payment-service',
        statusCode: 500
      });
    }
    return data;
  };

  const sortedMetrics = [...metrics].sort((a, b) => {
    const aValue = a[sortBy as keyof APMMetric] as number;
    const bValue = b[sortBy as keyof APMMetric] as number;
    return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
  });

  const getResponseTimeColor = (time: number): string => {
    if (time < 100) return 'text-green-600';
    if (time < 200) return 'text-yellow-600';
    if (time < 500) return 'text-orange-600';
    return 'text-red-600';
  };

  const getErrorRateColor = (rate: number): string => {
    if (rate < 1) return 'text-green-600';
    if (rate < 5) return 'text-yellow-600';
    if (rate < 10) return 'text-orange-600';
    return 'text-red-600';
  };

  const getStatusBadgeVariant = (status: number): "default" | "destructive" | "secondary" | "outline" => {
    if (status >= 500) return 'destructive';
    if (status >= 400) return 'secondary';
    return 'outline';
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const calculateOverallMetrics = () => {
    if (metrics.length === 0) return null;
    
    const totalRequests = metrics.reduce((sum, m) => sum + m.totalRequests, 0);
    const avgResponseTime = metrics.reduce((sum, m) => sum + m.avgResponseTime, 0) / metrics.length;
    const overallErrorRate = metrics.reduce((sum, m) => sum + m.errorRate, 0) / metrics.length;
    const avgThroughput = metrics.reduce((sum, m) => sum + m.throughput, 0) / metrics.length;
    
    return { totalRequests, avgResponseTime, overallErrorRate, avgThroughput };
  };

  const overallMetrics = calculateOverallMetrics();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Application Performance Monitoring</CardTitle>
          <CardDescription>Loading APM data...</CardDescription>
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
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Application Performance Monitoring
              </CardTitle>
              <CardDescription>
                Real-time application performance metrics and analysis
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select Service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  {services.map(service => (
                    <SelectItem key={service} value={service}>{service}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge variant="outline" className="text-green-600">
                <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                Live
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Overall Metrics */}
          {overallMetrics && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {overallMetrics.totalRequests.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getResponseTimeColor(overallMetrics.avgResponseTime)}`}>
                  {Math.round(overallMetrics.avgResponseTime)}ms
                </div>
                <div className="text-sm text-gray-600">Avg Response Time</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getErrorRateColor(overallMetrics.overallErrorRate)}`}>
                  {overallMetrics.overallErrorRate.toFixed(2)}%
                </div>
                <div className="text-sm text-gray-600">Error Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {overallMetrics.avgThroughput.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Req/sec</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed View */}
      {detailed && (
        <>
          {/* Response Time Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Response Time Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={responseTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [`${Math.round(value)}ms`, 'Response Time']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="responseTime" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Endpoint Performance Table */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Endpoint Performance</CardTitle>
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('serviceName')}
                    >
                      Service {sortBy === 'serviceName' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('endpoint')}
                    >
                      Endpoint {sortBy === 'endpoint' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('totalRequests')}
                    >
                      Requests {sortBy === 'totalRequests' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('avgResponseTime')}
                    >
                      Avg Response {sortBy === 'avgResponseTime' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('p95ResponseTime')}
                    >
                      P95 {sortBy === 'p95ResponseTime' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => handleSort('errorRate')}
                    >
                      Error Rate {sortBy === 'errorRate' && (sortOrder === 'desc' ? '↓' : '↑')}
                    </TableHead>
                    <TableHead>Cache Hit Rate</TableHead>
                    <TableHead>Throughput</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedMetrics.map((metric) => (
                    <TableRow key={metric.id}>
                      <TableCell>
                        <Badge variant="outline">{metric.serviceName}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant={getStatusBadgeVariant(200)}>{metric.method}</Badge>
                          <span className="font-mono text-sm">{metric.endpoint}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {metric.totalRequests.toLocaleString()}
                      </TableCell>
                      <TableCell className={`font-medium ${getResponseTimeColor(metric.avgResponseTime)}`}>
                        {metric.avgResponseTime.toFixed(0)}ms
                      </TableCell>
                      <TableCell className={getResponseTimeColor(metric.p95ResponseTime)}>
                        {metric.p95ResponseTime.toFixed(0)}ms
                      </TableCell>
                      <TableCell>
                        <div className={`font-medium ${getErrorRateColor(metric.errorRate)}`}>
                          {metric.errorRate.toFixed(2)}%
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${metric.cacheHitRate}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">{metric.cacheHitRate.toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {metric.throughput.toFixed(1)}/s
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Error Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Error Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={errorData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleString()}
                      formatter={(value: any) => [value, 'Error Count']}
                    />
                    <Bar dataKey="errorCount" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default APMPanel;