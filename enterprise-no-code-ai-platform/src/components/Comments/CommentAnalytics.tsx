import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  MessageSquare, 
  Users, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Heart,
  Reply,
  Eye,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Target,
  Award
} from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

interface CommentStats {
  total_comments: number;
  unique_authors: number;
  active_threads: number;
  resolved_comments: number;
  comments_last_24h: number;
  avg_response_time_minutes: number;
  engagement_score: number;
  response_rate: number;
  resolution_rate: number;
}

interface CommentAnalyticsData {
  date: string;
  total_comments: number;
  unique_authors: number;
  resolved_comments: number;
  avg_response_time: number;
  engagement_score: number;
  mentions: number;
  reactions: number;
  replies: number;
}

interface ThreadAnalytics {
  thread_id: string;
  title: string;
  context_type: string;
  comment_count: number;
  unique_authors: number;
  resolution_time_hours: number;
  engagement_score: number;
  status: 'open' | 'resolved' | 'archived';
  created_at: string;
  resolved_at?: string;
}

interface UserEngagement {
  user_id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  comment_count: number;
  mention_count: number;
  reaction_count: number;
  avg_response_time_minutes: number;
  engagement_score: number;
  last_activity: string;
}

interface CommentAnalyticsProps {
  contextType?: string;
  contextId?: string;
  timeRange?: '7d' | '30d' | '90d' | '1y';
  onExport?: (data: any, format: 'csv' | 'pdf') => void;
  showDetailed?: boolean;
  showComparisons?: boolean;
  className?: string;
}

const CommentAnalytics: React.FC<CommentAnalyticsProps> = ({
  contextType,
  contextId,
  timeRange = '30d',
  onExport,
  showDetailed = true,
  showComparisons = true,
  className = ""
}) => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<CommentStats | null>(null);
  const [analyticsData, setAnalyticsData] = useState<CommentAnalyticsData[]>([]);
  const [topThreads, setTopThreads] = useState<ThreadAnalytics[]>([]);
  const [topUsers, setTopUsers] = useState<UserEngagement[]>([]);
  const [reactionData, setReactionData] = useState<Array<{ name: string; value: number; color: string }>>([]);
  const [selectedMetric, setSelectedMetric] = useState<string>('total_comments');
  const [comparisonData, setComparisonData] = useState<any>(null);

  useEffect(() => {
    loadAnalytics();
  }, [contextType, contextId, timeRange]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // const [statsData, chartData, threadsData, usersData, reactionsData] = await Promise.all([
      //   commentsAPI.getCommentStats({ contextType, contextId, timeRange }),
      //   commentsAPI.getCommentAnalytics({ contextType, contextId, timeRange }),
      //   commentsAPI.getTopThreads({ contextType, contextId, timeRange }),
      //   commentsAPI.getTopUsers({ contextType, contextId, timeRange }),
      //   commentsAPI.getReactionDistribution({ contextType, contextId, timeRange })
      // ]);
      
      // Mock data for demonstration
      const mockStats: CommentStats = {
        total_comments: 2847,
        unique_authors: 156,
        active_threads: 23,
        resolved_comments: 2156,
        comments_last_24h: 127,
        avg_response_time_minutes: 45,
        engagement_score: 7.8,
        response_rate: 0.89,
        resolution_rate: 0.76
      };
      
      const mockAnalyticsData: CommentAnalyticsData[] = Array.from({ length: 30 }, (_, i) => {
        const date = format(subDays(new Date(), 29 - i), 'yyyy-MM-dd');
        return {
          date,
          total_comments: Math.floor(Math.random() * 150) + 50,
          unique_authors: Math.floor(Math.random() * 50) + 20,
          resolved_comments: Math.floor(Math.random() * 100) + 30,
          avg_response_time: Math.floor(Math.random() * 60) + 20,
          engagement_score: Math.random() * 5 + 5,
          mentions: Math.floor(Math.random() * 30) + 5,
          reactions: Math.floor(Math.random() * 80) + 20,
          replies: Math.floor(Math.random() * 60) + 15
        };
      });
      
      const mockThreads: ThreadAnalytics[] = [
        {
          thread_id: '1',
          title: 'API Performance Optimization',
          context_type: 'document',
          comment_count: 47,
          unique_authors: 12,
          resolution_time_hours: 24.5,
          engagement_score: 8.9,
          status: 'resolved',
          created_at: subDays(new Date(), 7).toISOString(),
          resolved_at: subDays(new Date(), 2).toISOString()
        },
        {
          thread_id: '2',
          title: 'Design System Updates',
          context_type: 'design',
          comment_count: 32,
          unique_authors: 8,
          resolution_time_hours: 18.2,
          engagement_score: 7.4,
          status: 'open',
          created_at: subDays(new Date(), 5).toISOString()
        },
        {
          thread_id: '3',
          title: 'Database Migration Strategy',
          context_type: 'document',
          comment_count: 28,
          unique_authors: 6,
          resolution_time_hours: 72.0,
          engagement_score: 6.8,
          status: 'resolved',
          created_at: subDays(new Date(), 14).toISOString(),
          resolved_at: subDays(new Date(), 9).toISOString()
        }
      ];
      
      const mockUsers: UserEngagement[] = [
        {
          user_id: '1',
          username: 'johndoe',
          first_name: 'John',
          last_name: 'Doe',
          comment_count: 89,
          mention_count: 23,
          reaction_count: 156,
          avg_response_time_minutes: 32,
          engagement_score: 9.2,
          last_activity: subDays(new Date(), 1).toISOString()
        },
        {
          user_id: '2',
          username: 'janesmith',
          first_name: 'Jane',
          last_name: 'Smith',
          comment_count: 67,
          mention_count: 18,
          reaction_count: 134,
          avg_response_time_minutes: 28,
          engagement_score: 8.7,
          last_activity: subDays(new Date(), 0).toISOString()
        },
        {
          user_id: '3',
          username: 'mikejohnson',
          first_name: 'Mike',
          last_name: 'Johnson',
          comment_count: 45,
          mention_count: 12,
          reaction_count: 89,
          avg_response_time_minutes: 41,
          engagement_score: 7.9,
          last_activity: subDays(new Date(), 2).toISOString()
        }
      ];
      
      const mockReactions = [
        { name: 'Like', value: 34, color: '#3b82f6' },
        { name: 'Love', value: 28, color: '#ef4444' },
        { name: 'Laugh', value: 18, color: '#eab308' },
        { name: 'Thumbs Up', value: 15, color: '#22c55e' },
        { name: 'Celebrate', value: 5, color: '#f97316' }
      ];
      
      setStats(mockStats);
      setAnalyticsData(mockAnalyticsData);
      setTopThreads(mockThreads);
      setTopUsers(mockUsers);
      setReactionData(mockReactions);
      
      // Load comparison data if enabled
      if (showComparisons) {
        loadComparisonData();
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComparisonData = async () => {
    // Mock comparison data
    const previousPeriod = {
      total_comments: 2654,
      unique_authors: 142,
      active_threads: 19,
      resolved_comments: 1987,
      avg_response_time_minutes: 52
    };
    
    setComparisonData({
      current: stats,
      previous: previousPeriod,
      changes: {
        total_comments: ((stats!.total_comments - previousPeriod.total_comments) / previousPeriod.total_comments) * 100,
        unique_authors: ((stats!.unique_authors - previousPeriod.unique_authors) / previousPeriod.unique_authors) * 100,
        active_threads: ((stats!.active_threads - previousPeriod.active_threads) / previousPeriod.active_threads) * 100,
        resolved_comments: ((stats!.resolved_comments - previousPeriod.resolved_comments) / previousPeriod.resolved_comments) * 100,
        avg_response_time: ((stats!.avg_response_time_minutes - previousPeriod.avg_response_time_minutes) / previousPeriod.avg_response_time_minutes) * 100
      }
    });
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (change < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getTrendColor = (change: number, isPositiveGood: boolean = true) => {
    const isPositive = change > 0;
    const isGood = isPositiveGood ? isPositive : !isPositive;
    return isGood ? 'text-green-600' : 'text-red-600';
  };

  const getMetricColor = (metric: string) => {
    const colors: { [key: string]: string } = {
      total_comments: '#3b82f6',
      unique_authors: '#10b981',
      resolved_comments: '#8b5cf6',
      engagement_score: '#f59e0b',
      mentions: '#ef4444',
      reactions: '#06b6d4',
      replies: '#84cc16'
    };
    return colors[metric] || '#6b7280';
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2" />
          <p className="text-sm text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className={`text-center p-8 ${className}`}>
        <MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-2" />
        <p className="text-gray-600">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Comment Analytics</h2>
          <p className="text-gray-600">
            Engagement and activity metrics {contextType && `for ${contextType} ${contextId}`}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadAnalytics}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
          
          {onExport && (
            <>
              <Button variant="outline" size="sm" onClick={() => onExport(analyticsData, 'csv')}>
                <Download className="h-4 w-4 mr-1" />
                Export CSV
              </Button>
              
              <Button variant="outline" size="sm" onClick={() => onExport(analyticsData, 'pdf')}>
                <Download className="h-4 w-4 mr-1" />
                Export PDF
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_comments.toLocaleString()}</p>
                {comparisonData && (
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(comparisonData.changes.total_comments)}
                    <span className={`text-sm ${getTrendColor(comparisonData.changes.total_comments)}`}>
                      {Math.abs(comparisonData.changes.total_comments).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Authors</p>
                <p className="text-2xl font-bold text-gray-900">{stats.unique_authors}</p>
                {comparisonData && (
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(comparisonData.changes.unique_authors)}
                    <span className={`text-sm ${getTrendColor(comparisonData.changes.unique_authors)}`}>
                      {Math.abs(comparisonData.changes.unique_authors).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Resolution Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(stats.resolution_rate * 100).toFixed(1)}%
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Progress value={stats.resolution_rate * 100} className="w-16 h-2" />
                </div>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avg_response_time_minutes}m</p>
                {comparisonData && (
                  <div className="flex items-center gap-1 mt-1">
                    {getTrendIcon(-comparisonData.changes.avg_response_time)}
                    <span className={`text-sm ${getTrendColor(-comparisonData.changes.avg_response_time, false)}`}>
                      {Math.abs(comparisonData.changes.avg_response_time).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Trends */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Activity Trends</CardTitle>
              <div className="flex gap-1">
                {['total_comments', 'unique_authors', 'resolved_comments'].map((metric) => (
                  <Button
                    key={metric}
                    variant={selectedMetric === metric ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedMetric(metric)}
                  >
                    {metric.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                    formatter={(value: any) => [value.toLocaleString(), selectedMetric.replace('_', ' ')]}
                  />
                  <Area
                    type="monotone"
                    dataKey={selectedMetric}
                    stroke={getMetricColor(selectedMetric)}
                    fill={getMetricColor(selectedMetric)}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData.slice(-7)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => format(new Date(value), 'MMM dd, yyyy')}
                  />
                  <Bar dataKey="mentions" fill="#ef4444" name="Mentions" />
                  <Bar dataKey="reactions" fill="#3b82f6" name="Reactions" />
                  <Bar dataKey="replies" fill="#10b981" name="Replies" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reaction Distribution and Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reaction Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Reaction Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reactionData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {reactionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Contributing Users */}
        <Card>
          <CardHeader>
            <CardTitle>Top Contributors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topUsers.slice(0, 5).map((user, index) => (
                <div key={user.user_id} className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs text-gray-500">@{user.username}</p>
                    </div>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-sm font-medium">{user.comment_count} comments</p>
                    <p className="text-xs text-gray-500">
                      Score: {user.engagement_score.toFixed(1)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Resolution Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Resolution Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">24h Resolution Rate</span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <Progress value={78} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">7d Resolution Rate</span>
                <span className="text-sm font-medium">92%</span>
              </div>
              <Progress value={92} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Avg Resolution Time</span>
                <span className="text-sm font-medium">36h</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="h-4 w-4 text-yellow-500" />
                <span className="text-xs text-gray-500">Above target</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Threads Table */}
      {showDetailed && (
        <Card>
          <CardHeader>
            <CardTitle>Most Active Threads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topThreads.map((thread) => (
                <div key={thread.thread_id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{thread.title}</h4>
                      <Badge variant={thread.status === 'resolved' ? 'default' : 'secondary'}>
                        {thread.status}
                      </Badge>
                      <Badge variant="outline">{thread.context_type}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" />
                        {thread.comment_count} comments
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {thread.unique_authors} authors
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {thread.resolution_time_hours.toFixed(1)}h avg
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        Score: {thread.engagement_score.toFixed(1)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(thread.created_at), 'MMM dd')}
                      </p>
                    </div>
                    <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${Math.min(thread.engagement_score * 10, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CommentAnalytics;