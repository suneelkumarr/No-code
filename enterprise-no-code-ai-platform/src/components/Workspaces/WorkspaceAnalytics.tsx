import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  Clock,
  Download,
  Eye,
  MessageSquare,
  Share2,
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  LineChart
} from 'lucide-react';

interface WorkspaceAnalyticsProps {
  workspaceId: string;
}

interface AnalyticsData {
  overview: {
    totalMembers: number;
    activeMembers: number;
    totalProjects: number;
    activeProjects: number;
    storageUsed: number;
    storageLimit: number;
    collaborationScore: number;
    engagementRate: number;
  };
  activity: {
    date: string;
    logins: number;
    projectsCreated: number;
    resourcesShared: number;
    comments: number;
    collaborationEvents: number;
  }[];
  members: {
    userId: string;
    name: string;
    email: string;
    role: string;
    lastActive: string;
    totalActions: number;
    engagementScore: number;
  }[];
  resources: {
    resourceId: string;
    name: string;
    type: string;
    views: number;
    downloads: number;
    shares: number;
    comments: number;
    lastAccessed: string;
  }[];
  engagement: {
    metric: string;
    current: number;
    previous: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  }[];
}

export const WorkspaceAnalytics: React.FC<WorkspaceAnalyticsProps> = ({ workspaceId }) => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [workspaceId, timeRange]);

  const loadAnalytics = async () => {
    try {
      // Mock data - replace with actual API call
      const mockData: AnalyticsData = {
        overview: {
          totalMembers: 12,
          activeMembers: 8,
          totalProjects: 15,
          activeProjects: 8,
          storageUsed: 25.7,
          storageLimit: 100,
          collaborationScore: 85,
          engagementRate: 73
        },
        activity: [
          { date: '2024-10-01', logins: 45, projectsCreated: 3, resourcesShared: 12, comments: 28, collaborationEvents: 15 },
          { date: '2024-10-02', logins: 52, projectsCreated: 2, resourcesShared: 8, comments: 22, collaborationEvents: 18 },
          { date: '2024-10-03', logins: 38, projectsCreated: 1, resourcesShared: 15, comments: 31, collaborationEvents: 12 },
          { date: '2024-10-04', logins: 61, projectsCreated: 4, resourcesShared: 10, comments: 25, collaborationEvents: 22 },
          { date: '2024-10-05', logins: 47, projectsCreated: 2, resourcesShared: 9, comments: 19, collaborationEvents: 16 },
          { date: '2024-10-06', logins: 33, projectsCreated: 1, resourcesShared: 6, comments: 14, collaborationEvents: 9 },
          { date: '2024-10-07', logins: 55, projectsCreated: 3, resourcesShared: 13, comments: 27, collaborationEvents: 20 }
        ],
        members: [
          { userId: '1', name: 'John Doe', email: 'john@example.com', role: 'owner', lastActive: '2 hours ago', totalActions: 145, engagementScore: 92 },
          { userId: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'admin', lastActive: '1 day ago', totalActions: 98, engagementScore: 78 },
          { userId: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'editor', lastActive: '3 hours ago', totalActions: 76, engagementScore: 65 },
          { userId: '4', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'editor', lastActive: '5 hours ago', totalActions: 54, engagementScore: 58 },
          { userId: '5', name: 'Alex Chen', email: 'alex@example.com', role: 'viewer', lastActive: '2 days ago', totalActions: 23, engagementScore: 34 }
        ],
        resources: [
          { resourceId: '1', name: 'Customer Analytics Dashboard', type: 'project', views: 234, downloads: 45, shares: 12, comments: 28, lastAccessed: '1 hour ago' },
          { resourceId: '2', name: 'Sales Data Q3 2024', type: 'dataset', views: 189, downloads: 67, shares: 8, comments: 15, lastAccessed: '3 hours ago' },
          { resourceId: '3', name: 'ML Model for Fraud Detection', type: 'model', views: 156, downloads: 23, shares: 5, comments: 32, lastAccessed: '2 hours ago' },
          { resourceId: '4', name: 'Research Notes on AI Ethics', type: 'notebook', views: 98, downloads: 12, shares: 3, comments: 18, lastAccessed: '1 day ago' },
          { resourceId: '5', name: 'User Experience Report', type: 'file', views: 167, downloads: 34, shares: 7, comments: 21, lastAccessed: '4 hours ago' }
        ],
        engagement: [
          { metric: 'Daily Active Users', current: 8.2, previous: 7.5, change: 9.3, trend: 'up' },
          { metric: 'Project Completion Rate', current: 73, previous: 68, change: 7.4, trend: 'up' },
          { metric: 'Resource Sharing Frequency', current: 4.1, previous: 4.8, change: -14.6, trend: 'down' },
          { metric: 'Average Session Duration', current: 24, previous: 22, change: 9.1, trend: 'up' },
          { metric: 'Collaboration Score', current: 85, previous: 81, change: 4.9, trend: 'up' },
          { metric: 'Member Retention', current: 94, previous: 89, change: 5.6, trend: 'up' }
        ]
      };

      setData(mockData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  const getTrendColor = (trend: string, change: number) => {
    if (trend === 'stable') return 'text-gray-600';
    return change > 0 ? 'text-green-600' : 'text-red-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workspace Analytics</h2>
          <p className="text-gray-600 mt-1">Track usage, engagement, and collaboration metrics</p>
        </div>
        
        <div className="flex gap-2 items-center">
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
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              {data.overview.activeMembers} active this month
            </p>
            <Progress 
              value={(data.overview.activeMembers / data.overview.totalMembers) * 100} 
              className="mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.activeProjects}</div>
            <p className="text-xs text-muted-foreground">
              of {data.overview.totalProjects} total projects
            </p>
            <Progress 
              value={(data.overview.activeProjects / data.overview.totalProjects) * 100} 
              className="mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.storageUsed}GB</div>
            <p className="text-xs text-muted-foreground">
              of {data.overview.storageLimit}GB limit
            </p>
            <Progress 
              value={(data.overview.storageUsed / data.overview.storageLimit) * 100} 
              className="mt-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collaboration Score</CardTitle>
            <Share2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.collaborationScore}%</div>
            <p className="text-xs text-muted-foreground">
              {data.overview.engagementRate}% engagement rate
            </p>
            <Progress value={data.overview.collaborationScore} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Activity Chart */}
            <Card className="col-span-2">
              <CardHeader>
                <CardTitle>Activity Timeline</CardTitle>
                <CardDescription>
                  Daily activity metrics over the selected period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.activity.map((day, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="text-sm font-medium min-w-0">
                          {new Date(day.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-6 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            <span>{day.logins}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BarChart3 className="h-3 w-3" />
                            <span>{day.projectsCreated}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Share2 className="h-3 w-3" />
                            <span>{day.resourcesShared}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            <span>{day.comments}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            <span>{day.collaborationEvents}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Member Activity</CardTitle>
              <CardDescription>
                Individual member engagement and activity levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.members.map((member, index) => (
                  <div key={member.userId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                        <div className="text-xs text-gray-400">{member.role}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="font-medium">{member.totalActions}</div>
                        <div className="text-gray-500">Actions</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{member.engagementScore}%</div>
                        <div className="text-gray-500">Engagement</div>
                      </div>
                      <div className="text-center">
                        <div className="text-gray-600">{member.lastActive}</div>
                        <div className="text-gray-500">Last Active</div>
                      </div>
                    </div>
                    
                    <Progress value={member.engagementScore} className="w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resource Performance</CardTitle>
              <CardDescription>
                Most accessed and shared resources
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.resources.map((resource, index) => (
                  <div key={resource.resourceId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                        <BarChart3 className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <div className="font-medium">{resource.name}</div>
                        <div className="text-sm text-gray-500 capitalize">{resource.type}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <div className="font-medium">{resource.views}</div>
                        <div className="text-gray-500">Views</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{resource.downloads}</div>
                        <div className="text-gray-500">Downloads</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{resource.shares}</div>
                        <div className="text-gray-500">Shares</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{resource.comments}</div>
                        <div className="text-gray-500">Comments</div>
                      </div>
                      <div className="text-center">
                        <div className="text-gray-600">{resource.lastAccessed}</div>
                        <div className="text-gray-500">Last Accessed</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.engagement.map((metric, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.metric}</p>
                      <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-bold">{metric.current}</p>
                        <p className="text-sm text-gray-500">/ previous</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(metric.trend)}
                      <span className={`text-sm font-medium ${getTrendColor(metric.trend, metric.change)}`}>
                        {formatPercentage(metric.change)}
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={Math.min(metric.current, 100)} 
                    className="mt-4" 
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};