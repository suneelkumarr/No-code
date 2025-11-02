import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Activity, 
  UserPlus, 
  Settings, 
  Crown,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  FileText,
  PlayCircle,
  PauseCircle,
  Trash2,
  Edit,
  Share,
  Download
} from 'lucide-react';

interface ActivityItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  resourceName?: string;
  timestamp: Date;
  metadata?: any;
  type: 'user_action' | 'system_event' | 'security' | 'billing' | 'project';
}

interface TeamActivityFeedProps {
  teamId: string;
  limit?: number;
  showFilters?: boolean;
}

const ACTIVITY_TYPES = [
  { value: 'all', label: 'All Activities', icon: <Activity className="h-4 w-4" /> },
  { value: 'user_action', label: 'User Actions', icon: <UserPlus className="h-4 w-4" /> },
  { value: 'project', label: 'Projects', icon: <FileText className="h-4 w-4" /> },
  { value: 'security', label: 'Security', icon: <AlertCircle className="h-4 w-4" /> },
  { value: 'billing', label: 'Billing', icon: <Settings className="h-4 w-4" /> }
];

const TeamActivityFeed: React.FC<TeamActivityFeedProps> = ({ 
  teamId, 
  limit = 50, 
  showFilters = true 
}) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    loadActivities();
  }, [teamId, filterType, timeRange, limit]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      const mockActivities: ActivityItem[] = [
        {
          id: '1',
          userId: '1',
          userName: 'John Doe',
          userAvatar: '',
          action: 'created project',
          resourceType: 'project',
          resourceId: 'proj_1',
          resourceName: 'Sentiment Analysis Model',
          timestamp: new Date('2024-01-15T10:30:00'),
          type: 'project'
        },
        {
          id: '2',
          userId: '2',
          userName: 'Alice Johnson',
          userAvatar: '',
          action: 'invited member',
          resourceType: 'team_member',
          resourceId: 'member_5',
          resourceName: 'Sarah Wilson',
          timestamp: new Date('2024-01-15T09:15:00'),
          metadata: { email: 'sarah.wilson@company.com', role: 'member' },
          type: 'user_action'
        },
        {
          id: '3',
          userId: '3',
          userName: 'Bob Smith',
          userAvatar: '',
          action: 'deployed model',
          resourceType: 'deployment',
          resourceId: 'deploy_3',
          resourceName: 'Customer Support Bot v2.1',
          timestamp: new Date('2024-01-15T08:45:00'),
          type: 'project'
        },
        {
          id: '4',
          userId: '4',
          userName: 'Carol Davis',
          userAvatar: '',
          action: 'updated billing settings',
          resourceType: 'billing',
          resourceId: 'billing_1',
          timestamp: new Date('2024-01-15T08:20:00'),
          type: 'billing'
        },
        {
          id: '5',
          userId: '1',
          userName: 'John Doe',
          userAvatar: '',
          action: 'failed login attempt',
          resourceType: 'security',
          timestamp: new Date('2024-01-15T07:30:00'),
          metadata: { ipAddress: '192.168.1.100', reason: 'invalid_password' },
          type: 'security'
        },
        {
          id: '6',
          userId: '5',
          userName: 'David Wilson',
          userAvatar: '',
          action: 'joined team',
          resourceType: 'team_member',
          resourceId: 'member_5',
          timestamp: new Date('2024-01-14T16:45:00'),
          type: 'user_action'
        },
        {
          id: '7',
          userId: '2',
          userName: 'Alice Johnson',
          userAvatar: '',
          action: 'shared project',
          resourceType: 'project',
          resourceId: 'proj_2',
          resourceName: 'Chatbot Training Data',
          timestamp: new Date('2024-01-14T14:20:00'),
          metadata: { sharedWith: 'external_user@example.com' },
          type: 'project'
        },
        {
          id: '8',
          userId: 'system',
          userName: 'System',
          action: 'automated backup completed',
          resourceType: 'system',
          timestamp: new Date('2024-01-14T02:00:00'),
          type: 'system_event'
        }
      ];

      setTimeout(() => {
        setActivities(mockActivities);
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load activities:', error);
      setLoading(false);
    }
  };

  const getActivityIcon = (activity: ActivityItem) => {
    const { action, resourceType } = activity;
    
    if (action.includes('login') && action.includes('failed')) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    
    if (action.includes('login') && action.includes('success')) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    
    if (resourceType === 'project') {
      if (action.includes('create')) return <FileText className="h-4 w-4 text-blue-500" />;
      if (action.includes('deploy')) return <PlayCircle className="h-4 w-4 text-green-500" />;
      if (action.includes('share')) return <Share className="h-4 w-4 text-purple-500" />;
      if (action.includes('delete')) return <Trash2 className="h-4 w-4 text-red-500" />;
      return <Edit className="h-4 w-4 text-orange-500" />;
    }
    
    if (resourceType === 'team_member') {
      if (action.includes('invite')) return <UserPlus className="h-4 w-4 text-green-500" />;
      if (action.includes('join')) return <UserPlus className="h-4 w-4 text-blue-500" />;
      if (action.includes('remove')) return <UserPlus className="h-4 w-4 text-red-500" />;
    }
    
    if (resourceType === 'billing') {
      return <Settings className="h-4 w-4 text-purple-500" />;
    }
    
    if (resourceType === 'security') {
      return <AlertCircle className="h-4 w-4 text-orange-500" />;
    }
    
    if (resourceType === 'system') {
      return <Settings className="h-4 w-4 text-gray-500" />;
    }
    
    return <Activity className="h-4 w-4 text-gray-500" />;
  };

  const getActivityBadge = (activity: ActivityItem) => {
    switch (activity.type) {
      case 'security':
        return <Badge variant="destructive" className="text-xs">Security</Badge>;
      case 'billing':
        return <Badge variant="secondary" className="text-xs">Billing</Badge>;
      case 'project':
        return <Badge variant="default" className="text-xs">Project</Badge>;
      case 'system_event':
        return <Badge variant="outline" className="text-xs">System</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Action</Badge>;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return timestamp.toLocaleDateString();
  };

  const formatActionText = (activity: ActivityItem) => {
    const { userName, action, resourceName } = activity;
    return `${userName} ${action} ${resourceName || ''}`.trim();
  };

  const filteredActivities = activities.filter(activity => {
    if (filterType === 'all') return true;
    return activity.type === filterType;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Team Activity
            </CardTitle>
            <CardDescription>
              Recent activities and updates from your team
            </CardDescription>
          </div>
          
          {showFilters && (
            <div className="flex items-center gap-2">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center gap-2">
                        {type.icon}
                        {type.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">1d</SelectItem>
                  <SelectItem value="7d">7d</SelectItem>
                  <SelectItem value="30d">30d</SelectItem>
                  <SelectItem value="90d">90d</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        {filteredActivities.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500">No activities to display</p>
            <p className="text-sm text-gray-400">Activities will appear here as your team works</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredActivities.slice(0, limit).map((activity) => (
              <div key={activity.id} className="flex items-start space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.userAvatar} />
                    <AvatarFallback className="text-xs">
                      {activity.userName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {formatActionText(activity)}
                    </p>
                    {getActivityBadge(activity)}
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    <span>{formatTimestamp(activity.timestamp)}</span>
                    {activity.metadata?.ipAddress && (
                      <>
                        <span>•</span>
                        <span>{activity.metadata.ipAddress}</span>
                      </>
                    )}
                  </div>
                  
                  {activity.metadata && (
                    <div className="mt-2 text-xs text-gray-600">
                      {activity.metadata.email && (
                        <div>Email: {activity.metadata.email}</div>
                      )}
                      {activity.metadata.role && (
                        <div>Role: <Badge variant="outline" className="ml-1 text-xs">{activity.metadata.role}</Badge></div>
                      )}
                      {activity.metadata.reason && (
                        <div>Reason: {activity.metadata.reason}</div>
                      )}
                      {activity.metadata.sharedWith && (
                        <div>Shared with: {activity.metadata.sharedWith}</div>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="flex-shrink-0">
                  {getActivityIcon(activity)}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {filteredActivities.length > limit && (
          <div className="mt-6 text-center">
            <Button variant="outline" size="sm">
              Load More Activities
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TeamActivityFeed;