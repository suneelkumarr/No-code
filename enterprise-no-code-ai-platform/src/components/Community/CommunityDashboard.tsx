import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Users, 
  MessageSquare, 
  Trophy, 
  Calendar, 
  TrendingUp, 
  Star,
  Bell,
  Search,
  Filter,
  Grid3X3,
  List,
  Heart,
  Share2,
  Eye
} from 'lucide-react';
import { format } from 'date-fns';

interface CommunityStats {
  totalUsers: number;
  totalContent: number;
  totalPosts: number;
  activeEvents: number;
}

interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  event_type: string;
  start_date: string;
  end_date: string;
  current_participants: number;
  max_participants?: number;
  status: string;
  organizer_name: string;
  banner_url?: string;
}

interface TopContent {
  id: string;
  title: string;
  content_type: string;
  author_name: string;
  author_avatar?: string;
  like_count: number;
  view_count: number;
  thumbnail_url?: string;
  tags: string[];
  created_at: string;
}

interface LeaderboardUser {
  user_id: string;
  display_name: string;
  avatar_url?: string;
  reputation_score: number;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const CommunityDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('feed');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [stats, setStats] = useState<CommunityStats>({
    totalUsers: 0,
    totalContent: 0,
    totalPosts: 0,
    activeEvents: 0
  });

  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [topContent, setTopContent] = useState<TopContent[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    loadCommunityData();
  }, []);

  const loadCommunityData = async () => {
    // Simulate API calls
    setStats({
      totalUsers: 1250,
      totalContent: 3400,
      totalPosts: 890,
      activeEvents: 3
    });

    setEvents([
      {
        id: '1',
        title: 'Design Challenge 2024',
        description: 'Create innovative UI components using our platform',
        event_type: 'challenge',
        start_date: '2024-12-15',
        end_date: '2024-12-30',
        current_participants: 45,
        max_participants: 100,
        status: 'registration',
        organizer_name: 'Design Team',
        banner_url: 'https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=400&h=200&fit=crop'
      },
      {
        id: '2',
        title: 'Community Hackathon',
        description: 'Build amazing applications together',
        event_type: 'hackathon',
        start_date: '2024-12-01',
        end_date: '2024-12-03',
        current_participants: 128,
        status: 'active',
        organizer_name: 'Community Team'
      }
    ]);

    setTopContent([
      {
        id: '1',
        title: 'Modern Dashboard Template',
        content_type: 'template',
        author_name: 'Sarah Chen',
        author_avatar: 'https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=150&h=150&fit=crop&crop=face',
        like_count: 234,
        view_count: 1200,
        thumbnail_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=300&h=200&fit=crop',
        tags: ['dashboard', 'modern', 'analytics'],
        created_at: '2024-11-15'
      },
      {
        id: '2',
        title: 'Interactive Button Component',
        content_type: 'component',
        author_name: 'Mike Johnson',
        author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        like_count: 189,
        view_count: 890,
        thumbnail_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=300&h=200&fit=crop',
        tags: ['button', 'interactive', 'ui'],
        created_at: '2024-11-20'
      }
    ]);

    setLeaderboard([
      {
        user_id: '1',
        display_name: 'Alex Rodriguez',
        avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        reputation_score: 2450
      },
      {
        user_id: '2',
        display_name: 'Emma Thompson',
        avatar_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        reputation_score: 2100
      },
      {
        user_id: '3',
        display_name: 'David Kim',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        reputation_score: 1950
      }
    ]);

    setNotifications([
      {
        id: '1',
        type: 'follow',
        title: 'New Follower',
        message: 'Sarah Chen started following you',
        is_read: false,
        created_at: '2024-11-25'
      },
      {
        id: '2',
        type: 'like',
        title: 'Content Liked',
        message: 'Your "Modern Dashboard" received 10 new likes',
        is_read: true,
        created_at: '2024-11-24'
      }
    ]);
  };

  const getEventStatusBadge = (status: string) => {
    const statusMap = {
      upcoming: { label: 'Upcoming', variant: 'secondary' as const },
      registration: { label: 'Registration Open', variant: 'default' as const },
      active: { label: 'Active', variant: 'destructive' as const },
      completed: { label: 'Completed', variant: 'outline' as const }
    };
    const statusInfo = statusMap[status as keyof typeof statusMap] || { label: status, variant: 'outline' as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  const getContentTypeIcon = (type: string) => {
    const iconMap = {
      template: <Star className="w-4 h-4" />,
      component: <Grid3X3 className="w-4 h-4" />,
      tutorial: <MessageSquare className="w-4 h-4" />,
      post: <MessageSquare className="w-4 h-4" />
    };
    return iconMap[type as keyof typeof iconMap] || <Grid3X3 className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Community</h1>
              <p className="mt-1 text-sm text-gray-500">
                Connect, share, and grow with our amazing community
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-2" />
                Notifications ({notifications.filter(n => !n.is_read).length})
              </Button>
              <Button size="sm">
                <Calendar className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Shared Content</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalContent.toLocaleString()}</p>
                </div>
                <Grid3X3 className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Forum Posts</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalPosts.toLocaleString()}</p>
                </div>
                <MessageSquare className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Events</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.activeEvents}</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="explore">Explore</TabsTrigger>
            <TabsTrigger value="forums">Forums</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="notifications">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Community Activity Feed</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-4'}>
                  {topContent.map((content) => (
                    <Card key={content.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative">
                        {content.thumbnail_url && (
                          <img 
                            src={content.thumbnail_url} 
                            alt={content.title}
                            className="w-full h-48 object-cover"
                          />
                        )}
                        <div className="absolute top-4 left-4">
                          <Badge variant="secondary" className="flex items-center gap-1">
                            {getContentTypeIcon(content.content_type)}
                            {content.content_type}
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-6">
                        <div className="flex items-center space-x-3 mb-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={content.author_avatar} />
                            <AvatarFallback>{content.author_name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{content.author_name}</p>
                            <p className="text-xs text-gray-500">{format(new Date(content.created_at), 'MMM dd')}</p>
                          </div>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{content.title}</h3>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {content.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center gap-1">
                              <Heart className="w-4 h-4" />
                              {content.like_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              {content.view_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <Share2 className="w-4 h-4" />
                              Share
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Community Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {events.map((event) => (
                    <Card key={event.id} className="overflow-hidden">
                      {event.banner_url && (
                        <img 
                          src={event.banner_url} 
                          alt={event.title}
                          className="w-full h-32 object-cover"
                        />
                      )}
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          {getEventStatusBadge(event.status)}
                          <Badge variant="outline">{event.event_type}</Badge>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                        <p className="text-gray-600 text-sm mb-4">{event.description}</p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span>{format(new Date(event.start_date), 'MMM dd')} - {format(new Date(event.end_date), 'MMM dd')}</span>
                          <span>{event.current_participants} participants</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback>OT</AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-gray-600">{event.organizer_name}</span>
                          </div>
                          <Button size="sm">
                            {event.status === 'registration' ? 'Join Event' : 'View Details'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Contributors</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {leaderboard.map((user, index) => (
                      <div key={user.user_id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-semibold text-sm">
                            #{index + 1}
                          </div>
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={user.avatar_url} />
                            <AvatarFallback>{user.display_name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.display_name}</p>
                            <p className="text-sm text-gray-500">Community Leader</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Trophy className="w-5 h-5 text-yellow-500" />
                          <span className="font-semibold">{user.reputation_score.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div key={notification.id} className={`p-4 rounded-lg border ${!notification.is_read ? 'bg-blue-50 border-blue-200' : 'bg-white'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{notification.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {format(new Date(notification.created_at), 'MMM dd, yyyy h:mm a')}
                          </p>
                        </div>
                        {!notification.is_read && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="explore" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Explore Community Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Search templates, components, and more..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>
                <p className="text-gray-500 text-center py-8">
                  Search functionality coming soon...
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forums" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Community Forums</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: 'General Discussion', description: 'General community discussions', posts: 245, icon: MessageSquare },
                    { name: 'Templates & Components', description: 'Share your creations', posts: 189, icon: Star },
                    { name: 'Help & Support', description: 'Get help from the community', posts: 156, icon: Users },
                    { name: 'Feature Requests', description: 'Suggest new features', posts: 67, icon: TrendingUp },
                    { name: 'Showcase', description: 'Showcase your work', posts: 98, icon: Trophy },
                    { name: 'Announcements', description: 'Official updates', posts: 23, icon: Bell }
                  ].map((forum, index) => {
                    const Icon = forum.icon;
                    return (
                      <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-3 mb-3">
                            <Icon className="w-6 h-6 text-blue-600" />
                            <h3 className="font-semibold">{forum.name}</h3>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{forum.description}</p>
                          <div className="flex items-center justify-between text-sm text-gray-500">
                            <span>{forum.posts} posts</span>
                            <Badge variant="outline">Active</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CommunityDashboard;