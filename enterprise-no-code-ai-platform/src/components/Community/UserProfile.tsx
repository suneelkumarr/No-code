import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MapPin, 
  Building, 
  ExternalLink, 
  Calendar, 
  Award,
  Users,
  Heart,
  Eye,
  Share2,
  Grid3X3,
  Trophy,
  Star,
  Shield,
  Edit,
  Settings
} from 'lucide-react';
import { format } from 'date-fns';

interface UserProfileData {
  id: string;
  user_id: string;
  display_name: string;
  bio?: string;
  website_url?: string;
  location?: string;
  company?: string;
  job_title?: string;
  skills: string[];
  interests: string[];
  social_links: Record<string, string>;
  portfolio_projects: any[];
  achievements: any[];
  reputation_score: number;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  verification_type?: string;
  verification_date?: Date;
  created_at: Date;
  updated_at: Date;
}

interface UserContent {
  id: string;
  title: string;
  content_type: string;
  description?: string;
  thumbnail_url?: string;
  tags: string[];
  like_count: number;
  view_count: number;
  download_count: number;
  created_at: Date;
  status: string;
}

interface UserStats {
  followers: number;
  following: number;
  totalContent: number;
  totalLikes: number;
  totalViews: number;
}

interface UserProfileProps {
  userId?: string;
  isOwnProfile?: boolean;
  onEdit?: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ 
  userId, 
  isOwnProfile = false, 
  onEdit 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [userContent, setUserContent] = useState<UserContent[]>([]);
  const [stats, setStats] = useState<UserStats>({
    followers: 0,
    following: 0,
    totalContent: 0,
    totalLikes: 0,
    totalViews: 0
  });

  useEffect(() => {
    loadUserProfile();
  }, [userId]);

  const loadUserProfile = async () => {
    // Simulate API call
    const mockProfile: UserProfileData = {
      id: '1',
      user_id: userId || 'current-user',
      display_name: 'Sarah Chen',
      bio: 'UX Designer & Frontend Developer passionate about creating beautiful, functional interfaces. Love sharing knowledge and helping others grow in their design journey.',
      website_url: 'https://sarahchen.design',
      location: 'San Francisco, CA',
      company: 'Design Studio Co.',
      job_title: 'Senior UX Designer',
      skills: ['React', 'TypeScript', 'Figma', 'User Research', 'Prototyping', 'Design Systems'],
      interests: ['UI/UX Design', 'Accessibility', 'Design Systems', 'Mentoring', 'Photography'],
      social_links: {
        twitter: 'https://twitter.com/sarahchen',
        linkedin: 'https://linkedin.com/in/sarahchen',
        github: 'https://github.com/sarahchen',
        dribbble: 'https://dribbble.com/sarahchen'
      },
      portfolio_projects: [],
      achievements: [],
      reputation_score: 2450,
      verification_status: 'verified',
      verification_type: 'identity',
      verification_date: new Date('2024-10-15'),
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-11-20')
    };

    const mockContent: UserContent[] = [
      {
        id: '1',
        title: 'Modern Dashboard Template',
        content_type: 'template',
        description: 'A comprehensive dashboard template with charts, tables, and analytics',
        thumbnail_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop',
        tags: ['dashboard', 'analytics', 'modern'],
        like_count: 234,
        view_count: 1200,
        download_count: 456,
        created_at: new Date('2024-11-15'),
        status: 'published'
      },
      {
        id: '2',
        title: 'Interactive Button Component',
        content_type: 'component',
        description: 'Reusable button component with multiple variants and animations',
        thumbnail_url: 'https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=400&h=250&fit=crop',
        tags: ['button', 'interactive', 'ui'],
        like_count: 189,
        view_count: 890,
        download_count: 234,
        created_at: new Date('2024-11-10'),
        status: 'published'
      },
      {
        id: '3',
        title: 'Design System Guide',
        content_type: 'tutorial',
        description: 'Complete guide to building and maintaining design systems',
        thumbnail_url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=250&fit=crop',
        tags: ['design-system', 'guide', 'tutorial'],
        like_count: 156,
        view_count: 675,
        download_count: 123,
        created_at: new Date('2024-11-05'),
        status: 'published'
      }
    ];

    setProfile(mockProfile);
    setUserContent(mockContent);
    setStats({
      followers: 1245,
      following: 389,
      totalContent: 23,
      totalLikes: 4567,
      totalViews: 12500
    });
  };

  const getVerificationBadge = (status: string) => {
    if (status === 'verified') {
      return (
        <Badge variant="default" className="flex items-center gap-1">
          <Shield className="w-3 h-3" />
          Verified
        </Badge>
      );
    }
    return null;
  };

  const getContentTypeIcon = (type: string) => {
    const iconMap = {
      template: <Star className="w-4 h-4" />,
      component: <Grid3X3 className="w-4 h-4" />,
      tutorial: <Award className="w-4 h-4" />,
      post: <Share2 className="w-4 h-4" />
    };
    return iconMap[type as keyof typeof iconMap] || <Grid3X3 className="w-4 h-4" />;
  };

  const getContentTypeColor = (type: string) => {
    const colorMap = {
      template: 'bg-yellow-100 text-yellow-800',
      component: 'bg-blue-100 text-blue-800',
      tutorial: 'bg-green-100 text-green-800',
      post: 'bg-purple-100 text-purple-800'
    };
    return colorMap[type as keyof typeof colorMap] || 'bg-gray-100 text-gray-800';
  };

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src="https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=200&h=200&fit=crop&crop=face" />
                <AvatarFallback className="text-2xl">{profile.display_name[0]}</AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{profile.display_name}</h1>
                  {getVerificationBadge(profile.verification_status)}
                </div>
                
                <p className="text-lg text-gray-600 mb-3">{profile.job_title}</p>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                  {profile.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {profile.location}
                    </span>
                  )}
                  {profile.company && (
                    <span className="flex items-center gap-1">
                      <Building className="w-4 h-4" />
                      {profile.company}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Joined {format(profile.created_at, 'MMM yyyy')}
                  </span>
                </div>
                
                <div className="flex items-center space-x-6 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-lg">{stats.followers.toLocaleString()}</div>
                    <div className="text-gray-500">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg">{stats.following.toLocaleString()}</div>
                    <div className="text-gray-500">Following</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg">{stats.totalContent}</div>
                    <div className="text-gray-500">Content</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-lg flex items-center gap-1">
                      <Trophy className="w-4 h-4" />
                      {profile.reputation_score}
                    </div>
                    <div className="text-gray-500">Reputation</div>
                  </div>
                </div>
              </div>
            </div>
            
            {isOwnProfile && (
              <div className="flex items-center space-x-3">
                <Button variant="outline" onClick={onEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </div>
            )}
          </div>
          
          {profile.bio && (
            <div className="mt-6">
              <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
            </div>
          )}
          
          {/* Social Links */}
          {Object.keys(profile.social_links).length > 0 && (
            <div className="flex items-center space-x-4 mt-4">
              {Object.entries(profile.social_links).map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Skills */}
              <Card>
                <CardHeader>
                  <CardTitle>Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Interests */}
              <Card>
                <CardHeader>
                  <CardTitle>Interests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest, index) => (
                      <Badge key={index} variant="outline">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Content */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Content</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {userContent.slice(0, 3).map((content) => (
                    <Card key={content.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                      {content.thumbnail_url && (
                        <img 
                          src={content.thumbnail_url} 
                          alt={content.title}
                          className="w-full h-40 object-cover"
                        />
                      )}
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge className={getContentTypeColor(content.content_type)}>
                            {getContentTypeIcon(content.content_type)}
                            <span className="ml-1 capitalize">{content.content_type}</span>
                          </Badge>
                        </div>
                        <h4 className="font-semibold mb-2">{content.title}</h4>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{content.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{format(content.created_at, 'MMM dd')}</span>
                          <div className="flex items-center space-x-2">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3" />
                              {content.like_count}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {content.view_count}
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

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Content ({userContent.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {userContent.map((content) => (
                    <Card key={content.id} className="overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          {content.thumbnail_url && (
                            <img 
                              src={content.thumbnail_url} 
                              alt={content.title}
                              className="w-24 h-24 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <Badge className={getContentTypeColor(content.content_type)}>
                                {getContentTypeIcon(content.content_type)}
                                <span className="ml-1 capitalize">{content.content_type}</span>
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {format(content.created_at, 'MMM dd, yyyy')}
                              </span>
                            </div>
                            <h3 className="font-semibold text-lg mb-2">{content.title}</h3>
                            <p className="text-gray-600 mb-3">{content.description}</p>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {content.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Heart className="w-4 h-4" />
                                  {content.like_count} likes
                                </span>
                                <span className="flex items-center gap-1">
                                  <Eye className="w-4 h-4" />
                                  {content.view_count} views
                                </span>
                                <span className="flex items-center gap-1">
                                  <Share2 className="w-4 h-4" />
                                  {content.download_count} downloads
                                </span>
                              </div>
                              <Button size="sm" variant="outline">
                                View Details
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Achievements & Badges</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { name: 'First Post', description: 'Created your first forum post', icon: '📝', earned: true },
                    { name: 'Content Creator', description: 'Published your first template', icon: '🎨', earned: true },
                    { name: 'Popular Creator', description: 'Received 100 likes', icon: '❤️', earned: true },
                    { name: 'Community Leader', description: 'Earned 1000 reputation points', icon: '👑', earned: false },
                    { name: 'Mentor', description: 'Helped 10 users', icon: '🤝', earned: true },
                    { name: 'Event Champion', description: 'Won your first event', icon: '🏆', earned: false }
                  ].map((achievement, index) => (
                    <Card key={index} className={`text-center ${!achievement.earned ? 'opacity-60' : ''}`}>
                      <CardContent className="p-6">
                        <div className="text-4xl mb-3">{achievement.icon}</div>
                        <h3 className="font-semibold mb-2">{achievement.name}</h3>
                        <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
                        {achievement.earned && (
                          <Badge variant="default">Earned</Badge>
                        )}
                        {!achievement.earned && (
                          <Badge variant="outline">Locked</Badge>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Engagement Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Total Views</span>
                      <span className="font-semibold">{stats.totalViews.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Total Likes</span>
                      <span className="font-semibold">{stats.totalLikes.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Total Downloads</span>
                      <span className="font-semibold">1,234</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Community Rank</span>
                      <span className="font-semibold">#23</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Growth Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>Followers (30d)</span>
                      <span className="font-semibold text-green-600">+127</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Content Views (30d)</span>
                      <span className="font-semibold text-green-600">+1.2k</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Reputation (30d)</span>
                      <span className="font-semibold text-green-600">+340</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Engagement Rate</span>
                      <span className="font-semibold">8.5%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default UserProfile;