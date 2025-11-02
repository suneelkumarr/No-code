import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Progress } from '../ui/progress';
import { 
  Users, 
  Activity, 
  Calendar, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart3,
  DollarSign
} from 'lucide-react';

interface Team {
  id: string;
  name: string;
  description: string;
  plan: string;
  memberCount: number;
  projectCount: number;
  createdAt: Date;
}

interface TeamOverviewProps {
  team: Team;
}

interface TeamMetrics {
  totalProjects: number;
  activeProjects: number;
  completedModels: number;
  totalMembers: number;
  activeMembers: number;
  newMembersThisMonth: number;
  totalCost: number;
  costThisMonth: number;
  uptime: number;
  responseTime: number;
}

const TeamOverview: React.FC<TeamOverviewProps> = ({ team }) => {
  const [metrics, setMetrics] = useState<TeamMetrics | null>(null);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeamOverview();
  }, [team.id]);

  const loadTeamOverview = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockMetrics: TeamMetrics = {
        totalProjects: 12,
        activeProjects: 8,
        completedModels: 45,
        totalMembers: 8,
        activeMembers: 6,
        newMembersThisMonth: 2,
        totalCost: 1247.50,
        costThisMonth: 234.75,
        uptime: 99.8,
        responseTime: 156
      };

      const mockActivities = [
        {
          id: '1',
          user: {
            firstName: 'Alice',
            lastName: 'Johnson',
            avatar: ''
          },
          action: 'Deployed new model',
          resource: 'Sentiment Analysis v2.1',
          timestamp: new Date('2024-01-15T10:30:00'),
          type: 'deployment'
        },
        {
          id: '2',
          user: {
            firstName: 'Bob',
            lastName: 'Smith',
            avatar: ''
          },
          action: 'Invited new member',
          resource: 'Sarah Wilson',
          timestamp: new Date('2024-01-15T09:15:00'),
          type: 'invitation'
        },
        {
          id: '3',
          user: {
            firstName: 'Carol',
            lastName: 'Davis',
            avatar: ''
          },
          action: 'Updated team settings',
          resource: 'Billing preferences',
          timestamp: new Date('2024-01-15T08:45:00'),
          type: 'settings'
        }
      ];

      setTimeout(() => {
        setMetrics(mockMetrics);
        setRecentActivities(mockActivities);
        setLoading(false);
      }, 1000);
      
    } catch (error) {
      console.error('Failed to load team overview:', error);
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'deployment':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'invitation':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'settings':
        return <Activity className="h-4 w-4 text-orange-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDuration = (milliseconds: number) => {
    return `${milliseconds}ms`;
  };

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
    );
  }

  if (!metrics) return null;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalProjects}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.activeProjects} active, {metrics.totalProjects - metrics.activeProjects} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalMembers}</div>
            <p className="text-xs text-muted-foreground">
              +{metrics.newMembersThisMonth} new this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.costThisMonth)}</div>
            <p className="text-xs text-muted-foreground">
              Total: {formatCurrency(metrics.totalCost)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.uptime}%</div>
            <p className="text-xs text-muted-foreground">
              Avg response: {formatDuration(metrics.responseTime)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Team Details and Progress */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Team Information</CardTitle>
            <CardDescription>Overview of your team structure and current plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Team Name</span>
              <span className="text-sm text-muted-foreground">{team.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Plan</span>
              <Badge variant="secondary" className="capitalize">
                {team.plan}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Created</span>
              <span className="text-sm text-muted-foreground">
                {team.createdAt.toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Member Utilization</span>
              <div className="flex items-center gap-2">
                <Progress value={(metrics.activeMembers / metrics.totalMembers) * 100} className="w-20" />
                <span className="text-sm text-muted-foreground">
                  {Math.round((metrics.activeMembers / metrics.totalMembers) * 100)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Status</CardTitle>
            <CardDescription>Current status of all team projects</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Active Projects</span>
              <div className="flex items-center gap-2">
                <Progress value={(metrics.activeProjects / metrics.totalProjects) * 100} className="w-20" />
                <span className="text-sm text-muted-foreground">
                  {metrics.activeProjects}/{metrics.totalProjects}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Completed Models</span>
              <span className="text-sm text-muted-foreground">{metrics.completedModels}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Average Completion Rate</span>
              <span className="text-sm text-muted-foreground">85%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Success Rate</span>
              <span className="text-sm text-muted-foreground">92%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest team activities and updates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.user.avatar} />
                    <AvatarFallback>
                      {activity.user.firstName[0]}{activity.user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {getActivityIcon(activity.type)}
                    <p className="text-sm font-medium">
                      {activity.user.firstName} {activity.user.lastName}
                    </p>
                    <span className="text-sm text-muted-foreground">
                      {activity.action}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {activity.resource}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {activity.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamOverview;