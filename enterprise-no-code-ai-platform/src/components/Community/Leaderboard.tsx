import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Trophy, 
  Crown, 
  Medal, 
  Award,
  TrendingUp,
  Users,
  Star,
  Flame,
  Calendar,
  Target,
  Eye,
  Heart,
  MessageSquare
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface LeaderboardUser {
  id: string;
  name: string;
  avatar?: string;
  reputation_score: number;
  rank: number;
  badges: string[];
  stats: {
    content_created: number;
    total_likes: number;
    total_views: number;
    followers: number;
    achievements: number;
  };
  trend: 'up' | 'down' | 'stable';
  trend_change: number;
  verification_status?: string;
}

interface LeaderboardProps {
  currentUserId?: string;
  onUserClick?: (user: LeaderboardUser) => void;
  compact?: boolean;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ 
  currentUserId, 
  onUserClick,
  compact = false
}) => {
  const [activeTab, setActiveTab] = useState('reputation');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLeaderboardData();
  }, [activeTab]);

  const loadLeaderboardData = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockUsers: LeaderboardUser[] = [
        {
          id: '1',
          name: 'Sarah Chen',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=150&h=150&fit=crop&crop=face',
          reputation_score: 2450,
          rank: 1,
          badges: ['Top Creator', 'Verified', 'Mentor'],
          stats: {
            content_created: 23,
            total_likes: 4567,
            total_views: 12500,
            followers: 1245,
            achievements: 8
          },
          trend: 'up',
          trend_change: 2,
          verification_status: 'verified'
        },
        {
          id: '2',
          name: 'Mike Johnson',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          reputation_score: 2100,
          rank: 2,
          badges: ['Popular Creator', 'Verified'],
          stats: {
            content_created: 18,
            total_likes: 3890,
            total_views: 9800,
            followers: 892,
            achievements: 6
          },
          trend: 'up',
          trend_change: 1,
          verification_status: 'verified'
        },
        {
          id: '3',
          name: 'Emma Thompson',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          reputation_score: 1950,
          rank: 3,
          badges: ['Mentor', 'Community Helper'],
          stats: {
            content_created: 15,
            total_likes: 3240,
            total_views: 8500,
            followers: 756,
            achievements: 7
          },
          trend: 'down',
          trend_change: -1,
          verification_status: 'verified'
        },
        {
          id: '4',
          name: 'David Kim',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
          reputation_score: 1820,
          rank: 4,
          badges: ['Rising Star'],
          stats: {
            content_created: 12,
            total_likes: 2890,
            total_views: 7200,
            followers: 634,
            achievements: 5
          },
          trend: 'stable',
          trend_change: 0
        },
        {
          id: '5',
          name: 'Lisa Rodriguez',
          avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
          reputation_score: 1650,
          rank: 5,
          badges: ['New Creator'],
          stats: {
            content_created: 9,
            total_likes: 2134,
            total_views: 5600,
            followers: 445,
            achievements: 4
          },
          trend: 'up',
          trend_change: 3
        },
        {
          id: '6',
          name: 'Alex Johnson',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          reputation_score: 1540,
          rank: 6,
          badges: ['Active Contributor'],
          stats: {
            content_created: 11,
            total_likes: 1987,
            total_views: 4900,
            followers: 389,
            achievements: 4
          },
          trend: 'up',
          trend_change: 1
        },
        {
          id: '7',
          name: 'Jennifer Wilson',
          avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face',
          reputation_score: 1420,
          rank: 7,
          badges: ['Rising Star'],
          stats: {
            content_created: 8,
            total_likes: 1756,
            total_views: 4200,
            followers: 334,
            achievements: 3
          },
          trend: 'stable',
          trend_change: 0
        }
      ];
      
      setLeaderboardData(mockUsers);
      
      // Set current user rank if provided
      if (currentUserId) {
        const currentUser = mockUsers.find(user => user.id === currentUserId);
        setCurrentUserRank(currentUser?.rank || null);
      }
      
    } catch (error) {
      console.error('Error loading leaderboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return (
          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
            <span className="text-sm font-semibold text-gray-600">#{rank}</span>
          </div>
        );
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { label: '🥇 1st Place', color: 'bg-yellow-100 text-yellow-800' };
    if (rank === 2) return { label: '🥈 2nd Place', color: 'bg-gray-100 text-gray-800' };
    if (rank === 3) return { label: '🥉 3rd Place', color: 'bg-amber-100 text-amber-800' };
    if (rank <= 10) return { label: `Top 10`, color: 'bg-blue-100 text-blue-800' };
    return null;
  };

  const getTrendIcon = (trend: string, change: number) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingUp className="w-4 h-4 text-red-500 transform rotate-180" />;
      default:
        return <div className="w-4 h-4 bg-gray-300 rounded-full" />;
    }
  };

  const renderLeaderboardContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="flex items-center space-x-4 p-4 rounded-lg">
                <div className="bg-gray-200 rounded-full w-12 h-12"></div>
                <div className="flex-1 space-y-2">
                  <div className="bg-gray-200 h-4 w-1/3 rounded"></div>
                  <div className="bg-gray-200 h-3 w-1/4 rounded"></div>
                </div>
                <div className="bg-gray-200 h-6 w-16 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <ScrollArea className={compact ? "h-96" : "h-[600px]"}>
        <div className="space-y-2 p-4">
          {leaderboardData.map((user) => (
            <Card 
              key={user.id} 
              className={`hover:shadow-md transition-shadow cursor-pointer ${
                user.id === currentUserId ? 'ring-2 ring-blue-200 bg-blue-50' : ''
              }`}
              onClick={() => onUserClick?.(user)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center">
                      {getRankIcon(user.rank)}
                    </div>
                    
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>{user.name[0]}</AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{user.name}</h3>
                        {user.verification_status === 'verified' && (
                          <Badge variant="outline" className="text-xs px-1 py-0">✓</Badge>
                        )}
                        <div className="flex items-center space-x-1">
                          {getTrendIcon(user.trend, user.trend_change)}
                          {user.trend_change !== 0 && (
                            <span className="text-xs text-gray-500">
                              {user.trend_change > 0 ? '+' : ''}{user.trend_change}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1 mt-1">
                        {user.badges.slice(0, 2).map((badge, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {badge}
                          </Badge>
                        ))}
                        {user.badges.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{user.badges.length - 2}
                          </Badge>
                        )}
                      </div>
                      
                      {!compact && (
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center space-x-1">
                            <Eye className="w-3 h-3" />
                            {user.stats.total_views.toLocaleString()}
                          </span>
                          <span className="flex items-center space-x-1">
                            <Heart className="w-3 h-3" />
                            {user.stats.total_likes.toLocaleString()}
                          </span>
                          <span className="flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            {user.stats.followers.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      {getRankBadge(user.rank) && (
                        <Badge className={getRankBadge(user.rank)?.color}>
                          {getRankBadge(user.rank)?.label}
                        </Badge>
                      )}
                      <div className="text-right">
                        <div className="font-semibold text-lg">{user.reputation_score.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">points</div>
                      </div>
                    </div>
                    
                    {!compact && (
                      <div className="mt-2 text-sm text-gray-500">
                        {user.stats.content_created} content • {user.stats.achievements} achievements
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    );
  };

  if (compact) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Trophy className="w-5 h-5" />
            <span>Top Contributors</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderLeaderboardContent()}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Community Leaderboard</h2>
        <p className="text-gray-600">See who's making the biggest impact in our community</p>
      </div>

      {/* Current User Rank Card */}
      {currentUserRank && (
        <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=200&h=200&fit=crop&crop=face" />
                  <AvatarFallback>YO</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">Your Rank</h3>
                  <div className="flex items-center space-x-4 mt-1">
                    <Badge variant="default" className="text-lg px-3 py-1">
                      #{currentUserRank}
                    </Badge>
                    <span className="text-gray-600">Keep climbing!</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">1,450</div>
                <div className="text-sm text-gray-500">reputation points</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="reputation">
            <Trophy className="w-4 h-4 mr-2" />
            Reputation
          </TabsTrigger>
          <TabsTrigger value="content">
            <Star className="w-4 h-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="engagement">
            <Heart className="w-4 h-4 mr-2" />
            Engagement
          </TabsTrigger>
          <TabsTrigger value="growth">
            <Flame className="w-4 h-4 mr-2" />
            Growth
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reputation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="w-5 h-5" />
                <span>Reputation Leaders</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderLeaderboardContent()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5" />
                <span>Content Creators</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] p-4">
                <div className="space-y-2">
                  {leaderboardData
                    .sort((a, b) => b.stats.content_created - a.stats.content_created)
                    .map((user, index) => (
                      <Card key={user.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                                {index + 1}
                              </div>
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback>{user.name[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium">{user.name}</h4>
                                <p className="text-sm text-gray-500">
                                  {user.stats.content_created} pieces of content created
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{user.stats.total_likes.toLocaleString()}</div>
                              <div className="text-sm text-gray-500">total likes</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Heart className="w-5 h-5" />
                <span>Most Engaged</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] p-4">
                <div className="space-y-2">
                  {leaderboardData
                    .sort((a, b) => b.stats.total_likes - a.stats.total_likes)
                    .map((user, index) => (
                      <Card key={user.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-semibold">
                                {index + 1}
                              </div>
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback>{user.name[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium">{user.name}</h4>
                                <p className="text-sm text-gray-500">
                                  {user.stats.total_likes.toLocaleString()} total likes received
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">{user.stats.followers.toLocaleString()}</div>
                              <div className="text-sm text-gray-500">followers</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="growth" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Flame className="w-5 h-5" />
                <span>Fastest Growing</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] p-4">
                <div className="space-y-2">
                  {leaderboardData
                    .filter(user => user.trend === 'up')
                    .sort((a, b) => b.trend_change - a.trend_change)
                    .map((user, index) => (
                      <Card key={user.id} className="hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                                <TrendingUp className="w-4 h-4" />
                              </div>
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback>{user.name[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-medium">{user.name}</h4>
                                <p className="text-sm text-gray-500">
                                  +{user.trend_change} positions this week
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">#{user.rank}</div>
                              <div className="text-sm text-gray-500">current rank</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Leaderboard;