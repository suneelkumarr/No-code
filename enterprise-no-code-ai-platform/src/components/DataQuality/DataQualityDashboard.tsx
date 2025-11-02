import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  Database,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Shield,
  Filter,
  Settings,
  PlayCircle,
  PauseCircle,
  RefreshCw,
  BarChart3,
  Activity,
  Target,
  Zap
} from 'lucide-react';

interface DashboardData {
  qualityMetrics: any;
  recentAlerts: any[];
  rulePerformance: any[];
  anomalyTrends: any[];
  cleansingSuggestions: any[];
  summary: {
    totalSources: number;
    totalRules: number;
    activeAlerts: number;
    pendingSuggestions: number;
    avgQualityScore: number;
  };
}

interface QualityScore {
  dimension: string;
  score: number;
  weight: number;
  color: string;
}

const DataQualityDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time monitoring interval
    const interval = setInterval(() => {
      if (isMonitoring) {
        fetchDashboardData();
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [isMonitoring, selectedTimeRange]);

  const fetchDashboardData = async () => {
    try {
      // Simulate API call - replace with actual API
      const mockData: DashboardData = {
        qualityMetrics: {
          overall_quality_score: 92.5,
          completeness_score: 95.2,
          accuracy_score: 91.8,
          consistency_score: 93.1,
          timeliness_score: 89.4
        },
        recentAlerts: [
          {
            id: 1,
            severity: 'high',
            title: 'Completeness rule failed for user_table',
            description: '5.2% of records have missing email addresses',
            created_at: '2023-12-01T10:30:00Z',
            status: 'active'
          },
          {
            id: 2,
            severity: 'medium',
            title: 'Format validation warning',
            description: 'Phone number format inconsistencies detected',
            created_at: '2023-12-01T09:15:00Z',
            status: 'active'
          },
          {
            id: 3,
            severity: 'critical',
            title: 'Anomaly detected in sales_data',
            description: 'Unusual pattern detected - 78% increase in outlier values',
            created_at: '2023-12-01T08:45:00Z',
            status: 'active'
          }
        ],
        rulePerformance: [
          {
            name: 'Email Completeness Check',
            rule_type: 'completeness',
            total_executions: 156,
            passed_executions: 148,
            failed_executions: 8,
            avg_pass_rate: 94.8,
            last_execution_date: '2023-12-01T10:30:00Z'
          },
          {
            name: 'Unique Constraint Validation',
            rule_type: 'uniqueness',
            total_executions: 142,
            passed_executions: 139,
            failed_executions: 3,
            avg_pass_rate: 97.9,
            last_execution_date: '2023-12-01T10:25:00Z'
          },
          {
            name: 'Phone Format Check',
            rule_type: 'format',
            total_executions: 98,
            passed_executions: 89,
            failed_executions: 9,
            avg_pass_rate: 90.8,
            last_execution_date: '2023-12-01T10:20:00Z'
          }
        ],
        anomalyTrends: [
          { detection_date: '2023-11-25', critical_count: 2, high_count: 5, medium_count: 12, low_count: 8 },
          { detection_date: '2023-11-26', critical_count: 1, high_count: 3, medium_count: 8, low_count: 15 },
          { detection_date: '2023-11-27', critical_count: 0, high_count: 7, medium_count: 10, low_count: 6 },
          { detection_date: '2023-11-28', critical_count: 3, high_count: 2, medium_count: 14, low_count: 9 },
          { detection_date: '2023-11-29', critical_count: 1, high_count: 4, medium_count: 11, low_count: 12 },
          { detection_date: '2023-11-30', critical_count: 0, high_count: 6, medium_count: 7, low_count: 10 },
          { detection_date: '2023-12-01', critical_count: 1, high_count: 3, medium_count: 9, low_count: 5 }
        ],
        cleansingSuggestions: [
          {
            id: 1,
            source_name: 'customer_db',
            table_name: 'users',
            column_name: 'email',
            issue_type: 'inconsistent_format',
            issue_description: 'Email format inconsistencies in 3.2% of values',
            confidence_score: 0.89,
            estimated_effort: 'low',
            created_at: '2023-12-01T10:00:00Z'
          },
          {
            id: 2,
            source_name: 'sales_db',
            table_name: 'transactions',
            column_name: 'amount',
            issue_type: 'missing_values',
            issue_description: 'Missing transaction amounts in 2.1% of records',
            confidence_score: 0.92,
            estimated_effort: 'medium',
            created_at: '2023-12-01T09:30:00Z'
          },
          {
            id: 3,
            source_name: 'product_db',
            table_name: 'products',
            column_name: 'category',
            issue_type: 'duplicate_records',
            issue_description: 'Duplicate product categories detected',
            confidence_score: 0.76,
            estimated_effort: 'high',
            created_at: '2023-12-01T09:00:00Z'
          }
        ],
        summary: {
          totalSources: 8,
          totalRules: 24,
          activeAlerts: 3,
          pendingSuggestions: 7,
          avgQualityScore: 92.5
        }
      };

      setDashboardData(mockData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 90) return 'text-yellow-600';
    if (score >= 80) return 'text-orange-600';
    return 'text-red-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const qualityScores: QualityScore[] = [
    { dimension: 'Completeness', score: 95.2, weight: 0.3, color: '#22C55E' },
    { dimension: 'Accuracy', score: 91.8, weight: 0.4, color: '#3B82F6' },
    { dimension: 'Consistency', score: 93.1, weight: 0.2, color: '#8B5CF6' },
    { dimension: 'Timeliness', score: 89.4, weight: 0.1, color: '#F59E0B' }
  ];

  const COLORS = ['#22C55E', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#6366F1'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-12 w-12 mx-auto text-red-500 mb-4" />
        <h3 className="text-lg font-semibold mb-2">Failed to load dashboard</h3>
        <p className="text-gray-600 mb-4">Unable to fetch data quality metrics.</p>
        <Button onClick={fetchDashboardData}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Quality Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage data quality across your organization
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button
            variant={isMonitoring ? "default" : "outline"}
            onClick={() => setIsMonitoring(!isMonitoring)}
            size="sm"
          >
            {isMonitoring ? (
              <>
                <PauseCircle className="h-4 w-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <PlayCircle className="h-4 w-4 mr-2" />
                Resume
              </>
            )}
          </Button>
          <Button onClick={fetchDashboardData} size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Quality Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(dashboardData.summary.avgQualityScore)}`}>
              {dashboardData.summary.avgQualityScore.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +2.3% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Data Sources</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.summary.totalSources}</div>
            <p className="text-xs text-muted-foreground">
              All sources connected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Rules</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.summary.totalRules}</div>
            <p className="text-xs text-muted-foreground">
              {Math.floor(dashboardData.summary.totalRules * 0.85)} enabled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{dashboardData.summary.activeAlerts}</div>
            <p className="text-xs text-muted-foreground">
              Requires attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Quality Rules</TabsTrigger>
          <TabsTrigger value="anomalies">Anomalies</TabsTrigger>
          <TabsTrigger value="cleansing">Data Cleansing</TabsTrigger>
          <TabsTrigger value="lineage">Data Lineage</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Quality Scores Breakdown */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quality Dimension Scores</CardTitle>
                <CardDescription>
                  Breakdown of data quality across key dimensions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {qualityScores.map((score) => (
                    <div key={score.dimension} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{score.dimension}</span>
                        <span className={`text-sm font-bold ${getScoreColor(score.score)}`}>
                          {score.score.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={score.score} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Weight: {(score.weight * 100).toFixed(0)}%</span>
                        <span>Target: 95%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Score Distribution</CardTitle>
                <CardDescription>
                  Weighted contribution of each dimension to overall score
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={qualityScores}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ dimension, score }) => `${dimension}: ${score.toFixed(1)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="score"
                    >
                      {qualityScores.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Recent Alerts</span>
              </CardTitle>
              <CardDescription>
                Latest data quality alerts requiring attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentAlerts.map((alert) => (
                  <Alert key={alert.id} className="border-l-4 border-l-orange-500">
                    <AlertTriangle className="h-4 w-4" />
                    <div className="flex items-start justify-between">
                      <div>
                        <AlertDescription>
                          <div className="font-semibold">{alert.title}</div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {alert.description}
                          </div>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge 
                              variant="outline" 
                              className={`${getSeverityColor(alert.severity)} text-white border-0`}
                            >
                              {alert.severity}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(alert.created_at).toLocaleString()}
                            </span>
                          </div>
                        </AlertDescription>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Rule Performance</CardTitle>
              <CardDescription>
                Performance metrics for all data quality rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.rulePerformance.map((rule, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold">{rule.name}</h4>
                        <p className="text-sm text-muted-foreground">Type: {rule.rule_type}</p>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${getScoreColor(rule.avg_pass_rate)}`}>
                          {rule.avg_pass_rate.toFixed(1)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Pass Rate</div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="font-medium">{rule.total_executions}</div>
                        <div className="text-muted-foreground">Total Runs</div>
                      </div>
                      <div>
                        <div className="font-medium text-green-600">{rule.passed_executions}</div>
                        <div className="text-muted-foreground">Passed</div>
                      </div>
                      <div>
                        <div className="font-medium text-red-600">{rule.failed_executions}</div>
                        <div className="text-muted-foreground">Failed</div>
                      </div>
                      <div>
                        <div className="font-medium">{rule.last_execution_date}</div>
                        <div className="text-muted-foreground">Last Run</div>
                      </div>
                    </div>
                    
                    <Progress value={rule.avg_pass_rate} className="mt-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anomalies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Anomaly Detection Trends</CardTitle>
              <CardDescription>
                Daily anomaly detection results by severity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={dashboardData.anomalyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="detection_date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="critical_count" stackId="1" stroke="#EF4444" fill="#EF4444" />
                  <Area type="monotone" dataKey="high_count" stackId="1" stroke="#F97316" fill="#F97316" />
                  <Area type="monotone" dataKey="medium_count" stackId="1" stroke="#EAB308" fill="#EAB308" />
                  <Area type="monotone" dataKey="low_count" stackId="1" stroke="#3B82F6" fill="#3B82F6" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cleansing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Cleansing Suggestions</CardTitle>
              <CardDescription>
                Automated suggestions for improving data quality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.cleansingSuggestions.map((suggestion) => (
                  <div key={suggestion.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold">{suggestion.table_name}.{suggestion.column_name}</h4>
                          <Badge variant="outline">{suggestion.issue_type}</Badge>
                          <Badge className={getEffortColor(suggestion.estimated_effort)}>
                            {suggestion.estimated_effort} effort
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {suggestion.issue_description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Confidence: {(suggestion.confidence_score * 100).toFixed(0)}%</span>
                          <span>Source: {suggestion.source_name}</span>
                          <span>{new Date(suggestion.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">Review</Button>
                        <Button size="sm">Apply</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lineage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Lineage Impact Analysis</CardTitle>
              <CardDescription>
                Track data flow and analyze potential impact of changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Lineage Visualization</h3>
                <p className="text-muted-foreground mb-4">
                  Interactive data lineage visualization and impact analysis tools
                </p>
                <Button>View Lineage Graph</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataQualityDashboard;