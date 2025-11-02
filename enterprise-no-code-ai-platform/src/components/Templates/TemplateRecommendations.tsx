import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  TrendingUp, 
  Star, 
  Zap, 
  Eye, 
  Download, 
  Heart,
  Filter,
  RefreshCw,
  ThumbsUp,
  Clock,
  Users,
  Target,
  Sparkles,
  ArrowRight,
  ChevronRight,
  Lightbulb,
  Award,
  Flame
} from 'lucide-react';

interface RecommendedTemplate {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  type: string;
  tags: string[];
  preview_images: string[];
  author_name: string;
  tech_stack: string[];
  is_free: boolean;
  price: number;
  currency: string;
  rating_average: number;
  rating_count: number;
  download_count: number;
  view_count: number;
  is_featured: boolean;
  recommendation_reason: string;
  confidence_score: number;
  recommendation_type: 'personalized' | 'trending' | 'similar' | 'featured';
}

interface RecommendationEngineProps {
  userId?: string;
  currentTemplateId?: string;
  onTemplateSelect?: (template: RecommendedTemplate) => void;
}

export const TemplateRecommendations: React.FC<RecommendationEngineProps> = ({
  userId,
  currentTemplateId,
  onTemplateSelect
}) => {
  const [recommendations, setRecommendations] = useState<{
    personalized: RecommendedTemplate[];
    trending: RecommendedTemplate[];
    similar: RecommendedTemplate[];
    featured: RecommendedTemplate[];
  }>({
    personalized: [],
    trending: [],
    similar: [],
    featured: []
  });
  const [activeTab, setActiveTab] = useState('personalized');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRecommendations();
  }, [userId, currentTemplateId]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API calls
      const mockRecommendations = {
        personalized: [
          {
            id: '1',
            name: 'Advanced Analytics Dashboard',
            slug: 'advanced-analytics-dashboard',
            description: 'Comprehensive analytics dashboard with AI-powered insights and real-time data visualization',
            category: 'Dashboards',
            type: 'dashboard',
            tags: ['analytics', 'ai', 'real-time', 'dashboard'],
            preview_images: ['/previews/analytics-dashboard.png'],
            author_name: 'DataViz Pro',
            tech_stack: ['React', 'TypeScript', 'D3.js', 'TensorFlow'],
            is_free: false,
            price: 89.99,
            currency: 'USD',
            rating_average: 4.9,
            rating_count: 156,
            download_count: 2341,
            view_count: 5678,
            is_featured: true,
            recommendation_reason: 'Based on your interest in analytics dashboards',
            confidence_score: 92,
            recommendation_type: 'personalized' as const
          },
          {
            id: '2',
            name: 'E-commerce Analytics Suite',
            slug: 'ecommerce-analytics-suite',
            description: 'Complete e-commerce analytics solution with sales tracking, customer behavior analysis, and inventory management',
            category: 'Dashboards',
            type: 'dashboard',
            tags: ['ecommerce', 'sales', 'customer-behavior', 'inventory'],
            preview_images: ['/previews/ecommerce-analytics.png'],
            author_name: 'CommerceAnalytics',
            tech_stack: ['Vue.js', 'Python', 'PostgreSQL', 'Chart.js'],
            is_free: false,
            price: 129.99,
            currency: 'USD',
            rating_average: 4.7,
            rating_count: 89,
            download_count: 1876,
            view_count: 3456,
            is_featured: true,
            recommendation_reason: 'You previously downloaded e-commerce templates',
            confidence_score: 87,
            recommendation_type: 'personalized' as const
          },
          {
            id: '3',
            name: 'Customer Support Analytics',
            slug: 'customer-support-analytics',
            description: 'Dedicated analytics dashboard for customer support teams with ticket analysis and performance metrics',
            category: 'Dashboards',
            type: 'dashboard',
            tags: ['support', 'tickets', 'performance', 'metrics'],
            preview_images: ['/previews/support-analytics.png'],
            author_name: 'SupportMetrics',
            tech_stack: ['Angular', 'Node.js', 'MongoDB', 'Material-UI'],
            is_free: true,
            price: 0,
            currency: 'USD',
            rating_average: 4.5,
            rating_count: 67,
            download_count: 1234,
            view_count: 2345,
            is_featured: false,
            recommendation_reason: 'Popular among users with similar interests',
            confidence_score: 78,
            recommendation_type: 'personalized' as const
          }
        ],
        trending: [
          {
            id: '4',
            name: 'AI-Powered CRM',
            slug: 'ai-powered-crm',
            description: 'Modern CRM with AI-driven lead scoring, automated workflows, and predictive analytics',
            category: 'Applications',
            type: 'app',
            tags: ['crm', 'ai', 'automation', 'sales'],
            preview_images: ['/previews/ai-crm.png'],
            author_name: 'AICRM Solutions',
            tech_stack: ['React', 'Python', 'TensorFlow', 'PostgreSQL'],
            is_free: false,
            price: 199.99,
            currency: 'USD',
            rating_average: 4.8,
            rating_count: 234,
            download_count: 3456,
            view_count: 8923,
            is_featured: true,
            recommendation_reason: 'Trending this week',
            confidence_score: 95,
            recommendation_type: 'trending' as const
          },
          {
            id: '5',
            name: 'Blockchain Dashboard',
            slug: 'blockchain-dashboard',
            description: 'Real-time blockchain analytics dashboard with crypto tracking, portfolio management, and market insights',
            category: 'Dashboards',
            type: 'dashboard',
            tags: ['blockchain', 'crypto', 'portfolio', 'real-time'],
            preview_images: ['/previews/blockchain-dashboard.png'],
            author_name: 'CryptoAnalytics',
            tech_stack: ['Next.js', 'WebSocket', 'Python', 'Redis'],
            is_free: false,
            price: 149.99,
            currency: 'USD',
            rating_average: 4.6,
            rating_count: 178,
            download_count: 2876,
            view_count: 5672,
            is_featured: true,
            recommendation_reason: 'High growth in downloads',
            confidence_score: 88,
            recommendation_type: 'trending' as const
          },
          {
            id: '6',
            name: 'Social Media Scheduler',
            slug: 'social-media-scheduler',
            description: 'Complete social media management platform with scheduling, analytics, and team collaboration',
            category: 'Applications',
            type: 'app',
            tags: ['social-media', 'scheduling', 'analytics', 'collaboration'],
            preview_images: ['/previews/social-scheduler.png'],
            author_name: 'SocialPro',
            tech_stack: ['React Native', 'Firebase', 'Node.js'],
            is_free: false,
            price: 79.99,
            currency: 'USD',
            rating_average: 4.4,
            rating_count: 156,
            download_count: 2345,
            view_count: 4567,
            is_featured: false,
            recommendation_reason: 'Rising in popularity',
            confidence_score: 82,
            recommendation_type: 'trending' as const
          }
        ],
        similar: [
          {
            id: '7',
            name: 'Marketing Automation Platform',
            slug: 'marketing-automation-platform',
            description: 'Comprehensive marketing automation tool with email campaigns, lead nurturing, and conversion tracking',
            category: 'Applications',
            type: 'app',
            tags: ['marketing', 'automation', 'email', 'leads'],
            preview_images: ['/previews/marketing-automation.png'],
            author_name: 'MarketingTech',
            tech_stack: ['React', 'Node.js', 'PostgreSQL', 'SendGrid'],
            is_free: false,
            price: 179.99,
            currency: 'USD',
            rating_average: 4.7,
            rating_count: 203,
            download_count: 1987,
            view_count: 3456,
            is_featured: true,
            recommendation_reason: 'Similar to your current selection',
            confidence_score: 89,
            recommendation_type: 'similar' as const
          },
          {
            id: '8',
            name: 'Project Management Dashboard',
            slug: 'project-management-dashboard',
            description: 'Comprehensive project management dashboard with team collaboration, task tracking, and progress analytics',
            category: 'Dashboards',
            type: 'dashboard',
            tags: ['project-management', 'collaboration', 'tasks', 'tracking'],
            preview_images: ['/previews/project-dashboard.png'],
            author_name: 'ProjectPro',
            tech_stack: ['Vue.js', 'Express', 'MongoDB', 'Vuetify'],
            is_free: false,
            price: 99.99,
            currency: 'USD',
            rating_average: 4.6,
            rating_count: 145,
            download_count: 1654,
            view_count: 2876,
            is_featured: false,
            recommendation_reason: 'Similar functionality and features',
            confidence_score: 84,
            recommendation_type: 'similar' as const
          }
        ],
        featured: [
          {
            id: '9',
            name: 'Enterprise Resource Planning',
            slug: 'enterprise-resource-planning',
            description: 'Complete ERP solution with finance, HR, inventory, and customer management modules',
            category: 'Applications',
            type: 'app',
            tags: ['erp', 'enterprise', 'finance', 'hr'],
            preview_images: ['/previews/erp-system.png'],
            author_name: 'EnterpriseSuite',
            tech_stack: ['Angular', 'Java', 'Oracle', 'Spring'],
            is_free: false,
            price: 599.99,
            currency: 'USD',
            rating_average: 4.9,
            rating_count: 356,
            download_count: 1567,
            view_count: 2890,
            is_featured: true,
            recommendation_reason: 'Editor\'s choice',
            confidence_score: 98,
            recommendation_type: 'featured' as const
          },
          {
            id: '10',
            name: 'IoT Device Management',
            slug: 'iot-device-management',
            description: 'IoT device monitoring and management platform with real-time data collection and analytics',
            category: 'Applications',
            type: 'app',
            tags: ['iot', 'devices', 'monitoring', 'real-time'],
            preview_images: ['/previews/iot-management.png'],
            author_name: 'IoTPlatform',
            tech_stack: ['React', 'MQTT', 'InfluxDB', 'Grafana'],
            is_free: false,
            price: 299.99,
            currency: 'USD',
            rating_average: 4.8,
            rating_count: 189,
            download_count: 987,
            view_count: 1876,
            is_featured: true,
            recommendation_reason: 'Featured template',
            confidence_score: 91,
            recommendation_type: 'featured' as const
          }
        ]
      };

      setRecommendations(mockRecommendations);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshRecommendations = async () => {
    setRefreshing(true);
    await loadRecommendations();
    setRefreshing(false);
  };

  const handleTemplateSelect = (template: RecommendedTemplate) => {
    if (onTemplateSelect) {
      onTemplateSelect(template);
    }
  };

  const renderRecommendationCard = (template: RecommendedTemplate) => (
    <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={template.preview_images[0]}
          alt={template.name}
          className="w-full h-40 object-cover"
        />
        <div className="absolute top-2 left-2 flex gap-2">
          <Badge className={`${
            template.recommendation_type === 'personalized' ? 'bg-purple-500' :
            template.recommendation_type === 'trending' ? 'bg-red-500' :
            template.recommendation_type === 'similar' ? 'bg-blue-500' :
            'bg-yellow-500'
          } text-white`}>
            {template.recommendation_type === 'personalized' && <Target className="w-3 h-3 mr-1" />}
            {template.recommendation_type === 'trending' && <Flame className="w-3 h-3 mr-1" />}
            {template.recommendation_type === 'similar' && <Sparkles className="w-3 h-3 mr-1" />}
            {template.recommendation_type === 'featured' && <Award className="w-3 h-3 mr-1" />}
            {template.recommendation_type.charAt(0).toUpperCase() + template.recommendation_type.slice(1)}
          </Badge>
          {template.is_featured && (
            <Badge className="bg-yellow-500 text-white">
              <Zap className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          )}
        </div>
        {!template.is_free && (
          <Badge className="absolute top-2 right-2 bg-green-500 text-white">
            ${template.price}
          </Badge>
        )}
        {template.is_free && (
          <Badge className="absolute top-2 right-2 bg-blue-500 text-white">
            Free
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-1">{template.name}</h3>
            <p className="text-sm text-gray-500">by {template.author_name}</p>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2">
            {template.description}
          </p>

          {/* Recommendation Reason */}
          <div className="bg-gray-50 p-2 rounded text-xs text-gray-700">
            <div className="flex items-center gap-1 mb-1">
              <Lightbulb className="w-3 h-3" />
              <span className="font-medium">Why recommended:</span>
            </div>
            <p>{template.recommendation_reason}</p>
          </div>

          {/* Confidence Score */}
          {template.recommendation_type === 'personalized' && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Match confidence:</span>
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full" 
                  style={{ width: `${template.confidence_score}%` }}
                />
              </div>
              <span className="text-xs font-medium">{template.confidence_score}%</span>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-current text-yellow-400" />
              {template.rating_average} ({template.rating_count})
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Download className="w-3 h-3" />
                {template.download_count}
              </div>
              <div className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {template.view_count}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1"
              onClick={() => handleTemplateSelect(template)}
            >
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button size="sm" className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              {template.is_free ? 'Install' : 'Buy'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading recommendations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recommended Templates</h2>
          <p className="text-gray-600">Discover templates tailored just for you</p>
        </div>
        <Button 
          variant="outline" 
          onClick={refreshRecommendations}
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Recommendation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList className="grid w-full grid-cols-4 max-w-md">
            <TabsTrigger value="personalized" className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              For You
            </TabsTrigger>
            <TabsTrigger value="trending" className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="similar" className="flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              Similar
            </TabsTrigger>
            <TabsTrigger value="featured" className="flex items-center gap-1">
              <Award className="w-4 h-4" />
              Featured
            </TabsTrigger>
          </TabsList>

          {/* Tab-specific info */}
          <div className="text-sm text-gray-500">
            {activeTab === 'personalized' && 'Based on your activity and preferences'}
            {activeTab === 'trending' && 'Popular templates this week'}
            {activeTab === 'similar' && 'Similar to templates you\'ve viewed'}
            {activeTab === 'featured' && 'Editor\'s picks and staff favorites'}
          </div>
        </div>

        {/* Personalized Recommendations */}
        <TabsContent value="personalized" className="space-y-4">
          {recommendations.personalized.length > 0 ? (
            <>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>Personalized for you based on your browsing history and preferences</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.personalized.map(renderRecommendationCard)}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No personalized recommendations yet
                </h3>
                <p className="text-gray-600 mb-4">
                  Start browsing and installing templates to get personalized recommendations
                </p>
                <Button>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Browse Templates
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Trending Recommendations */}
        <TabsContent value="trending" className="space-y-4">
          {recommendations.trending.length > 0 && (
            <>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Flame className="w-4 h-4" />
                <span>Hot templates gaining popularity right now</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.trending.map(renderRecommendationCard)}
              </div>
            </>
          )}
        </TabsContent>

        {/* Similar Recommendations */}
        <TabsContent value="similar" className="space-y-4">
          {recommendations.similar.length > 0 ? (
            <>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Sparkles className="w-4 h-4" />
                <span>Similar to templates you might like</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.similar.map(renderRecommendationCard)}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No similar templates available
                </h3>
                <p className="text-gray-600 mb-4">
                  View a template to see similar recommendations
                </p>
                <Button>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Browse Template Library
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Featured Recommendations */}
        <TabsContent value="featured" className="space-y-4">
          {recommendations.featured.length > 0 && (
            <>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award className="w-4 h-4" />
                <span>Editor\'s picks and high-quality featured templates</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.featured.map(renderRecommendationCard)}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Recommendation Quality Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 mb-1">How Recommendations Work</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>Personalized:</strong> Based on your installation history, browsing patterns, and ratings</p>
                <p><strong>Trending:</strong> Templates with high growth in downloads and views this week</p>
                <p><strong>Similar:</strong> Templates with comparable features, tech stack, or category</p>
                <p><strong>Featured:</strong> Hand-picked by our editorial team for quality and innovation</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};