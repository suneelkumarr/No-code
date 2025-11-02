// Custom Metrics Panel Component
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { BarChart3, Plus, Target, TrendingUp, Activity } from 'lucide-react';

interface CustomMetric {
  id: string;
  name: string;
  type: string;
  category: string;
  description: string;
  targetValue?: number;
  unit: string;
  currentValue: number;
  changePercent: number;
  isActive: boolean;
  lastUpdated: string;
}

interface MetricDataPoint {
  timestamp: string;
  value: number;
  target?: number;
}

interface CustomMetricsPanelProps {
  timeRange: string;
}

const CustomMetricsPanel: React.FC<CustomMetricsPanelProps> = ({ timeRange }) => {
  const [metrics, setMetrics] = useState<CustomMetric[]>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>('');
  const [metricData, setMetricData] = useState<MetricDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    fetchCustomMetrics();
  }, [timeRange]);

  useEffect(() => {
    if (selectedMetric) {
      fetchMetricData(selectedMetric);
    }
  }, [selectedMetric, timeRange]);

  const fetchCustomMetrics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/monitoring/custom-metrics?timeRange=${timeRange}`);
      const data = await response.json();
      
      setMetrics(data.metrics || []);
      if (data.metrics && data.metrics.length > 0) {
        setSelectedMetric(data.metrics[0].id);
      }
    } catch (error) {
      console.error('Error fetching custom metrics:', error);
      // Mock data
      setMetrics(generateMockMetrics());
      setSelectedMetric('metric-1');
    } finally {
      setLoading(false);
    }
  };

  const fetchMetricData = async (metricId: string) => {
    try {
      const response = await fetch(`/api/monitoring/custom-metrics/${metricId}/data?timeRange=${timeRange}`);
      const data = await response.json();
      
      setMetricData(data.data || []);
    } catch (error) {
      console.error('Error fetching metric data:', error);
      setMetricData(generateMockMetricData());
    }
  };

  const generateMockMetrics = (): CustomMetric[] => [
    {
      id: 'metric-1',
      name: 'api_response_time',
      type: 'timer',
      category: 'performance',
      description: 'Average API response time in milliseconds',
      targetValue: 200,
      unit: 'milliseconds',
      currentValue: 185,
      changePercent: -7.5,
      isActive: true,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'metric-2',
      name: 'error_rate',
      type: 'percentage',
      category: 'reliability',
      description: 'Percentage of requests that result in errors',
      targetValue: 5,
      unit: 'percentage',
      currentValue: 2.3,
      changePercent: -45.2,
      isActive: true,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'metric-3',
      name: 'user_engagement_score',
      type: 'gauge',
      category: 'engagement',
      description: 'Overall user engagement score',
      targetValue: 75,
      unit: 'score',
      currentValue: 78.5,
      changePercent: 4.7,
      isActive: true,
      lastUpdated: new Date().toISOString()
    },
    {
      id: 'metric-4',
      name: 'conversion_rate',
      type: 'percentage',
      category: 'business',
      description: 'User conversion rate',
      targetValue: 10,
      unit: 'percentage',
      currentValue: 12.8,
      changePercent: 28.0,
      isActive: true,
      lastUpdated: new Date().toISOString()
    }
  ];

  const generateMockMetricData = (): MetricDataPoint[] => {
    const data: MetricDataPoint[] = [];
    const now = Date.now();
    const target = 200;
    
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000).toISOString();
      const value = 180 + Math.random() * 40;
      data.push({
        timestamp,
        value,
        target
      });
    }
    
    return data;
  };

  const getValueColor = (current: number, target: number, higherIsBetter = false): string => {
    const deviation = higherIsBetter ? current - target : target - current;
    if (deviation > target * 0.1) return 'text-green-600';
    if (deviation > 0) return 'text-yellow-600';
    if (deviation > -target * 0.1) return 'text-orange-600';
    return 'text-red-600';
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />;
    return <Activity className="h-4 w-4 text-gray-400" />;
  };

  const selectedMetricData = metrics.find(m => m.id === selectedMetric);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Custom Metrics</CardTitle>
          <CardDescription>Loading custom metrics...</CardDescription>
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
                <BarChart3 className="h-5 w-5" />
                Custom Metrics & KPIs
              </CardTitle>
              <CardDescription>
                Monitor custom performance indicators and business metrics
              </CardDescription>
            </div>
            <Button onClick={() => setShowCreateForm(!showCreateForm)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Metric
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Create Metric Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Metric</CardTitle>
            <CardDescription>Define a new custom metric to track</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Metric Name</label>
                <Input placeholder="customer_satisfaction_score" />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="reliability">Reliability</SelectItem>
                    <SelectItem value="engagement">Engagement</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Metric Type</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="counter">Counter</SelectItem>
                    <SelectItem value="gauge">Gauge</SelectItem>
                    <SelectItem value="histogram">Histogram</SelectItem>
                    <SelectItem value="timer">Timer</SelectItem>
                    <SelectItem value="percentage">Percentage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Unit</label>
                <Input placeholder="percentage, milliseconds, score" />
              </div>
              <div>
                <label className="text-sm font-medium">Target Value (Optional)</label>
                <Input placeholder="100" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm font-medium">Description</label>
                <Input placeholder="Brief description of what this metric measures" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
              <Button>Create Metric</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.slice(0, 4).map((metric) => (
          <Card key={metric.id} className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedMetric(metric.id)}>
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-sm">{metric.name.replace('_', ' ')}</h4>
                    <p className="text-xs text-gray-600">{metric.category}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{metric.unit}</Badge>
                </div>
                
                <div className="space-y-1">
                  <div className={`text-2xl font-bold ${getValueColor(metric.currentValue, metric.targetValue || 0, metric.name.includes('rate') && metric.changePercent > 0)}`}>
                    {metric.currentValue.toFixed(1)}
                  </div>
                  <div className="flex items-center gap-1">
                    {getChangeIcon(metric.changePercent)}
                    <span className={`text-sm ${metric.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {Math.abs(metric.changePercent).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {metric.targetValue && (
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Target: {metric.targetValue}</span>
                    <span>{metric.unit}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Metrics Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Custom Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Current Value</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.map((metric) => (
                <TableRow key={metric.id} className="cursor-pointer hover:bg-gray-50"
                          onClick={() => setSelectedMetric(metric.id)}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{metric.name.replace('_', ' ')}</div>
                      <div className="text-sm text-gray-600">{metric.description}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{metric.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className={`font-bold ${getValueColor(metric.currentValue, metric.targetValue || 0)}`}>
                      {metric.currentValue.toFixed(1)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {getChangeIcon(metric.changePercent)}
                      <span className={metric.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {metric.changePercent >= 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {metric.targetValue ? (
                      <div className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {metric.targetValue}
                      </div>
                    ) : (
                      <span className="text-gray-400">No target</span>
                    )}
                  </TableCell>
                  <TableCell>{metric.unit}</TableCell>
                  <TableCell>
                    <Badge variant={metric.isActive ? "default" : "secondary"}>
                      {metric.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(metric.lastUpdated).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Metric Detail View */}
      {selectedMetricData && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>{selectedMetricData.name.replace('_', ' ')} Trends</CardTitle>
                <CardDescription>{selectedMetricData.description}</CardDescription>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{selectedMetricData.currentValue.toFixed(1)}</div>
                <div className="text-sm text-gray-600">{selectedMetricData.unit}</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleString()}
                    formatter={(value: any, name: string) => [
                      `${value.toFixed(1)} ${selectedMetricData.unit}`, 
                      name === 'value' ? 'Actual' : 'Target'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.3}
                  />
                  {selectedMetricData.targetValue && (
                    <Line 
                      type="monotone" 
                      dataKey="target" 
                      stroke="#ef4444" 
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CustomMetricsPanel;