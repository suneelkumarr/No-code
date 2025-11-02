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
  Tag,
  Zap,
  TrendingUp,
  Clock,
  CheckCircle,
  DollarSign,
  ArrowUpDown
} from 'lucide-react';

interface Template {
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
  download_count: number;
  view_count: number;
  rating_average: number;
  rating_count: number;
  is_featured: boolean;
  demo_url?: string;
}

interface TemplateLibraryProps {
  onTemplateSelect?: (template: Template) => void;
}

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({ onTemplateSelect }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  const categories = [
    { id: 'all', name: 'All Categories', count: 245 },
    { id: 'applications', name: 'Applications', count: 67 },
    { id: 'workflows', name: 'Workflows', count: 43 },
    { id: 'ui-kits', name: 'UI Kits', count: 89 },
    { id: 'datasets', name: 'Datasets', count: 34 },
    { id: 'dashboards', name: 'Dashboards', count: 56 },
    { id: 'apis', name: 'APIs', count: 28 },
    { id: 'ml', name: 'Machine Learning', count: 19 }
  ];

  const types = [
    { id: 'all', name: 'All Types' },
    { id: 'app', name: 'Applications' },
    { id: 'workflow', name: 'Workflows' },
    { id: 'ui_kit', name: 'UI Kits' },
    { id: 'dataset', name: 'Datasets' },
    { id: 'dashboard', name: 'Dashboards' },
    { id: 'api', name: 'APIs' },
    { id: 'model', name: 'ML Models' }
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, selectedCategory, selectedType, sortBy, showFreeOnly, minRating]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockTemplates: Template[] = [
        {
          id: '1',
          name: 'E-commerce Dashboard',
          slug: 'ecommerce-dashboard',
          description: 'Complete e-commerce analytics dashboard with sales metrics and inventory management',
          category: 'Dashboards',
          type: 'dashboard',
          tags: ['ecommerce', 'analytics', 'dashboard'],
          preview_images: ['/previews/ecommerce-dashboard.png'],
          author_name: 'DataViz Studio',
          tech_stack: ['React', 'TypeScript', 'Chart.js'],
          is_free: true,
          price: 0,
          currency: 'USD',
          download_count: 1247,
          view_count: 3891,
          rating_average: 4.8,
          rating_count: 89,
          is_featured: true,
          demo_url: '/demo/ecommerce-dashboard'
        },
        {
          id: '2',
          name: 'Modern E-commerce Template',
          slug: 'modern-ecommerce',
          description: 'Full-featured e-commerce application with payment integration',
          category: 'Applications',
          type: 'app',
          tags: ['ecommerce', 'shopping', 'payments'],
          preview_images: ['/previews/modern-ecommerce.png'],
          author_name: 'CommerceKit',
          tech_stack: ['React', 'Next.js', 'Stripe'],
          is_free: false,
          price: 49.99,
          currency: 'USD',
          download_count: 2156,
          view_count: 6789,
          rating_average: 4.9,
          rating_count: 234,
          is_featured: true,
          demo_url: '/demo/modern-ecommerce'
        },
        {
          id: '3',
          name: 'Customer Support Workflow',
          slug: 'customer-support-workflow',
          description: 'Automated customer support workflow with ticket routing and response templates',
          category: 'Workflows',
          type: 'workflow',
          tags: ['support', 'automation', 'tickets'],
          preview_images: ['/previews/support-workflow.png'],
          author_name: 'FlowCraft Pro',
          tech_stack: ['Node.js', 'Express', 'MongoDB'],
          is_free: true,
          price: 0,
          currency: 'USD',
          download_count: 892,
          view_count: 1456,
          rating_average: 4.6,
          rating_count: 67,
          is_featured: false,
          demo_url: '/demo/customer-support'
        }
      ];

      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Failed to load templates:', error);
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
        template.tech_stack.some(tech => tech.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(template =>
        template.category.toLowerCase() === selectedCategory
      );
    }

    // Type filter
    if (selectedType !== 'all') {
      filtered = filtered.filter(template => template.type === selectedType);
    }

    // Free only filter
    if (showFreeOnly) {
      filtered = filtered.filter(template => template.is_free);
    }

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(template => template.rating_average >= minRating);
    }

    // Sorting
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.download_count - a.download_count);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating_average - a.rating_average);
        break;
      case 'newest':
        filtered.sort((a, b) => b.view_count - a.view_count);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    setFilteredTemplates(filtered);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const handleInstallTemplate = async (template: Template) => {
    // Implement template installation logic
    console.log('Installing template:', template.name);
  };

  const handlePreviewTemplate = (template: Template) => {
    // Implement template preview logic
    if (template.demo_url) {
      window.open(template.demo_url, '_blank');
    }
    if (onTemplateSelect) {
      onTemplateSelect(template);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Template Library</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover and use pre-built templates for applications, workflows, UI components, and more
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search templates, technologies, or use cases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter Tabs */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full">
                {categories.map((category) => (
                  <TabsTrigger key={category.id} value={category.id} className="text-xs">
                    {category.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Additional Filters */}
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium">Filters:</span>
              </div>

              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                {types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 border rounded-md text-sm"
              >
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="name">Name A-Z</option>
              </select>

              <Button
                variant={showFreeOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowFreeOnly(!showFreeOnly)}
              >
                <DollarSign className="w-4 h-4 mr-1" />
                {showFreeOnly ? 'Showing Free Only' : 'Show Free Only'}
              </Button>

              <div className="flex items-center gap-2">
                <span className="text-sm">Min Rating:</span>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="px-3 py-1 border rounded-md text-sm"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4}>4+ Stars</option>
                  <option value={4.5}>4.5+ Stars</option>
                </select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count and Sort */}
      <div className="flex justify-between items-center">
        <p className="text-gray-600">
          Showing {filteredTemplates.length} of {templates.length} templates
        </p>
        <Button variant="outline" size="sm">
          <ArrowUpDown className="w-4 h-4 mr-2" />
          Sort Options
        </Button>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative">
              <img
                src={template.preview_images[0]}
                alt={template.name}
                className="w-full h-48 object-cover"
              />
              {template.is_featured && (
                <Badge className="absolute top-2 left-2 bg-yellow-500 text-white">
                  <Zap className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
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

            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-500 mt-1">
                    by {template.author_name}
                  </CardDescription>
                </div>
                <Button variant="ghost" size="sm">
                  <Heart className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="pt-0">
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {template.tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
                {template.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{template.tags.length - 3} more
                  </Badge>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  {renderStars(template.rating_average)}
                  <span className="ml-1">({template.rating_count})</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Download className="w-4 h-4" />
                    {template.download_count}
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {template.view_count}
                  </div>
                </div>
              </div>

              {/* Tech Stack */}
              <div className="text-xs text-gray-500 mb-4">
                <span className="font-medium">Tech: </span>
                {template.tech_stack.slice(0, 2).join(', ')}
                {template.tech_stack.length > 2 && ' +' + (template.tech_stack.length - 2)}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePreviewTemplate(template)}
                  className="flex-1"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleInstallTemplate(template)}
                  className="flex-1"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Install
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search criteria or browse our featured templates
          </p>
          <Button variant="outline">
            Browse Featured Templates
          </Button>
        </div>
      )}
    </div>
  );
};