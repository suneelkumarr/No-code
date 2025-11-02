import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  Brain, 
  AlertTriangle,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

interface BusinessMetrics {
  id?: number;
  metric_name: string;
  metric_type: string;
  current_value: number;
  previous_value: number;
  target_value?: number;
  unit: string;
  format: string;
  calculated_at: string;
  metadata?: any;
}

interface RevenueMetrics {
  id?: number;
  date: string;
  mrr: number;
  arr: number;
  new_revenue: number;
  expansion_revenue: number;
  contraction_revenue: number;
  churned_revenue: number;
  net_revenue: number;
  gross_revenue: number;
  net_dollar_retention: number;
  customer_count: number;
  new_customers: number;
  churned_customers: number;
  average_revenue_per_user: number;
  average_revenue_per_account: number;
}

interface Insight {
  id?: number;
  insight_type: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact_score: number;
  confidence_level: number;
  actionable_steps: string[];
  related_metrics: string[];
  generated_at: string;
  is_acknowledged: boolean;
}

interface Goal {
  id?: number;
  goal_name: string;
  goal_type: string;
  target_value: number;
  current_value: number;
  target_date: string;
  progress_percentage: number;
  status: 'on_track' | 'at_risk' | 'behind' | 'achieved' | 'missed';
  milestones: Array<{
    name: string;
    target_date: string;
    target_value: number;
    achieved: boolean;
    achieved_at?: string;
  }>;
}

