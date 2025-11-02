import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  Database,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Download,
  Filter,
  Calendar,
  Target
} from 'lucide-react';

interface MetricData {
  timestamp: string;
  value: number;
  label?: string;
}

interface SyncMetric {
  id: string;
  name: string;
  type: 'throughput' | 'latency' | 'error_rate' | 'success_rate' | 'conflict_rate' | 'uptime';
  current_value: number;
  target_value?: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  trend_percentage: number;
  historical_data: MetricData[];
  threshold_warning?: number;
  threshold_critical?: number;
  last_updated: string;
}

interface PerformanceReport {
  period: string;
  metrics: {
    total_syncs: number;
    successful_syncs: number;
    failed_syncs: number;
    total_records: number;
    average_latency: number;
    peak_throughput: number;
    error_rate: number;
    uptime_percentage: number;
  };
  improvements: string[];
  degradations: string[];
  recommendations: string[];
}

export const SyncMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState<SyncMetric[]>([]);
  const [performanceReport, setPerformanceReport] = useState<PerformanceReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('24h');
  const [selectedMetric, setSelectedMetric] = useState<string>('all');

  useEffect(() => {
    fetchMetrics();
    fetchPerformanceReport();
  }, [selectedPeriod]);

  const fetchMetrics = async () => {
    setIsLoading(true);
    try {
      // Mock metrics data for demonstration
      const mockMetrics: SyncMetric[] = [
        {
          id: '1',
          name: 'Sync Throughput',
          type: 'throughput',
          current_value: 2847,
          target_value: 3000,
          unit: 'records/min',
          trend: 'up',
          trend_percentage: 12.5,
          historical_data: generateHistoricalData(24, 2400, 2900),
          threshold_warning: 2000,
          threshold_critical: 1500,
          last_updated: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Average Latency',
          type: 'latency',
          current_value: 125,
          target_value: 100,
          unit: 'ms',
          trend: 'down',
          trend_percentage: -8.3,
          historical_data: generateHistoricalData(24, 180, 120),
          threshold_warning: 200,
          threshold_critical: 500,
          last_updated: new Date().toISOString()
        },
        {
          id: '3',
          name: 'Error Rate',
          type: 'error_rate',
          current_value: 0.8,
          target_value: 0.5,
          unit: '%',
          trend: 'up',
          trend_percentage: 15.2,
          historical_data: generateHistoricalData(24, 0.3, 1.1),
          threshold_warning: 1.0,
          threshold_critical: 2.0,
          last_updated: new Date().toISOString()
        },
        {
          id: '4',
          name: 'Success Rate',
          type: 'success_rate',
          current_value: 99.2,
          target_value: 99.5,
          unit: '%',
          trend: 'up',
          trend_percentage: 2.1,
          historical_data: generateHistoricalData(24, 97.8, 99.5),
          threshold_warning: 98.0,
          threshold_critical: 95.0,
          last_updated: new Date().toISOString()
        },
        {
          id: '5',
          name: 'Conflict Rate',
          type: 'conflict_rate',
          current_value: 2.1,
          target_value: 1.5,
          unit: '%',
          trend: 'down',
          trend_percentage: -12.3,
          historical_data: generateHistoricalData(24, 3.2, 1.8),
          threshold_warning: 2.0,
          threshold_critical: 5.0,
          last_updated: new Date().toISOString()
        },
        {
          id: '6',
          name: 'System Uptime',
          type: 'uptime',
          current_value: 99.8,
          target_value: 99.9,
          unit: '%',
          trend: 'stable',
          trend_percentage: 0.1,
          historical_data: generateHistoricalData(24, 99.5, 99.9),
          threshold_warning: 99.0,
          threshold_critical: 95.0,
          last_updated: new Date().toISOString()
        }
      ];
      
      setMetrics(mockMetrics);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPerformanceReport = async () => {
    try {
      // Mock performance report
      setPerformanceReport({
        period: selectedPeriod,
        metrics: {
          total_syncs: 1247,
          successful_syncs: 1238,
          failed_syncs: 9,
          total_records: 156789,
          average_latency: 142,
          peak_throughput: 3240,
          error_rate: 0.72,
          uptime_percentage: 99.6
        },
        improvements: [
          'Throughput increased by 18% compared to previous period',
          'Latency reduced by 15% with optimized database queries',
          'Success rate improved to 99.2%'
        ],
        degradations: [
          'Error rate slightly elevated due to external API timeouts',
          'Processing lag observed during peak hours'
        ],
        recommendations: [
          'Implement connection pooling for external APIs',
          'Consider scaling database read replicas',
          'Add monitoring for peak hour capacity planning'
        ]
      });
    } catch (error) {
      console.error('Failed to fetch performance report:', error);
    }
  };

  const generateHistoricalData = (hours: number, min: number, max: number): MetricData[] => {
    const data: MetricData[] = [];
    const now = new Date();
    
    for (let i = hours; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
      const value = min + Math.random() * (max - min);
      data.push({
        timestamp: timestamp.toISOString(),
        value: Math.round(value * 100) / 100
      });
    }
    
    return data;
  };

  const getMetricIcon = (type: string) => {
    switch (type) {
      case 'throughput':
        return <BarChart3 className="h-4 w-4" />;
      case 'latency':
        return <Clock className="h-4 w-4" />;
      case 'error_rate':
        return <AlertTriangle className="h-4 w-4" />;
      case 'success_rate':
        return <CheckCircle className="h-4 w-4" />;
      case 'conflict_rate':
        return <AlertTriangle className="h-4 w-4" />;
      case 'uptime':
        return <Activity className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getTrendIcon = (trend: string, percentage: number) => {
    const isPositive = trend === 'up' && percentage > 0;
    const isNegative = trend === 'down' && percentage > 0;
    
    if (isPositive) {
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    } else if (isNegative) {
      return <TrendingDown className="h-4 w-4 text-red-600" />;
    } else {
      return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (metric: SyncMetric) => {
    if (metric.type === 'error_rate' || metric.type === 'latency' || metric.type === 'conflict_rate') {
      // Lower is better for these metrics
      if (metric.threshold_critical && metric.current_value >= metric.threshold_critical) return 'text-red-600';
      if (metric.threshold_warning && metric.current_value >= metric.threshold_warning) return 'text-yellow-600';
      return 'text-green-600';
    } else {
      // Higher is better for these metrics
      if (metric.threshold_critical && metric.current_value <= metric.threshold_critical) return 'text-red-600';
      if (metric.threshold_warning && metric.current_value <= metric.threshold_warning) return 'text-yellow-600';
      return 'text-green-600';
    }
  };

  const exportMetrics = async () => {
    try {
      // Simulate exporting metrics data
      const data = {
        export_date: new Date().toISOString(),
        period: selectedPeriod,
        metrics: metrics,
        performance_report: performanceReport
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sync-metrics-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Failed to export metrics:', error);
    }
  };

  const filteredMetrics = metrics.filter(metric => {
    if (selectedMetric === 'all') return true;
    return metric.type === selectedMetric;
  });

  const getMetricTypeOptions = () => {
    const types = Array.from(new Set(metrics.map(m => m.type)));
    return types.map(type => ({
      value: type,
      label: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sync Metrics</h2>
          <p className="text-muted-foreground">
            Monitor synchronization performance and key metrics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">1 Hour</SelectItem>
              <SelectItem value="6h">6 Hours</SelectItem>
              <SelectItem value="24h">24 Hours</SelectItem>
              <SelectItem value="7d">7 Days</SelectItem>
              <SelectItem value="30d">30 Days</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter metrics" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Metrics</SelectItem>
              {getMetricTypeOptions().map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportMetrics}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" onClick={fetchMetrics} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Good</div>
            <p className="text-xs text-muted-foreground">
              All systems operational
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Trend</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+8.2%</div>
            <p className="text-xs text-muted-foreground">
              Improvement this period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Target Achievement</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">83%</div>
            <p className="text-xs text-muted-foreground">
              Metrics meeting targets
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">96.8%</div>
            <p className="text-xs text-muted-foreground">
              Quality score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Metrics</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="performance">Performance Report</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {filteredMetrics.slice(0, 4).map((metric) => (
              <Card key={metric.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getMetricIcon(metric.type)}
                      <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
                    </div>
                    <div className="flex items-center space-x-1">
                      {getTrendIcon(metric.trend, metric.trend_percentage)}
                      <span className="text-xs text-muted-foreground">
                        {Math.abs(metric.trend_percentage).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-baseline space-x-2">
                      <span className={`text-2xl font-bold ${getStatusColor(metric)}`}>
                        {metric.current_value}
                      </span>
                      <span className="text-sm text-muted-foreground">{metric.unit}</span>
                      {metric.target_value && (
                        <span className="text-xs text-muted-foreground">
                          (target: {metric.target_value})
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Historical Range</span>
                        <span>Last updated: {new Date(metric.last_updated).toLocaleTimeString()}</span>
                      </div>
                      <Progress 
                        value={Math.min(100, (metric.current_value / (metric.target_value || metric.current_value * 1.2)) * 100)} 
                        className="h-2" 
                      />
                    </div>

                    {metric.threshold_warning && (
                      <div className="flex justify-between text-xs">
                        <span className="text-yellow-600">Warning: {metric.threshold_warning}</span>
                        <span className="text-red-600">Critical: {metric.threshold_critical}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Metrics</CardTitle>
              <CardDescription>
                Comprehensive view of all synchronization metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead>Current Value</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMetrics.map((metric) => (
                    <TableRow key={metric.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getMetricIcon(metric.type)}
                          <span className="font-medium">{metric.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-bold ${getStatusColor(metric)}`}>
                          {metric.current_value} {metric.unit}
                        </span>
                      </TableCell>
                      <TableCell>
                        {metric.target_value ? (
                          <span className="text-muted-foreground">
                            {metric.target_value} {metric.unit}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(metric.trend, metric.trend_percentage)}
                          <span className={`text-sm ${metric.trend_percentage > 0 ? 'text-green-600' : metric.trend_percentage < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                            {metric.trend_percentage > 0 ? '+' : ''}{metric.trend_percentage.toFixed(1)}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          getStatusColor(metric) === 'text-green-600' ? 'default' :
                          getStatusColor(metric) === 'text-yellow-600' ? 'secondary' : 'destructive'
                        }>
                          {getStatusColor(metric) === 'text-green-600' ? 'Good' :
                           getStatusColor(metric) === 'text-yellow-600' ? 'Warning' : 'Critical'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {new Date(metric.last_updated).toLocaleString()}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Metric Trends</CardTitle>
              <CardDescription>
                Historical trend analysis for key metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {filteredMetrics.map((metric) => (
                  <div key={metric.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getMetricIcon(metric.type)}
                        <span className="font-medium">{metric.name}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {metric.current_value} {metric.unit}
                      </div>
                    </div>
                    <div className="grid grid-cols-24 gap-1">
                      {metric.historical_data.slice(-24).map((point, index) => (
                        <div
                          key={index}
                          className="h-8 bg-muted rounded relative group"
                          style={{
                            background: `linear-gradient(to top, hsl(${getMetricColor(metric.type, point.value)}, 70%, 50%), hsl(${getMetricColor(metric.type, point.value)}, 70%, 70%))`
                          }}
                        >
                          <div className="absolute bottom-0 left-0 right-0 bg-background bg-opacity-80 rounded text-xs p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            {point.value.toFixed(1)} {metric.unit}
                            <br />
                            {new Date(point.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {performanceReport && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                  <CardDescription>
                    Comprehensive performance analysis for the {selectedPeriod} period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Total Syncs</Label>
                      <div className="text-2xl font-bold">{performanceReport.metrics.total_syncs}</div>
                      <div className="text-sm text-muted-foreground">
                        {performanceReport.metrics.successful_syncs} successful, {performanceReport.metrics.failed_syncs} failed
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Total Records</Label>
                      <div className="text-2xl font-bold">{performanceReport.metrics.total_records.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">
                        Peak: {performanceReport.metrics.peak_throughput}/min
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Average Latency</Label>
                      <div className="text-2xl font-bold">{performanceReport.metrics.average_latency}ms</div>
                      <div className="text-sm text-muted-foreground">
                        Processing time
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Uptime</Label>
                      <div className="text-2xl font-bold">{performanceReport.metrics.uptime_percentage}%</div>
                      <div className="text-sm text-muted-foreground">
                        System availability
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-green-600">Improvements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {performanceReport.improvements.map((improvement, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{improvement}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-yellow-600">Areas of Concern</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {performanceReport.degradations.map((degradation, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{degradation}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-blue-600">Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {performanceReport.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <Target className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{recommendation}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};

// Helper function to get metric colors for trend visualization
const getMetricColor = (type: string, value: number): number => {
  // Returns HSL hue value for color coding
  switch (type) {
    case 'error_rate':
    case 'latency':
    case 'conflict_rate':
      // Red for high values (bad)
      return value > 2 ? 0 : value > 1 ? 20 : 40;
    case 'throughput':
    case 'success_rate':
    case 'uptime':
      // Green for high values (good)
      return value > 90 ? 120 : value > 70 ? 100 : 80;
    default:
      return 200; // Blue default
  }
};

// Label component for the performance report
const Label: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => (
  <label className={className || "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"}>
    {children}
  </label>
);