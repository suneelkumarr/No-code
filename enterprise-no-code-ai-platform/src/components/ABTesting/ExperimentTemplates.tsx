import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Library, 
  Search, 
  Star, 
  Download, 
  Copy, 
  Plus, 
  Filter,
  BookOpen,
  Zap,
  Target,
  TrendingUp,
  Users
} from 'lucide-react';
import { ABTestStore } from '../../stores/abTestStore';
import { ExperimentTemplate, ExperimentFormData } from '../../types/abTesting';

interface ExperimentTemplatesProps {
  onTemplateSelect: (template: ExperimentTemplate) => void;
  className?: string;
}

interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  templates: ExperimentTemplate[];
}

export const ExperimentTemplates: React.FC<ExperimentTemplatesProps> = ({
  onTemplateSelect,
  className = ''
}) => {
  const [templates, setTemplates] = useState<ExperimentTemplate[]>([]);
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const abTestStore = ABTestStore.getInstance();

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    organizeTemplatesByCategory();
  }, [templates, searchTerm, selectedCategory]);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      const result = await abTestStore.getExperimentTemplates();
      if (result.success && result.data) {
        setTemplates(result.data);
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const organizeTemplatesByCategory = () => {
    const categoryMap = new Map<string, TemplateCategory>();

    // Define categories with their icons
    const categoryDefinitions = [
      {
        id: 'conversion',
        name: 'Conversion Optimization',
        description: 'Templates for improving conversion rates',
        icon: <Target className="w-5 h-5" />
      },
      {
        id: 'engagement',
        name: 'User Engagement',
        description: 'Templates for increasing user engagement',
        icon: <Users className="w-5 h-5" />
      },
      {
        id: 'performance',
        name: 'Performance',
        description: 'Templates for performance improvements',
        icon: <Zap className="w-5 h-5" />
      },
      {
        id: 'ui_ux',
        name: 'UI/UX Design',
        description: 'Templates for interface and design tests',
        icon: <BookOpen className="w-5 h-5" />
      },
      {
        id: 'pricing',
        name: 'Pricing & Monetization',
        description: 'Templates for pricing and revenue experiments',
        icon: <TrendingUp className="w-5 h-5" />
      },
      {
        id: 'personalization',
        name: 'Personalization',
        description: 'Templates for personalized experiences',
        icon: <Star className="w-5 h-5" />
      }
    ];

    // Initialize categories
    categoryDefinitions.forEach(cat => {
      categoryMap.set(cat.id, {
        ...cat,
        templates: []
      });
    });

    // Add templates to categories
    let filteredTemplates = templates;
    
    if (searchTerm) {
      filteredTemplates = templates.filter(template =>
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filteredTemplates = filteredTemplates.filter(template =>
        template.category === selectedCategory
      );
    }

    filteredTemplates.forEach(template => {
      const category = categoryMap.get(template.category);
      if (category) {
        category.templates.push(template);
      }
    });

    // Convert to array and filter out empty categories if specific category is selected
    const categoriesArray = Array.from(categoryMap.values()).filter(cat =>
      selectedCategory === 'all' || cat.id === selectedCategory || cat.templates.length > 0
    );

    setCategories(categoriesArray);
  };

  const handleTemplateSelect = async (template: ExperimentTemplate) => {
    try {
      await abTestStore.incrementTemplateUsage(template.id);
      onTemplateSelect(template);
    } catch (error) {
      console.error('Failed to increment template usage:', error);
      onTemplateSelect(template);
    }
  };

  const getCategoryColor = (categoryId: string) => {
    const colors = {
      conversion: 'bg-green-100 text-green-800',
      engagement: 'bg-blue-100 text-blue-800',
      performance: 'bg-yellow-100 text-yellow-800',
      ui_ux: 'bg-purple-100 text-purple-800',
      pricing: 'bg-red-100 text-red-800',
      personalization: 'bg-pink-100 text-pink-800',
    };
    return colors[categoryId as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatExperimentType = (type: string) => {
    return type.replace('_', ' ').toUpperCase();
  };

  const getTemplateStats = (template: ExperimentTemplate) => {
    // Extract key statistics from template
    const stats = [];
    
    if (template.template.variants) {
      stats.push(`${template.template.variants.length} variants`);
    }
    
    if (template.template.significanceLevel) {
      stats.push(`α = ${template.template.significanceLevel}`);
    }
    
    if (template.template.minimumSampleSize) {
      stats.push(`≥ ${template.template.minimumSampleSize} users`);
    }

    return stats;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Library className="w-5 h-5" />
            Experiment Template Library
          </CardTitle>
          <CardDescription>
            Choose from proven experiment templates or create your own
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCategory(selectedCategory === 'all' ? 'conversion' : 'all')}
              >
                <Filter className="w-4 h-4 mr-2" />
                {selectedCategory === 'all' ? 'All Categories' : 'Show All'}
              </Button>
              <Button
                size="sm"
                onClick={() => setShowCreateForm(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </div>
          </div>

          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="conversion">Conversion</TabsTrigger>
              <TabsTrigger value="engagement">Engagement</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="ui_ux">UI/UX</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="personalization">Personal.</TabsTrigger>
            </TabsList>

            {categories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  {category.icon}
                  <div>
                    <h3 className="font-medium">{category.name}</h3>
                    <p className="text-sm text-gray-500">{category.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.templates.map((template) => (
                    <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-base">{template.name}</CardTitle>
                            <div className="flex items-center gap-2">
                              <Badge className={getCategoryColor(template.category)}>
                                {category.name}
                              </Badge>
                              <Badge variant="outline">
                                {formatExperimentType(template.experimentType)}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4" />
                            <span className="text-sm">{template.usageCount}</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CardDescription className="text-sm">
                          {template.description}
                        </CardDescription>

                        <div className="space-y-2">
                          <div className="text-sm font-medium">Configuration:</div>
                          <div className="flex flex-wrap gap-1">
                            {getTemplateStats(template).map((stat, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {stat}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="text-xs text-gray-500">
                            Used {template.usageCount} times
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => navigator.clipboard.writeText(template.id)}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleTemplateSelect(template)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Use Template
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {category.templates.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No templates found in this category</p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Featured Templates Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Featured Templates
          </CardTitle>
          <CardDescription>
            Most popular and effective experiment configurations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-green-500" />
                <h4 className="font-medium">CTA Optimization</h4>
              </div>
              <p className="text-sm text-gray-600">
                Test button colors, text, and positioning for maximum conversions
              </p>
              <div className="space-y-1 text-xs">
                <div>• 2-3 variants</div>
                <div>• Conversion rate focus</div>
                <div>• 95% confidence</div>
              </div>
              <Button size="sm" variant="outline" className="w-full">
                Use Template
              </Button>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                <h4 className="font-medium">Onboarding Flow</h4>
              </div>
              <p className="text-sm text-gray-600">
                Optimize user onboarding for better activation and retention
              </p>
              <div className="space-y-1 text-xs">
                <div>• Multi-step optimization</div>
                <div>• Activation metrics</div>
                <div>• 7-14 day duration</div>
              </div>
              <Button size="sm" variant="outline" className="w-full">
                Use Template
              </Button>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                <h4 className="font-medium">Page Load Speed</h4>
              </div>
              <p className="text-sm text-gray-600">
                Test performance optimizations and their impact on engagement
              </p>
              <div className="space-y-1 text-xs">
                <div>• Performance metrics</div>
                <div>• Bounce rate focus</div>
                <div>• Continuous monitoring</div>
              </div>
              <Button size="sm" variant="outline" className="w-full">
                Use Template
              </Button>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-500" />
                <h4 className="font-medium">Pricing Strategy</h4>
              </div>
              <p className="text-sm text-gray-600">
                Test different pricing models and their impact on revenue
              </p>
              <div className="space-y-1 text-xs">
                <div>• Revenue optimization</div>
                <div>• Conversion analysis</div>
                <div>• LTV calculation</div>
              </div>
              <Button size="sm" variant="outline" className="w-full">
                Use Template
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};