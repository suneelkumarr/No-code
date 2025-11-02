import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Template, 
  Search, 
  Star, 
  Download, 
  Clock, 
  Users, 
  Database,
  BarChart3,
  Filter,
  Zap,
  FileText,
  Plus
} from 'lucide-react';
import { PipelineTemplate } from './types';
import { etlPipelineService } from '@/services/etlPipelineService';
import { useToast } from '@/hooks/use-toast';

interface PipelineTemplatesProps {
  teamId: string;
  onSelectTemplate: (template: PipelineTemplate) => void;
}

export function PipelineTemplates({ teamId, onSelectTemplate }: PipelineTemplatesProps) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState<PipelineTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');

  useEffect(() => {
    loadTemplates();
  }, [teamId]);

  const loadTemplates = async () => {
    try {
      const data = await etlPipelineService.getPipelineTemplates({
        teamId,
        isPublic: true
      });
      setTemplates(data);
    } catch (error) {
      console.error('Failed to load templates:', error);
      toast({
        title: "Error loading templates",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique categories
  const categories = Array.from(new Set(templates.map(t => t.category))).sort();

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchTerm === '' || 
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.metadata.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || template.metadata.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  // Get category icon
  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'data migration':
        return <Database className="h-4 w-4" />;
      case 'analytics':
        return <BarChart3 className="h-4 w-4" />;
      case 'data cleaning':
        return <Filter className="h-4 w-4" />;
      case 'real-time processing':
        return <Zap className="h-4 w-4" />;
      case 'reporting':
        return <FileText className="h-4 w-4" />;
      default:
        return <Template className="h-4 w-4" />;
    }
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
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

  // Get data volume color
  const getVolumeColor = (volume: string) => {
    switch (volume) {
      case 'small':
        return 'bg-blue-100 text-blue-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'large':
        return 'bg-purple-100 text-purple-800';
      case 'xlarge':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Format estimated duration
  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h ${remainingMinutes}m`;
    }
  };

  // Handle template selection
  const handleSelectTemplate = (template: PipelineTemplate) => {
    onSelectTemplate(template);
    toast({
      title: "Template applied",
      description: `Pipeline configuration loaded from "${template.name}"`,
    });
  };

  // Handle template preview
  const handlePreview = (template: PipelineTemplate) => {
    // This would show a detailed preview modal
    toast({
      title: "Preview",
      description: `Loading preview for "${template.name}"`,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-3">
        <h3 className="font-semibold text-sm mb-2">Pipeline Templates</h3>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
        
        {/* Filters */}
        <div className="space-y-2">
          <div>
            <p className="text-xs text-gray-600 mb-1">Category</p>
            <div className="flex flex-wrap gap-1">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                className="h-6 text-xs"
                onClick={() => setSelectedCategory('all')}
              >
                All
              </Button>
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  className="h-6 text-xs"
                  onClick={() => setSelectedCategory(category)}
                >
                  {getCategoryIcon(category)}
                  <span className="ml-1 truncate max-w-16">{category}</span>
                </Button>
              ))}
            </div>
          </div>
          
          <div>
            <p className="text-xs text-gray-600 mb-1">Difficulty</p>
            <div className="flex gap-1">
              {['all', 'beginner', 'intermediate', 'advanced'].map(difficulty => (
                <Button
                  key={difficulty}
                  variant={selectedDifficulty === difficulty ? 'default' : 'outline'}
                  size="sm"
                  className="h-6 text-xs"
                  onClick={() => setSelectedDifficulty(difficulty)}
                >
                  {difficulty === 'all' ? 'All' : difficulty}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="featured" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4 mx-2 mt-2">
            <TabsTrigger value="featured" className="text-xs">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </TabsTrigger>
            <TabsTrigger value="popular" className="text-xs">
              Popular
            </TabsTrigger>
            <TabsTrigger value="recent" className="text-xs">
              Recent
            </TabsTrigger>
            <TabsTrigger value="custom" className="text-xs">
              Custom
            </TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-auto">
            <TabsContent value="featured" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {filteredTemplates
                    .filter(t => t.isFeatured)
                    .map(template => (
                      <TemplateItem
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onPreview={() => handlePreview(template)}
                        getCategoryIcon={getCategoryIcon}
                        getDifficultyColor={getDifficultyColor}
                        getVolumeColor={getVolumeColor}
                        formatDuration={formatDuration}
                      />
                    ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="popular" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {filteredTemplates
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 20)
                    .map(template => (
                      <TemplateItem
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onPreview={() => handlePreview(template)}
                        getCategoryIcon={getCategoryIcon}
                        getDifficultyColor={getDifficultyColor}
                        getVolumeColor={getVolumeColor}
                        formatDuration={formatDuration}
                      />
                    ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="recent" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {filteredTemplates
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .slice(0, 20)
                    .map(template => (
                      <TemplateItem
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onPreview={() => handlePreview(template)}
                        getCategoryIcon={getCategoryIcon}
                        getDifficultyColor={getDifficultyColor}
                        getVolumeColor={getVolumeColor}
                        formatDuration={formatDuration}
                      />
                    ))}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="custom" className="p-2 mt-2">
              <ScrollArea className="h-full">
                <div className="space-y-2">
                  {filteredTemplates
                    .filter(t => t.teamId === teamId || t.isPublic)
                    .map(template => (
                      <TemplateItem
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onPreview={() => handlePreview(template)}
                        getCategoryIcon={getCategoryIcon}
                        getDifficultyColor={getDifficultyColor}
                        getVolumeColor={getVolumeColor}
                        formatDuration={formatDuration}
                      />
                    ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

// Template Item Component
interface TemplateItemProps {
  template: PipelineTemplate;
  onSelect: () => void;
  onPreview: () => void;
  getCategoryIcon: (category: string) => React.ReactNode;
  getDifficultyColor: (difficulty: string) => string;
  getVolumeColor: (volume: string) => string;
  formatDuration: (minutes: number) => string;
}

function TemplateItem({
  template,
  onSelect,
  onPreview,
  getCategoryIcon,
  getDifficultyColor,
  getVolumeColor,
  formatDuration
}: TemplateItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              {getCategoryIcon(template.category)}
              <h5 className="font-medium text-xs truncate">{template.name}</h5>
              {template.isFeatured && (
                <Star className="h-3 w-3 text-yellow-500 fill-current" />
              )}
            </div>
            
            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
              {template.description}
            </p>
            
            <div className="flex items-center space-x-2 mb-2">
              <Badge 
                variant="outline" 
                className={`text-xs ${getDifficultyColor(template.metadata.difficulty)}`}
              >
                {template.metadata.difficulty}
              </Badge>
              
              <Badge 
                variant="outline" 
                className={`text-xs ${getVolumeColor(template.metadata.dataVolume)}`}
              >
                {template.metadata.dataVolume}
              </Badge>
              
              <Badge variant="outline" className="text-xs">
                <Clock className="h-2 w-2 mr-1" />
                {formatDuration(template.metadata.estimatedDuration)}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <Users className="h-3 w-3" />
                <span>{template.usageCount} uses</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <Database className="h-3 w-3" />
                <span>{template.pipelineConfig.steps.length} steps</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tags */}
        {template.metadata.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {template.metadata.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {template.metadata.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{template.metadata.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Use Cases */}
        {isExpanded && template.metadata.useCases.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs font-medium text-gray-700 mb-1">Use Cases</p>
            <div className="text-xs text-gray-600">
              {template.metadata.useCases.join(', ')}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              className="h-5 text-xs"
              onClick={onSelect}
            >
              <Download className="h-2 w-2 mr-1" />
              Use Template
            </Button>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-5 text-xs"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? 'Less' : 'More'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 text-xs"
              onClick={onPreview}
            >
              Preview
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}