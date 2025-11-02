import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Clock, 
  Brain, 
  Target,
  Zap,
  BarChart3,
  Calendar,
  Users,
  Activity,
  Filter,
  RefreshCw,
  Download,
  Eye
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface ErrorPattern {
  id: string;
  patternSignature: string;
  errorCategory: string;
  typicalMessage: string;
  rootCauseHypothesis?: string;
  occurrenceCount: number;
  frequencyScore: number;
  impactScore: number;
  resolvedPercentage: number;
  firstOccurrence: string;
  lastOccurrence: string;
  hourlyDistribution: Record<string, number>;
  dailyTrend: Array<{ date: string; count: number }>;
  seasonalPattern: boolean;
  predictedResolutionTimeMinutes?: number;
  autoResolutionFeasible: boolean;
  suggestedSolutions: Array<{
    title: string;
    description: string;
    confidence: number;
    estimatedTime: string;
  }>;
}

interface ErrorPatternsProps {
  teamId?: string;
  timeRange: string;
}

export const ErrorPatterns: React.FC<ErrorPatternsProps> = ({ teamId, timeRange }) => {
  const [patterns, setPatterns] = useState<ErrorPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPattern, setSelectedPattern] = useState<ErrorPattern | null>(null);
  const [analysisType, setAnalysisType] = useState('overview');
  const [sortBy, setSortBy] = useState('occurrence_count');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    loadPatterns();
  }, [teamId, timeRange, sortBy, filterCategory]);

  const loadPatterns = async () => {
    try {
      setLoading(true);
      
      // Mock data for demonstration
      const mockPatterns: ErrorPattern[] = [
        {
          id: '1',
          patternSignature: 'cannot read property \'map\' of undefined',
          errorCategory: 'frontend',
          typicalMessage: 'Cannot read property \'map\' of undefined',
          rootCauseHypothesis: 'React component trying to render undefined array data',
          occurrenceCount: 156,
          frequencyScore: 0.85,
          impactScore: 0.75,
          resolvedPercentage: 78.5,
          firstOccurrence: '2025-01-01T00:00:00Z',
          lastOccurrence: '2025-01-15T23:59:59Z',
          hourlyDistribution: {
            '09': 12, '10': 18, '11': 23, '12': 15, '13': 20, '14': 16, '15': 19
          },
          dailyTrend: [
            { date: '2025-01-09', count: 8 },
            { date: '2025-01-10', count: 12 },
            { date: '2025-01-11', count: 15 },
            { date: '2025-01-12', count: 11 },
            { date: '2025-01-13', count: 14 },
            { date: '2025-01-14', count: 18 },
            { date: '2025-01-15', count: 22 }
          ],
          seasonalPattern: true,
          predictedResolutionTimeMinutes: 45,
          autoResolutionFeasible: true,
          suggestedSolutions: [
            {
              title: 'Add null/undefined checks',
              description: 'Check if data exists before calling .map()',
              confidence: 0.92,
              estimatedTime: '15-30 minutes'
            },
            {
              title: 'Implement default props',
              description: 'Set default empty array for component props',
              confidence: 0.87,
              estimatedTime: '20-45 minutes'
            }
          ]
        },
        {
          id: '2',
          patternSignature: 'connection timeout after 30 seconds',
          errorCategory: 'database',
          typicalMessage: 'Connection timeout after 30 seconds',
          rootCauseHypothesis: 'Database connection pool exhaustion under load',
          occurrenceCount: 23,
          frequencyScore: 0.45,
          impactScore: 0.95,
          resolvedPercentage: 65.2,
          firstOccurrence: '2025-01-10T00:00:00Z',
          lastOccurrence: '2025-01-15T20:30:00Z',
          hourlyDistribution: {
            '14': 3, '15': 5, '16': 4, '17': 6, '18': 3, '19': 2
          },
          dailyTrend: [
            { date: '2025-01-10', count: 2 },
            { date: '2025-01-11', count: 4 },
            { date: '2025-01-12', count: 1 },
            { date: '2025-01-13', count: 3 },
            { date: '2025-01-14', count: 6 },
            { date: '2025-01-15', count: 7 }
          ],
          seasonalPattern: false,
          predictedResolutionTimeMinutes: 120,
          autoResolutionFeasible: false,
          suggestedSolutions: [
            {
              title: 'Increase connection pool size',
              description: 'Scale database connection pool to handle load',
              confidence: 0.78,
              estimatedTime: '2-4 hours'
            },
            {
              title: 'Implement connection retry logic',
              description: 'Add exponential backoff for failed connections',
              confidence: 0.83,
              estimatedTime: '1-2 hours'
            }
          ]
        },
        {
          id: '3',
          patternSignature: 'invalid authentication token',
          errorCategory: 'auth',
          typicalMessage: 'Invalid authentication token',
          rootCauseHypothesis: 'Token expired or malformed JWT tokens',
          occurrenceCount: 342,
          frequencyScore: 0.92,
          impactScore: 0.35,
          resolvedPercentage: 89.7,
          firstOccurrence: '2025-01-01T00:00:00Z',
          lastOccurrence: '2025-01-15T23:59:59Z',
          hourlyDistribution: {
            '08': 15, '09': 28, '10': 35, '11': 32, '12': 25, '13': 30, '14': 29, '15': 31
          },
          dailyTrend: [
            { date: '2025-01-09', count: 45 },
            { date: '2025-01-10', count: 52 },
            { date: '2025-01-11', count: 48 },
            { date: '2025-01-12', count: 41 },
            { date: '2025-01-13', count: 38 },
            { date: '2025-01-14', count: 35 },
            { date: '2025-01-15', count: 33 }
          ],
          seasonalPattern: false,
          predictedResolutionTimeMinutes: 15,
          autoResolutionFeasible: true,
          suggestedSolutions: [
            {
              title: 'Implement token refresh logic',
              description: 'Automatically refresh expired tokens',
              confidence: 0.95,
              estimatedTime: '1-2 hours'
            },
            {
              title: 'Improve token validation',
              description: 'Better error handling for malformed tokens',
              confidence: 0.88,
              estimatedTime: '30-60 minutes'
            }
          ]
        }
      ];
      
      setPatterns(mockPatterns);
    } catch (error) {
      console.error('Failed to load error patterns:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      frontend: 'bg-blue-500',
      backend: 'bg-green-500',
      database: 'bg-purple-500',
      api: 'bg-orange-500',
      auth: 'bg-red-500',
      performance: 'bg-yellow-500',
      security: 'bg-pink-500',
      network: 'bg-indigo-500'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-500';
  };

  const getImpactLevel = (score: number) => {
    if (score >= 0.8) return { level: 'High', color: 'text-red-600' };
    if (score >= 0.6) return { level: 'Medium', color: 'text-yellow-600' };
    return { level: 'Low', color: 'text-green-600' };
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'bg-green-500';
    if (confidence >= 0.7) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getTrendDirection = (trend: any[]) => {
    if (trend.length < 2) return { direction: 'stable', color: 'text-gray-500' };
    
    const recent = trend.slice(-3).reduce((sum, item) => sum + item.count, 0) / 3;
    const earlier = trend.slice(0, 3).reduce((sum, item) => sum + item.count, 0) / 3;
    
    if (recent > earlier * 1.2) return { direction: 'increasing', color: 'text-red-500' };
    if (recent < earlier * 0.8) return { direction: 'decreasing', color: 'text-green-500' };
    return { direction: 'stable', color: 'text-gray-500' };
  };

  const renderHourlyDistribution = (distribution: Record<string, number>) => {
    const maxCount = Math.max(...Object.values(distribution));
    return (
      <div className="space-y-1">
        {Object.entries(distribution).map(([hour, count]) => (
          <div key={hour} className="flex items-center gap-2">
            <span className="text-xs w-8">{hour}:00</span>
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className="h-2 bg-blue-500 rounded-full transition-all"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-xs w-8 text-right">{count}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderTrendChart = (trend: Array<{ date: string; count: number }>) => {
    const chartData = trend.map(item => ({
      date: new Date(item.date).toLocaleDateString(),
      count: item.count
    }));

    return (
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderCategoryDistribution = () => {
    const categoryData = patterns.reduce((acc, pattern) => {
      acc[pattern.errorCategory] = (acc[pattern.errorCategory] || 0) + pattern.occurrenceCount;
      return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(categoryData).map(([category, count]) => ({
      category,
      count,
      percentage: (count / patterns.reduce((sum, p) => sum + p.occurrenceCount, 0)) * 100
    }));

    return (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ category, percentage }) => `${category}: ${percentage.toFixed(1)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={`hsl(${index * 45}, 70%, 50%)`} />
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
          <CardTitle>Loading error patterns...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const filteredPatterns = patterns.filter(pattern => 
    filterCategory === 'all' || pattern.errorCategory === filterCategory
  );

  const sortedPatterns = [...filteredPatterns].sort((a, b) => {
    switch (sortBy) {
      case 'occurrence_count':
        return b.occurrenceCount - a.occurrenceCount;
      case 'frequency_score':
        return b.frequencyScore - a.frequencyScore;
      case 'impact_score':
        return b.impactScore - a.impactScore;
      case 'resolution_rate':
        return b.resolvedPercentage - a.resolvedPercentage;
      default:
        return 0;
    }
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Error Pattern Analysis
              </CardTitle>
              <CardDescription>
                AI-powered pattern recognition and trend analysis
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={loadPatterns}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="occurrence_count">Occurrence Count</SelectItem>
                <SelectItem value="frequency_score">Frequency Score</SelectItem>
                <SelectItem value="impact_score">Impact Score</SelectItem>
                <SelectItem value="resolution_rate">Resolution Rate</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="frontend">Frontend</SelectItem>
                <SelectItem value="backend">Backend</SelectItem>
                <SelectItem value="database">Database</SelectItem>
                <SelectItem value="api">API</SelectItem>
                <SelectItem value="auth">Authentication</SelectItem>
                <SelectItem value="performance">Performance</SelectItem>
                <SelectItem value="security">Security</SelectItem>
                <SelectItem value="network">Network</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>{sortedPatterns.length} patterns identified</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={analysisType} onValueChange={setAnalysisType}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Category Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderCategoryDistribution()}
              </CardContent>
            </Card>

            {/* Pattern Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Pattern Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sortedPatterns.slice(0, 5).map((pattern, index) => {
                    const impact = getImpactLevel(pattern.impactScore);
                    const trend = getTrendDirection(pattern.dailyTrend);
                    
                    return (
                      <div key={pattern.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge className={getCategoryColor(pattern.errorCategory)}>
                              {pattern.errorCategory}
                            </Badge>
                            <span className="font-medium text-sm">
                              Pattern #{index + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {trend.direction === 'increasing' ? (
                              <TrendingUp className="h-4 w-4 text-red-500" />
                            ) : trend.direction === 'decreasing' ? (
                              <TrendingDown className="h-4 w-4 text-green-500" />
                            ) : (
                              <Activity className="h-4 w-4 text-gray-500" />
                            )}
                          </div>
                        </div>
                        
                        <div className="text-sm text-muted-foreground max-w-xs truncate">
                          {pattern.typicalMessage}
                        </div>
                        
                        <div className="flex items-center justify-between text-xs">
                          <span>{pattern.occurrenceCount} occurrences</span>
                          <span className={impact.color}>Impact: {impact.level}</span>
                        </div>
                        
                        <Progress value={pattern.resolvedPercentage} className="h-1" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Pattern List */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Pattern Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sortedPatterns.map((pattern) => {
                  const trend = getTrendDirection(pattern.dailyTrend);
                  
                  return (
                    <div
                      key={pattern.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedPattern(pattern)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge className={getCategoryColor(pattern.errorCategory)}>
                              {pattern.errorCategory}
                            </Badge>
                            {pattern.seasonalPattern && (
                              <Badge variant="outline">
                                <Calendar className="h-3 w-3 mr-1" />
                                Seasonal
                              </Badge>
                            )}
                            {pattern.autoResolutionFeasible && (
                              <Badge variant="secondary">
                                <Zap className="h-3 w-3 mr-1" />
                                Auto-fixable
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-medium">{pattern.typicalMessage}</h3>
                          {pattern.rootCauseHypothesis && (
                            <p className="text-sm text-muted-foreground">
                              Root cause: {pattern.rootCauseHypothesis}
                            </p>
                          )}
                        </div>
                        
                        <div className="text-right space-y-1">
                          <div className="text-2xl font-bold">{pattern.occurrenceCount}</div>
                          <div className="text-xs text-muted-foreground">occurrences</div>
                          <div className="flex items-center gap-1">
                            {trend.direction === 'increasing' ? (
                              <TrendingUp className={`h-4 w-4 ${trend.color}`} />
                            ) : trend.direction === 'decreasing' ? (
                              <TrendingDown className={`h-4 w-4 ${trend.color}`} />
                            ) : (
                              <Activity className={`h-4 w-4 ${trend.color}`} />
                            )}
                            <span className={`text-xs ${trend.color}`}>
                              {trend.direction}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Frequency Score</span>
                          <div className="font-medium">{(pattern.frequencyScore * 100).toFixed(0)}%</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Impact Score</span>
                          <div className="font-medium">{(pattern.impactScore * 100).toFixed(0)}%</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Resolution Rate</span>
                          <div className="font-medium">{pattern.resolvedPercentage.toFixed(1)}%</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Predicted Time</span>
                          <div className="font-medium">{pattern.predictedResolutionTimeMinutes}min</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid gap-6">
            {sortedPatterns.slice(0, 3).map((pattern) => (
              <Card key={pattern.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    {pattern.typicalMessage}
                  </CardTitle>
                  <CardDescription>
                    7-day trend analysis for this error pattern
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                      {renderTrendChart(pattern.dailyTrend)}
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Hourly Distribution</h4>
                      {renderHourlyDistribution(pattern.hourlyDistribution)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Predictions
              </CardTitle>
              <CardDescription>
                Machine learning predictions for error patterns and resolution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {sortedPatterns.filter(p => p.predictedResolutionTimeMinutes).map((pattern) => (
                  <div key={pattern.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{pattern.typicalMessage}</h3>
                      <Badge variant="outline">
                        {pattern.predictedResolutionTimeMinutes}min predicted
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Confidence Level</span>
                        <div className="font-medium">
                          {((pattern.frequencyScore + pattern.impactScore) / 2 * 100).toFixed(0)}%
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Auto-resolution</span>
                        <div className="font-medium">
                          {pattern.autoResolutionFeasible ? 'Possible' : 'Manual Required'}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Seasonal Pattern</span>
                        <div className="font-medium">
                          {pattern.seasonalPattern ? 'Detected' : 'None'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suggestions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                AI-Generated Solutions
              </CardTitle>
              <CardDescription>
                Intelligent solution recommendations based on pattern analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {sortedPatterns.slice(0, 3).map((pattern) => (
                  <div key={pattern.id} className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge className={getCategoryColor(pattern.errorCategory)}>
                        {pattern.errorCategory}
                      </Badge>
                      <h3 className="font-medium">{pattern.typicalMessage}</h3>
                    </div>
                    
                    <div className="grid gap-3">
                      {pattern.suggestedSolutions.map((solution, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{solution.title}</h4>
                            <div className="flex items-center gap-2">
                              <Badge className={getConfidenceColor(solution.confidence)}>
                                {(solution.confidence * 100).toFixed(0)}% confidence
                              </Badge>
                              <Badge variant="outline">
                                <Clock className="h-3 w-3 mr-1" />
                                {solution.estimatedTime}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{solution.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ErrorPatterns;