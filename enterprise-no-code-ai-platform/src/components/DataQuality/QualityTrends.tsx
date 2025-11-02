import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Search,
  Filter,
  RefreshCw,
  Download,
  Upload,
  TrendingUp,
  TrendingDown,
  Calendar,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  Zap,
  Users,
  Database,
  Shield,
  Eye,
  MoreHorizontal,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';

interface QualityTrend {
  date: string;
  overall_score: number;
  completeness_score: number;
  accuracy_score: number;
  consistency_score: number;
  timeliness_score: number;
  uniqueness_score: number;
  validity_score: number;
  total_records: number;
  issues_detected: number;
  rules_passed: number;
  rules_failed: number;
}

interface QualityMetric {
  dimension: string;
  current_value: number;
  previous_value: number;
  trend: 'up' | 'down' | 'stable';
  target: number;
  weight: number;
  color: string;
  description: string;
}

interface DataSourceTrend {
  source_name: string;
  table_name: string;
  current_score: number;
  previous_score: number;
  trend: 'up' | 'down' | 'stable';
  issues_count: number;
  last_updated: string;
}

interface AlertTrend {
  date: string;
  critical_alerts: number;
  high_alerts: number;
  medium_alerts: number;
  low_alerts: number;
  resolved_alerts: number;
}

