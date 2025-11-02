/**
 * Report Templates Component
 * Manage reusable report templates for quick creation
 */

import React, { useState, useEffect } from 'react';
import {
  Template,
  Plus,
  Search,
  Filter,
  Star,
  Download,
  Upload,
  Eye,
  Edit,
  Trash2,
  Copy,
  Share,
  Clock,
  User,
  Tag,
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Activity,
  Target,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../../../ui/avatar';
import { Textarea } from '../../../ui/textarea';
import { Separator } from '../../../ui/separator';
import { Progress } from '../../../ui/progress';

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  type: 'standard' | 'dashboard' | 'executive' | 'scheduled';
  preview: {
    thumbnail?: string;
    kpis: string[];
    charts: string[];
    tables: string[];
  };
  configuration: {
    dataSources: string[];
    queries: string[];
    visualizations: any[];
    filters: any[];
    schedule?: any;
    permissions: any;
    metadata: {
      tags: string[];
      complexity: 'beginner' | 'intermediate' | 'advanced';
      estimatedTime: number;
      requiredPermissions: string[];
    };
  };
  previewData: {
    sampleData: any[];
    sampleMetrics: Record<string, number>;
  };
  isPublic: boolean;
  isPremium: boolean;
  createdBy: string;
  createdByName: string;
  createdByAvatar?: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  rating: number;
  reviewCount: number;
  likes: number;
  downloads: number;
  tags: string[];
  industry?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedSetup: number; // minutes
  requirements: string[];
  includes: string[];
  authorInfo: {
    bio?: string;
    organization?: string;
    verified: boolean;
  };
  versions: TemplateVersion[];
}

interface TemplateVersion {
  id: string;
  version: number;
  changelog: string;
  createdAt: string;
  isActive: boolean;
}

interface TemplateFilter {
  category: string;
  industry: string;
  complexity: string;
  difficulty: string;
  type: string;
  isPublic: string;
}

interface ReportTemplatesProps {
  onSelectTemplate?: (template: ReportTemplate) => void;
  onCreateFromTemplate?: (templateId: string, customizations?: any) => void;
}

export const ReportTemplates: React.FC<ReportTemplatesProps> = ({
  onSelectTemplate,
  onCreateFromTemplate
}) => {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<ReportTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState<TemplateFilter>({
    category: 'all',
    industry: 'all',
    complexity: 'all',
    difficulty: 'all',
    type: 'all',
    isPublic: 'all'
  });
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchTerm, filters, activeTab, sortBy]);

  const loadTemplates = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/report-templates');
      
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates.filter(template => {
      // Search term filter
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      // Tab filter
      let matchesTab = true;
      if (activeTab === 'featured') {
        matchesTab = template.usageCount > 100 || template.rating > 4.0;
      } else if (activeTab === 'premium') {
        matchesTab = template.isPremium;
      } else if (activeTab === 'free') {
        matchesTab = !template.isPremium;
      } else if (activeTab === 'my-templates') {
        matchesTab = template.createdBy === 'current-user-id'; // Would be actual user ID
      }

      // Filter by criteria
      const matchesFilters = 
        (filters.category === 'all' || template.category === filters.category) &&
        (filters.industry === 'all' || template.industry === filters.industry) &&
        (filters.complexity === 'all' || template.configuration.metadata.complexity === filters.complexity) &&
        (filters.difficulty === 'all' || template.difficulty === filters.difficulty) &&
        (filters.type === 'all' || template.type === filters.type) &&
        (filters.isPublic === 'all' || 
         (filters.isPublic === 'public' && template.isPublic) ||
         (filters.isPublic === 'private' && !template.isPublic));

      return matchesSearch && matchesTab && matchesFilters;
    });

    // Sort templates
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.usageCount - a.usageCount;
        case 'rating':
          return b.rating - a.rating;
        case 'recent':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        case 'difficulty':
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        default:
          return 0;
      }
    });

    setFilteredTemplates(filtered);
  };

  const handleLikeTemplate = async (templateId: string) => {
    try {
      await fetch(`/api/report-templates/${templateId}/like`, {
        method: 'POST'
      });
      
      setTemplates(prev => prev.map(template => 
        template.id === templateId 
          ? { ...template, likes: template.likes + 1 }
          : template
      ));
    } catch (error) {
      console.error('Failed to like template:', error);
    }
  };

  const handleDownloadTemplate = async (templateId: string) => {
    try {
      const response = await fetch(`/api/report-templates/${templateId}/download`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `report-template-${templateId}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        // Update download count
        setTemplates(prev => prev.map(template => 
          template.id === templateId 
            ? { ...template, downloads: template.downloads + 1 }
            : template
        ));
      }
    } catch (error) {
      console.error('Failed to download template:', error);
    }
  };

  const handleUseTemplate = (template: ReportTemplate) => {
    onSelectTemplate?.(template);
    onCreateFromTemplate?.(template.id);
  };

  const handlePreviewTemplate = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    setShowPreviewDialog(true);
  };

  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, React.ComponentType<any>> = {
      'financial': DollarSign,
      'sales': TrendingUp,
      'marketing': Users,
      'operations': Activity,
      'hr': User,
      'executive': Target,
      'analytics': BarChart3,
      'general': FileText
    };
    
    return iconMap[category] || FileText;
  };

  const getDifficultyColor = (difficulty: ReportTemplate['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: 'beginner' | 'intermediate' | 'advanced') => {
    switch (complexity) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const categories = [...Array.from(new Set(templates.map(t => t.category)))];
  const industries = [...Array.from(new Set(templates.map(t => t.industry).filter(Boolean)))];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="report-templates space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Report Templates</h1>
          <p className="text-gray-600 mt-1">
            Start with professionally designed report templates
          </p>
        </div>
        
        <div className="flex gap-3">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" />
                Import Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <ImportTemplateForm onClose={() => setShowCreateDialog(false)} />
            </DialogContent>
          </Dialog>
          
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="dashboard">Dashboard</SelectItem>
              <SelectItem value="executive">Executive</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.complexity} onValueChange={(value) => setFilters(prev => ({ ...prev, complexity: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Complexity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="rating">Highest Rated</SelectItem>
              <SelectItem value="recent">Recently Updated</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
              <SelectItem value="difficulty">Difficulty</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Template Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {categories.map((category) => {
          const IconComponent = getCategoryIcon(category);
          const count = templates.filter(t => t.category === category).length;
          
          return (
            <Card 
              key={category} 
              className="p-4 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setFilters(prev => ({ ...prev, category }))}
            >
              <div className="text-center">
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <IconComponent className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-medium text-gray-900 capitalize">{category}</h3>
                <p className="text-sm text-gray-600">{count} templates</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Template Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="free">Free</TabsTrigger>
          <TabsTrigger value="premium">Premium</TabsTrigger>
          <TabsTrigger value="my-templates">My Templates</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  {/* Template Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        {React.createElement(getCategoryIcon(template.category), {
                          className: "h-6 w-6 text-gray-600"
                        })}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{template.name}</h3>
                        <p className="text-sm text-gray-500">{template.category}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      {template.isPremium && (
                        <Badge variant="secondary" className="text-xs">Premium</Badge>
                      )}
                      {template.isPublic ? (
                        <Badge variant="outline" className="text-xs">Public</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">Private</Badge>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>

                  {/* Template Preview Info */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium text-gray-900">{template.preview.kpis.length}</div>
                      <div className="text-gray-600">KPIs</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium text-gray-900">{template.preview.charts.length}</div>
                      <div className="text-gray-600">Charts</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <div className="font-medium text-gray-900">{template.preview.tables.length}</div>
                      <div className="text-gray-600">Tables</div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge className={getComplexityColor(template.configuration.metadata.complexity)} variant="secondary">
                        {template.configuration.metadata.complexity}
                      </Badge>
                      <Badge className={getDifficultyColor(template.difficulty)} variant="secondary">
                        {template.difficulty}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{template.estimatedSetup}min setup</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <BarChart3 className="h-3 w-3" />
                        <span>{template.usageCount} uses</span>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1">
                    {template.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {template.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{template.tags.length - 3}
                      </Badge>
                    )}
                  </div>

                  {/* Rating and Stats */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{template.rating.toFixed(1)}</span>
                        <span className="text-xs text-gray-500">({template.reviewCount})</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={template.createdByAvatar} />
                        <AvatarFallback className="text-xs">
                          {template.createdByName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-gray-600">{template.createdByName}</span>
                    </div>
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikeTemplate(template.id)}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handlePreviewTemplate(template)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadTemplate(template.id)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <Button
                      size="sm"
                      onClick={() => handleUseTemplate(template)}
                    >
                      Use Template
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="featured">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates
              .filter(t => t.usageCount > 100 || t.rating > 4.0)
              .map((template) => (
                <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                  {/* Similar structure as above but highlighted for featured templates */}
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                          {React.createElement(getCategoryIcon(template.category), {
                            className: "h-6 w-6 text-white"
                          })}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{template.name}</h3>
                          <Badge variant="secondary" className="text-xs bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                            <Star className="h-3 w-3 mr-1" />
                            Featured
                          </Badge>
                        </div>
                      </div>
                    </div>
                    {/* Rest of template card content */}
                    <Button
                      className="w-full"
                      onClick={() => handleUseTemplate(template)}
                    >
                      Use Featured Template
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="free">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates
              .filter(t => !t.isPremium)
              .map((template) => (
                <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900">{template.name}</h3>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <Button
                      onClick={() => handleUseTemplate(template)}
                      className="w-full"
                    >
                      Use Free Template
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="premium">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates
              .filter(t => t.isPremium)
              .map((template) => (
                <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      <Badge variant="secondary" className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                        Premium
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{template.rating.toFixed(1)}</span>
                      </div>
                      <Button variant="outline">
                        Subscribe to Use
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="my-templates">
          <div className="text-center py-12">
            <Template className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates created yet</h3>
            <p className="text-gray-600 mb-4">
              Create your own templates to reuse across your reports.
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create First Template
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="recent">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
              .slice(0, 12)
              .map((template) => (
                <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        Updated {new Date(template.updatedAt).toLocaleDateString()}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <Button
                      onClick={() => handleUseTemplate(template)}
                      className="w-full"
                    >
                      Use Template
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Template Preview Dialog */}
      {showPreviewDialog && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold">{selectedTemplate.name}</h2>
                  <p className="text-gray-600">{selectedTemplate.description}</p>
                </div>
                <Button variant="ghost" onClick={() => setShowPreviewDialog(false)}>
                  ×
                </Button>
              </div>
            </div>
            <div className="p-6">
              <TemplatePreview template={selectedTemplate} onUseTemplate={handleUseTemplate} />
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <Card className="p-12 text-center">
          <Template className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search criteria or create a custom template.
          </p>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Custom Template
          </Button>
        </Card>
      )}
    </div>
  );
};

// Import Template Form Component
interface ImportTemplateFormProps {
  onClose: () => void;
}

const ImportTemplateForm: React.FC<ImportTemplateFormProps> = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    tags: '',
    isPublic: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('tags', formData.tags);
      formDataToSend.append('isPublic', formData.isPublic.toString());
      
      const fileInput = document.getElementById('template-file') as HTMLInputElement;
      if (fileInput?.files?.[0]) {
        formDataToSend.append('file', fileInput.files[0]);
      }

      const response = await fetch('/api/report-templates/import', {
        method: 'POST',
        body: formDataToSend
      });

      if (response.ok) {
        onClose();
      }
    } catch (error) {
      console.error('Failed to import template:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Import Template</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div>
          <Label htmlFor="template-file">Template File</Label>
          <Input
            id="template-file"
            type="file"
            accept=".json,.zip"
            required
          />
        </div>

        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Enter template name"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Enter template description"
            rows={3}
          />
        </div>

        <div>
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="financial">Financial</SelectItem>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem value="hr">Human Resources</SelectItem>
              <SelectItem value="executive">Executive</SelectItem>
              <SelectItem value="analytics">Analytics</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            value={formData.tags}
            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
            placeholder="Enter tags separated by commas"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="isPublic"
            checked={formData.isPublic}
            onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
            className="rounded"
          />
          <Label htmlFor="isPublic">Make this template public</Label>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          Import Template
        </Button>
      </div>
    </form>
  );
};

// Template Preview Component
interface TemplatePreviewProps {
  template: ReportTemplate;
  onUseTemplate: (template: ReportTemplate) => void;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({ template, onUseTemplate }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Template Overview */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Template Overview</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Category:</span>
                  <p className="text-gray-600">{template.category}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Type:</span>
                  <p className="text-gray-600">{template.type}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Difficulty:</span>
                  <p className="text-gray-600 capitalize">{template.difficulty}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Setup Time:</span>
                  <p className="text-gray-600">{template.estimatedSetup} minutes</p>
                </div>
              </div>
              
              <div>
                <span className="font-medium text-gray-700">Description:</span>
                <p className="text-gray-600 mt-1">{template.description}</p>
              </div>
            </div>
          </div>

          {/* What's Included */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">What's Included</h3>
            <div className="space-y-2">
              {template.includes.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Requirements */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
            <div className="space-y-2">
              {template.requirements.map((requirement, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm text-gray-700">{requirement}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Template Stats */}
          <Card className="p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Template Stats</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Uses:</span>
                <span className="text-sm font-medium">{template.usageCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Rating:</span>
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium">{template.rating.toFixed(1)}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Reviews:</span>
                <span className="text-sm font-medium">{template.reviewCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Likes:</span>
                <span className="text-sm font-medium">{template.likes}</span>
              </div>
            </div>
          </Card>

          {/* Author Info */}
          <Card className="p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Author</h4>
            <div className="flex items-center space-x-3 mb-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={template.createdByAvatar} />
                <AvatarFallback>
                  {template.createdByName.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-gray-900">{template.createdByName}</p>
                {template.authorInfo.organization && (
                  <p className="text-sm text-gray-600">{template.authorInfo.organization}</p>
                )}
              </div>
            </div>
            {template.authorInfo.bio && (
              <p className="text-sm text-gray-600">{template.authorInfo.bio}</p>
            )}
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              className="w-full"
              onClick={() => onUseTemplate(template)}
            >
              Use This Template
            </Button>
            <Button variant="outline" className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Download Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};