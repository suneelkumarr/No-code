import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  User, 
  Edit, 
  MessageSquare, 
  Eye,
  Clock,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  type: 'user-joined' | 'user-left' | 'operation' | 'comment' | 'permission-change' | 'file-upload';
  user?: {
    id: string;
    name: string;
    color: string;
  };
  userId?: string;
  operation?: {
    type: string;
    description: string;
  };
  comment?: {
    content: string;
    snippet?: string;
  };
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface ActivityFeedProps {
  activities: Activity[];
  maxItems?: number;
  showHeader?: boolean;
  autoHide?: boolean;
  onClear?: () => void;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  maxItems = 20,
  showHeader = true,
  autoHide = false,
  onClear
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState(Math.min(activities.length, 5));
  
  const displayedActivities = isExpanded 
    ? activities.slice(0, visibleCount)
    : activities.slice(0, Math.min(activities.length, 3));

  useEffect(() => {
    if (activities.length > visibleCount && !isExpanded) {
      setVisibleCount(Math.min(activities.length, 5));
    }
  }, [activities.length, visibleCount, isExpanded]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user-joined':
        return <User className="h-4 w-4 text-green-500" />;
      case 'user-left':
        return <User className="h-4 w-4 text-red-500" />;
      case 'operation':
        return <Edit className="h-4 w-4 text-blue-500" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-purple-500" />;
      case 'permission-change':
        return <Eye className="h-4 w-4 text-yellow-500" />;
      case 'file-upload':
        return <Activity className="h-4 w-4 text-orange-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityDescription = (activity: Activity) => {
    const userName = activity.user?.name || 'Someone';
    
    switch (activity.type) {
      case 'user-joined':
        return `${userName} joined the session`;
      case 'user-left':
        return `${userName} left the session`;
      case 'operation':
        return `${userName} ${activity.operation?.description || 'made changes'}`;
      case 'comment':
        return `${userName} added a comment: "${activity.comment?.content.substring(0, 50)}${activity.comment?.content.length > 50 ? '...' : ''}"`;
      case 'permission-change':
        return `${userName} updated permissions`;
      case 'file-upload':
        return `${userName} uploaded a file`;
      default:
        return `${userName} performed an action`;
    }
  };

  const handleShowMore = () => {
    setVisibleCount(prev => Math.min(prev + 5, activities.length));
  };

  const handleShowLess = () => {
    setVisibleCount(5);
    setIsExpanded(false);
  };

  const getRelativeTime = (timestamp: Date) => {
    return formatDistanceToNow(timestamp, { addSuffix: true });
  };

  return (
    <Card className="w-80 bg-background/95 backdrop-blur-sm border shadow-lg">
      {showHeader && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>Recent Activity</span>
              {activities.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {activities.length}
                </Badge>
              )}
            </CardTitle>
            {onClear && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClear}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </CardHeader>
      )}
      
      <CardContent className="space-y-3">
        {activities.length === 0 ? (
          <div className="text-center text-muted-foreground py-6">
            <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No recent activity</p>
          </div>
        ) : (
          <>
            {/* Activity Items */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {displayedActivities.map((activity, index) => (
                <div
                  key={activity.id || index}
                  className="flex items-start space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-shrink-0 mt-1">
                    {activity.user ? (
                      <Avatar className="h-6 w-6">
                        <AvatarFallback 
                          style={{ backgroundColor: activity.user.color, color: 'white', fontSize: '0.75rem' }}
                        >
                          {activity.user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                        {getActivityIcon(activity.type)}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground leading-relaxed">
                      {getActivityDescription(activity)}
                    </p>
                    <div className="flex items-center space-x-1 mt-1">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {getRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                </div>
              ))}
            </div>

            {/* Show More/Less Controls */}
            {activities.length > 3 && (
              <div className="flex justify-center pt-2 border-t">
                {!isExpanded && activities.length > 3 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(true)}
                    className="text-xs"
                  >
                    <ChevronDown className="h-3 w-3 mr-1" />
                    Show {activities.length - 3} more
                  </Button>
                )}
                
                {isExpanded && visibleCount < activities.length && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleShowMore}
                    className="text-xs"
                  >
                    <ChevronDown className="h-3 w-3 mr-1" />
                    Show more
                  </Button>
                )}
                
                {isExpanded && visibleCount >= activities.length && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleShowLess}
                    className="text-xs"
                  >
                    <ChevronUp className="h-3 w-3 mr-1" />
                    Show less
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};