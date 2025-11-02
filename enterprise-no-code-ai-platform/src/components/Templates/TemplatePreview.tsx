import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { 
  Star, 
  Download, 
  Heart,
  Share2,
  Code,
  Eye,
  CheckCircle,
  DollarSign,
  User,
  Calendar,
  Tag,
  ExternalLink,
  ArrowLeft,
  MessageSquare,
  ThumbsUp,
  Zap,
  Play,
  Monitor,
  Smartphone,
  Tablet,
  Settings,
  FileText,
  Database,
  Layers
} from 'lucide-react';

interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  long_description?: string;
  category: string;
  type: string;
  tags: string[];
  preview_images: string[];
  demo_url?: string;
  author_name: string;
  author_website?: string;
  tech_stack: string[];
  dependencies: string[];
  is_free: boolean;
  price: number;
  currency: string;
  license_type: string;
  download_count: number;
  view_count: number;
  rating_average: number;
  rating_count: number;
  is_featured: boolean;
  installation_type: string;
  documentation_url?: string;
  requirements?: string;
  version: string;
  created_at: string;
}

interface Review {
  id: string;
  user_name: string;
  rating: number;
  title: string;
  comment: string;
  created_at: string;
  helpful_votes: number;
  is_verified_purchase: boolean;
}

