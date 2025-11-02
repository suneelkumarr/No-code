import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Target, 
  Lightbulb,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Users,
  DollarSign,
  Activity,
  Eye,
  MessageSquare,
  Settings,
  RefreshCw,
  Filter,
  Search,
  Download,
  Zap
} from 'lucide-react';

interface Insight {
  id: number;
  insight_type: 'trend' | 'anomaly' | 'correlation' | 'recommendation' | 'alert';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact_score: number;
  confidence_level: number;
  actionable_steps: string[];
  related_metrics: string[];
  data_sources: string[];
  generated_at: string;
  expires_at?: string;
  is_acknowledged: boolean;
  is_dismissed: boolean;
}

interface InsightGeneratorProps {
  onInsightGenerated?: (insights: Insight[]) => void;
}

const InsightGenerator: React.FC<InsightGeneratorProps> = ({ onInsightGenerated }) => {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [filteredInsights, setFilteredInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedView, setSelectedView] = useState<'all' | 'trends' | 'alerts' | 'recommendations'>('all');
  const [customPrompt, setCustomPrompt] = useState('');
  const [analysisScope, setAnalysisScope] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    fetchInsights();
  }, []);

  useEffect(() => {
    filterInsights();
  }, [insights, selectedFilter, searchTerm, selectedView]);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      
      // Mock insights data - replace with actual API call
      const mockInsights: Insight[] = [
        {
          id: 1,
          insight_type: 'trend',
          title: 'MRR Growth Acceleration',
          description: 'Monthly Recurring Revenue has been growing at an accelerating rate over the past 30 days. The growth rate increased from 5.2% to 7.9%, suggesting improved customer acquisition and retention strategies.',
          severity: 'low',
          impact_score: 75,
          confidence_level: 92,
          actionable_steps: [
            'Analyze which marketing channels are driving the growth',
            'Document successful sales tactics for replication',
            'Scale successful campaigns',
            'Monitor for potential capacity constraints'
          ],
          related_metrics: ['MRR', 'Customer Acquisition', 'Marketing ROI'],
          data_sources: ['revenue_metrics', 'customer_acquisition'],
          generated_at: new Date().toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        },
        {
          id: 2,
          insight_type: 'alert',
          title: 'Customer Churn Rate Spike',
          description: 'Customer churn rate increased by 23.5% in the past week, rising from 5.2% to 6.4%. This represents the highest churn rate in the last 90 days and requires immediate attention.',
          severity: 'high',
          impact_score: 85,
          confidence_level: 88,
          actionable_steps: [
            'Conduct immediate customer feedback survey',
            'Analyze support ticket trends for common issues',
            'Review recent product changes or outages',
            'Implement proactive retention campaigns',
            'Schedule customer success team reviews'
          ],
          related_metrics: ['Churn Rate', 'Customer Support Tickets', 'Product Usage'],
          data_sources: ['customer_churn', 'support_tickets', 'product_usage'],
          generated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        },
        {
          id: 3,
          insight_type: 'recommendation',
          title: 'Feature Adoption Opportunity',
          description: 'The Analytics feature has only 72.4% adoption rate despite having the highest user satisfaction score (9.2/10). This suggests significant untapped value that could drive revenue growth.',
          severity: 'medium',
          impact_score: 68,
          confidence_level: 81,
          actionable_steps: [
            'Create targeted onboarding campaign for Analytics feature',
            'Develop tutorial videos and documentation',
            'Implement feature discovery prompts in UI',
            'Train customer success team on Analytics benefits',
            'A/B test different feature introduction strategies'
          ],
          related_metrics: ['Feature Adoption', 'User Satisfaction', 'Revenue per User'],
          data_sources: ['feature_usage', 'user_surveys', 'product_analytics'],
          generated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        },
        {
          id: 4,
          insight_type: 'anomaly',
          title: 'Unusual API Usage Pattern',
          description: 'API usage from enterprise customers increased by 340% between 2-4 AM UTC, which is atypical for this time period. This could indicate a data migration, integration issue, or potential security concern.',
          severity: 'medium',
          impact_score: 72,
          confidence_level: 76,
          actionable_steps: [
            'Review API access logs for affected customers',
            'Check for scheduled maintenance or data migrations',
            'Verify no security breaches or unauthorized access',
            'Monitor for continued unusual patterns',
            'Contact affected customers if needed'
          ],
          related_metrics: ['API Usage', 'Enterprise Customers', 'Security Events'],
          data_sources: ['api_logs', 'customer_usage', 'security_events'],
          generated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        },
        {
          id: 5,
          insight_type: 'correlation',
          title: 'Customer Support Response Time Impact',
          description: 'Strong positive correlation (0.87) detected between customer support response time and churn rate. Customers experiencing response times >4 hours show 3.2x higher churn probability.',
          severity: 'high',
          impact_score: 78,
          confidence_level: 87,
          actionable_steps: [
            'Implement automated acknowledgment within 1 hour',
            'Set up escalation for complex tickets >4 hours old',
            'Add chat support during peak hours',
            'Create self-service documentation for common issues',
            'Train support team on faster resolution techniques'
          ],
          related_metrics: ['Support Response Time', 'Churn Rate', 'Customer Satisfaction'],
          data_sources: ['support_tickets', 'customer_churn', 'satisfaction_surveys'],
          generated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        },
        {
          id: 6,
          insight_type: 'trend',
          title: 'Seasonal Revenue Pattern Detected',
          description: 'Analysis reveals a consistent 15-20% revenue increase during the last week of each month, likely due to budget cycle completions. This pattern has been consistent for the last 6 months.',
          severity: 'low',
          impact_score: 45,
          confidence_level: 94,
          actionable_steps: [
            'Plan inventory and capacity for month-end spikes',
            'Prepare targeted campaigns for end-of-month periods',
            'Optimize staffing for increased support demand',
            'Consider special offers aligned with budget cycles'
          ],
          related_metrics: ['Monthly Revenue', 'Seasonal Patterns', 'Customer Behavior'],
          data_sources: ['revenue_metrics', 'customer_behavior', 'sales_data'],
          generated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          is_acknowledged: true,
          is_dismissed: false
        }
      ];

      setInsights(mockInsights);
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterInsights = () => {
    let filtered = [...insights];

    // Filter by view
    if (selectedView !== 'all') {
      switch (selectedView) {
        case 'trends':
          filtered = filtered.filter(i => i.insight_type === 'trend');
          break;
        case 'alerts':
          filtered = filtered.filter(i => i.insight_type === 'alert');
          break;
        case 'recommendations':
          filtered = filtered.filter(i => i.insight_type === 'recommendation');
          break;
      }
    }

    // Filter by acknowledgment status
    if (selectedFilter === 'unacknowledged') {
      filtered = filtered.filter(i => !i.is_acknowledged && !i.is_dismissed);
    } else if (selectedFilter === 'acknowledged') {
      filtered = filtered.filter(i => i.is_acknowledged);
    } else if (selectedFilter === 'dismissed') {
      filtered = filtered.filter(i => i.is_dismissed);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(i => 
        i.title.toLowerCase().includes(term) ||
        i.description.toLowerCase().includes(term) ||
        i.related_metrics.some(m => m.toLowerCase().includes(term))
      );
    }

    setFilteredInsights(filtered);
  };

  const generateInsights = async () => {
    try {
      setGenerating(true);
      
      // Simulate API call with delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock new insights generation
      const newInsights: Insight[] = [
        {
          id: Date.now(),
          insight_type: 'recommendation',
          title: 'Optimal Pricing Strategy',
          description: 'Analysis suggests a 12% price increase for premium tier customers would increase revenue by 8.5% while maintaining 94% customer retention, based on willingness-to-pay analysis.',
          severity: 'medium',
          impact_score: 82,
          confidence_level: 79,
          actionable_steps: [
            'Conduct A/B test with 10% of premium customers',
            'Analyze competitive pricing landscape',
            'Develop value communication strategy',
            'Create migration plan for price changes'
          ],
          related_metrics: ['Pricing', 'Revenue', 'Customer Retention'],
          data_sources: ['pricing_data', 'customer_surveys', 'competitor_analysis'],
          generated_at: new Date().toISOString(),
          is_acknowledged: false,
          is_dismissed: false
        }
      ];

      setInsights(prev => [...newInsights, ...prev]);
      onInsightGenerated?.(newInsights);
    } catch (error) {
      console.error('Error generating insights:', error);
    } finally {
      setGenerating(false);
    }
  };

  const acknowledgeInsight = async (id: number) => {
    setInsights(prev => prev.map(insight => 
      insight.id === id ? { ...insight, is_acknowledged: true } : insight
    ));
  };

  const dismissInsight = async (id: number) => {
    setInsights(prev => prev.map(insight => 
      insight.id === id ? { ...insight, is_dismissed: true } : insight
    ));
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend':
        return <TrendingUp className="h-5 w-5" />;
      case 'alert':
        return <AlertTriangle className="h-5 w-5" />;
      case 'recommendation':
        return <Lightbulb className="h-5 w-5" />;
      case 'anomaly':
        return <Activity className="h-5 w-5" />;
      case 'correlation':
        return <BarChart3 className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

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

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-muted-foreground">Loading insights...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Insights Generator</h1>
          <p className="text-muted-foreground">
            AI-powered analysis and recommendations for your business
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={analysisScope} onValueChange={(value: any) => setAnalysisScope(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={generateInsights} disabled={generating}>
            {generating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Generate Insights
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Insight Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-primary" />
              <div>
                <div className="text-2xl font-bold">{insights.length}</div>
                <div className="text-sm text-muted-foreground">Total Insights</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <div className="text-2xl font-bold">
                  {insights.filter(i => i.severity === 'high' || i.severity === 'critical').length}
                </div>
                <div className="text-sm text-muted-foreground">High Priority</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">
                  {insights.filter(i => i.is_acknowledged).length}
                </div>
                <div className="text-sm text-muted-foreground">Acknowledged</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              <div>
                <div className="text-2xl font-bold">
                  {insights.filter(i => i.insight_type === 'recommendation').length}
                </div>
                <div className="text-sm text-muted-foreground">Recommendations</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedView} onValueChange={(value) => setSelectedView(value as any)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Insights</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Filters and Search */}
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search insights..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={selectedFilter} onValueChange={setSelectedFilter}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Insights</SelectItem>
              <SelectItem value="unacknowledged">Unacknowledged</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
              <SelectItem value="dismissed">Dismissed</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>

        <TabsContent value="all" className="space-y-4">
          {filteredInsights.length === 0 ? (
            <Card>
              <CardContent className="flex items-center justify-center h-32">
                <div className="text-center">
                  <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No insights match your filters</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredInsights.map((insight) => (
                <Card key={insight.id} className={`${getSeverityColor(insight.severity)} border-l-4`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="text-primary">
                          {getInsightIcon(insight.insight_type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <CardTitle className="text-lg">{insight.title}</CardTitle>
                            <Badge variant="outline" className="capitalize">
                              {insight.insight_type}
                            </Badge>
                            {getSeverityIcon(insight.severity)}
                            <Badge className={`${
                              insight.severity === 'critical' ? 'bg-red-100 text-red-800' :
                              insight.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                              insight.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {insight.severity.toUpperCase()}
                            </Badge>
                          </div>
                          <CardDescription className="text-sm">
                            {insight.description}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right text-xs text-muted-foreground">
                          <div>Impact: {insight.impact_score}</div>
                          <div>Confidence: {insight.confidence_level}%</div>
                          <div>{formatTimeAgo(insight.generated_at)}</div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {insight.actionable_steps && insight.actionable_steps.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium mb-2 flex items-center">
                            <Target className="h-4 w-4 mr-1" />
                            Actionable Steps
                          </h4>
                          <ul className="space-y-1">
                            {insight.actionable_steps.map((step, index) => (
                              <li key={index} className="text-sm flex items-start space-x-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium mb-1">Related Metrics</h4>
                          <div className="flex flex-wrap gap-1">
                            {insight.related_metrics.map((metric, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {metric}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium mb-1">Data Sources</h4>
                          <div className="flex flex-wrap gap-1">
                            {insight.data_sources.map((source, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {source}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center space-x-2">
                          {insight.is_acknowledged && (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Acknowledged
                            </Badge>
                          )}
                          {insight.is_dismissed && (
                            <Badge className="bg-gray-100 text-gray-800">
                              <XCircle className="h-3 w-3 mr-1" />
                              Dismissed
                            </Badge>
                          )}
                          {insight.expires_at && new Date(insight.expires_at) < new Date() && (
                            <Badge className="bg-red-100 text-red-800">
                              <Clock className="h-3 w-3 mr-1" />
                              Expired
                            </Badge>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          {!insight.is_acknowledged && !insight.is_dismissed && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => acknowledgeInsight(insight.id)}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Acknowledge
                              </Button>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => dismissInsight(insight.id)}
                              >
                                <XCircle className="h-3 w-3 mr-1" />
                                Dismiss
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant="ghost">
                            <Eye className="h-3 w-3 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="trends">
          <TrendAnalysisView insights={filteredInsights.filter(i => i.insight_type === 'trend')} />
        </TabsContent>

        <TabsContent value="alerts">
          <AlertsView insights={filteredInsights.filter(i => i.insight_type === 'alert')} />
        </TabsContent>

        <TabsContent value="recommendations">
          <RecommendationsView insights={filteredInsights.filter(i => i.insight_type === 'recommendation')} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const TrendAnalysisView: React.FC<{ insights: Insight[] }> = ({ insights }) => (
  <div className="space-y-4">
    {insights.length === 0 ? (
      <Card><CardContent className="text-center py-8">No trend insights available</CardContent></Card>
    ) : (
      insights.map(insight => (
        <Card key={insight.id}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <span>{insight.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{insight.description}</p>
            <div className="flex items-center space-x-4 text-sm">
              <span>Impact: {insight.impact_score}</span>
              <span>Confidence: {insight.confidence_level}%</span>
            </div>
          </CardContent>
        </Card>
      ))
    )}
  </div>
);

const AlertsView: React.FC<{ insights: Insight[] }> = ({ insights }) => (
  <div className="space-y-4">
    {insights.length === 0 ? (
      <Card><CardContent className="text-center py-8">No alerts available</CardContent></Card>
    ) : (
      insights.map(insight => (
        <Alert key={insight.id} className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium">{insight.title}</div>
            <div className="text-sm mt-1">{insight.description}</div>
          </AlertDescription>
        </Alert>
      ))
    )}
  </div>
);

const RecommendationsView: React.FC<{ insights: Insight[] }> = ({ insights }) => (
  <div className="space-y-4">
    {insights.length === 0 ? (
      <Card><CardContent className="text-center py-8">No recommendations available</CardContent></Card>
    ) : (
      insights.map(insight => (
        <Card key={insight.id}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              <span>{insight.title}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{insight.description}</p>
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Recommended Actions:</h4>
              <ul className="space-y-1">
                {insight.actionable_steps.map((step, index) => (
                  <li key={index} className="text-sm flex items-start space-x-2">
                    <span className="text-yellow-500 mt-1">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      ))
    )}
  </div>
);

export default InsightGenerator;