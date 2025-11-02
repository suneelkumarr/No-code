/**
 * Executive Dashboard Component
 * High-level business metrics and KPIs for executive decision making
 */

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Calendar,
  Filter,
  Download,
  Share,
  RefreshCw,
  Eye,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Badge } from '../../../ui/badge';
import { Progress } from '../../../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../../../ui/dropdown-menu';

import { BarChart } from './charts/BarChart';
import { LineChart } from './charts/LineChart';
import { PieChart as CustomPieChart } from './charts/PieChart';
import { KPICard } from './charts/KPICard';

interface KPIMetric {
  name: string;
  value: number;
  target: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  description: string;
  category: 'financial' | 'operational' | 'customer' | 'strategic';
  lastUpdated: string;
}

interface TrendData {
  metric: string;
  period: string;
  current: number;
  previous: number;
  change: number;
  changePercentage: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'info';
  title: string;
  message: string;
  metric: string;
  value: number;
  threshold: number;
  timestamp: string;
  acknowledged: boolean;
}

interface Goal {
  id: string;
  name: string;
  category: string;
  current: number;
  target: number;
  progress: number;
  deadline: string;
  status: 'on-track' | 'at-risk' | 'off-track' | 'completed';
}

interface ExecutiveDashboardProps {
  timeRange?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  organization?: string;
  onExport?: (format: 'pdf' | 'excel' | 'png') => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  timeRange = 'month',
  organization,
  onExport
}) => {
  const [kpis, setKpis] = useState<KPIMetric[]>([]);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadDashboardData();
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        loadDashboardData();
      }, 300000); // Refresh every 5 minutes
      
      return () => clearInterval(interval);
    }
  }, [selectedTimeRange, autoRefresh]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch KPI data
      const kpiResponse = await fetch(`/api/executive/kpis?timeRange=${selectedTimeRange}`);
      const kpiData = await kpiResponse.json();
      setKpis(kpiData);

      // Fetch trends data
      const trendsResponse = await fetch(`/api/executive/trends?timeRange=${selectedTimeRange}`);
      const trendsData = await trendsResponse.json();
      setTrends(trendsData);

      // Fetch alerts
      const alertsResponse = await fetch('/api/executive/alerts');
      const alertsData = await alertsResponse.json();
      setAlerts(alertsData.alerts || []);

      // Fetch goals
      const goalsResponse = await fetch('/api/executive/goals');
      const goalsData = await goalsResponse.json();
      setGoals(goalsData);

      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to load executive dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: KPIMetric['status']) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: KPIMetric['status']) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const getTrendIcon = (trend: KPIMetric['trend']) => {
    switch (trend) {
      case 'up': return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'down': return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getGoalStatusColor = (status: Goal['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'on-track': return 'bg-blue-500';
      case 'at-risk': return 'bg-yellow-500';
      case 'off-track': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const handleExport = (format: 'pdf' | 'excel' | 'png') => {
    onExport?.(format);
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch(`/api/executive/alerts/${alertId}/acknowledge`, {
        method: 'POST'
      });
      
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      ));
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const criticalAlerts = alerts.filter(a => a.type === 'critical' && !a.acknowledged);
  const warningAlerts = alerts.filter(a => a.type === 'warning' && !a.acknowledged);
  const onTrackGoals = goals.filter(g => g.status === 'on-track').length;
  const atRiskGoals = goals.filter(g => g.status === 'at-risk' || g.status === 'off-track').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="executive-dashboard space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Executive Dashboard</h1>
          <p className="text-gray-600 mt-1">
            High-level business metrics and KPIs for strategic decision making
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-600">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </div>
          
          <Select value={selectedTimeRange} onValueChange={(value: any) => setSelectedTimeRange(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            Auto-refresh
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('png')}>
                Export as PNG
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Alert Summary */}
      {(criticalAlerts.length > 0 || warningAlerts.length > 0) && (
        <Card className="p-4 border-l-4 border-l-red-500 bg-red-50">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-red-900 mb-2">
                Active Alerts ({criticalAlerts.length + warningAlerts.length})
              </h3>
              <div className="space-y-2">
                {criticalAlerts.slice(0, 2).map((alert) => (
                  <div key={alert.id} className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm text-red-800">{alert.title}</span>
                    <Badge variant="destructive" className="text-xs">Critical</Badge>
                  </div>
                ))}
                {warningAlerts.slice(0, 2).map((alert) => (
                  <div key={alert.id} className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">{alert.title}</span>
                    <Badge variant="secondary" className="text-xs">Warning</Badge>
                  </div>
                ))}
              </div>
            </div>
            <Button variant="outline" size="sm">
              View All Alerts
            </Button>
          </div>
        </Card>
      )}

      {/* Key Performance Indicators */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Key Performance Indicators</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, index) => (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(kpi.status)}
                    <span className="text-sm font-medium text-gray-600">{kpi.category}</span>
                  </div>
                  <Badge className={getStatusColor(kpi.status)} variant="secondary">
                    {kpi.status}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{kpi.name}</h3>
                  <p className="text-sm text-gray-600">{kpi.description}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-900">
                      {kpi.value.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1">
                      {getTrendIcon(kpi.trend)}
                      <span className={`text-sm font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 
                        kpi.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {Math.abs(kpi.trendPercentage).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Target: {kpi.target.toLocaleString()}</span>
                    <span>{((kpi.value / kpi.target) * 100).toFixed(0)}% of target</span>
                  </div>

                  <Progress 
                    value={(kpi.value / kpi.target) * 100} 
                    className="h-2"
                  />
                </div>

                <div className="text-xs text-gray-500">
                  Updated {new Date(kpi.lastUpdated).toLocaleDateString()}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Trends and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </div>
          <div className="h-80">
            <LineChart
              data={trends.map(t => ({
                name: t.period,
                value: t.current
              }))}
              color="#3B82F6"
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Goal Progress</h3>
            <Button variant="ghost" size="sm">
              <Target className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-4">
            {goals.slice(0, 4).map((goal) => (
              <div key={goal.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{goal.name}</span>
                  <Badge 
                    className={`${getGoalStatusColor(goal.status)} text-white text-xs`}
                  >
                    {goal.status.replace('-', ' ')}
                  </Badge>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{goal.current.toLocaleString()} / {goal.target.toLocaleString()}</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-2" />
                <div className="text-xs text-gray-500">
                  Deadline: {new Date(goal.deadline).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 text-center">
          <div className="space-y-2">
            <div className="h-12 w-12 mx-auto bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{onTrackGoals}</p>
            <p className="text-sm text-gray-600">Goals On Track</p>
          </div>
        </Card>

        <Card className="p-6 text-center">
          <div className="space-y-2">
            <div className="h-12 w-12 mx-auto bg-yellow-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{atRiskGoals}</p>
            <p className="text-sm text-gray-600">Goals At Risk</p>
          </div>
        </Card>

        <Card className="p-6 text-center">
          <div className="space-y-2">
            <div className="h-12 w-12 mx-auto bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {kpis.filter(k => k.status === 'excellent' || k.status === 'good').length}
            </p>
            <p className="text-sm text-gray-600">KPIs Performing Well</p>
          </div>
        </Card>

        <Card className="p-6 text-center">
          <div className="space-y-2">
            <div className="h-12 w-12 mx-auto bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{criticalAlerts.length}</p>
            <p className="text-sm text-gray-600">Critical Alerts</p>
          </div>
        </Card>
      </div>

      {/* Detailed Analysis Tabs */}
      <Card className="p-6">
        <Tabs defaultValue="financial" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="financial">Financial</TabsTrigger>
            <TabsTrigger value="operational">Operational</TabsTrigger>
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="strategic">Strategic</TabsTrigger>
          </TabsList>

          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Revenue Trends</h4>
                <div className="h-64">
                  <BarChart
                    data={trends.filter(t => t.metric === 'revenue').map(t => ({
                      name: t.period,
                      value: t.current
                    }))}
                    color="#10B981"
                  />
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Profitability</h4>
                <div className="h-64">
                  <LineChart
                    data={trends.filter(t => t.metric === 'profit').map(t => ({
                      name: t.period,
                      value: t.current
                    }))}
                    color="#F59E0B"
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="operational" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Efficiency Metrics</h4>
                <div className="h-64">
                  <KPICard
                    title="Process Efficiency"
                    value={87}
                    target={90}
                    trend="up"
                    status="good"
                  />
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Resource Utilization</h4>
                <div className="h-64">
                  <CustomPieChart
                    data={[
                      { name: 'Utilized', value: 78 },
                      { name: 'Available', value: 22 }
                    ]}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="customer" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Customer Satisfaction & Engagement</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KPICard
                  title="CSAT Score"
                  value={4.2}
                  target={4.5}
                  trend="stable"
                  status="good"
                />
                <KPICard
                  title="NPS"
                  value={45}
                  target={50}
                  trend="up"
                  status="warning"
                />
                <KPICard
                  title="Response Time"
                  value={2.3}
                  target={2.0}
                  trend="down"
                  status="warning"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="strategic" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Strategic Initiative Progress</h4>
              <div className="space-y-4">
                {goals.filter(g => g.category === 'strategic').map((goal) => (
                  <div key={goal.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h5 className="font-medium">{goal.name}</h5>
                      <Badge 
                        className={`${getGoalStatusColor(goal.status)} text-white`}
                      >
                        {goal.status.replace('-', ' ')}
                      </Badge>
                    </div>
                    <Progress value={goal.progress} className="mb-2" />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>{goal.current} / {goal.target}</span>
                      <span>{goal.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
};