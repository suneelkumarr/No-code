import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Activity, 
  Clock,
  DollarSign,
  Zap,
  Target,
  Award,
  Calendar,
  Download
} from 'lucide-react';

interface Team {
  id: string;
  name: string;
  plan: string;
}

interface TeamAnalyticsProps {
  team: Team;
}

interface AnalyticsData {
  memberActivity: {
    totalActiveMembers: number;
    newMembersThisMonth: number;
    memberGrowthRate: number;
    avgSessionTime: number;
  };
  projectMetrics: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    projectSuccessRate: number;
    avgProjectDuration: number;
  };
  aiUsage: {
    totalRequests: number;
    totalTokensUsed: number;
    totalCost: number;
    avgCostPerRequest: number;
    topModels: Array<{ name: string; count: number }>;
  };
  performance: {
    systemUptime: number;
    avgResponseTime: number;
    errorRate: number;
    throughputRequests: number;
  };
  billing: {
    currentMonthCost: number;
    projectedMonthlyCost: number;
    costVsBudget: number;
    planUtilization: number;
  };
}

const TeamAnalytics: React.FC<TeamAnalyticsProps> = ({ team }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadAnalytics();
  }, [team.id, timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockAnalytics: AnalyticsData = {
        memberActivity: {
          totalActiveMembers: 8,
          newMembersThisMonth: 2,
          memberGrowthRate: 28.5,
          avgSessionTime: 2.3 // hours
        },
        projectMetrics: {
          totalProjects: 12,
          activeProjects: 8,
          completedProjects: 45,
          projectSuccessRate: 94.2,
          avgProjectDuration: 14.5 // days
        },
        aiUsage: {
          totalRequests: 15420,
          totalTokensUsed: 2847593,
          totalCost: 234.75,
          avgCostPerRequest: 0.015,
          topModels: [
            { name: 'GPT-4', count: 8542 },
            { name: 'Claude-3', count: 4231 },
            { name: 'Gemini Pro', count: 2647 }
          ]
        },
        performance: {
          systemUptime: 99.8,
          avgResponseTime: 156,
          errorRate: 0.12,
          throughputRequests: 1450
        },
        billing: {
          currentMonthCost: 234.75,
          projectedMonthlyCost: 267.30,
          costVsBudget: 78.2,
          planUtilization: 65.4
        }
      };

      setTimeout(() => {
        setAnalytics(mockAnalytics);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Failed to load analytics:', error);
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}min`;
    return `${(minutes / 60).toFixed(1)}h`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 mb-2 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Analytics</h2>
          <p className="text-gray-600">
            Performance metrics and insights for {team.name}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.memberActivity.totalActiveMembers}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              +{analytics.memberActivity.newMembersThisMonth} this month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Project Success</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(analytics.projectMetrics.projectSuccessRate)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              {analytics.projectMetrics.completedProjects} completed
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Requests</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(analytics.aiUsage.totalRequests)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              {formatNumber(analytics.aiUsage.totalTokensUsed)} tokens
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics.billing.currentMonthCost)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
              {formatPercentage(analytics.billing.planUtilization)} used
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(analytics.performance.systemUptime)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="mr-1 h-3 w-3" />
              {formatDuration(analytics.performance.avgResponseTime)} avg
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Member Growth</CardTitle>
                <CardDescription>Team member activity and growth</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current Active Members</span>
                  <Badge variant="secondary">{analytics.memberActivity.totalActiveMembers}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Growth Rate</span>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">{formatPercentage(analytics.memberActivity.memberGrowthRate)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Average Session Time</span>
                  <span className="text-sm font-medium">{analytics.memberActivity.avgSessionTime}h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">New This Month</span>
                  <Badge variant="outline">+{analytics.memberActivity.newMembersThisMonth}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Project Metrics</CardTitle>
                <CardDescription>Project status and success rates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Total Projects</span>
                  <Badge variant="secondary">{analytics.projectMetrics.totalProjects}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Active Projects</span>
                  <Badge variant="default">{analytics.projectMetrics.activeProjects}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Success Rate</span>
                  <div className="flex items-center gap-1">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-medium">{formatPercentage(analytics.projectMetrics.projectSuccessRate)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Avg Duration</span>
                  <span className="text-sm font-medium">{analytics.projectMetrics.avgProjectDuration} days</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>AI Usage Overview</CardTitle>
                <CardDescription>API requests and token consumption</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Total Requests</span>
                  <span className="text-sm font-medium">{formatNumber(analytics.aiUsage.totalRequests)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Total Tokens</span>
                  <span className="text-sm font-medium">{formatNumber(analytics.aiUsage.totalTokensUsed)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Average Cost/Request</span>
                  <span className="text-sm font-medium">{formatCurrency(analytics.aiUsage.avgCostPerRequest)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Total Cost</span>
                  <Badge variant="secondary">{formatCurrency(analytics.aiUsage.totalCost)}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top AI Models</CardTitle>
                <CardDescription>Most frequently used models</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.aiUsage.topModels.map((model, index) => (
                    <div key={model.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          index === 0 ? 'bg-blue-500' :
                          index === 1 ? 'bg-green-500' :
                          index === 2 ? 'bg-yellow-500' : 'bg-gray-400'
                        }`}></div>
                        <span className="text-sm font-medium">{model.name}</span>
                      </div>
                      <Badge variant="outline">{formatNumber(model.count)}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Performance</CardTitle>
                <CardDescription>Infrastructure and response metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">System Uptime</span>
                  <div className="flex items-center gap-1">
                    <Activity className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">{formatPercentage(analytics.performance.systemUptime)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Avg Response Time</span>
                  <span className="text-sm font-medium">{formatDuration(analytics.performance.avgResponseTime)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Error Rate</span>
                  <div className="flex items-center gap-1">
                    {analytics.performance.errorRate < 1 ? (
                      <TrendingDown className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingUp className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm font-medium">{formatPercentage(analytics.performance.errorRate)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Requests/Second</span>
                  <span className="text-sm font-medium">{formatNumber(analytics.performance.throughputRequests)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Billing Summary</CardTitle>
                <CardDescription>Cost analysis and budget tracking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Current Month</span>
                  <Badge variant="secondary">{formatCurrency(analytics.billing.currentMonthCost)}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Projected</span>
                  <span className="text-sm font-medium">{formatCurrency(analytics.billing.projectedMonthlyCost)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Budget Used</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${analytics.billing.costVsBudget}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{formatPercentage(analytics.billing.costVsBudget)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Plan Utilization</span>
                  <Badge variant={analytics.billing.planUtilization > 80 ? "destructive" : "default"}>
                    {formatPercentage(analytics.billing.planUtilization)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Trend Analysis</CardTitle>
              <CardDescription>Historical data and predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-12">
                <BarChart3 className="mx-auto h-16 w-16 mb-4" />
                <p>Historical charts and trend analysis would be displayed here</p>
                <p className="text-sm">Integration with charting libraries like Chart.js or D3.js</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeamAnalytics;