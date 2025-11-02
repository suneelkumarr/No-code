/**
 * Visualization Library Component
 * Custom visualization types and chart library management
 */

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  PieChart,
  LineChart,
  TrendingUp,
  Map,
  ScatterChart,
  Activity,
  Zap,
  Plus,
  Star,
  Download,
  Upload,
  Filter,
  Eye,
  Edit,
  Trash2,
  Search,
  Tag,
  Clock,
  User,
  Share
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../ui/dialog';
import { Textarea } from '../../../ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../../../ui/avatar';
import { Separator } from '../../../ui/separator';

import { BarChart } from './charts/BarChart';
import { LineChart as LineChartComponent } from './charts/LineChart';
import { PieChart as PieChartComponent } from './charts/PieChart';
import { KPICard } from './charts/KPICard';
import { GeographicChart } from './charts/GeographicChart';
import { HeatmapChart } from './charts/HeatmapChart';
import { ScatterChart as ScatterChartComponent } from './charts/ScatterChart';

interface VisualizationTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  preview: string;
  configuration: {
    chartType: string;
    colorScheme: string;
    dataFields: string[];
    aggregations: string[];
    filters: any[];
    styling: {
      backgroundColor: string;
      textColor: string;
      borderRadius: number;
      padding: number;
      fontSize: number;
    };
    interactions: {
      drillDown: boolean;
      hoverTooltips: boolean;
      clickActions: boolean;
      zoom: boolean;
    };
    animations: {
      enabled: boolean;
      duration: number;
      easing: string;
    };
  };
  tags: string[];
  isPublic: boolean;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  rating: number;
  downloads: number;
  likes: number;
}

interface ChartType {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  features: string[];
  complexity: 'beginner' | 'intermediate' | 'advanced';
  typicalUseCases: string[];
}

interface VisualizationLibraryProps {
  onSelectTemplate?: (template: VisualizationTemplate) => void;
  onCreateCustom?: () => void;
}