interface KPICardProps {
  kpi: BusinessMetrics;
  loading?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ kpi, loading }) => {
  const formatValue = (value: number, format: string, unit: string) => {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      case 'number':
        return new Intl.NumberFormat('en-US').format(value);
      default:
        return `${value} ${unit}`;
    }
  };

  const calculateChange = () => {
    if (!kpi.previous_value || kpi.previous_value === 0) return { percentage: 0, direction: 'neutral' as const };
    const change = ((kpi.current_value - kpi.previous_value) / kpi.previous_value) * 100;
    return {
      percentage: Math.abs(change),
      direction: change > 0 ? 'up' as const : change < 0 ? 'down' as const : 'neutral' as const
    };
  };

  const change = calculateChange();
  const targetAchievement = kpi.target_value ? (kpi.current_value / kpi.target_value) * 100 : null;

  const getTrendIcon = () => {
    switch (change.direction) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'achieved':
        return 'bg-green-500';
      case 'on_track':
        return 'bg-blue-500';
      case 'at_risk':
        return 'bg-yellow-500';
      case 'behind':
      case 'missed':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {kpi.metric_name}
        </CardTitle>
        <div className="flex items-center space-x-1">
          {getTrendIcon()}
          {targetAchievement && (
            <Badge variant="secondary" className={`text-xs ${getStatusColor(
              targetAchievement >= 100 ? 'achieved' : 
              targetAchievement >= 90 ? 'on_track' : 
              targetAchievement >= 70 ? 'at_risk' : 'behind'
            )} text-white`}>
              {targetAchievement.toFixed(0)}%
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">
              {loading ? '...' : formatValue(kpi.current_value, kpi.format, kpi.unit)}
            </div>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <span>
                Previous: {formatValue(kpi.previous_value || 0, kpi.format, kpi.unit)}
              </span>
              {change.direction !== 'neutral' && (
                <div className="flex items-center space-x-1">
                  {change.direction === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 text-green-500" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-red-500" />
                  )}
                  <span className={change.direction === 'up' ? 'text-green-500' : 'text-red-500'}>
                    {change.percentage.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          </div>
          {targetAchievement && (
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Target</div>
              <div className="text-sm font-medium">
                {formatValue(kpi.target_value!, kpi.format, kpi.unit)}
              </div>
            </div>
          )}
        </div>
        {targetAchievement && (
          <div className="mt-3">
            <Progress value={targetAchievement} className="h-2" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface AlertCardProps {
  insight: Insight;
  onAcknowledge: (id: number) => void;
  onDismiss: (id: number) => void;
}

const AlertCard: React.FC<AlertCardProps> = ({ insight, onAcknowledge, onDismiss }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50';
      case 'high':
        return 'border-orange-500 bg-orange-50';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-blue-500 bg-blue-50';
      default:
        return 'border-gray-500 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <Activity className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <Zap className="h-4 w-4 text-blue-500" />;
      default:
        return <Brain className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <Alert className={`${getSeverityColor(insight.severity)} border-l-4`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-2">
          {getSeverityIcon(insight.severity)}
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-medium">{insight.title}</h4>
              <Badge variant="outline" className="text-xs">
                {insight.severity.toUpperCase()}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Impact: {insight.impact_score}
              </Badge>
            </div>
            <AlertDescription className="mt-1 text-sm">
              {insight.description}
            </AlertDescription>
            {insight.actionable_steps && insight.actionable_steps.length > 0 && (
              <div className="mt-2">
                <div className="text-xs font-medium text-muted-foreground mb-1">Action Items:</div>
                <ul className="text-xs space-y-1">
                  {insight.actionable_steps.slice(0, 3).map((step, index) => (
                    <li key={index} className="flex items-start space-x-1">
                      <span className="text-blue-500">•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <div className="flex space-x-1">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => onAcknowledge(insight.id!)}
            className="text-xs"
          >
            Acknowledge
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => onDismiss(insight.id!)}
            className="text-xs"
          >
            Dismiss
          </Button>
        </div>
      </div>
    </Alert>
  );
};

interface GoalCardProps {
  goal: Goal;
  onUpdateProgress: (id: number, value: number) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, onUpdateProgress }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'achieved':
        return 'bg-green-500';
      case 'on_track':
        return 'bg-blue-500';
      case 'at_risk':
        return 'bg-yellow-500';
      case 'behind':
      case 'missed':
        return 'bg-red-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'achieved':
        return <Target className="h-4 w-4 text-green-500" />;
      case 'on_track':
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'at_risk':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'behind':
      case 'missed':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{goal.goal_name}</CardTitle>
            <CardDescription className="text-sm">
              Target: {new Intl.NumberFormat('en-US').format(goal.target_value)}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            {getStatusIcon(goal.status)}
            <Badge className={`${getStatusColor(goal.status)} text-white`}>
              {goal.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{goal.progress_percentage.toFixed(1)}%</span>
            </div>
            <Progress value={goal.progress_percentage} className="h-3" />
          </div>
          
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-muted-foreground">Current</div>
              <div className="text-lg font-semibold">
                {new Intl.NumberFormat('en-US').format(goal.current_value)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Target Date</div>
              <div className="text-sm font-medium">
                {new Date(goal.target_date).toLocaleDateString()}
              </div>
            </div>
          </div>

          {goal.milestones && goal.milestones.length > 0 && (
            <div>
              <div className="text-sm font-medium mb-2">Milestones</div>
              <div className="space-y-2">
                {goal.milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        milestone.achieved ? 'bg-green-500' : 'bg-gray-300'
                      }`} />
                      <span className={milestone.achieved ? 'line-through text-muted-foreground' : ''}>
                        {milestone.name}
                      </span>
                    </div>
                    <span className="text-muted-foreground">
                      {new Date(milestone.target_date).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

interface RevenueChartProps {
  data: Array<{
    date: string;
    mrr: number;
    arr: number;
    new_revenue: number;
    net_revenue: number;
  }>;
}

const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
  // Simple revenue visualization using divs (replace with proper chart library)
  const maxMRR = Math.max(...data.map(d => d.mrr));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Evolution</CardTitle>
        <CardDescription>MRR and ARR trends over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm">MRR</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">ARR</span>
            </div>
          </div>
          <div className="space-y-2">
            {data.slice(-7).map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-20 text-sm text-muted-foreground">
                  {new Date(item.date).toLocaleDateString()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="h-4 bg-blue-500 rounded"
                      style={{ width: `${(item.mrr / maxMRR) * 100}%` }}
                    ></div>
                    <span className="text-sm">
                      ${(item.mrr / 1000).toFixed(0)}K
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface UserAnalyticsChartProps {
  data: {
    total_users: number;
    active_users: number;
    new_users: number;
    retention_rate: number;
    engagement_score: number;
  };
}

const UserAnalyticsChart: React.FC<UserAnalyticsChartProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Analytics</CardTitle>
        <CardDescription>User engagement and retention metrics</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Users</span>
              <span className="text-sm font-medium">
                {new Intl.NumberFormat('en-US').format(data.total_users)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Active Users</span>
              <span className="text-sm font-medium">
                {new Intl.NumberFormat('en-US').format(data.active_users)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">New Users</span>
              <span className="text-sm font-medium">
                {new Intl.NumberFormat('en-US').format(data.new_users)}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Retention Rate</span>
                <span className="text-sm font-medium">{data.retention_rate.toFixed(1)}%</span>
              </div>
              <Progress value={data.retention_rate} className="h-2" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Engagement Score</span>
                <span className="text-sm font-medium">{data.engagement_score.toFixed(0)}</span>
              </div>
              <Progress value={data.engagement_score} className="h-2" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const BusinessAnalyticsDashboard: React.FC = () => {
  const [kpis, setKpis] = useState<BusinessMetrics[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueMetrics | null>(null);
  const [userAnalytics, setUserAnalytics] = useState<any>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [alerts, setAlerts] = useState<Insight[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [revenueChartData, setRevenueChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock API calls - replace with actual API endpoints
      const mockKpis: BusinessMetrics[] = [
        {
          metric_name: 'Monthly Recurring Revenue',
          metric_type: 'revenue',
          current_value: 127500,
          previous_value: 118200,
          target_value: 150000,
          unit: 'USD',
          format: 'currency',
          calculated_at: new Date().toISOString()
        },
        {
          metric_name: 'Customer Churn Rate',
          metric_type: 'user',
          current_value: 5.2,
          previous_value: 6.1,
          target_value: 3.0,
          unit: '%',
          format: 'percentage',
          calculated_at: new Date().toISOString()
        },
        {
          metric_name: 'User Activation Rate',
          metric_type: 'user',
          current_value: 73.5,
          previous_value: 68.2,
          target_value: 80.0,
          unit: '%',
          format: 'percentage',
          calculated_at: new Date().toISOString()
        },
        {
          metric_name: 'Feature Adoption Rate',
          metric_type: 'operational',
          current_value: 84.1,
          previous_value: 79.3,
          target_value: 90.0,
          unit: '%',
          format: 'percentage',
          calculated_at: new Date().toISOString()
        }
      ];

      const mockRevenue: RevenueMetrics = {
        date: new Date().toISOString().split('T')[0],
        mrr: 127500,
        arr: 1530000,
        new_revenue: 18500,
        expansion_revenue: 3200,
        contraction_revenue: 800,
        churned_revenue: 1200,
        net_revenue: 19700,
        gross_revenue: 21700,
        net_dollar_retention: 115.5,
        customer_count: 1250,
        new_customers: 45,
        churned_customers: 8,
        average_revenue_per_user: 102,
        average_revenue_per_account: 1224
      };

      const mockUserAnalytics = {
        total_users: 8945,
        active_users: 5623,
        new_users: 145,
        retention_rate: 78.5,
        engagement_score: 82.3
      };

      const mockInsights: Insight[] = [
        {
          id: 1,
          insight_type: 'alert',
          title: 'MRR Growth Opportunity',
          description: 'Monthly Recurring Revenue is growing steadily but could accelerate with targeted upselling.',
          severity: 'medium',
          impact_score: 75,
          confidence_level: 85,
          actionable_steps: [
            'Launch tiered pricing strategy',
            'Implement referral program',
            'Expand premium features'
          ],
          related_metrics: ['MRR', 'ARPU', 'Customer Growth'],
          generated_at: new Date().toISOString(),
          is_acknowledged: false
        },
        {
          id: 2,
          insight_type: 'recommendation',
          title: 'User Activation Improvement',
          description: 'New user activation rate has improved 7.7% this month. Continue focus on onboarding optimization.',
          severity: 'low',
          impact_score: 60,
          confidence_level: 90,
          actionable_steps: [
            'Document successful onboarding practices',
            'Share best practices with team',
            'Set higher activation targets'
          ],
          related_metrics: ['Activation Rate', 'User Onboarding'],
          generated_at: new Date().toISOString(),
          is_acknowledged: false
        }
      ];

      const mockAlerts: Insight[] = [
        {
          id: 3,
          insight_type: 'anomaly',
          title: 'Churn Rate Spike',
          description: 'Customer churn rate increased by 14.8% this week. Investigate potential causes.',
          severity: 'high',
          impact_score: 85,
          confidence_level: 95,
          actionable_steps: [
            'Analyze recent customer feedback',
            'Review support ticket patterns',
            'Check for product issues',
            'Reach out to at-risk customers'
          ],
          related_metrics: ['Churn Rate', 'Customer Support'],
          generated_at: new Date().toISOString(),
          is_acknowledged: false
        }
      ];

      const mockGoals: Goal[] = [
        {
          id: 1,
          goal_name: 'Increase MRR to $150K',
          goal_type: 'growth_target',
          target_value: 150000,
          current_value: 127500,
          target_date: '2025-12-31',
          progress_percentage: 85.0,
          status: 'on_track',
          milestones: [
            {
              name: 'Hit $100K MRR',
              target_date: '2025-03-31',
              target_value: 100000,
              achieved: true,
              achieved_at: '2025-03-15'
            },
            {
              name: 'Hit $125K MRR',
              target_date: '2025-06-30',
              target_value: 125000,
              achieved: true,
              achieved_at: '2025-05-20'
            },
            {
              name: 'Hit $150K MRR',
              target_date: '2025-12-31',
              target_value: 150000,
              achieved: false
            }
          ]
        },
        {
          id: 2,
          goal_name: 'Reduce Churn Rate to 3%',
          goal_type: 'efficiency_target',
          target_value: 3.0,
          current_value: 5.2,
          target_date: '2025-09-30',
          progress_percentage: 57.7,
          status: 'at_risk',
          milestones: [
            {
              name: 'Reduce to 5%',
              target_date: '2025-06-30',
              target_value: 5.0,
              achieved: true,
              achieved_at: '2025-06-15'
            },
            {
              name: 'Reduce to 3%',
              target_date: '2025-09-30',
              target_value: 3.0,
              achieved: false
            }
          ]
        }
      ];

      const mockRevenueChart = [
        { date: '2025-10-25', mrr: 118200, arr: 1418400, new_revenue: 15200, net_revenue: 16400 },
        { date: '2025-10-26', mrr: 119500, arr: 1434000, new_revenue: 16800, net_revenue: 18100 },
        { date: '2025-10-27', mrr: 120800, arr: 1449600, new_revenue: 17200, net_revenue: 18900 },
        { date: '2025-10-28', mrr: 122100, arr: 1465200, new_revenue: 17600, net_revenue: 19500 },
        { date: '2025-10-29', mrr: 123400, arr: 1480800, new_revenue: 17900, net_revenue: 19800 },
        { date: '2025-10-30', mrr: 124700, arr: 1496400, new_revenue: 18200, net_revenue: 20100 },
        { date: '2025-10-31', mrr: 126000, arr: 1512000, new_revenue: 18400, net_revenue: 20300 },
        { date: '2025-11-01', mrr: 127500, arr: 1530000, new_revenue: 18500, net_revenue: 19700 }
      ];

      setKpis(mockKpis);
      setRevenueData(mockRevenue);
      setUserAnalytics(mockUserAnalytics);
      setInsights(mockInsights);
      setAlerts(mockAlerts);
      setGoals(mockGoals);
      setRevenueChartData(mockRevenueChart);
      setError(null);
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledgeInsight = async (id: number) => {
    // Mock acknowledge - replace with actual API call
    setInsights(prev => prev.map(insight => 
      insight.id === id ? { ...insight, is_acknowledged: true } : insight
    ));
  };

  const handleDismissInsight = async (id: number) => {
    // Mock dismiss - replace with actual API call
    setInsights(prev => prev.filter(insight => insight.id !== id));
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  };

  if (error) {
    return (
      <div className="p-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Business Analytics</h1>
          <p className="text-muted-foreground">
            Real-time insights into your business performance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={fetchDashboardData} disabled={loading}>
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Badge variant="secondary" className="animate-pulse">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
            Live
          </Badge>
        </div>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-red-500" />
            Active Alerts
          </h2>
          <div className="space-y-3">
            {alerts.map(alert => (
              <AlertCard
                key={alert.id}
                insight={alert}
                onAcknowledge={handleAcknowledgeInsight}
                onDismiss={handleDismissInsight}
              />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* KPI Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi, index) => (
              <KPICard key={index} kpi={kpi} loading={loading} />
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {revenueData && <RevenueChart data={revenueChartData} />}
            {userAnalytics && <UserAnalyticsChart data={userAnalytics} />}
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          {revenueData && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">MRR</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${(revenueData.mrr / 1000).toFixed(0)}K
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Monthly Recurring Revenue
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">ARR</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${(revenueData.arr / 1000000).toFixed(1)}M
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Annual Recurring Revenue
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Revenue</CardTitle>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    ${(revenueData.new_revenue / 1000).toFixed(0)}K
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This month
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Dollar Retention</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {revenueData.net_dollar_retention.toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Expansion - Churn
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          {userAnalytics && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Intl.NumberFormat('en-US').format(userAnalytics.total_users)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Active: {new Intl.NumberFormat('en-US').format(userAnalytics.active_users)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {userAnalytics.retention_rate.toFixed(1)}%
                  </div>
                  <Progress value={userAnalytics.retention_rate} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Engagement Score</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {userAnalytics.engagement_score.toFixed(0)}
                  </div>
                  <Progress value={userAnalytics.engagement_score} className="mt-2" />
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">AI-Generated Insights</h2>
            {insights.length === 0 ? (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <div className="text-center">
                    <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">No insights available</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {insights.map(insight => (
                  <AlertCard
                    key={insight.id}
                    insight={insight}
                    onAcknowledge={handleAcknowledgeInsight}
                    onDismiss={handleDismissInsight}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Goal Tracking</h2>
              <Button>
                <Target className="h-4 w-4 mr-2" />
                Add Goal
              </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {goals.map(goal => (
                <GoalCard key={goal.id} goal={goal} onUpdateProgress={() => {}} />
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessAnalyticsDashboard;