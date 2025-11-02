import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  Award, 
  Target, 
  BarChart3,
  Users,
  FileText,
  Star,
  Clock,
  CheckCircle,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Download
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface QualityMetric {
  metric_type: string;
  metric_value: number;
  max_value: number;
  trend: 'up' | 'down' | 'stable';
  change_percentage: number;
  benchmark_score?: number;
}

interface ContentQuality {
  content_id: string;
  title: string;
  content_type: string;
  author_name: string;
  overall_score: number;
  quality_metrics: QualityMetric[];
  user_ratings: {
    average_rating: number;
    total_ratings: number;
    rating_distribution: { [key: string]: number };
  };
  created_at: string;
  status: string;
}

interface QualityTrend {
  date: string;
  overall_score: number;
  completeness_score: number;
  accuracy_score: number;
  engagement_score: number;
  originality_score: number;
  total_content: number;
}

export function QualityAnalytics() {
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([]);
  const [topContent, setTopContent] = useState<ContentQuality[]>([]);
  const [qualityTrends, setQualityTrends] = useState<QualityTrend[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedContentType, setSelectedContentType] = useState('all');

  useEffect(() => {
    fetchQualityData();
  }, [selectedTimeRange, selectedContentType]);

  const fetchQualityData = async () => {
    try {
      // In a real implementation, this would call the API
      const mockMetrics: QualityMetric[] = [
        {
          metric_type: 'readability',
          metric_value: 0.87,
          max_value: 1.0,
          trend: 'up',
          change_percentage: 5.2,
          benchmark_score: 0.75
        },
        {
          metric_type: 'completeness',
          metric_value: 0.92,
          max_value: 1.0,
          trend: 'up',
          change_percentage: 3.1,
          benchmark_score: 0.80
        },
        {
          metric_type: 'originality',
          metric_value: 0.78,
          max_value: 1.0,
          trend: 'stable',
          change_percentage: 0.5,
          benchmark_score: 0.70
        },
        {
          metric_type: 'engagement',
          metric_value: 0.83,
          max_value: 1.0,
          trend: 'up',
          change_percentage: 8.7,
          benchmark_score: 0.65
        },
        {
          metric_type: 'accuracy',
          metric_value: 0.94,
          max_value: 1.0,
          trend: 'up',
          change_percentage: 2.3,
          benchmark_score: 0.85
        }
      ];

      const mockTopContent: ContentQuality[] = [
        {
          content_id: '1',
          title: 'Complete Guide to Machine Learning Algorithms',
          content_type: 'Tutorial',
          author_name: 'Dr. Sarah Johnson',
          overall_score: 0.95,
          quality_metrics: [
            { metric_type: 'readability', metric_value: 0.92, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'completeness', metric_value: 0.97, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'originality', metric_value: 0.89, max_value: 1.0, trend: 'up', change_percentage: 0 }
          ],
          user_ratings: {
            average_rating: 4.8,
            total_ratings: 156,
            rating_distribution: { '5': 89, '4': 45, '3': 15, '2': 5, '1': 2 }
          },
          created_at: '2024-01-15T10:00:00Z',
          status: 'approved'
        },
        {
          content_id: '2',
          title: 'Data Visualization Best Practices',
          content_type: 'Article',
          author_name: 'Mike Chen',
          overall_score: 0.89,
          quality_metrics: [
            { metric_type: 'readability', metric_value: 0.94, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'completeness', metric_value: 0.85, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'originality', metric_value: 0.82, max_value: 1.0, trend: 'up', change_percentage: 0 }
          ],
          user_ratings: {
            average_rating: 4.6,
            total_ratings: 89,
            rating_distribution: { '5': 52, '4': 28, '3': 7, '2': 2, '1': 0 }
          },
          created_at: '2024-01-15T09:30:00Z',
          status: 'approved'
        },
        {
          content_id: '3',
          title: 'AI Ethics Framework',
          content_type: 'Opinion',
          author_name: 'Alice Brown',
          overall_score: 0.91,
          quality_metrics: [
            { metric_type: 'readability', metric_value: 0.88, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'completeness', metric_value: 0.93, max_value: 1.0, trend: 'up', change_percentage: 0 },
            { metric_type: 'originality', metric_value: 0.94, max_value: 1.0, trend: 'up', change_percentage: 0 }
          ],
          user_ratings: {
            average_rating: 4.7,
            total_ratings: 134,
            rating_distribution: { '5': 78, '4': 42, '3': 12, '2': 1, '1': 1 }
          },
          created_at: '2024-01-15T08:15:00Z',
          status: 'approved'
        }
      ];

      const mockTrends: QualityTrend[] = [
        {
          date: '2024-01-15',
          overall_score: 0.89,
          completeness_score: 0.92,
          accuracy_score: 0.94,
          engagement_score: 0.83,
          originality_score: 0.78,
          total_content: 45
        },
        {
          date: '2024-01-14',
          overall_score: 0.87,
          completeness_score: 0.91,
          accuracy_score: 0.93,
          engagement_score: 0.81,
          originality_score: 0.76,
          total_content: 42
        },
        {
          date: '2024-01-13',
          overall_score: 0.85,
          completeness_score: 0.89,
          accuracy_score: 0.92,
          engagement_score: 0.79,
          originality_score: 0.75,
          total_content: 38
        },
        {
          date: '2024-01-12',
          overall_score: 0.84,
          completeness_score: 0.88,
          accuracy_score: 0.91,
          engagement_score: 0.78,
          originality_score: 0.74,
          total_content: 35
        },
        {
          date: '2024-01-11',
          overall_score: 0.83,
          completeness_score: 0.87,
          accuracy_score: 0.90,
          engagement_score: 0.77,
          originality_score: 0.73,
          total_content: 40
        }
      ];

      setQualityMetrics(mockMetrics);
      setTopContent(mockTopContent);
      setQualityTrends(mockTrends);
    } catch (error) {
      console.error('Failed to fetch quality analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-red-600 transform rotate-180" />;
      case 'stable': return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
      default: return null;
    }
  };

  const getMetricIcon = (metricType: string) => {
    switch (metricType) {
      case 'readability': return <Eye className="h-4 w-4" />;
      case 'completeness': return <CheckCircle className="h-4 w-4" />;
      case 'originality': return <Star className="h-4 w-4" />;
      case 'engagement': return <ThumbsUp className="h-4 w-4" />;
      case 'accuracy': return <Target className="h-4 w-4" />;
      default: return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.9) return 'text-green-600';
    if (score >= 0.8) return 'text-blue-600';
    if (score >= 0.7) return 'text-yellow-600';
    if (score >= 0.6) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatChange = (change: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const overallScore = qualityMetrics.reduce((sum, metric) => sum + metric.metric_value, 0) / qualityMetrics.length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quality Analytics</h1>
          <p className="text-muted-foreground">
            Monitor content quality metrics and performance trends
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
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
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Quality Score</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(overallScore)}`}>
              {(overallScore * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              +3.2% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Quality Content</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {topContent.filter(c => c.overall_score >= 0.9).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Score ≥ 90%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <ThumbsUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {(topContent.reduce((sum, c) => sum + c.user_ratings.average_rating, 0) / topContent.length).toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              Out of 5 stars
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {topContent.reduce((sum, c) => sum + c.user_ratings.total_ratings, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              User ratings received
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="metrics" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="metrics">Quality Metrics</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="top-content">Top Content</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quality Metrics Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Quality Metrics Breakdown
                </CardTitle>
                <CardDescription>
                  Individual quality dimensions and their performance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {qualityMetrics.map((metric) => (
                  <div key={metric.metric_type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getMetricIcon(metric.metric_type)}
                        <span className="font-medium capitalize">
                          {metric.metric_type.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-sm font-medium ${getScoreColor(metric.metric_value)}`}>
                          {(metric.metric_value * 100).toFixed(0)}%
                        </span>
                        {getTrendIcon(metric.trend)}
                      </div>
                    </div>
                    
                    <Progress value={metric.metric_value * 100} className="h-2" />
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Benchmark: {(metric.benchmark_score! * 100).toFixed(0)}%</span>
                      <span className={metric.change_percentage >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatChange(metric.change_percentage)}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quality Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Quality Score Distribution
                </CardTitle>
                <CardDescription>
                  Distribution of content quality scores
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Excellent (90-100%)</span>
                    <span>45%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Good (80-89%)</span>
                    <span>32%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '32%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Fair (70-79%)</span>
                    <span>18%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '18%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Poor (60-69%)</span>
                    <span>4%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '4%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Very Poor (&lt;60%)</span>
                    <span>1%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: '1%' }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Quality Trends Over Time
              </CardTitle>
              <CardDescription>
                Track quality improvements and changes over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {qualityTrends.map((trend, index) => (
                  <div key={trend.date} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium">{new Date(trend.date).toLocaleDateString()}</h3>
                      <div className="text-sm text-muted-foreground">
                        {trend.total_content} content pieces reviewed
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(trend.overall_score)}`}>
                          {(trend.overall_score * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Overall</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(trend.completeness_score)}`}>
                          {(trend.completeness_score * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Completeness</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(trend.accuracy_score)}`}>
                          {(trend.accuracy_score * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Accuracy</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(trend.engagement_score)}`}>
                          {(trend.engagement_score * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Engagement</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-lg font-semibold ${getScoreColor(trend.originality_score)}`}>
                          {(trend.originality_score * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Originality</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top-content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2" />
                Top Quality Content
              </CardTitle>
              <CardDescription>
                Highest rated and best quality content pieces
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {topContent.map((content) => (
                  <div key={content.content_id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{content.title}</h3>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{content.content_type}</span>
                          <span>by {content.author_name}</span>
                          <span>{new Date(content.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={content.overall_score >= 0.9 ? 'default' : 'secondary'}>
                          {content.overall_score >= 0.9 ? 'Excellent' : 'Good'}
                        </Badge>
                        <div className={`text-lg font-bold ${getScoreColor(content.overall_score)}`}>
                          {(content.overall_score * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      {content.quality_metrics.map((metric) => (
                        <div key={metric.metric_type} className="text-center">
                          <div className={`text-sm font-medium ${getScoreColor(metric.metric_value)}`}>
                            {(metric.metric_value * 100).toFixed(0)}%
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {metric.metric_type.replace('_', ' ')}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">User Ratings</span>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm font-medium">{content.user_ratings.average_rating.toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">
                            ({content.user_ratings.total_ratings} reviews)
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        {[5, 4, 3, 2, 1].map((rating) => {
                          const count = content.user_ratings.rating_distribution[rating.toString()] || 0;
                          const percentage = (count / content.user_ratings.total_ratings) * 100;
                          return (
                            <div key={rating} className="flex items-center space-x-2 text-xs">
                              <span>{rating} star</span>
                              <div className="flex-1 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-yellow-500 h-2 rounded-full" 
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="w-8 text-right">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="benchmarks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Industry Benchmarks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Industry Benchmarks
                </CardTitle>
                <CardDescription>
                  Compare your metrics against industry standards
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {qualityMetrics.map((metric) => (
                  <div key={metric.metric_type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">
                        {metric.metric_type.replace('_', ' ')}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        Industry Avg: {(metric.benchmark_score! * 100).toFixed(0)}%
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span>Your Score</span>
                        <span className={getScoreColor(metric.metric_value)}>
                          {(metric.metric_value * 100).toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={metric.metric_value * 100} className="h-2" />
                      
                      <div className="flex items-center justify-between text-xs">
                        <span>Industry Benchmark</span>
                        <span>{(metric.benchmark_score! * 100).toFixed(0)}%</span>
                      </div>
                      <Progress value={metric.benchmark_score! * 100} className="h-2" />
                    </div>

                    <div className="text-xs text-center">
                      <span className={metric.metric_value > metric.benchmark_score! ? 'text-green-600' : 'text-red-600'}>
                        {metric.metric_value > metric.benchmark_score! ? 'Above' : 'Below'} industry average
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Performance Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Performance Goals
                </CardTitle>
                <CardDescription>
                  Track progress toward quality improvement goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Overall Quality Target</span>
                      <span className="text-sm text-muted-foreground">95%</span>
                    </div>
                    <Progress value={(overallScore / 0.95) * 100} className="h-3" />
                    <div className="text-xs text-center mt-1">
                      Current: {(overallScore * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">User Satisfaction</span>
                      <span className="text-sm text-muted-foreground">4.5/5</span>
                    </div>
                    <Progress value={((topContent.reduce((sum, c) => sum + c.user_ratings.average_rating, 0) / topContent.length) / 5) * 100} className="h-3" />
                    <div className="text-xs text-center mt-1">
                      Current: {(topContent.reduce((sum, c) => sum + c.user_ratings.average_rating, 0) / topContent.length).toFixed(1)}/5
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">High Quality Content</span>
                      <span className="text-sm text-muted-foreground">80%</span>
                    </div>
                    <Progress value={(topContent.filter(c => c.overall_score >= 0.9).length / topContent.length) * 100} className="h-3" />
                    <div className="text-xs text-center mt-1">
                      Current: {Math.round((topContent.filter(c => c.overall_score >= 0.9).length / topContent.length) * 100)}%
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Response Time</span>
                      <span className="text-sm text-muted-foreground">24h</span>
                    </div>
                    <Progress value={85} className="h-3" />
                    <div className="text-xs text-center mt-1">
                      Current: 18h avg
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}