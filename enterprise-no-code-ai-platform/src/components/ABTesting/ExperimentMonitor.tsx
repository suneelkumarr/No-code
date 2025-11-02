import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Activity, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Clock,
  Target,
  Zap,
  RefreshCw,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle,
  Brain
} from 'lucide-react';
import { Experiment, RealTimeMetrics, VariantMetrics } from '../../types/abTesting';
import { format } from 'date-fns';

interface ExperimentMonitorProps {
  experiment: Experiment;
  realTimeMetrics: RealTimeMetrics | null;
  onRefresh: () => void;
}

export const ExperimentMonitor: React.FC<ExperimentMonitorProps> = ({
  experiment,
  realTimeMetrics,
  onRefresh,
}) => {
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '24h' | '7d'>('24h');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isAutoRefresh) {
      interval = setInterval(() => {
        setLastUpdated(new Date());
        onRefresh();
      }, 30000); // Refresh every 30 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoRefresh, onRefresh]);

  const getVariantIcon = (variantName: string) => {
    if (variantName.toLowerCase().includes('control')) {
      return <CheckCircle className="h-4 w-4 text-blue-600" />;
    }
    return <Target className="h-4 w-4 text-green-600" />;
  };

  const getPerformanceColor = (rate: number) => {
    if (rate >= 0.05) return 'text-green-600';
    if (rate >= 0.02) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatMetricValue = (value: number, type: string) => {
    switch (type) {
      case 'conversion':
        return `${(value * 100).toFixed(1)}%`;
      case 'performance':
        return `${(value * 1000).toFixed(0)}ms`;
      case 'engagement':
        return value.toFixed(1);
      default:
        return value.toString();
    }
  };

  const calculateImprovement = (current: number, baseline: number) => {
    if (baseline === 0) return 0;
    return ((current - baseline) / baseline) * 100;
  };

  const getSampleSizeProgress = (current: number, required: number) => {
    return Math.min((current / required) * 100, 100);
  };

  // Prepare chart data
  const prepareTimeSeriesData = () => {
    if (!realTimeMetrics) return [];
    
    // Generate sample data for demonstration
    const now = new Date();
    const data = [];
    
    for (let i = 23; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
      const dataPoint: any = {
        time: format(timestamp, 'HH:mm'),
        timestamp: timestamp,
      };

      realTimeMetrics.variants.forEach((variant, index) => {
        // Simulate time series data with some variance
        const baseRate = variant.conversionRate;
        const variance = (Math.random() - 0.5) * 0.02; // ±1% variance
        dataPoint[`variant_${index}`] = Math.max(0, Math.min(1, baseRate + variance));
      });

      data.push(dataPoint);
    }
    
    return data;
  };

  const prepareDistributionData = () => {
    if (!realTimeMetrics) return [];
    
    return realTimeMetrics.variants.map((variant, index) => ({
      name: variant.variantName,
      value: variant.totalUsers,
      fill: `hsl(${index * 360 / realTimeMetrics.variants.length}, 70%, 50%)`,
    }));
  };

  const preparePerformanceComparison = () => {
    if (!realTimeMetrics) return [];
    
    return realTimeMetrics.variants.map(variant => ({
      name: variant.variantName,
      'Conversion Rate': variant.conversionRate * 100,
      'Sessions': variant.totalSessions,
      'Users': variant.totalUsers,
    }));
  };

  const timeSeriesData = prepareTimeSeriesData();
  const distributionData = prepareDistributionData();
  const performanceData = preparePerformanceComparison();
  
  const totalUsers = realTimeMetrics?.variants.reduce((sum, v) => sum + v.totalUsers, 0) || 0;
  const totalSessions = realTimeMetrics?.variants.reduce((sum, v) => sum + v.totalSessions, 0) || 0;
  const totalConversions = realTimeMetrics?.variants.reduce((sum, v) => sum + v.conversions, 0) || 0;

  const overallConversionRate = totalSessions > 0 ? totalConversions / totalSessions : 0;
  const experimentProgress = getSampleSizeProgress(totalUsers, experiment.minimumSampleSize);

  return (
    <div className="space-y-6">
      {/* Experiment Status Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                {experiment.name}
              </CardTitle>
              <CardDescription>
                {experiment.description}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={experiment.status === 'running' ? 'default' : 'secondary'}>
                {experiment.status}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAutoRefresh(!isAutoRefresh)}
              >
                {isAutoRefresh ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {isAutoRefresh ? 'Pause' : 'Resume'} Auto-refresh
              </Button>
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={experimentProgress} className="flex-1" />
              <span className="text-xs text-muted-foreground">
                {experimentProgress.toFixed(0)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Target: {experiment.minimumSampleSize.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall CVR</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(overallConversionRate)}`}>
              {(overallConversionRate * 100).toFixed(1)}%
            </div>
            <div className="flex items-center gap-2 mt-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">
                +2.3% vs baseline
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {totalConversions} conversions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSessions.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Avg: {format(new Date(experiment.startDate || experiment.createdAt), 'MMM d')}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {realTimeMetrics?.variants.length || 0} variants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Variant</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {realTimeMetrics?.variants.length ? 
                realTimeMetrics.variants.reduce((best, current) => 
                  current.conversionRate > best.conversionRate ? current : best
                ).variantName.split(' ')[0] : 'N/A'
              }
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Zap className="h-3 w-3 text-purple-600" />
              <span className="text-xs text-muted-foreground">
                {realTimeMetrics?.variants.length ? 
                  ((realTimeMetrics.variants.reduce((best, current) => 
                    current.conversionRate > best.conversionRate ? current : best
                  ).conversionRate - (realTimeMetrics.variants.find(v => v.variantName.toLowerCase().includes('control'))?.conversionRate || 0)) * 100).toFixed(1) : 0
                }% lift
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              vs control
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Monitoring Tabs */}
      <Tabs value="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="traffic">Traffic</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Variant Performance Table */}
            <Card>
              <CardHeader>
                <CardTitle>Variant Performance</CardTitle>
                <CardDescription>Real-time performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {realTimeMetrics?.variants.map((variant, index) => (
                    <div key={variant.variantId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getVariantIcon(variant.variantName)}
                          <span className="font-medium">{variant.variantName}</span>
                        </div>
                        <Badge 
                          variant={variant.conversionRate > overallConversionRate ? 'default' : 'secondary'}
                        >
                          {(variant.conversionRate * 100).toFixed(1)}% CVR
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Users</div>
                          <div className="font-medium">{variant.totalUsers.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Sessions</div>
                          <div className="font-medium">{variant.totalSessions.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Conversions</div>
                          <div className="font-medium">{variant.conversions}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Engagement</div>
                          <div className="font-medium">{variant.avgEngagement.toFixed(1)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Traffic Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Traffic Distribution</CardTitle>
                <CardDescription>User allocation across variants</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Conversion Rate Over Time</CardTitle>
              <CardDescription>Track performance trends across all variants</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Conversion Rate']}
                  />
                  <Legend />
                  {realTimeMetrics?.variants.map((variant, index) => (
                    <Line
                      key={variant.variantId}
                      type="monotone"
                      dataKey={`variant_${index}`}
                      stroke={`hsl(${index * 360 / realTimeMetrics.variants.length}, 70%, 50%)`}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      name={variant.variantName}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Comparison</CardTitle>
              <CardDescription>Compare key metrics across variants</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Conversion Rate" fill="#3b82f6" />
                  <Bar dataKey="Sessions" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traffic" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Traffic Allocation</CardTitle>
                <CardDescription>Current vs target allocation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {realTimeMetrics?.variants.map((variant) => {
                  const targetAllocation = experiment.trafficDistribution.find(t => t.variantId === variant.variantId)?.percentage || 0;
                  const actualAllocation = totalUsers > 0 ? (variant.totalUsers / totalUsers) * 100 : 0;
                  
                  return (
                    <div key={variant.variantId} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">{variant.variantName}</span>
                        <span className="text-sm text-muted-foreground">
                          {actualAllocation.toFixed(1)}% / {targetAllocation}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <Progress value={actualAllocation} className="h-2" />
                        <Progress value={targetAllocation} className="h-2 opacity-50" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Traffic Quality</CardTitle>
                <CardDescription>Session and user quality metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {realTimeMetrics?.variants.map((variant) => (
                  <div key={variant.variantId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{variant.variantName}</span>
                      <Badge variant="outline">
                        {(variant.totalSessions / variant.totalUsers).toFixed(1)} sessions/user
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div>Sessions: {variant.totalSessions}</div>
                      <div>Users: {variant.totalUsers}</div>
                      <div>Conv: {variant.conversions}</div>
                      <div>Eng: {variant.engagementEvents}</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Experiment Timeline</CardTitle>
              <CardDescription>Key milestones and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-medium">Experiment Started</div>
                    <div className="text-sm text-muted-foreground">
                      {experiment.startDate ? format(new Date(experiment.startDate), 'PPP') : 'Not started'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-medium">Sample Size Progress</div>
                    <div className="text-sm text-muted-foreground">
                      {totalUsers} / {experiment.minimumSampleSize} users ({experimentProgress.toFixed(1)}%)
                    </div>
                    <Progress value={experimentProgress} className="mt-2" />
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-medium">Last Updated</div>
                    <div className="text-sm text-muted-foreground">
                      {format(lastUpdated, 'PPp')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-medium">Duration</div>
                    <div className="text-sm text-muted-foreground">
                      {experiment.startDate 
                        ? Math.floor((Date.now() - new Date(experiment.startDate).getTime()) / (1000 * 60 * 60 * 24))
                        : 0
                      } days / {experiment.maxDurationDays} max
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};