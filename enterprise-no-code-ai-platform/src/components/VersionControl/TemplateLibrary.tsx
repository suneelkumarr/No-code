import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Star, Download, Eye, Search, Filter, Library, Plus, Zap, Code, Database, Palette, Cpu } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  previewImages: string[];
  createdBy: string;
  createdByName: string;
  isPublic: boolean;
  isFeatured: boolean;
  downloadCount: number;
  rating: number;
  tags: string[];
  techStack: string[];
  complexity: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  dependencies: string[];
  features: string[];
}

interface TemplateLibraryProps {
  teamId: string;
  userId: string;
  onTemplateUsed?: () => void;
}

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  teamId,
  userId,
  onTemplateUsed
}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [complexityFilter, setComplexityFilter] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [instantiating, setInstantiating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state for creating new template
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    category: 'web-app',
    version: '1.0.0',
    isPublic: false,
    isFeatured: false,
    complexity: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    estimatedTime: '1-2 hours',
    tags: [] as string[],
    techStack: [] as string[],
    dependencies: [] as string[],
    features: [] as string[]
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data - replace with actual API
      setTemplates([
        {
          id: 'template-1',
          name: 'React Dashboard',
          description: 'Complete dashboard template with charts, tables, and authentication',
          category: 'web-app',
          version: '2.1.0',
          previewImages: ['/images/react-dashboard-1.jpg', '/images/react-dashboard-2.jpg'],
          createdBy: userId,
          createdByName: 'John Doe',
          isPublic: true,
          isFeatured: true,
          downloadCount: 1247,
          rating: 4.8,
          tags: ['react', 'dashboard', 'charts', 'authentication'],
          techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Chart.js'],
          complexity: 'intermediate',
          estimatedTime: '2-3 hours',
          dependencies: ['react', 'typescript', 'tailwindcss', 'chart.js'],
          features: [
            'Responsive design',
            'Authentication system',
            'Data visualization',
            'User management',
            'Dark/Light mode'
          ]
        },
        {
          id: 'template-2',
          name: 'E-commerce Platform',
          description: 'Full-featured e-commerce solution with shopping cart and payment integration',
          category: 'web-app',
          version: '1.5.2',
          previewImages: ['/images/ecommerce-1.jpg', '/images/ecommerce-2.jpg'],
          createdBy: 'user-2',
          createdByName: 'Jane Smith',
          isPublic: true,
          isFeatured: true,
          downloadCount: 892,
          rating: 4.6,
          tags: ['ecommerce', 'shopping', 'payment', 'products'],
          techStack: ['React', 'Node.js', 'MongoDB', 'Stripe'],
          complexity: 'advanced',
          estimatedTime: '4-6 hours',
          dependencies: ['react', 'express', 'mongodb', 'stripe'],
          features: [
            'Product catalog',
            'Shopping cart',
            'Payment processing',
            'Order management',
            'User reviews'
          ]
        },
        {
          id: 'template-3',
          name: 'Blog Template',
          description: 'Modern blog template with markdown support and SEO optimization',
          category: 'content',
          version: '1.0.0',
          previewImages: ['/images/blog-1.jpg'],
          createdBy: 'user-3',
          createdByName: 'Mike Johnson',
          isPublic: true,
          isFeatured: false,
          downloadCount: 654,
          rating: 4.3,
          tags: ['blog', 'markdown', 'seo', 'content'],
          techStack: ['React', 'Markdown', 'CSS', 'Next.js'],
          complexity: 'beginner',
          estimatedTime: '1-2 hours',
          dependencies: ['react', 'next', 'markdown-it'],
          features: [
            'Markdown support',
            'SEO optimization',
            'Responsive layout',
            'Search functionality',
            'Comment system'
          ]
        },
        {
          id: 'template-4',
          name: 'Mobile App UI',
          description: 'Beautiful mobile app UI kit with multiple screen templates',
          category: 'mobile',
          version: '1.2.1',
          previewImages: ['/images/mobile-ui-1.jpg', '/images/mobile-ui-2.jpg'],
          createdBy: 'user-4',
          createdByName: 'Sarah Wilson',
          isPublic: true,
          isFeatured: false,
          downloadCount: 423,
          rating: 4.5,
          tags: ['mobile', 'ui', 'kit', 'screens'],
          techStack: ['React Native', 'Expo', 'Styled Components'],
          complexity: 'intermediate',
          estimatedTime: '2-4 hours',
          dependencies: ['react-native', 'expo', 'styled-components'],
          features: [
            'Login screens',
            'Dashboard layouts',
            'Form components',
            'Navigation patterns',
            'Theme support'
          ]
        },
        {
          id: 'template-5',
          name: 'API Backend',
          description: 'RESTful API template with authentication and database integration',
          category: 'backend',
          version: '1.3.0',
          previewImages: ['/images/api-backend.jpg'],
          createdBy: 'user-5',
          createdByName: 'David Brown',
          isPublic: true,
          isFeatured: false,
          downloadCount: 567,
          rating: 4.7,
          tags: ['api', 'backend', 'authentication', 'database'],
          techStack: ['Node.js', 'Express', 'MongoDB', 'JWT'],
          complexity: 'intermediate',
          estimatedTime: '3-4 hours',
          dependencies: ['node', 'express', 'mongoose', 'jsonwebtoken'],
          features: [
            'CRUD operations',
            'JWT authentication',
            'Input validation',
            'Error handling',
            'API documentation'
          ]
        },
        {
          id: 'template-6',
          name: 'Data Analytics',
          description: 'Data visualization and analytics dashboard template',
          category: 'analytics',
          version: '1.1.0',
          previewImages: ['/images/analytics-1.jpg'],
          createdBy: userId,
          createdByName: 'John Doe',
          isPublic: true,
          isFeatured: false,
          downloadCount: 334,
          rating: 4.4,
          tags: ['analytics', 'charts', 'data', 'visualization'],
          techStack: ['Python', 'Django', 'Chart.js', 'PostgreSQL'],
          complexity: 'advanced',
          estimatedTime: '3-5 hours',
          dependencies: ['django', 'psycopg2', 'chart.js'],
          features: [
            'Interactive charts',
            'Data export',
            'Real-time updates',
            'Filter system',
            'Report generation'
          ]
        }
      ]);
    } catch (error) {
      setError('Failed to load templates');
      console.error('Load templates error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || template.category === categoryFilter;
    const matchesComplexity = complexityFilter === 'all' || template.complexity === complexityFilter;
    
    return matchesSearch && matchesCategory && matchesComplexity;
  });

  const handleInstantiateTemplate = async (template: Template) => {
    setInstantiating(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation:
      // await fetch('/api/version-control/templates/instantiate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     templateId: template.id,
      //     projectName: `${template.name} Project`,
      //     authorId: userId
      //   })
      // });

      if (onTemplateUsed) {
        onTemplateUsed();
      }

    } catch (error) {
      setError('Failed to instantiate template');
      console.error('Instantiate template error:', error);
    } finally {
      setInstantiating(false);
    }
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.name.trim()) {
      setError('Template name is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In a real implementation:
      // await fetch('/api/version-control/templates', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newTemplate)
      // });

      setCreateDialogOpen(false);
      setNewTemplate({
        name: '',
        description: '',
        category: 'web-app',
        version: '1.0.0',
        isPublic: false,
        isFeatured: false,
        complexity: 'beginner',
        estimatedTime: '1-2 hours',
        tags: [],
        techStack: [],
        dependencies: [],
        features: []
      });
      loadTemplates();

    } catch (error) {
      setError('Failed to create template');
      console.error('Create template error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'web-app':
        return <Code className="w-5 h-5" />;
      case 'mobile':
        return <Cpu className="w-5 h-5" />;
      case 'backend':
        return <Database className="w-5 h-5" />;
      case 'analytics':
        return <Database className="w-5 h-5" />;
      case 'content':
        return <Palette className="w-5 h-5" />;
      default:
        return <Library className="w-5 h-5" />;
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'web-app', label: 'Web Applications' },
    { value: 'mobile', label: 'Mobile Apps' },
    { value: 'backend', label: 'Backend Services' },
    { value: 'analytics', label: 'Analytics' },
    { value: 'content', label: 'Content Sites' }
  ];

  const complexities = [
    { value: 'all', label: 'All Levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Project Templates</h2>
          <p className="text-gray-600">Start new projects with proven templates</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
                <DialogDescription>
                  Create a new project template for your team
                </DialogDescription>
              </DialogHeader>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                <div>
                  <label className="text-sm font-medium">Template Name</label>
                  <Input
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                    placeholder="My Template"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <Select value={newTemplate.category} onValueChange={(value) => setNewTemplate({...newTemplate, category: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.slice(1).map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                    placeholder="Brief description of the template"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Complexity</label>
                  <Select value={newTemplate.complexity} onValueChange={(value: any) => setNewTemplate({...newTemplate, complexity: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Estimated Time</label>
                  <Input
                    value={newTemplate.estimatedTime}
                    onChange={(e) => setNewTemplate({...newTemplate, estimatedTime: e.target.value})}
                    placeholder="2-3 hours"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateTemplate} disabled={loading}>
                  {loading ? 'Creating...' : 'Create Template'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filter Templates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Complexity Filter */}
            <div>
              <label className="text-sm font-medium">Complexity</label>
              <Select value={complexityFilter} onValueChange={setComplexityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {complexities.map((complexity) => (
                    <SelectItem key={complexity.value} value={complexity.value}>
                      {complexity.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Results Count */}
            <div className="flex items-end">
              <p className="text-sm text-gray-600">
                {filteredTemplates.length} template{filteredTemplates.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Featured Templates */}
      {filteredTemplates.some(t => t.isFeatured) && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-600" />
            Featured Templates
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.filter(t => t.isFeatured).map((template) => (
              <Card key={template.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getCategoryIcon(template.category)}
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span>{template.rating}</span>
                    </div>
                    <span>{template.downloadCount} downloads</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {template.techStack.slice(0, 3).map((tech) => (
                      <Badge key={tech} variant="outline" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                    {template.techStack.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.techStack.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <Badge className={getComplexityColor(template.complexity)}>
                      {template.complexity}
                    </Badge>
                    <span className="text-xs text-gray-500">{template.estimatedTime}</span>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setPreviewDialogOpen(true);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleInstantiateTemplate(template)}
                      disabled={instantiating}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* All Templates */}
      <div>
        <h3 className="text-lg font-semibold mb-4">All Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  {getCategoryIcon(template.category)}
                  <span>{template.name}</span>
                </CardTitle>
                <CardDescription className="line-clamp-2">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>{template.rating}</span>
                  </div>
                  <span>{template.downloadCount} downloads</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {template.techStack.slice(0, 3).map((tech) => (
                    <Badge key={tech} variant="outline" className="text-xs">
                      {tech}
                    </Badge>
                  ))}
                  {template.techStack.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{template.techStack.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <Badge className={getComplexityColor(template.complexity)}>
                    {template.complexity}
                  </Badge>
                  <span className="text-xs text-gray-500">{template.estimatedTime}</span>
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedTemplate(template);
                      setPreviewDialogOpen(true);
                    }}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleInstantiateTemplate(template)}
                    disabled={instantiating}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Library className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg">No templates found</p>
            <p className="text-sm">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>

      {/* Template Preview Dialog */}
      {selectedTemplate && (
        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                {getCategoryIcon(selectedTemplate.category)}
                <span>{selectedTemplate.name}</span>
              </DialogTitle>
              <DialogDescription>
                {selectedTemplate.description}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Preview Images */}
              <div className="grid grid-cols-2 gap-4">
                {selectedTemplate.previewImages.map((image, index) => (
                  <div key={index} className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">Preview Image {index + 1}</span>
                  </div>
                ))}
              </div>

              {/* Template Details */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Features</h4>
                    <ul className="space-y-1">
                      {selectedTemplate.features.map((feature, index) => (
                        <li key={index} className="text-sm flex items-center">
                          <Zap className="w-3 h-3 mr-2 text-blue-600" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Tech Stack</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplate.techStack.map((tech) => (
                        <Badge key={tech} variant="outline">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Metadata</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Version:</span>
                        <span>{selectedTemplate.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Complexity:</span>
                        <Badge className={getComplexityColor(selectedTemplate.complexity)}>
                          {selectedTemplate.complexity}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Estimated Time:</span>
                        <span>{selectedTemplate.estimatedTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Downloads:</span>
                        <span>{selectedTemplate.downloadCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rating:</span>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span>{selectedTemplate.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplate.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    setPreviewDialogOpen(false);
                    handleInstantiateTemplate(selectedTemplate);
                  }}
                  disabled={instantiating}
                >
                  {instantiating ? 'Creating...' : 'Use This Template'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};