const QualityTrends: React.FC = () => {
  const [trends, setTrends] = useState<QualityTrend[]>([]);
  const [metrics, setMetrics] = useState<QualityMetric[]>([]);
  const [sourceTrends, setSourceTrends] = useState<DataSourceTrend[]>([]);
  const [alertTrends, setAlertTrends] = useState<AlertTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedDimension, setSelectedDimension] = useState('overall');

  useEffect(() => {
    fetchTrendData();
  }, [selectedTimeRange]);

  const fetchTrendData = async () => {
    try {
      // Mock data - replace with actual API call
      const mockTrends: QualityTrend[] = [
        {
          date: '2023-11-01',
          overall_score: 87.2,
          completeness_score: 91.5,
          accuracy_score: 85.3,
          consistency_score: 88.7,
          timeliness_score: 84.2,
          uniqueness_score: 89.1,
          validity_score: 86.8,
          total_records: 125000,
          issues_detected: 245,
          rules_passed: 892,
          rules_failed: 108
        },
        {
          date: '2023-11-05',
          overall_score: 88.1,
          completeness_score: 92.3,
          accuracy_score: 86.7,
          consistency_score: 89.2,
          timeliness_score: 85.1,
          uniqueness_score: 90.5,
          validity_score: 87.4,
          total_records: 130000,
          issues_detected: 198,
          rules_passed: 921,
          rules_failed: 79
        },
        {
          date: '2023-11-10',
          overall_score: 89.3,
          completeness_score: 93.1,
          accuracy_score: 87.9,
          consistency_score: 90.4,
          timeliness_score: 86.8,
          uniqueness_score: 91.2,
          validity_score: 88.6,
          total_records: 142000,
          issues_detected: 167,
          rules_passed: 956,
          rules_failed: 44
        },
        {
          date: '2023-11-15',
          overall_score: 90.1,
          completeness_score: 93.8,
          accuracy_score: 88.4,
          consistency_score: 91.1,
          timeliness_score: 87.5,
          uniqueness_score: 92.1,
          validity_score: 89.2,
          total_records: 148000,
          issues_detected: 134,
          rules_passed: 978,
          rules_failed: 22
        },
        {
          date: '2023-11-20',
          overall_score: 90.8,
          completeness_score: 94.2,
          accuracy_score: 89.1,
          consistency_score: 91.8,
          timeliness_score: 88.3,
          uniqueness_score: 92.7,
          validity_score: 89.9,
          total_records: 155000,
          issues_detected: 112,
          rules_passed: 991,
          rules_failed: 9
        },
        {
          date: '2023-11-25',
          overall_score: 91.5,
          completeness_score: 94.7,
          accuracy_score: 89.8,
          consistency_score: 92.4,
          timeliness_score: 89.1,
          uniqueness_score: 93.2,
          validity_score: 90.5,
          total_records: 162000,
          issues_detected: 89,
          rules_passed: 997,
          rules_failed: 3
        },
        {
          date: '2023-11-30',
          overall_score: 92.1,
          completeness_score: 95.1,
          accuracy_score: 90.4,
          consistency_score: 92.9,
          timeliness_score: 89.7,
          uniqueness_score: 93.8,
          validity_score: 91.1,
          total_records: 168000,
          issues_detected: 73,
          rules_passed: 1001,
          rules_failed: 2
        },
        {
          date: '2023-12-01',
          overall_score: 92.5,
          completeness_score: 95.4,
          accuracy_score: 90.8,
          consistency_score: 93.2,
          timeliness_score: 90.2,
          uniqueness_score: 94.1,
          validity_score: 91.5,
          total_records: 172000,
          issues_detected: 65,
          rules_passed: 1005,
          rules_failed: 1
        }
      ];

      const mockMetrics: QualityMetric[] = [
        {
          dimension: 'Completeness',
          current_value: 95.4,
          previous_value: 95.1,
          trend: 'up',
          target: 95.0,
          weight: 0.3,
          color: '#22C55E',
          description: 'Percentage of non-null values'
        },
        {
          dimension: 'Accuracy',
          current_value: 90.8,
          previous_value: 90.4,
          trend: 'up',
          target: 92.0,
          weight: 0.25,
          color: '#3B82F6',
          description: 'Correctness of data values'
        },
        {
          dimension: 'Consistency',
          current_value: 93.2,
          previous_value: 92.9,
          trend: 'up',
          target: 94.0,
          weight: 0.2,
          color: '#8B5CF6',
          description: 'Data format and structure consistency'
        },
        {
          dimension: 'Timeliness',
          current_value: 90.2,
          previous_value: 89.7,
          trend: 'up',
          target: 90.0,
          weight: 0.15,
          color: '#F59E0B',
          description: 'Data freshness and update frequency'
        },
        {
          dimension: 'Uniqueness',
          current_value: 94.1,
          previous_value: 93.8,
          trend: 'up',
          target: 95.0,
          weight: 0.1,
          color: '#EF4444',
          description: 'Absence of duplicate records'
        }
      ];

      const mockSourceTrends: DataSourceTrend[] = [
        {
          source_name: 'customer_db',
          table_name: 'users',
          current_score: 96.2,
          previous_score: 95.8,
          trend: 'up',
          issues_count: 12,
          last_updated: '2023-12-01T10:30:00Z'
        },
        {
          source_name: 'sales_db',
          table_name: 'transactions',
          current_score: 89.7,
          previous_score: 88.9,
          trend: 'up',
          issues_count: 28,
          last_updated: '2023-12-01T09:15:00Z'
        },
        {
          source_name: 'product_db',
          table_name: 'products',
          current_score: 91.4,
          previous_score: 92.1,
          trend: 'down',
          issues_count: 18,
          last_updated: '2023-12-01T08:45:00Z'
        },
        {
          source_name: 'inventory_db',
          table_name: 'stock_levels',
          current_score: 94.8,
          previous_score: 94.2,
          trend: 'up',
          issues_count: 7,
          last_updated: '2023-12-01T07:30:00Z'
        },
        {
          source_name: 'marketing_db',
          table_name: 'campaigns',
          current_score: 87.3,
          previous_score: 86.8,
          trend: 'up',
          issues_count: 15,
          last_updated: '2023-12-01T06:20:00Z'
        }
      ];

      const mockAlertTrends: AlertTrend[] = [
        { date: '2023-11-25', critical_alerts: 2, high_alerts: 8, medium_alerts: 15, low_alerts: 12, resolved_alerts: 28 },
        { date: '2023-11-26', critical_alerts: 1, high_alerts: 6, medium_alerts: 12, low_alerts: 18, resolved_alerts: 32 },
        { date: '2023-11-27', critical_alerts: 0, high_alerts: 9, medium_alerts: 14, low_alerts: 9, resolved_alerts: 25 },
        { date: '2023-11-28', critical_alerts: 3, high_alerts: 5, medium_alerts: 18, low_alerts: 11, resolved_alerts: 31 },
        { date: '2023-11-29', critical_alerts: 1, high_alerts: 7, medium_alerts: 16, low_alerts: 14, resolved_alerts: 35 },
        { date: '2023-11-30', critical_alerts: 0, high_alerts: 8, medium_alerts: 11, low_alerts: 8, resolved_alerts: 22 },
        { date: '2023-12-01', critical_alerts: 1, high_alerts: 5, medium_alerts: 13, low_alerts: 6, resolved_alerts: 19 }
      ];

      setTrends(mockTrends);
      setMetrics(mockMetrics);
      setSourceTrends(mockSourceTrends);
      setAlertTrends(mockAlertTrends);
    } catch (error) {
      console.error('Error fetching trend data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUp className="h-4 w-4 text-green-500" />;
      case 'down': return <ArrowDown className="h-4 w-4 text-red-500" />;
      case 'stable': return <Minus className="h-4 w-4 text-gray-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getScoreColor = (score: number, target: number) => {
    if (score >= target) return 'text-green-600';
    if (score >= target - 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const calculateTrendChange = (current: number, previous: number) => {
    const change = current - previous;
    const percentage = ((change / previous) * 100).toFixed(1);
    return { change, percentage: parseFloat(percentage) };
  };

  const dimensionData = trends.map(trend => ({
    date: trend.date,
    value: selectedDimension === 'overall' ? trend.overall_score :
          selectedDimension === 'completeness' ? trend.completeness_score :
          selectedDimension === 'accuracy' ? trend.accuracy_score :
          selectedDimension === 'consistency' ? trend.consistency_score :
          selectedDimension === 'timeliness' ? trend.timeliness_score :
          selectedDimension === 'uniqueness' ? trend.uniqueness_score :
          trend.validity_score
  }));

  const qualityDistribution = metrics.map(metric => ({
    name: metric.dimension,
    value: metric.current_value,
    target: metric.target,
    color: metric.color
  }));

  const rulesPerformanceData = trends.map(trend => ({
    date: trend.date,
    passed: trend.rules_passed,
    failed: trend.rules_failed,
    pass_rate: (trend.rules_passed / (trend.rules_passed + trend.rules_failed)) * 100
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading quality trends...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quality Trends</h1>
          <p className="text-muted-foreground">
            Monitor data quality trends and historical performance metrics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={fetchTrendData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Quality</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(metrics.reduce((sum, m) => sum + m.current_value, 0) / metrics.length, 90)}`}>
              {(metrics.reduce((sum, m) => sum + m.current_value, 0) / metrics.length).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +{((metrics.reduce((sum, m) => sum + m.current_value, 0) / metrics.length) - 
                 (metrics.reduce((sum, m) => sum + m.previous_value, 0) / metrics.length)).toFixed(1)}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Performer</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-green-600">
              {metrics.find(m => m.current_value === Math.max(...metrics.map(m => m.current_value)))?.dimension || 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.find(m => m.current_value === Math.max(...metrics.map(m => m.current_value)))?.current_value.toFixed(1)}% current score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Needs Attention</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-orange-600">
              {metrics.filter(m => m.current_value < m.target).length} dimensions
            </div>
            <p className="text-xs text-muted-foreground">
              Below target thresholds
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rule Success Rate</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {((trends[trends.length - 1]?.rules_passed || 0) / 
                ((trends[trends.length - 1]?.rules_passed || 0) + (trends[trends.length - 1]?.rules_failed || 0)) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Latest validation results
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="dimensions">Dimensions</TabsTrigger>
          <TabsTrigger value="sources">Data Sources</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="rules">Validation Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quality Score Trend</CardTitle>
                <CardDescription>
                  Overall data quality score over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[80, 100]} />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="overall_score" 
                      stroke="#3B82F6" 
                      fill="#3B82F6" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Distribution</CardTitle>
                <CardDescription>
                  Current performance by dimension
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={qualityDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis domain={[80, 100]} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#22C55E" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quality Dimensions Performance</CardTitle>
              <CardDescription>
                Detailed breakdown of each quality dimension
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {metrics.map((metric) => {
                  const { change, percentage } = calculateTrendChange(metric.current_value, metric.previous_value);
                  return (
                    <Card key={metric.dimension} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold">{metric.dimension}</h4>
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(metric.trend)}
                          <span className={`text-sm ${getTrendColor(metric.trend)}`}>
                            {percentage > 0 ? '+' : ''}{percentage}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-muted-foreground">Current</span>
                            <span className={`text-lg font-bold ${getScoreColor(metric.current_value, metric.target)}`}>
                              {metric.current_value.toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={metric.current_value} className="h-2" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">Target:</span>
                            <div className="font-medium">{metric.target}%</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Weight:</span>
                            <div className="font-medium">{(metric.weight * 100).toFixed(0)}%</div>
                          </div>
                        </div>
                        
                        <p className="text-xs text-muted-foreground">
                          {metric.description}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dimensions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dimension Analysis</CardTitle>
              <CardDescription>
                Deep dive into specific quality dimensions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Label htmlFor="dimension-select">Select Dimension:</Label>
                  <Select value={selectedDimension} onValueChange={setSelectedDimension}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="overall">Overall Score</SelectItem>
                      <SelectItem value="completeness">Completeness</SelectItem>
                      <SelectItem value="accuracy">Accuracy</SelectItem>
                      <SelectItem value="consistency">Consistency</SelectItem>
                      <SelectItem value="timeliness">Timeliness</SelectItem>
                      <SelectItem value="uniqueness">Uniqueness</SelectItem>
                      <SelectItem value="validity">Validity</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={dimensionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[80, 100]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sources" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Source Performance</CardTitle>
              <CardDescription>
                Quality trends by data source and table
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data Source</TableHead>
                    <TableHead>Current Score</TableHead>
                    <TableHead>Previous Score</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Issues</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sourceTrends.map((source) => {
                    const { change, percentage } = calculateTrendChange(source.current_score, source.previous_score);
                    return (
                      <TableRow key={`${source.source_name}-${source.table_name}`}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{source.table_name}</div>
                            <div className="text-sm text-muted-foreground">{source.source_name}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`text-lg font-bold ${getScoreColor(source.current_score, 90)}`}>
                            {source.current_score.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {source.previous_score.toFixed(1)}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            {getTrendIcon(source.trend)}
                            <span className={`text-sm ${getTrendColor(source.trend)}`}>
                              {percentage > 0 ? '+' : ''}{percentage.toFixed(1)}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className={source.issues_count > 20 ? 'text-red-600' : source.issues_count > 10 ? 'text-yellow-600' : 'text-green-600'}>
                              {source.issues_count}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {new Date(source.last_updated).toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <BarChart3 className="mr-2 h-4 w-4" />
                                View Trends
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alert Trends</CardTitle>
              <CardDescription>
                Quality alert patterns over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={alertTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="critical_alerts" stackId="a" fill="#EF4444" name="Critical" />
                  <Bar dataKey="high_alerts" stackId="a" fill="#F97316" name="High" />
                  <Bar dataKey="medium_alerts" stackId="a" fill="#EAB308" name="Medium" />
                  <Bar dataKey="low_alerts" stackId="a" fill="#3B82F6" name="Low" />
                  <Line 
                    type="monotone" 
                    dataKey="resolved_alerts" 
                    stroke="#22C55E" 
                    strokeWidth={2}
                    name="Resolved"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Alert Resolution Rate</CardTitle>
                <CardDescription>
                  Percentage of alerts resolved over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={alertTrends.map(alert => ({
                    ...alert,
                    total_alerts: alert.critical_alerts + alert.high_alerts + alert.medium_alerts + alert.low_alerts,
                    resolution_rate: alert.total_alerts > 0 ? (alert.resolved_alerts / alert.total_alerts) * 100 : 0
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="resolution_rate" 
                      stroke="#22C55E" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alert Status Summary</CardTitle>
                <CardDescription>
                  Current distribution of alert severities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: 'Critical', value: alertTrends[alertTrends.length - 1]?.critical_alerts || 0, color: '#EF4444' },
                    { label: 'High', value: alertTrends[alertTrends.length - 1]?.high_alerts || 0, color: '#F97316' },
                    { label: 'Medium', value: alertTrends[alertTrends.length - 1]?.medium_alerts || 0, color: '#EAB308' },
                    { label: 'Low', value: alertTrends[alertTrends.length - 1]?.low_alerts || 0, color: '#3B82F6' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span>{item.label}</span>
                      </div>
                      <div className="font-bold">{item.value}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Validation Rule Performance</CardTitle>
              <CardDescription>
                Success rate and trends for data quality rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={rulesPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" domain={[90, 100]} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="passed" fill="#22C55E" name="Passed" />
                  <Bar yAxisId="left" dataKey="failed" fill="#EF4444" name="Failed" />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="pass_rate" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    name="Pass Rate %"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rule Performance Summary</CardTitle>
              <CardDescription>
                Key metrics for validation rule execution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {rulesPerformanceData[rulesPerformanceData.length - 1]?.passed || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Rules Passed (Latest)</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">
                    {rulesPerformanceData[rulesPerformanceData.length - 1]?.failed || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Rules Failed (Latest)</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {rulesPerformanceData[rulesPerformanceData.length - 1]?.pass_rate?.toFixed(1) || 0}%
                  </div>
                  <div className="text-sm text-muted-foreground">Pass Rate (Latest)</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default QualityTrends;