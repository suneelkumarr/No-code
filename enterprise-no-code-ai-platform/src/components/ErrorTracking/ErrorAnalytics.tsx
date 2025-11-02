import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Users,
  Clock,
  Target,
  Brain,
  Activity
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface ErrorAnalyticsProps {
  teamId?: string;
  timeRange: string;
}

export const ErrorAnalytics: React.FC<ErrorAnalyticsProps> = ({ teamId, timeRange }) => {
  const [analytics, setAnalytics] = useState({
    trendData: [],
    categoryData: [],
    severityData: [],
    resolutionData: [],
    userImpactData: [],
    predictiveInsights: [],
    correlations: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('trends');

  useEffect(() => {
    loadAnalytics();
  }, [teamId, timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Mock analytics data
      setAnalytics({
        trendData: [
          { date: '2025-01-09', errors: 45, critical: 3, resolved: 42 },
          { date: '2025-01-10', errors: 52, critical: 5, resolved: 48 },
          { date: '2025-01-11', errors: 38, critical: 2, resolved: 35 },
          { date: '2025-01-12', errors: 61, critical: 7, resolved: 58 },
          { date: '2025-01-13', errors: 43, critical: 4, resolved: 40 },
          { date: '2025-01-14', errors: 55, critical: 6, resolved: 52 },
          { date: '2025-01-15', errors: 48, critical: 3, resolved: 45 }
        ],
        categoryData: [
          { category: 'Frontend', count: 156, percentage: 45.2 },
          { category: 'Backend', count: 89, percentage: 25.7 },
          { category: 'Database', count: 45, percentage: 13.0 },
          { category: 'API', count: 34, percentage: 9.8 },
          { category: 'Performance', count: 21, percentage: 6.1 }
        ],
        severityData: [
          { severity: 'Critical', count: 23, percentage: 6.6 },
          { severity: 'High', count: 67, percentage: 19.4 },
          { severity: 'Medium', count: 145, percentage: 41.9 },
          { severity: 'Low', count: 111, percentage: 32.1 }
        ],
        resolutionData: [
          { status: 'Resolved', count: 289, percentage: 83.5 },
          { status: 'In Progress', count: 35, percentage: 10.1 },
          { status: 'Open', count: 22, percentage: 6.4 }
        ],
        userImpactData: [
          { range: '1-10 users', count: 89, percentage: 45.2 },
          { range: '11-50 users', count: 67, percentage: 34.0 },
          { range: '51-100 users', count: 28, percentage: 14.2 },
          { range: '100+ users', count: 13, percentage: 6.6 }
        ],
        predictiveInsights: [
          {
            type: 'Trend Prediction',
            title: 'Frontend errors expected to increase',
            confidence: 0.78,
            description: 'Based on current patterns, frontend errors may spike by 15% in the next week',
            recommendation: 'Review recent frontend deployments and increase monitoring'
          },
          {
            type: 'Anomaly Detection',
            title: 'Unusual error pattern detected',
            confidence: 0.92,
            description: 'Database timeout errors showing unusual clustering pattern',
            recommendation: 'Investigate database performance and connection pool settings'
          },
          {
            type: 'Capacity Planning',
            title: 'Error volume trending upward',
            confidence: 0.85,
            description: 'Error volume increasing at 5% per day, may exceed capacity',
            recommendation: 'Consider scaling monitoring infrastructure'
          }
        ],
        correlations: [
          {
            factor: 'User Activity',
            correlation: 0.72,
            description: 'Strong correlation between user activity peaks and error occurrences'
          },
          {
            factor: 'Deployment Frequency',
            correlation: 0.58,
            description: 'Higher deployment frequency correlates with increased error rates'
          },
          {
            factor: 'Time of Day',
            correlation: 0.63,
            description: 'Error rates peak during business hours (9 AM - 5 PM)'
          },
          {
            factor: 'Browser Version',
            correlation: 0.45,
            description: 'Certain browser versions show higher error susceptibility'
          }
        ]
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderTrendChart = () => {
    const chartData = analytics.trendData.map(item => ({
      date: new Date(item.date).toLocaleDateString(),
      errors: item.errors,
      critical: item.critical,
      resolved: item.resolved
    }));

    return (
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="errors" stroke="#3b82f6" name="Total Errors" />
          <Line type="monotone" dataKey="critical" stroke="#ef4444" name="Critical" />
          <Line type="monotone" dataKey="resolved" stroke="#22c55e" name="Resolved" />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderCategoryChart = () => {
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
    
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={analytics.categoryData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ category, percentage }) => `${category}: ${percentage.toFixed(1)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {analytics.categoryData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderSeverityChart = () => {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={analytics.severityData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="severity" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderResolutionChart = () => {
    const COLORS = ['#22c55e', '#f59e0b', '#ef4444'];
    
    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={analytics.resolutionData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ status, percentage }) => `${status}: ${percentage.toFixed(1)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {analytics.resolutionData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading analytics...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Error Analytics & Insights
          </CardTitle>
          <CardDescription>
            Advanced analytics, trend analysis, and predictive insights
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="correlations">Correlations</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-6">
          {/* Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Error Trends Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderTrendChart()}
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Error Trend</div>
                    <div className="text-xl font-bold text-green-600">-12%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Resolution Rate</div>
                    <div className="text-xl font-bold">83.5%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-purple-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Avg Resolution Time</div>
                    <div className="text-xl font-bold">2.3h</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-orange-500" />
                  <div>
                    <div className="text-sm text-muted-foreground">Users Affected</div>
                    <div className="text-xl font-bold">1,247</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Error Categories</CardTitle>
              </CardHeader>
              <CardContent>
                {renderCategoryChart()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Severity Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {renderSeverityChart()}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Resolution Status</CardTitle>
              </CardHeader>
              <CardContent>
                {renderResolutionChart()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Impact Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.userImpactData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">{item.range}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-muted rounded-full h-2">
                          <div 
                            className="h-2 bg-blue-500 rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono w-12 text-right">
                          {item.count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI-Generated Insights
              </CardTitle>
              <CardDescription>
                Machine learning analysis of error patterns and system behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.predictiveInsights.map((insight, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{insight.type}</Badge>
                          <Badge className="bg-blue-100 text-blue-800">
                            {Math.round(insight.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <h3 className="font-medium">{insight.title}</h3>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <div className="flex items-start gap-2">
                        <Brain className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <div className="text-sm font-medium text-blue-800">Recommendation</div>
                          <div className="text-sm text-blue-700">{insight.recommendation}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="correlations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Error Correlations</CardTitle>
              <CardDescription>
                Statistical correlations between errors and various factors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.correlations.map((correlation, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{correlation.factor}</h3>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-muted rounded-full h-2">
                          <div 
                            className="h-2 bg-green-500 rounded-full"
                            style={{ width: `${correlation.correlation * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono">
                          {Math.round(correlation.correlation * 100)}%
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{correlation.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Trend Predictions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Error Volume</span>
                      <Badge variant="outline">Next 7 days</Badge>
                    </div>
                    <div className="text-2xl font-bold text-green-600">↓ 15%</div>
                    <div className="text-xs text-muted-foreground">Expected decrease</div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">Resolution Time</span>
                      <Badge variant="outline">Next 7 days</Badge>
                    </div>
                    <div className="text-2xl font-bold text-orange-600">↑ 8%</div>
                    <div className="text-xs text-muted-foreground">Expected increase</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Risk Predictions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">High Risk Period</span>
                    </div>
                    <div className="text-sm">Jan 18-20, 2025</div>
                    <div className="text-xs text-muted-foreground">Based on historical patterns</div>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Activity className="h-4 w-4 text-red-500" />
                      <span className="text-sm font-medium">Capacity Alert</span>
                    </div>
                    <div className="text-sm">Threshold: 500 errors/day</div>
                    <div className="text-xs text-muted-foreground">Current trend: 420/day</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Model Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">94.2%</div>
                  <div className="text-sm text-muted-foreground">Prediction Accuracy</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">89.7%</div>
                  <div className="text-sm text-muted-foreground">Early Warning Rate</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">3.2h</div>
                  <div className="text-sm text-muted-foreground">Avg Lead Time</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ErrorAnalytics;