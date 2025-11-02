import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  MessageSquare, 
  Reply, 
  UserPlus, 
  CheckCircle, 
  X, 
  Filter,
  Search,
  Clock,
  Archive,
  Trash2,
  Settings,
  Volume2,
  VolumeX,
  MoreHorizontal
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Notification {
  id: string;
  user_id: string;
  comment_id: string;
  notification_type: 'mention' | 'reply' | 'thread_assignment' | 'comment_created' | 'thread_resolved';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  read_at?: string;
  comment?: {
    id: string;
    content: string;
    author: {
      id: string;
      username: string;
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
    thread_id: string;
    thread_title?: string;
  };
  thread?: {
    id: string;
    title?: string;
    context_type: string;
    context_id: string;
  };
}

interface NotificationSettings {
  mentions: boolean;
  replies: boolean;
  threadAssignments: boolean;
  threadResolutions: boolean;
  emailNotifications: boolean;
  soundNotifications: boolean;
  pushNotifications: boolean;
}

interface CommentNotificationsProps {
  userId: string;
  onNotificationClick?: (notification: Notification) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onDeleteNotification?: (notificationId: string) => void;
  onClearAll?: () => void;
  onSettingsChange?: (settings: NotificationSettings) => void;
  maxNotifications?: number;
  showSettings?: boolean;
  className?: string;
}

const CommentNotifications: React.FC<CommentNotificationsProps> = ({
  userId,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearAll,
  onSettingsChange,
  maxNotifications = 50,
  showSettings = true,
  className = ""
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [settings, setSettings] = useState<NotificationSettings>({
    mentions: true,
    replies: true,
    threadAssignments: true,
    threadResolutions: false,
    emailNotifications: true,
    soundNotifications: true,
    pushNotifications: true
  });
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    loadNotifications();
    startPolling();
    
    // Set up real-time updates (WebSocket, Server-Sent Events, etc.)
    setupRealTimeUpdates();
    
    return () => {
      stopPolling();
    };
  }, [userId]);

  useEffect(() => {
    filterNotifications();
  }, [notifications, searchQuery, filterType, filterStatus]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getUserNotifications(userId, true);
      
      // Mock data for demonstration
      const mockNotifications: Notification[] = [
        {
          id: '1',
          user_id: userId,
          comment_id: 'comment1',
          notification_type: 'mention',
          title: 'You were mentioned',
          message: 'John Doe mentioned you in a comment',
          is_read: false,
          created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          comment: {
            id: 'comment1',
            content: 'Hey @user123, what do you think about this design?',
            author: {
              id: 'user1',
              username: 'johndoe',
              first_name: 'John',
              last_name: 'Doe',
              avatar_url: undefined
            },
            thread_id: 'thread1',
            thread_title: 'Design feedback needed'
          }
        },
        {
          id: '2',
          user_id: userId,
          comment_id: 'comment2',
          notification_type: 'reply',
          title: 'New reply to your comment',
          message: 'Jane Smith replied to your comment',
          is_read: false,
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          comment: {
            id: 'comment2',
            content: 'Thanks for the feedback! I\'ll implement those changes.',
            author: {
              id: 'user2',
              username: 'janesmith',
              first_name: 'Jane',
              last_name: 'Smith',
              avatar_url: undefined
            },
            thread_id: 'thread1',
            thread_title: 'Design feedback needed'
          }
        },
        {
          id: '3',
          user_id: userId,
          comment_id: 'comment3',
          notification_type: 'thread_resolved',
          title: 'Thread resolved',
          message: 'The discussion "API improvements" has been resolved',
          is_read: true,
          created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          thread: {
            id: 'thread2',
            title: 'API improvements',
            context_type: 'document',
            context_id: 'doc1'
          }
        }
      ];
      
      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => !n.is_read).length);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const startPolling = () => {
    pollIntervalRef.current = setInterval(() => {
      loadNotifications();
    }, 30000); // Poll every 30 seconds
  };

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }
  };

  const setupRealTimeUpdates = () => {
    // In a real implementation, you would set up WebSocket connection
    // or Server-Sent Events here for real-time notifications
    console.log('Setting up real-time notification updates...');
  };

  const filterNotifications = () => {
    let filtered = notifications;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(notification =>
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.comment?.author.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.comment?.author.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.comment?.author.last_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(notification => notification.notification_type === filterType);
    }

    // Status filter
    if (filterStatus === 'unread') {
      filtered = filtered.filter(notification => !notification.is_read);
    } else if (filterStatus === 'read') {
      filtered = filtered.filter(notification => notification.is_read);
    }

    // Sort by creation date (newest first)
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Limit results
    setFilteredNotifications(filtered.slice(0, maxNotifications));
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      handleMarkAsRead(notification.id);
    }
    
    onNotificationClick?.(notification);
    setIsNotificationOpen(false);
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      // API call would go here
      // await commentsAPI.markNotificationAsRead(notificationId);
      
      setNotifications(prev => prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, is_read: true, read_at: new Date().toISOString() }
          : notification
      ));
      
      setUnreadCount(prev => Math.max(0, prev - 1));
      onMarkAsRead?.(notificationId);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
      
      // API call would go here for batch update
      // await commentsAPI.markMultipleNotificationsAsRead(unreadIds);
      
      setNotifications(prev => prev.map(notification =>
        !notification.is_read
          ? { ...notification, is_read: true, read_at: new Date().toISOString() }
          : notification
      ));
      
      setUnreadCount(0);
      onMarkAllAsRead?.();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const handleDeleteNotification = async (notificationId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    try {
      // API call would go here
      // await commentsAPI.deleteNotification(notificationId);
      
      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      if (notification && !notification.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      onDeleteNotification?.(notificationId);
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const handleClearAll = async () => {
    try {
      // API call would go here
      // await commentsAPI.clearAllNotifications(userId);
      
      setNotifications([]);
      setUnreadCount(0);
      onClearAll?.();
    } catch (error) {
      console.error('Failed to clear all notifications:', error);
    }
  };

  const handleSettingsChange = (newSettings: Partial<NotificationSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    onSettingsChange?.(updatedSettings);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'mention': return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'reply': return <Reply className="h-4 w-4 text-green-500" />;
      case 'thread_assignment': return <UserPlus className="h-4 w-4 text-purple-500" />;
      case 'thread_resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'comment_created': return <MessageSquare className="h-4 w-4 text-gray-500" />;
      default: return <Bell className="h-4 w-4 text-gray-500" />;
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'mention': return 'border-l-blue-500';
      case 'reply': return 'border-l-green-500';
      case 'thread_assignment': return 'border-l-purple-500';
      case 'thread_resolved': return 'border-l-green-600';
      case 'comment_created': return 'border-l-gray-500';
      default: return 'border-l-gray-400';
    }
  };

  const playNotificationSound = () => {
    if (isSoundEnabled && audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  };

  // Simulate real-time notification
  useEffect(() => {
    const simulateRealTime = setInterval(() => {
      // In real implementation, this would come from WebSocket/SSE
      const shouldShowNotification = Math.random() < 0.1; // 10% chance every 30s
      
      if (shouldShowNotification) {
        const mockNotification: Notification = {
          id: Date.now().toString(),
          user_id: userId,
          comment_id: `comment${Date.now()}`,
          notification_type: 'mention',
          title: 'New mention',
          message: 'Someone mentioned you in a comment',
          is_read: false,
          created_at: new Date().toISOString(),
          comment: {
            id: `comment${Date.now()}`,
            content: 'Hey there! Check out this new feature.',
            author: {
              id: 'newuser',
              username: 'newuser123',
              first_name: 'New',
              last_name: 'User',
              avatar_url: undefined
            },
            thread_id: 'thread1',
            thread_title: 'New feature discussion'
          }
        };
        
        setNotifications(prev => [mockNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
        setLastUpdate(new Date());
        playNotificationSound();
      }
    }, 30000);

    return () => clearInterval(simulateRealTime);
  }, [userId, isSoundEnabled]);

  return (
    <div className={className}>
      {/* Notification Sound */}
      <audio ref={audioRef} preload="auto">
        <source src="/sounds/notification.mp3" type="audio/mpeg" />
      </audio>

      {/* Notification Bell */}
      <Popover open={isNotificationOpen} onOpenChange={setIsNotificationOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-96 p-0" align="end">
          <Card className="border-0 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg">Notifications</h2>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSoundEnabled(!isSoundEnabled)}
                  >
                    {isSoundEnabled ? (
                      <Volume2 className="h-4 w-4" />
                    ) : (
                      <VolumeX className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Mark all read
                  </Button>
                  {showSettings && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="space-y-4">
                          <h3 className="font-medium">Notification Settings</h3>
                          
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Mentions</label>
                              <Switch
                                checked={settings.mentions}
                                onCheckedChange={(checked) => handleSettingsChange({ mentions: checked })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Replies</label>
                              <Switch
                                checked={settings.replies}
                                onCheckedChange={(checked) => handleSettingsChange({ replies: checked })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Thread assignments</label>
                              <Switch
                                checked={settings.threadAssignments}
                                onCheckedChange={(checked) => handleSettingsChange({ threadAssignments: checked })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Thread resolutions</label>
                              <Switch
                                checked={settings.threadResolutions}
                                onCheckedChange={(checked) => handleSettingsChange({ threadResolutions: checked })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Sound notifications</label>
                              <Switch
                                checked={settings.soundNotifications}
                                onCheckedChange={(checked) => handleSettingsChange({ soundNotifications: checked })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <label className="text-sm">Email notifications</label>
                              <Switch
                                checked={settings.emailNotifications}
                                onCheckedChange={(checked) => handleSettingsChange({ emailNotifications: checked })}
                              />
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>
              
              {/* Search and Filters */}
              <div className="space-y-2">
                <Input
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="text-sm"
                />
                
                <div className="flex gap-2">
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      <SelectItem value="mention">Mentions</SelectItem>
                      <SelectItem value="reply">Replies</SelectItem>
                      <SelectItem value="thread_assignment">Assignments</SelectItem>
                      <SelectItem value="thread_resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="unread">Unread</SelectItem>
                      <SelectItem value="read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <ScrollArea className="h-96">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" />
                  </div>
                ) : filteredNotifications.length > 0 ? (
                  <div className="space-y-1 p-2">
                    {filteredNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-3 rounded-lg border-l-4 cursor-pointer transition-colors hover:bg-gray-50 ${
                          getNotificationTypeColor(notification.notification_type)
                        } ${!notification.is_read ? 'bg-blue-50' : ''}`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0">
                            {getNotificationIcon(notification.notification_type)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className={`text-sm font-medium ${
                                !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                              }`}>
                                {notification.title}
                              </h4>
                              
                              {!notification.is_read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                              )}
                            </div>
                            
                            <p className="text-sm text-gray-600 mt-1">
                              {notification.message}
                            </p>
                            
                            {notification.comment && (
                              <div className="mt-2 p-2 bg-white border border-gray-200 rounded text-xs">
                                <div className="flex items-center gap-2 mb-1">
                                  <Avatar className="h-4 w-4">
                                    <AvatarImage src={notification.comment.author.avatar_url} />
                                    <AvatarFallback className="text-xs">
                                      {notification.comment.author.first_name?.[0]}{notification.comment.author.last_name?.[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium">
                                    {notification.comment.author.first_name} {notification.comment.author.last_name}
                                  </span>
                                  <span className="text-gray-500">@{notification.comment.author.username}</span>
                                </div>
                                <p className="text-gray-700 line-clamp-2">
                                  "{notification.comment.content}"
                                </p>
                                {notification.comment.thread_title && (
                                  <p className="text-gray-500 mt-1">
                                    Thread: {notification.comment.thread_title}
                                  </p>
                                )}
                              </div>
                            )}
                            
                            {notification.thread && (
                              <div className="mt-2 p-2 bg-white border border-gray-200 rounded text-xs">
                                <p className="text-gray-700">
                                  Thread: {notification.thread.title}
                                </p>
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                              </span>
                              
                              <div className="flex items-center gap-1">
                                {!notification.is_read && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMarkAsRead(notification.id);
                                    }}
                                    className="h-6 w-6 p-0"
                                  >
                                    <CheckCircle className="h-3 w-3" />
                                  </Button>
                                )}
                                
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => handleDeleteNotification(notification.id, e)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Bell className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <h3 className="font-medium mb-1">No notifications</h3>
                    <p className="text-sm">
                      {searchQuery || filterType !== 'all' || filterStatus !== 'all'
                        ? 'No notifications match your filters'
                        : 'You\'re all caught up!'
                      }
                    </p>
                  </div>
                )}
              </ScrollArea>
              
              {notifications.length > maxNotifications && (
                <div className="p-3 border-t border-gray-200 text-center">
                  <p className="text-xs text-gray-500">
                    Showing {maxNotifications} of {notifications.length} notifications
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default CommentNotifications;