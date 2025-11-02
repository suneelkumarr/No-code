import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Search, 
  Filter, 
  Star, 
  Download, 
  Eye, 
  Heart,
  TrendingUp,
  Award,
  Zap,
  Clock,
  DollarSign,
  Users,
  ArrowUpDown,
  Grid3X3,
  List,
  ChevronDown,
  Tag,
  Play,
  ExternalLink,
  Crown,
  Flame,
  Sparkles
} from 'lucide-react';

interface MarketplaceTemplate {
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
  license_type: string;
  download_count: number;
  view_count: number;
  rating_average: number;
  rating_count: number;
  is_featured: boolean;
  is_trending: boolean;
  is_new: boolean;
  demo_url?: string;
  created_at: string;
}

interface MarketplaceFilters {
  category: string;
  type: string;
  price_range: string;
  rating_min: string;
  tech_stack: string[];
  license_type: string;
  sort_by: string;
  view_mode: 'grid' | 'list';
}

interface TemplateMarketplaceProps {
  onTemplateSelect?: (template: MarketplaceTemplate) => void;
  onTemplateInstall?: (template: MarketplaceTemplate) => void;
}

export const TemplateMarketplace: React.FC<TemplateMarketplaceProps> = ({
  onTemplateSelect,
  onTemplateInstall
}) => {
  const [templates, setTemplates] = useState<MarketplaceTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<MarketplaceTemplate[]>([]);
  const [featuredTemplates, setFeaturedTemplates] = useState<MarketplaceTemplate[]>([]);
  const [trendingTemplates, setTrendingTemplates] = useState<MarketplaceTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<MarketplaceFilters>({
    category: 'all',
    type: 'all',
    price_range: 'all',
    rating_min: 'all',
    tech_stack: [],
    license_type: 'all',
    sort_by: 'popular',
    view_mode: 'grid'
  });

  const categories = [
    { id: 'all', name: 'All Categories', count: 245 },
    { id: 'applications', name: 'Applications', count: 67, icon: '📱' },
    { id: 'dashboards', name: 'Dashboards', count: 56, icon: '📊' },
    { id: 'workflows', name: 'Workflows', count: 43, icon: '⚡' },
    { id: 'ui-kits', name: 'UI Kits', count: 89, icon: '🎨' },
    { id: 'datasets', name: 'Datasets', count: 34, icon: '📋' },
    { id: 'apis', name: 'APIs', count: 28, icon: '🔌' },
    { id: 'ml', name: 'ML Models', count: 19, icon: '🤖' },
    { id: 'ecommerce', name: 'E-commerce', count: 23, icon: '🛒' },
    { id: 'marketing', name: 'Marketing', count: 18, icon: '📢' }
  ];

  const techStacks = [
    'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js',
    'Node.js', 'Python', 'Django', 'Flask', 'FastAPI',
    'PostgreSQL', 'MongoDB', 'MySQL', 'Redis',
    'Tailwind CSS', 'Bootstrap', 'Material-UI', 'Chakra UI',
    'TypeScript', 'JavaScript', 'PHP', 'Laravel'
  ];

  useEffect(() => {
    loadMarketplaceData();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, filters]);

  const loadMarketplaceData = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API calls
      const mockTemplates: MarketplaceTemplate[] = [
        {
          id: '1',
          name: 'E-commerce Analytics Dashboard',
          slug: 'ecommerce-analytics-dashboard',
          description: 'Complete e-commerce analytics dashboard with real-time sales tracking, customer behavior analysis, and inventory management. Features advanced reporting and customizable widgets.',
          category: 'Dashboards',
          type: 'dashboard',
          tags: ['ecommerce', 'analytics', 'real-time', 'dashboard', 'sales'],
          preview_images: ['/previews/ecommerce-analytics-1.png', '/previews/ecommerce-analytics-2.png'],
          author_name: 'DataViz Studio',
          tech_stack: ['React', 'TypeScript', 'Chart.js', 'Tailwind CSS'],
          is_free: false,
          price: 49.99,
          currency: 'USD',
          license_type: 'MIT',
          download_count: 2156,
          view_count: 6789,
          rating_average: 4.8,
          rating_count: 156,
          is_featured: true,
          is_trending: true,
          is_new: false,
          demo_url: '/demo/ecommerce-analytics'
        },
        {
          id: '2',
          name: 'Modern E-commerce Template',
          slug: 'modern-ecommerce-template',
          description: 'Full-featured e-commerce application with product catalog, shopping cart, payment integration, and admin dashboard. Built with modern technologies for scalability.',
          category: 'Applications',
          type: 'app',
          tags: ['ecommerce', 'shopping', 'payments', 'react', 'nextjs'],
          preview_images: ['/previews/modern-ecommerce-1.png', '/previews/modern-ecommerce-2.png'],
          author_name: 'CommerceKit Pro',
          tech_stack: ['React', 'Next.js', 'Stripe', 'PostgreSQL'],
          is_free: false,
          price: 99.99,
          currency: 'USD',
          license_type: 'Commercial',
          download_count: 3456,
          view_count: 8934,
          rating_average: 4.9,
          rating_count: 234,
          is_featured: true,
          is_trending: false,
          is_new: false,
          demo_url: '/demo/modern-ecommerce'
        },
        {
          id: '3',
          name: 'AI-Powered CRM System',
          slug: 'ai-powered-crm-system',
          description: 'Next-generation CRM with AI-driven lead scoring, automated workflows, predictive analytics, and intelligent customer insights.',
          category: 'Applications',
          type: 'app',
          tags: ['crm', 'ai', 'automation', 'leads', 'analytics'],
          preview_images: ['/previews/ai-crm-1.png', '/previews/ai-crm-2.png'],
          author_name: 'AICRM Solutions',
          tech_stack: ['Vue.js', 'Python', 'TensorFlow', 'PostgreSQL'],
          is_free: false,
          price: 199.99,
          currency: 'USD',
          license_type: 'Commercial',
          download_count: 1876,
          view_count: 4567,
          rating_average: 4.7,
          rating_count: 98,
          is_featured: true,
          is_trending: true,
          is_new: true,
          demo_url: '/demo/ai-crm'
        },
        {
          id: '4',
          name: 'Customer Support Workflow',
          slug: 'customer-support-workflow',
          description: 'Automated customer support workflow with intelligent ticket routing, response templates, escalation rules, and performance analytics.',
          category: 'Workflows',
          type: 'workflow',
          tags: ['support', 'automation', 'tickets', 'routing'],
          preview_images: ['/previews/support-workflow-1.png'],
          author_name: 'FlowCraft Pro',
          tech_stack: ['Node.js', 'Express', 'MongoDB', 'Redis'],
          is_free: true,
          price: 0,
          currency: 'USD',
          license_type: 'MIT',
          download_count: 1234,
          view_count: 2345,
          rating_average: 4.6,
          rating_count: 67,
          is_featured: false,
          is_trending: false,
          is_new: false
        },
        {
          id: '5',
          name: 'Data Visualization UI Kit',
          slug: 'data-visualization-ui-kit',
          description: 'Comprehensive UI component library for data visualization applications. Includes charts, graphs, tables, and interactive elements.',
          category: 'UI Kits',
          type: 'ui_kit',
          tags: ['ui-kit', 'charts', 'visualization', 'components'],
          preview_images: ['/previews/ui-kit-1.png', '/previews/ui-kit-2.png'],
          author_name: 'UI Masters',
          tech_stack: ['Vue.js', 'D3.js', 'SCSS', 'Vuex'],
          is_free: false,
          price: 29.99,
          currency: 'USD',
          license_type: 'MIT',
          download_count: 4567,
          view_count: 12345,
          rating_average: 4.8,
          rating_count: 289,
          is_featured: true,
          is_trending: true,
          is_new: false,
          demo_url: '/demo/ui-kit'
        },
        {
          id: '6',
          name: 'Sales Performance Dataset',
          slug: 'sales-performance-dataset',
          description: 'Comprehensive sales performance dataset with 50,000+ records including customer data, product information, and transaction history.',
          category: 'Datasets',
          type: 'dataset',
          tags: ['sales', 'dataset', 'analytics', 'performance'],
          preview_images: ['/previews/sales-dataset-1.png'],
          author_name: 'DataHub Pro',
          tech_stack: ['CSV', 'JSON', 'Excel', 'PostgreSQL'],
          is_free: true,
          price: 0,
          currency: 'USD',
          license_type: 'Apache 2.0',
          download_count: 2345,
          view_count: 3456,
          rating_average: 4.5,
          rating_count: 78,
          is_featured: false,
          is_trending: false,
          is_new: true
        }
      ];

      setTemplates(mockTemplates);
      setFeaturedTemplates(mockTemplates.filter(t => t.is_featured).slice(0, 3));
      setTrendingTemplates(mockTemplates.filter(t => t.is_trending).slice(0, 5));
    } catch (error) {
      console.error('Failed to load marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        template.tech_stack.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase())) ||
        template.author_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(template => 
        template.category.toLowerCase() === filters.category.replace('-', ' ')
      );
    }

    // Type filter
    if (filters.type !== 'all') {
      filtered = filtered.filter(template => template.type === filters.type);
    }

    // Price range filter
    if (filters.price_range !== 'all') {
      switch (filters.price_range) {
        case 'free':
          filtered = filtered.filter(template => template.is_free);
          break;
        case 'paid':
          filtered = filtered.filter(template => !template.is_free);
          break;
        case 'under-50':
          filtered = filtered.filter(template => !template.is_free && template.price < 50);
          break;
        case '50-100':
          filtered = filtered.filter(template => !template.is_free && template.price >= 50 && template.price < 100);
          break;
        case 'over-100':
          filtered = filtered.filter(template => !template.is_free && template.price >= 100);
          break;
      }
    }

    // Rating filter
    if (filters.rating_min !== 'all') {
      const minRating = parseFloat(filters.rating_min);
      filtered = filtered.filter(template => template.rating_average >= minRating);
    }

    // Tech stack filter
    if (filters.tech_stack.length > 0) {
      filtered = filtered.filter(template =>
        filters.tech_stack.some(tech => template.tech_stack.includes(tech))
      );
    }

    // License filter
    if (filters.license_type !== 'all') {
      filtered = filtered.filter(template => template.license_type === filters.license_type);
    }

    // Sorting
    switch (filters.sort_by) {
      case 'popular':
        filtered.sort((a, b) => b.download_count - a.download_count);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating_average - a.rating_average);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    setFilteredTemplates(filtered);
  };

  const updateFilter = (key: keyof MarketplaceFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: 'all',
      type: 'all',
      price_range: 'all',
      rating_min: 'all',
      tech_stack: [],
      license_type: 'all',
      sort_by: 'popular',
      view_mode: filters.view_mode
    });
    setSearchQuery('');
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const handleTemplateSelect = (template: MarketplaceTemplate) => {
    if (onTemplateSelect) {
      onTemplateSelect(template);
    }
  };

  const handleTemplateInstall = (template: MarketplaceTemplate) => {
    if (onTemplateInstall) {
      onTemplateInstall(template);
    }
  };

  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {filteredTemplates.map((template) => (
        <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow group">
          <div className="relative">
            <img
              src={template.preview_images[0]}
              alt={template.name}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            
            {/* Badges */}
            <div className="absolute top-2 left-2 flex gap-2 flex-wrap">
              {template.is_featured && (
                <Badge className="bg-yellow-500 text-white">
                  <Crown className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
              {template.is_trending && (
                <Badge className="bg-red-500 text-white">
                  <Flame className="w-3 h-3 mr-1" />
                  Trending
                </Badge>
              )}
              {template.is_new && (
                <Badge className="bg-green-500 text-white">
                  <Sparkles className="w-3 h-3 mr-1" />
                  New
                </Badge>
              )}
            </div>

            {/* Price */}
            <div className="absolute top-2 right-2">
              {template.is_free ? (
                <Badge className="bg-blue-500 text-white">Free</Badge>
              ) : (
                <Badge className="bg-green-500 text-white">${template.price}</Badge>
              )}
            </div>

            {/* Quick Actions Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => handleTemplateSelect(template)}>
                  <Eye className="w-4 h-4 mr-1" />
                  Preview
                </Button>
                {template.demo_url && (
                  <Button size="sm" variant="secondary" onClick={() => window.open(template.demo_url, '_blank')}>
                    <Play className="w-4 h-4 mr-1" />
                    Demo
                  </Button>
                )}
              </div>
            </div>
          </div>

          <CardContent className="p-4">
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {template.name}
                </h3>
                <p className="text-sm text-gray-500">by {template.author_name}</p>
              </div>

              <p className="text-sm text-gray-600 line-clamp-2">
                {template.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1">
                {template.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    <Tag className="w-2 h-2 mr-1" />
                    {tag}
                  </Badge>
                ))}
                {template.tags.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{template.tags.length - 3}
                  </Badge>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  {renderStars(template.rating_average)}
                  <span className="ml-1">
                    {template.rating_average} ({template.rating_count})
                  </span>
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

              {/* Tech Stack */}
              <div className="text-xs text-gray-500">
                <span className="font-medium">Tech: </span>
                {template.tech_stack.slice(0, 2).join(', ')}
                {template.tech_stack.length > 2 && ' +' + (template.tech_stack.length - 2)}
              </div>

              {/* Action Button */}
              <Button 
                className="w-full" 
                size="sm"
                onClick={() => handleTemplateInstall(template)}
              >
                <Download className="w-4 h-4 mr-2" />
                {template.is_free ? 'Install Free' : `Buy $${template.price}`}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-4">
      {filteredTemplates.map((template) => (
        <Card key={template.id} className="overflow-hidden hover:shadow-md transition-shadow">
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-64 h-48 md:h-auto relative">
                <img
                  src={template.preview_images[0]}
                  alt={template.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 flex gap-2 flex-wrap">
                  {template.is_featured && (
                    <Badge className="bg-yellow-500 text-white text-xs">
                      <Crown className="w-2 h-2 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {template.is_trending && (
                    <Badge className="bg-red-500 text-white text-xs">
                      <Flame className="w-2 h-2 mr-1" />
                      Trending
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex-1 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold hover:text-blue-600 transition-colors cursor-pointer">
                        {template.name}
                      </h3>
                      {template.is_free ? (
                        <Badge className="bg-blue-500 text-white">Free</Badge>
                      ) : (
                        <Badge className="bg-green-500 text-white">${template.price}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">by {template.author_name}</p>
                    <p className="text-gray-600 mb-4">{template.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {template.tags.slice(0, 5).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          <Tag className="w-2 h-2 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        {renderStars(template.rating_average)}
                        <span className="ml-1">
                          {template.rating_average} ({template.rating_count})
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Download className="w-4 h-4" />
                        {template.download_count} downloads
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {template.view_count} views
                      </div>
                      <span>{template.tech_stack.slice(0, 2).join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleTemplateSelect(template)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </Button>
                    <Button 
                      size="sm"
                      onClick={() => handleTemplateInstall(template)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      {template.is_free ? 'Install' : 'Buy'}
                    </Button>
                    {template.demo_url && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => window.open(template.demo_url, '_blank')}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Demo
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold">
              Template Marketplace
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
              Discover, customize, and deploy pre-built applications, dashboards, and workflows
            </p>
            <div className="flex items-center justify-center gap-8 text-sm">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                <span>10,000+ Templates</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>50,000+ Users</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                <span>4.8 Average Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Templates */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-500" />
              Featured Templates
            </h2>
            <Button variant="outline">View All</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredTemplates.map((template) => (
              <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={template.preview_images[0]}
                    alt={template.name}
                    className="w-full h-48 object-cover"
                  />
                  <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">
                    <Crown className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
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
                  <h3 className="font-semibold text-lg mb-2">{template.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {template.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {renderStars(template.rating_average)}
                      <span className="text-sm text-gray-500 ml-1">
                        {template.rating_average} ({template.rating_count})
                      </span>
                    </div>
                    <Button size="sm" onClick={() => handleTemplateInstall(template)}>
                      {template.is_free ? 'Install' : 'Buy'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Trending Templates */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-red-500" />
              Trending This Week
            </h2>
            <Button variant="outline">View All</Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {trendingTemplates.map((template, index) => (
              <div
                key={template.id}
                className="relative bg-white rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleTemplateSelect(template)}
              >
                <div className="absolute top-2 left-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </div>
                <img
                  src={template.preview_images[0]}
                  alt={template.name}
                  className="w-full h-24 object-cover rounded mb-2"
                />
                <h4 className="font-medium text-sm line-clamp-1 mb-1">{template.name}</h4>
                <p className="text-xs text-gray-500 mb-2">
                  {template.download_count} downloads
                </p>
                {renderStars(template.rating_average)}
              </div>
            ))}
          </div>
        </section>

        {/* Main Search and Filters */}
        <section className="space-y-6">
          {/* Search Bar */}
          <Card>
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search templates by name, technology, category, or use case..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 text-lg h-12"
                />
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-2 mt-4">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={filters.category === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter('category', category.id)}
                    className="flex items-center gap-2"
                  >
                    <span>{category.icon}</span>
                    <span>{category.name}</span>
                    <Badge variant="secondary" className="ml-1">
                      {category.count}
                    </Badge>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Filters and Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                    <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </Button>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      {filteredTemplates.length} templates found
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={filters.sort_by}
                    onChange={(e) => updateFilter('sort_by', e.target.value)}
                    className="px-3 py-1 border rounded-md text-sm"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="newest">Newest</option>
                    <option value="rating">Highest Rated</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name A-Z</option>
                  </select>

                  <div className="flex border rounded-md">
                    <Button
                      variant={filters.view_mode === 'grid' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => updateFilter('view_mode', 'grid')}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant={filters.view_mode === 'list' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => updateFilter('view_mode', 'list')}
                    >
                      <List className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mt-6 pt-6 border-t grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Price Range</label>
                    <select
                      value={filters.price_range}
                      onChange={(e) => updateFilter('price_range', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="all">All Prices</option>
                      <option value="free">Free Only</option>
                      <option value="under-50">Under $50</option>
                      <option value="50-100">$50 - $100</option>
                      <option value="over-100">Over $100</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Minimum Rating</label>
                    <select
                      value={filters.rating_min}
                      onChange={(e) => updateFilter('rating_min', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="all">Any Rating</option>
                      <option value="4">4+ Stars</option>
                      <option value="4.5">4.5+ Stars</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">License</label>
                    <select
                      value={filters.license_type}
                      onChange={(e) => updateFilter('license_type', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="all">All Licenses</option>
                      <option value="MIT">MIT</option>
                      <option value="Apache 2.0">Apache 2.0</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Technology</label>
                    <select
                      value={filters.tech_stack[0] || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value && !filters.tech_stack.includes(value)) {
                          updateFilter('tech_stack', [...filters.tech_stack, value]);
                        }
                      }}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="">Select Tech</option>
                      {techStacks.map((tech) => (
                        <option key={tech} value={tech}>
                          {tech}
                        </option>
                      ))}
                    </select>
                    {filters.tech_stack.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {filters.tech_stack.map((tech) => (
                          <Badge
                            key={tech}
                            variant="secondary"
                            className="text-xs cursor-pointer"
                            onClick={() => updateFilter('tech_stack', filters.tech_stack.filter(t => t !== tech))}
                          >
                            {tech} ×
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Actions</label>
                    <Button variant="outline" size="sm" onClick={clearFilters} className="w-full">
                      Clear Filters
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Templates Grid/List */}
          {filteredTemplates.length > 0 ? (
            filters.view_mode === 'grid' ? renderGridView() : renderListView()
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No templates found
                </h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search criteria or browse our featured templates
                </p>
                <Button onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
};