export const VisualizationLibrary: React.FC<VisualizationLibraryProps> = ({
  onSelectTemplate,
  onCreateCustom
}) => {
  const [templates, setTemplates] = useState<VisualizationTemplate[]>([]);
  const [chartTypes, setChartTypes] = useState<ChartType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [selectedTemplate, setSelectedTemplate] = useState<VisualizationTemplate | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadVisualizationData();
  }, []);

  const loadVisualizationData = async () => {
    try {
      setIsLoading(true);
      
      const [templatesResponse, chartTypesResponse] = await Promise.all([
        fetch('/api/visualizations/templates'),
        fetch('/api/visualizations/chart-types')
      ]);

      if (templatesResponse.ok) {
        const templatesData = await templatesResponse.json();
        setTemplates(templatesData.templates || []);
      }

      if (chartTypesResponse.ok) {
        const chartTypesData = await chartTypesResponse.json();
        setChartTypes(chartTypesData.chartTypes || []);
      }
    } catch (error) {
      console.error('Failed to load visualization data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLikeTemplate = async (templateId: string) => {
    try {
      await fetch(`/api/visualizations/templates/${templateId}/like`, {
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
      const response = await fetch(`/api/visualizations/templates/${templateId}/download`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `visualization-template.json`;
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

  const handleUseTemplate = (template: VisualizationTemplate) => {
    onSelectTemplate?.(template);
  };

  const categories = ['all', ...Array.from(new Set(templates.map(t => t.category)))];
  const filteredTemplates = templates
    .filter(template => {
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
      const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.usageCount - a.usageCount;
        case 'recent':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const getChartTypeIcon = (type: string) => {
    const iconMap: Record<string, React.ComponentType<any>> = {
      'bar': BarChart3,
      'line': LineChart,
      'pie': PieChart,
      'area': TrendingUp,
      'scatter': ScatterChart,
      'heatmap': Activity,
      'map': Map,
      'gauge': Zap,
      'kpi': Activity
    };
    
    return iconMap[type] || BarChart3;
  };

  const getComplexityColor = (complexity: ChartType['complexity']) => {
    switch (complexity) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="visualization-library space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Visualization Library</h1>
          <p className="text-gray-600 mt-1">
            Explore custom chart types and visualization templates
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCreateCustom}>
            <Plus className="h-4 w-4 mr-2" />
            Create Custom
          </Button>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Upload className="h-4 w-4 mr-2" />
                Import Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <ImportTemplateForm onClose={() => setShowCreateDialog(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Chart Types Overview */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Chart Types</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {chartTypes.map((chartType) => (
            <div key={chartType.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center space-x-3 mb-2">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${chartType.color}`}>
                  <chartType.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{chartType.name}</h3>
                  <Badge className={getComplexityColor(chartType.complexity)} variant="secondary">
                    {chartType.complexity}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{chartType.description}</p>
              <div className="space-y-1">
                {chartType.features.slice(0, 2).map((feature, index) => (
                  <p key={index} className="text-xs text-gray-500">• {feature}</p>
                ))}
                {chartType.features.length > 2 && (
                  <p className="text-xs text-gray-500">• +{chartType.features.length - 2} more features</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search visualizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="recent">Recently Updated</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="name">Name A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="my-templates">My Templates</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((template) => (
              <Card key={template.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  {/* Template Preview */}
                  <div className="aspect-video bg-gray-50 rounded-lg flex items-center justify-center border">
                    <div className="text-center">
                      {(() => {
                        const IconComponent = getChartTypeIcon(template.type);
                        return <IconComponent className="h-12 w-12 text-gray-400 mx-auto mb-2" />;
                      })()}
                      <p className="text-sm text-gray-500">{template.type} Chart</p>
                    </div>
                  </div>

                  {/* Template Info */}
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{template.name}</h3>
                      {template.isPublic && (
                        <Badge variant="secondary" className="text-xs">Public</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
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
                  </div>

                  {/* Template Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span>{template.rating.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Eye className="h-4 w-4" />
                        <span>{template.usageCount}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Download className="h-4 w-4" />
                        <span>{template.downloads}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Template Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {template.createdByName.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-gray-500">{template.createdByName}</span>
                    </div>
                    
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
                        onClick={() => handleDownloadTemplate(template.id)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUseTemplate(template)}
                      >
                        Use
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {filteredTemplates.length === 0 && (
            <Card className="p-12 text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search or create a custom visualization.
              </p>
              <Button onClick={onCreateCustom}>
                <Plus className="h-4 w-4 mr-2" />
                Create Custom Visualization
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="my-templates" className="space-y-6">
          <div className="text-center py-12">
            <User className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No custom templates yet</h3>
            <p className="text-gray-600 mb-4">
              Create your own visualization templates to reuse across reports.
            </p>
            <Button onClick={onCreateCustom}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Template
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="favorites" className="space-y-6">
          <div className="text-center py-12">
            <Star className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
            <p className="text-gray-600 mb-4">
              Star your favorite templates to find them quickly.
            </p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Template Detail Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">{selectedTemplate.name}</h2>
                <Button variant="ghost" onClick={() => setSelectedTemplate(null)}>
                  ×
                </Button>
              </div>
            </div>
            <div className="p-6">
              <Tabs defaultValue="preview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                  <TabsTrigger value="configuration">Configuration</TabsTrigger>
                  <TabsTrigger value="usage">Usage Guide</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                </TabsList>

                <TabsContent value="preview" className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Chart Preview</h4>
                      <div className="aspect-video bg-gray-50 rounded-lg flex items-center justify-center border">
                        <div className="text-center">
                          {(() => {
                            const IconComponent = getChartTypeIcon(selectedTemplate.type);
                            return <IconComponent className="h-16 w-16 text-gray-400 mx-auto mb-2" />;
                          })()}
                          <p className="text-gray-500">{selectedTemplate.name}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Details</h4>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Description</Label>
                          <p className="text-sm text-gray-600 mt-1">{selectedTemplate.description}</p>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Category</Label>
                          <p className="text-sm text-gray-600 mt-1">{selectedTemplate.category}</p>
                        </div>
                        
                        <div>
                          <Label className="text-sm font-medium text-gray-700">Created by</Label>
                          <div className="flex items-center space-x-2 mt-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                {selectedTemplate.createdByName.split(' ').map(n => n[0]).join('').toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm text-gray-600">{selectedTemplate.createdByName}</span>
                          </div>
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-gray-700">Stats</Label>
                          <div className="flex space-x-4 mt-1 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-yellow-500" />
                              <span>{selectedTemplate.rating.toFixed(1)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="h-4 w-4" />
                              <span>{selectedTemplate.usageCount}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Download className="h-4 w-4" />
                              <span>{selectedTemplate.downloads}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="configuration" className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Chart Configuration</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Chart Type</Label>
                        <p className="text-gray-600 mt-1">{selectedTemplate.configuration.chartType}</p>
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Color Scheme</Label>
                        <p className="text-gray-600 mt-1">{selectedTemplate.configuration.colorScheme}</p>
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Data Fields</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedTemplate.configuration.dataFields.map((field) => (
                            <Badge key={field} variant="outline" className="text-xs">{field}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium text-gray-700">Aggregations</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedTemplate.configuration.aggregations.map((agg) => (
                            <Badge key={agg} variant="outline" className="text-xs">{agg}</Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="usage" className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">How to Use</h4>
                    <div className="space-y-3 text-sm text-gray-600">
                      <p>1. Click "Use Template" to apply this visualization to your report</p>
                      <p>2. Connect your data source using the data fields shown in the configuration</p>
                      <p>3. Customize colors, styling, and interactions as needed</p>
                      <p>4. Save and share your report with others</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="reviews" className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">User Reviews</h4>
                    <div className="text-center py-8 text-gray-500">
                      <p>No reviews yet</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-end gap-3 mt-6">
                <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                  Close
                </Button>
                <Button onClick={() => handleUseTemplate(selectedTemplate)}>
                  Use Template
                </Button>
              </div>
            </div>
          </div>
        </div>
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
      
      // File input would be handled separately
      const fileInput = document.getElementById('template-file') as HTMLInputElement;
      if (fileInput?.files?.[0]) {
        formDataToSend.append('file', fileInput.files[0]);
      }

      const response = await fetch('/api/visualizations/templates/import', {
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
        <DialogTitle>Import Visualization Template</DialogTitle>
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
          <p className="text-xs text-gray-500 mt-1">
            Upload a JSON template file or ZIP containing template files
          </p>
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