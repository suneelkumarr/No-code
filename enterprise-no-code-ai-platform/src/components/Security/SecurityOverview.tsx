import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Shield, 
  Users, 
  Lock, 
  Unlock, 
  Eye, 
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import type { SecurityMetrics } from './SecurityDashboard';

interface SecurityOverviewProps {
  metrics: SecurityMetrics | null;
}

interface SecurityStat {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
}

interface RecentActivity {
  id: string;
  type: 'login' | 'logout' | 'policy_violation' | 'threat_detected' | 'compliance' | 'system';
  description: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  user?: string;
  source?: string;
}

const SecurityOverview: React.FC<SecurityOverviewProps> = ({ metrics }) => {
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [securityStats, setSecurityStats] = useState<SecurityStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOverviewData();
  }, []);

  useEffect(() => {
    if (metrics) {
      setSecurityStats([
        {
          label: 'Authentication Events',
          value: 2847,
          change: -8,
          trend: 'down',
          icon: <Users className="h-5 w-5" />,
          color: 'text-blue-600'
        },
        {
          label: 'Authorization Checks',
          value: 15632,
          change: 12,
          trend: 'up',
          icon: <Lock className="h-5 w-5" />,
          color: 'text-green-600'
        },
        {
          label: 'Policy Violations',
          value: 23,
          change: 15,
          trend: 'up',
          icon: <AlertTriangle className="h-5 w-5" />,
          color: 'text-yellow-600'
        },
        {
          label: 'Threat Detections',
          value: 7,
          change: -20,
          trend: 'down',
          icon: <Shield className="h-5 w-5" />,
          color: 'text-red-600'
        },
        {
          label: 'Data Access Events',
          value: 8934,
          change: 5,
          trend: 'up',
          icon: <Eye className="h-5 w-5" />,
          color: 'text-purple-600'
        },
        {
          label: 'System Events',
          value: 4521,
          change: -3,
          trend: 'stable',
          icon: <Activity className="h-5 w-5" />,
          color: 'text-gray-600'
        }
      ]);
    }
  }, [metrics]);

  const loadOverviewData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockActivity: RecentActivity[] = [
        {
          id: '1',
          type: 'login',
          description: 'User john.doe@company.com successfully logged in',
          timestamp: new Date(Date.now() - 5 * 60 * 1000),
          severity: 'low',
          user: 'john.doe@company.com',
          source: '192.168.1.100'
        },
        {
          id: '2',
          type: 'threat_detected',
          description: 'Multiple failed login attempts detected from suspicious IP',
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          severity: 'high',
          source: '203.0.113.45'
        },
        {
          id: '3',
          type: 'policy_violation',
          description: 'User attempted to access restricted resource without proper authorization',
          timestamp: new Date(Date.now() - 30 * 60 * 1000),
          severity: 'medium',
          user: 'jane.smith@company.com',
          source: '192.168.1.105'
        },
        {
          id: '4',
          type: 'compliance',
          description: 'Daily compliance scan completed successfully',
          timestamp: new Date(Date.now() - 45 * 60 * 1000),
          severity: 'low'
        },
        {
          id: '5',
          type: 'logout',
          description: 'User admin@company.com logged out',
          timestamp: new Date(Date.now() - 60 * 60 * 1000),
          severity: 'low',
          user: 'admin@company.com',
          source: '192.168.1.200'
        }
      ];

      setRecentActivity(mockActivity);
    } catch (error) {
      console.error('Failed to load overview data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'login':
      case 'logout':
        return <Users className="h-4 w-4" />;
      case 'policy_violation':
        return <AlertTriangle className="h-4 w-4" />;
      case 'threat_detected':
        return <Shield className="h-4 w-4" />;
      case 'compliance':
        return <CheckCircle className="h-4 w-4" />;
      case 'system':
        return <Activity className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: RecentActivity['type'], severity: RecentActivity['severity']) => {
    if (type === 'threat_detected' || severity === 'critical') {
      return 'text-red-600 bg-red-50';
    }
    if (type === 'policy_violation' || severity === 'high') {
      return 'text-yellow-600 bg-yellow-50';
    }
    if (type === 'compliance' || severity === 'low') {
      return 'text-green-600 bg-green-50';
    }
    return 'text-blue-600 bg-blue-50';
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                  <div className="space-y-1 flex-1">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Security Statistics */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Security Statistics
            </CardTitle>
            <CardDescription>
              Key security metrics and trends
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {securityStats.map((stat, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
                      {stat.icon}
                    </div>
                    <div className="flex items-center text-sm">
                      {stat.trend === 'up' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : stat.trend === 'down' ? (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      ) : (
                        <div className="h-4 w-4" />
                      )}
                      <span className={`ml-1 ${
                        stat.trend === 'up' ? 'text-green-500' : 
                        stat.trend === 'down' ? 'text-red-500' : 'text-gray-500'
                      }`}>
                        {Math.abs(stat.change)}%
                      </span>
                    </div>
                  </div>
                  <h3 className="font-semibold text-lg">{stat.value.toLocaleString()}</h3>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Security Posture Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security Posture Overview
            </CardTitle>
            <CardDescription>
              Current security compliance and readiness status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Overall Compliance</span>
                  <span className="text-sm text-gray-600">{metrics?.complianceScore || 0}%</span>
                </div>
                <Progress value={metrics?.complianceScore || 0} className="h-2" />
                <p className="text-sm text-gray-600 mt-1">
                  {metrics?.complianceScore >= 80 ? 'Excellent security posture' :
                   metrics?.complianceScore >= 60 ? 'Good security posture with room for improvement' :
                   'Security posture needs attention'}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-green-600">24</div>
                  <div className="text-sm text-green-700">Controls Active</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-yellow-600">3</div>
                  <div className="text-sm text-yellow-700">Pending Review</div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <Eye className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-blue-600">156</div>
                  <div className="text-sm text-blue-700">Active Sessions</div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <Zap className="h-6 w-6 text-red-600 mx-auto mb-1" />
                  <div className="text-2xl font-bold text-red-600">{metrics?.activeThreats || 0}</div>
                  <div className="text-sm text-red-700">Active Threats</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common security management tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Users className="h-6 w-6" />
                <span className="text-sm">Manage Users</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Lock className="h-6 w-6" />
                <span className="text-sm">Reset Passwords</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Shield className="h-6 w-6" />
                <span className="text-sm">Run Scan</span>
              </Button>
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <CheckCircle className="h-6 w-6" />
                <span className="text-sm">Generate Report</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Sidebar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Recent Activity
          </CardTitle>
          <CardDescription>
            Latest security events and activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivity.map(activity => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                <div className={`p-2 rounded-full ${getActivityColor(activity.type, activity.severity)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {activity.description}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(activity.timestamp)}
                    </span>
                    {activity.user && (
                      <Badge variant="outline" className="text-xs">
                        {activity.user}
                      </Badge>
                    )}
                    {activity.source && (
                      <Badge variant="secondary" className="text-xs">
                        {activity.source}
                      </Badge>
                    )}
                  </div>
                </div>
                <Badge 
                  variant={
                    activity.severity === 'critical' ? 'destructive' :
                    activity.severity === 'high' ? 'default' :
                    activity.severity === 'medium' ? 'secondary' : 'outline'
                  }
                  className="text-xs"
                >
                  {activity.severity}
                </Badge>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t">
            <Button variant="outline" className="w-full">
              View All Activity
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecurityOverview;