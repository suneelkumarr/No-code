import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck,
  Heart, 
  UserPlus, 
  MessageSquare, 
  Star,
  Trophy,
  Calendar,
  Settings,
  Trash2,
  MoreVertical
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
  id: string;
  type: 'like' | 'follow' | 'comment' | 'achievement' | 'mention' | 'system' | 'event';
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  created_at: string;
  action_url?: string;
  avatar_url?: string;
  user_name?: string;
}

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onNotificationClick?: (notification: Notification) => void;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({
  isOpen,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  onNotificationClick
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    // Close panel when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  const loadNotifications = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'like',
          title: 'New Like',
          message: 'Sarah Chen liked your "Modern Dashboard Template"',
          data: { content_id: '1', content_title: 'Modern Dashboard Template' },
          is_read: false,
          created_at: '2024-11-25T15:30:00Z',
          avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=150&h=150&fit=crop&crop=face',
          user_name: 'Sarah Chen',
          action_url: '/content/1'
        },
        {
          id: '2',
          type: 'follow',
          title: 'New Follower',
          message: 'Mike Johnson started following you',
          data: { follower_id: '2' },
          is_read: false,
          created_at: '2024-11-25T14:15:00Z',
          avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          user_name: 'Mike Johnson',
          action_url: '/profile/2'
        },
        {
          id: '3',
          type: 'comment',
          title: 'New Comment',
          message: 'Emma Thompson commented on your "Interactive Button Component"',
          data: { content_id: '2', comment_preview: 'This is exactly what I was looking for!' },
          is_read: false,
          created_at: '2024-11-25T13:45:00Z',
          avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          user_name: 'Emma Thompson',
          action_url: '/content/2'
        },
        {
          id: '4',
          type: 'achievement',
          title: 'Achievement Unlocked!',
          message: 'You earned the "Community Leader" badge',
          data: { achievement_name: 'Community Leader', achievement_icon: '👑' },
          is_read: true,
          created_at: '2024-11-25T12:00:00Z',
          avatar_url: undefined,
          user_name: undefined,
          action_url: '/achievements'
        },
        {
          id: '5',
          type: 'mention',
          title: 'You were mentioned',
          message: 'David Kim mentioned you in a post about Design Systems',
          data: { post_id: '5', post_title: 'Design Systems Best Practices' },
          is_read: true,
          created_at: '2024-11-25T10:30:00Z',
          avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
          user_name: 'David Kim',
          action_url: '/post/5'
        },
        {
          id: '6',
          type: 'event',
          title: 'Event Registration',
          message: 'Registration is now open for the "Design Challenge 2024"',
          data: { event_id: '1', event_title: 'Design Challenge 2024' },
          is_read: true,
          created_at: '2024-11-24T16:20:00Z',
          avatar_url: undefined,
          user_name: undefined,
          action_url: '/events/1'
        },
        {
          id: '7',
          type: 'system',
          title: 'Profile Updated',
          message: 'Your profile has been successfully updated',
          data: {},
          is_read: true,
          created_at: '2024-11-24T14:00:00Z',
          avatar_url: undefined,
          user_name: undefined,
          action_url: '/profile'
        }
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      setNotifications(prev => prev.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      onMarkAsRead?.(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      onMarkAllAsRead?.();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    onNotificationClick?.(notification);
  };

  const getNotificationIcon = (type: string) => {
    const iconMap = {
      like: <Heart className="w-4 h-4 text-red-500" />,
      follow: <UserPlus className="w-4 h-4 text-blue-500" />,
      comment: <MessageSquare className="w-4 h-4 text-green-500" />,
      achievement: <Trophy className="w-4 h-4 text-yellow-500" />,
      mention: <MessageSquare className="w-4 h-4 text-purple-500" />,
      system: <Bell className="w-4 h-4 text-gray-500" />,
      event: <Calendar className="w-4 h-4 text-orange-500" />
    };
    return iconMap[type as keyof typeof iconMap] || <Bell className="w-4 h-4 text-gray-500" />;
  };

  const getFilteredNotifications = () => {
    switch (activeTab) {
      case 'unread':
        return notifications.filter(n => !n.is_read);
      case 'likes':
        return notifications.filter(n => n.type === 'like');
      case 'follows':
        return notifications.filter(n => n.type === 'follow');
      case 'achievements':
        return notifications.filter(n => n.type === 'achievement');
      default:
        return notifications;
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" />
      
      <div 
        ref={panelRef}
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-3">
              <h2 className="text-lg font-semibold">Notifications</h2>
              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {unreadCount} new
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleMarkAllAsRead}
                >
                  <CheckCheck className="w-4 h-4 mr-1" />
                  Mark all read
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={onClose}>
                <Settings className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4 mx-4 mt-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="likes">Likes</TabsTrigger>
              <TabsTrigger value="follows">Follows</TabsTrigger>
            </TabsList>

            <div className="flex-1 mt-4">
              <TabsContent value={activeTab} className="h-full mt-0">
                <ScrollArea className="h-full px-4">
                  {isLoading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="animate-pulse">
                          <div className="flex items-start space-x-3 p-4 rounded-lg">
                            <div className="bg-gray-200 rounded-full w-10 h-10"></div>
                            <div className="flex-1 space-y-2">
                              <div className="bg-gray-200 h-4 w-3/4 rounded"></div>
                              <div className="bg-gray-200 h-3 w-1/2 rounded"></div>
                              <div className="bg-gray-200 h-3 w-1/4 rounded"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2 pb-4">
                      {getFilteredNotifications().length === 0 ? (
                        <div className="text-center py-12">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500">No notifications</p>
                        </div>
                      ) : (
                        getFilteredNotifications().map((notification) => (
                          <Card 
                            key={notification.id} 
                            className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                              !notification.is_read ? 'bg-blue-50 border-blue-200' : ''
                            }`}
                            onClick={() => handleNotificationClick(notification)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start space-x-3">
                                {notification.avatar_url ? (
                                  <Avatar className="w-10 h-10">
                                    <AvatarImage src={notification.avatar_url} />
                                    <AvatarFallback>
                                      {notification.user_name?.[0] || 'N'}
                                    </AvatarFallback>
                                  </Avatar>
                                ) : (
                                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                                    {getNotificationIcon(notification.type)}
                                  </div>
                                )}
                                
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-gray-900">
                                        {notification.title}
                                      </p>
                                      <p className="text-sm text-gray-600 mt-1">
                                        {notification.message}
                                      </p>
                                      <p className="text-xs text-gray-400 mt-2">
                                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                      </p>
                                    </div>
                                    
                                    <div className="flex items-center space-x-1 ml-2">
                                      {!notification.is_read && (
                                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                      )}
                                      
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          // Handle more actions
                                        }}
                                      >
                                        <MoreVertical className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  {/* Achievement badge display */}
                                  {notification.type === 'achievement' && notification.data?.achievement_icon && (
                                    <div className="mt-2 p-2 bg-yellow-50 rounded-lg">
                                      <div className="flex items-center space-x-2">
                                        <span className="text-2xl">{notification.data.achievement_icon}</span>
                                        <Badge variant="outline">Achievement Unlocked</Badge>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </div>
          </Tabs>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Last updated: just now</span>
              <Button variant="link" size="sm" className="text-blue-600">
                View all notifications
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationPanel;