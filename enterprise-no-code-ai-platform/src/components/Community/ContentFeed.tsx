import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  Eye, 
  Download,
  Grid3X3,
  List,
  Filter,
  Search,
  Star,
  Calendar,
  TrendingUp,
  Bookmark,
  MoreHorizontal,
  BookmarkCheck
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface ContentItem {
  id: string;
  title: string;
  description?: string;
  content_type: 'template' | 'component' | 'post' | 'tutorial';
  author: {
    id: string;
    name: string;
    avatar?: string;
    verification_status?: string;
  };
  thumbnail_url?: string;
  tags: string[];
  like_count: number;
  view_count: number;
  download_count: number;
  comment_count: number;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  created_at: string;
  featured?: boolean;
}

interface ContentFeedProps {
  feedType?: 'home' | 'explore' | 'trending' | 'following';
  userId?: string;
  filters?: {
    content_type?: string;
    tags?: string[];
    date_range?: string;
  };
  onContentClick?: (content: ContentItem) => void;
  onCreateContent?: () => void;
}

const ContentFeed: React.FC<ContentFeedProps> = ({
  feedType = 'home',
  userId,
  filters,
  onContentClick,
  onCreateContent
}) => {
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    content_type: 'all',
    sort_by: 'recent'
  });

  useEffect(() => {
    loadContent();
  }, [feedType, userId, filters, selectedFilters]);

  const loadContent = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockContent: ContentItem[] = [
        {
          id: '1',
          title: 'Modern Dashboard Template',
          description: 'A comprehensive dashboard template with real-time analytics, interactive charts, and beautiful UI components. Perfect for SaaS applications.',
          content_type: 'template',
          author: {
            id: '1',
            name: 'Sarah Chen',
            avatar: 'https://images.unsplash.com/photo-1494790108755-2616b73a0a3f?w=150&h=150&fit=crop&crop=face',
            verification_status: 'verified'
          },
          thumbnail_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=250&fit=crop',
          tags: ['dashboard', 'analytics', 'modern', 'saas'],
          like_count: 234,
          view_count: 1200,
          download_count: 456,
          comment_count: 23,
          is_liked: Math.random() > 0.7,
          is_bookmarked: Math.random() > 0.8,
          created_at: '2024-11-15T10:30:00Z',
          featured: true
        },
        {
          id: '2',
          title: 'Interactive Button Component Library',
          description: 'A collection of beautiful, animated buttons with multiple variants and states. Built with React and Tailwind CSS.',
          content_type: 'component',
          author: {
            id: '2',
            name: 'Mike Johnson',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
          },
          thumbnail_url: 'https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=400&h=250&fit=crop',
          tags: ['button', 'interactive', 'react', 'tailwind'],
          like_count: 189,
          view_count: 890,
          download_count: 234,
          comment_count: 15,
          is_liked: false,
          is_bookmarked: true,
          created_at: '2024-11-20T14:15:00Z'
        },
        {
          id: '3',
          title: 'Design System Documentation Guide',
          description: 'Complete guide on how to build and maintain design systems. Includes best practices, components guidelines, and implementation strategies.',
          content_type: 'tutorial',
          author: {
            id: '3',
            name: 'Emma Thompson',
            avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
            verification_status: 'verified'
          },
          thumbnail_url: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=250&fit=crop',
          tags: ['design-system', 'guide', 'tutorial', 'documentation'],
          like_count: 156,
          view_count: 675,
          download_count: 123,
          comment_count: 8,
          is_liked: true,
          is_bookmarked: false,
          created_at: '2024-11-18T09:45:00Z'
        },
        {
          id: '4',
          title: 'E-commerce Product Card Component',
          description: 'Beautiful product cards with hover effects, image galleries, and wishlist functionality. Perfect for online stores.',
          content_type: 'component',
          author: {
            id: '4',
            name: 'David Kim',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face'
          },
          thumbnail_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=250&fit=crop',
          tags: ['ecommerce', 'product-card', 'shopping', 'ui'],
          like_count: 98,
          view_count: 445,
          download_count: 167,
          comment_count: 12,
          is_liked: false,
          is_bookmarked: false,
          created_at: '2024-11-22T16:20:00Z'
        },
        {
          id: '5',
          title: 'Getting Started with Component Libraries',
          description: 'Learn how to build scalable component libraries from scratch. Covers architecture, testing, and documentation.',
          content_type: 'post',
          author: {
            id: '5',
            name: 'Lisa Rodriguez',
            avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face'
          },
          thumbnail_url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop',
          tags: ['component-library', 'architecture', 'guide', 'best-practices'],
          like_count: 76,
          view_count: 234,
          download_count: 89,
          comment_count: 5,
          is_liked: true,
          is_bookmarked: false,
          created_at: '2024-11-25T11:00:00Z'
        }
      ];
      
      setContentItems(mockContent);
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async (contentId: string) => {
    try {
      // Simulate API call
      setContentItems(prev => prev.map(item => {
        if (item.id === contentId) {
          const isLiked = !item.is_liked;
          return {
            ...item,
            is_liked: isLiked,
            like_count: isLiked ? item.like_count + 1 : item.like_count - 1
          };
        }
        return item;
      }));
    } catch (error) {
      console.error('Error liking content:', error);
    }
  };

  const handleBookmark = async (contentId: string) => {
    try {
      setContentItems(prev => prev.map(item => {
        if (item.id === contentId) {
          return {
            ...item,
            is_bookmarked: !item.is_bookmarked
          };
        }
        return item;
      }));
    } catch (error) {
      console.error('Error bookmarking content:', error);
    }
  };

  const getContentTypeIcon = (type: string) => {
    const iconMap = {
      template: <Star className="w-4 h-4" />,
      component: <Grid3X3 className="w-4 h-4" />,
      tutorial: <Calendar className="w-4 h-4" />,
      post: <MessageSquare className="w-4 h-4" />
    };
    return iconMap[type as keyof typeof iconMap] || <Grid3X3 className="w-4 h-4" />;
  };

  const getContentTypeColor = (type: string) => {
    const colorMap = {
      template: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      component: 'bg-blue-100 text-blue-800 border-blue-200',
      tutorial: 'bg-green-100 text-green-800 border-green-200',
      post: 'bg-purple-100 text-purple-800 border-purple-200'
    };
    return colorMap[type as keyof typeof colorMap] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getFeedTitle = () => {
    switch (feedType) {
      case 'explore':
        return 'Explore Content';
      case 'trending':
        return 'Trending Now';
      case 'following':
        return 'From People You Follow';
      default:
        return 'Community Feed';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <div className="animate-pulse">
              <div className="bg-gray-200 h-48 w-full"></div>
              <div className="p-6 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-gray-200 rounded-full w-10 h-10"></div>
                  <div className="space-y-2">
                    <div className="bg-gray-200 h-4 w-24 rounded"></div>
                    <div className="bg-gray-200 h-3 w-32 rounded"></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="bg-gray-200 h-5 w-3/4 rounded"></div>
                  <div className="bg-gray-200 h-4 w-full rounded"></div>
                  <div className="bg-gray-200 h-4 w-2/3 rounded"></div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{getFeedTitle()}</h2>
          <p className="text-gray-600 mt-1">
            {contentItems.length} items • {feedType === 'trending' ? 'Most popular this week' : 'Latest from the community'}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 border rounded-lg">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          
          {onCreateContent && (
            <Button onClick={onCreateContent}>
              Create Content
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search templates, components, and more..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            <select
              value={selectedFilters.content_type}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, content_type: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="template">Templates</option>
              <option value="component">Components</option>
              <option value="tutorial">Tutorials</option>
              <option value="post">Posts</option>
            </select>
            
            <select
              value={selectedFilters.sort_by}
              onChange={(e) => setSelectedFilters(prev => ({ ...prev, sort_by: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
              <option value="trending">Trending</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid/List */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
        {contentItems.map((item) => (
          <Card key={item.id} className={`overflow-hidden hover:shadow-lg transition-shadow cursor-pointer ${item.featured ? 'ring-2 ring-blue-200' : ''}`}>
            {item.thumbnail_url && (
              <div className="relative">
                <img 
                  src={item.thumbnail_url} 
                  alt={item.title}
                  className={`w-full object-cover ${viewMode === 'grid' ? 'h-48' : 'h-32'}`}
                />
                {item.featured && (
                  <Badge className="absolute top-3 left-3 bg-blue-600">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant="outline" className={getContentTypeColor(item.content_type)}>
                    {getContentTypeIcon(item.content_type)}
                    <span className="ml-1 capitalize">{item.content_type}</span>
                  </Badge>
                </div>
              </div>
            )}
            
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={item.author.avatar} />
                  <AvatarFallback>{item.author.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <p className="font-medium text-sm">{item.author.name}</p>
                    {item.author.verification_status === 'verified' && (
                      <Badge variant="outline" className="text-xs px-1 py-0">✓</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
              
              <h3 className="font-semibold text-lg mb-2 line-clamp-2">{item.title}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{item.description}</p>
              
              <div className="flex flex-wrap gap-1 mb-4">
                {item.tags.slice(0, 4).map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {item.tags.length > 4 && (
                  <Badge variant="outline" className="text-xs">
                    +{item.tags.length - 4} more
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <button 
                    className={`flex items-center space-x-1 hover:text-red-600 transition-colors ${item.is_liked ? 'text-red-600' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike(item.id);
                    }}
                  >
                    <Heart className={`w-4 h-4 ${item.is_liked ? 'fill-current' : ''}`} />
                    <span>{item.like_count}</span>
                  </button>
                  
                  <span className="flex items-center space-x-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{item.comment_count}</span>
                  </span>
                  
                  <span className="flex items-center space-x-1">
                    <Download className="w-4 h-4" />
                    <span>{item.download_count}</span>
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBookmark(item.id);
                    }}
                  >
                    {item.is_bookmarked ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </Button>
                  
                  <Button size="sm" variant="ghost">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  
                  <Button size="sm" variant="ghost">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load More */}
      <div className="text-center">
        <Button variant="outline" size="lg">
          Load More Content
        </Button>
      </div>
    </div>
  );
};

export default ContentFeed;