interface TemplatePreviewProps {
  templateId: string;
  onClose?: () => void;
  onInstall?: (template: Template, config?: any) => void;
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  templateId,
  onClose,
  onInstall
}) => {
  const [template, setTemplate] = useState<Template | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState('overview');
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplate();
    loadReviews();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockTemplate: Template = {
        id: templateId,
        name: 'Modern E-commerce Dashboard',
        slug: 'modern-ecommerce-dashboard',
        description: 'Complete e-commerce analytics dashboard with real-time metrics, sales tracking, and inventory management.',
        long_description: 'This comprehensive e-commerce dashboard template provides everything you need to monitor and analyze your online business. Built with modern technologies and responsive design, it offers real-time analytics, detailed sales reports, inventory tracking, and customer insights. The template includes customizable widgets, interactive charts, and a clean, professional interface that can be easily integrated into any existing system.',
        category: 'Dashboards',
        type: 'dashboard',
        tags: ['ecommerce', 'analytics', 'dashboard', 'real-time', 'responsive'],
        preview_images: [
          '/previews/ecommerce-dashboard-1.png',
          '/previews/ecommerce-dashboard-2.png',
          '/previews/ecommerce-dashboard-3.png',
          '/previews/ecommerce-dashboard-mobile.png'
        ],
        demo_url: '/demo/ecommerce-dashboard',
        author_name: 'DataViz Studio',
        author_website: 'https://dataviz.studio',
        tech_stack: ['React', 'TypeScript', 'Chart.js', 'Tailwind CSS', 'Node.js'],
        dependencies: ['react@18+', 'typescript@4.9+', 'chart.js@3+'],
        is_free: false,
        price: 49.99,
        currency: 'USD',
        license_type: 'MIT',
        download_count: 2156,
        view_count: 6789,
        rating_average: 4.8,
        rating_count: 234,
        is_featured: true,
        installation_type: 'one_click',
        documentation_url: '/docs/ecommerce-dashboard',
        requirements: 'Node.js 18+, npm 8+, Modern browser support',
        version: '2.1.0',
        created_at: '2024-01-15T00:00:00Z'
      };

      setTemplate(mockTemplate);
    } catch (error) {
      console.error('Failed to load template:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      // Mock reviews data
      const mockReviews: Review[] = [
        {
          id: '1',
          user_name: 'John Smith',
          rating: 5,
          title: 'Excellent dashboard template',
          comment: 'This template saved me hours of development time. The design is clean and the analytics are comprehensive. Highly recommended!',
          created_at: '2024-02-20T00:00:00Z',
          helpful_votes: 24,
          is_verified_purchase: true
        },
        {
          id: '2',
          user_name: 'Sarah Johnson',
          rating: 4,
          title: 'Great template with minor issues',
          comment: 'Overall very good template. The charts are beautiful and the responsive design works well. Had a small issue with mobile layout but support was helpful.',
          created_at: '2024-02-18T00:00:00Z',
          helpful_votes: 15,
          is_verified_purchase: true
        },
        {
          id: '3',
          user_name: 'Mike Chen',
          rating: 5,
          title: 'Perfect for our needs',
          comment: 'Exactly what we needed for our e-commerce platform. Easy to customize and the documentation is excellent.',
          created_at: '2024-02-15T00:00:00Z',
          helpful_votes: 31,
          is_verified_purchase: true
        }
      ];

      setReviews(mockReviews);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  };

  const handleInstall = () => {
    if (template && onInstall) {
      onInstall(template);
    }
  };

  const handleShare = async () => {
    if (template) {
      const shareUrl = `${window.location.origin}/templates/${template.slug}`;
      
      if (navigator.share) {
        try {
          await navigator.share({
            title: template.name,
            text: template.description,
            url: shareUrl,
          });
        } catch (error) {
          console.log('Error sharing:', error);
        }
      } else {
        // Fallback to copying to clipboard
        navigator.clipboard.writeText(shareUrl);
        // Show toast notification
      }
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const getDeviceClasses = () => {
    switch (deviceView) {
      case 'mobile':
        return 'w-80 h-96 mx-auto';
      case 'tablet':
        return 'w-96 h-80 mx-auto';
      default:
        return 'w-full h-96';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading template preview...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Template not found</h2>
          <Button onClick={onClose} className="mt-4">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onClose && (
                <Button variant="ghost" size="sm" onClick={onClose}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{template.name}</h1>
                <p className="text-gray-600">by {template.author_name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFavorited(!isFavorited)}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current text-red-500' : ''}`} />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4" />
              </Button>
              <Button onClick={handleInstall}>
                <Download className="w-4 h-4 mr-2" />
                {template.is_free ? 'Install Free' : `Buy $${template.price}`}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Template Preview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Template Preview</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={deviceView === 'desktop' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setDeviceView('desktop')}
                    >
                      <Monitor className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={deviceView === 'tablet' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setDeviceView('tablet')}
                    >
                      <Tablet className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={deviceView === 'mobile' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setDeviceView('mobile')}
                    >
                      <Smartphone className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`${getDeviceClasses()} border rounded-lg overflow-hidden`}>
                  <img
                    src={template.preview_images[selectedImageIndex]}
                    alt={`${template.name} preview`}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Image Thumbnails */}
                {template.preview_images.length > 1 && (
                  <div className="flex gap-2 mt-4">
                    {template.preview_images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`w-20 h-16 border-2 rounded overflow-hidden ${
                          index === selectedImageIndex ? 'border-blue-500' : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {template.demo_url && (
                  <Button className="w-full mt-4" variant="outline">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Live Demo
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Detailed Information */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="tech">Tech Stack</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>About this Template</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-gray-600 leading-relaxed">
                      {template.long_description || template.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">Version:</span>
                        <span className="ml-2 text-gray-600">{template.version}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">License:</span>
                        <span className="ml-2 text-gray-600">{template.license_type}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">Installation:</span>
                        <span className="ml-2 text-gray-600 capitalize">{template.installation_type}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">Category:</span>
                        <span className="ml-2 text-gray-600">{template.category}</span>
                      </div>
                    </div>

                    {template.requirements && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Requirements</h4>
                        <p className="text-sm text-gray-600">{template.requirements}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Key Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        'Responsive Design',
                        'Real-time Analytics',
                        'Customizable Widgets',
                        'Dark Mode Support',
                        'SEO Optimized',
                        'Performance Optimized',
                        'Cross-browser Compatible',
                        'Documentation Included'
                      ].map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tech" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Technical Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Tech Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {template.tech_stack.map((tech) => (
                          <Badge key={tech} variant="secondary">
                            <Code className="w-3 h-3 mr-1" />
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Dependencies</h4>
                      <div className="space-y-2">
                        {template.dependencies.map((dep, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <Database className="w-4 h-4 text-gray-500" />
                            <span>{dep}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Reviews ({reviews.length})</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center">
                              {renderStars(review.rating)}
                            </div>
                            <span className="font-medium">{review.user_name}</span>
                            {review.is_verified_purchase && (
                              <Badge variant="secondary" className="text-xs">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-medium">{review.title}</h4>
                        <p className="text-gray-600 text-sm">{review.comment}</p>
                        <div className="flex items-center gap-2 text-sm">
                          <Button variant="ghost" size="sm">
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            Helpful ({review.helpful_votes})
                          </Button>
                        </div>
                        <Separator />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Rating</span>
                  <div className="flex items-center gap-1">
                    {renderStars(template.rating_average)}
                    <span className="text-sm text-gray-500 ml-1">
                      {template.rating_average} ({template.rating_count})
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-medium">Downloads</span>
                  <span className="text-sm text-gray-500">{template.download_count.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-medium">Views</span>
                  <span className="text-sm text-gray-500">{template.view_count.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-medium">Updated</span>
                  <span className="text-sm text-gray-500">
                    {new Date(template.created_at).toLocaleDateString()}
                  </span>
                </div>

                {template.author_website && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Author</span>
                    <a
                      href={template.author_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Visit Website
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {template.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" onClick={handleInstall}>
                  <Download className="w-4 h-4 mr-2" />
                  {template.is_free ? 'Install Free' : `Buy $${template.price}`}
                </Button>
                
                <Button variant="outline" className="w-full">
                  <Heart className="w-4 h-4 mr-2" />
                  Add to Favorites
                </Button>

                <Button variant="outline" className="w-full" onClick={handleShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Template
                </Button>

                {template.documentation_url && (
                  <Button variant="outline" className="w-full">
                    <FileText className="w-4 h-4 mr-2" />
                    View Documentation
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};