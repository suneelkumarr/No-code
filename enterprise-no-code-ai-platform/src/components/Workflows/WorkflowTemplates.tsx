import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search, 
  Star, 
  Download, 
  Eye, 
  Clock, 
  Users, 
  Filter,
  Grid,
  List,
  Heart,
  TrendingUp,
  Zap,
  BarChart3
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_time_minutes?: number;
  preview_image_url?: string;
  usage_count: number;
  rating?: number;
  rating_count: number;
  created_by: string;
  creator_username: string;
  is_public: boolean;
  is_featured: boolean;
  version: number;
  workflow_config: any;
  nodes: any[];
  connections: any[];
}

export interface WorkflowTemplatesProps {
  onApplyTemplate: (template: WorkflowTemplate) => void;
  className?: string;
}

// Sample template data
const SAMPLE_TEMPLATES: WorkflowTemplate[] = [
  {
    id: '1',
    name: 'Email Automation Workflow',
    description: 'Automatically send welcome emails to new users and follow up based on their actions',
    category: 'Communication',
    subcategory: 'Email',
    tags: ['email', 'automation', 'welcome', 'onboarding'],
    difficulty_level: 'beginner',
    estimated_time_minutes: 15,
    usage_count: 1250,
    rating: 4.8,
    rating_count: 234,
    created_by: 'user1',
    creator_username: 'WorkflowBot',
    is_public: true,
    is_featured: true,
    version: 2,
    workflow_config: {},
    nodes: [],
    connections: []
  },
  {
    id: '2',
    name: 'Data Synchronization Pipeline',
    description: 'Sync data between different databases and APIs with error handling and logging',
    category: 'Data',
    subcategory: 'Sync',
    tags: ['database', 'api', 'sync', 'etl'],
    difficulty_level: 'intermediate',
    estimated_time_minutes: 30,
    usage_count: 890,
    rating: 4.6,
    rating_count: 156,
    created_by: 'user2',
    creator_username: 'DataMaster',
    is_public: true,
    is_featured: false,
    version: 1,
    workflow_config: {},
    nodes: [],
    connections: []
  },
  {
    id: '3',
    name: 'Social Media Content Publisher',
    description: 'Schedule and publish content across multiple social media platforms with content templates',
    category: 'Marketing',
    subcategory: 'Social Media',
    tags: ['social', 'content', 'schedule', 'multi-platform'],
    difficulty_level: 'beginner',
    estimated_time_minutes: 20,
    usage_count: 2100,
    rating: 4.9,
    rating_count: 445,
    created_by: 'user3',
    creator_username: 'MarketingPro',
    is_public: true,
    is_featured: true,
    version: 3,
    workflow_config: {},
    nodes: [],
    connections: []
  },
  {
    id: '4',
    name: 'Customer Support Ticket Router',
    description: 'Automatically categorize and route customer support tickets to appropriate teams',
    category: 'Support',
    subcategory: 'Ticketing',
    tags: ['support', 'tickets', 'routing', 'ai'],
    difficulty_level: 'advanced',
    estimated_time_minutes: 45,
    usage_count: 567,
    rating: 4.7,
    rating_count: 89,
    created_by: 'user4',
    creator_username: 'SupportAI',
    is_public: true,
    is_featured: false,
    version: 1,
    workflow_config: {},
    nodes: [],
    connections: []
  },
  {
    id: '5',
    name: 'Invoice Processing Workflow',
    description: 'Extract data from invoices, validate, and process payments automatically',
    category: 'Finance',
    subcategory: 'Accounting',
    tags: ['invoice', 'ocr', 'validation', 'payments'],
    difficulty_level: 'intermediate',
    estimated_time_minutes: 35,
    usage_count: 734,
    rating: 4.5,
    rating_count: 123,
    created_by: 'user5',
    creator_username: 'FinanceBot',
    is_public: true,
    is_featured: false,
    version: 2,
    workflow_config: {},
    nodes: [],
    connections: []
  },
  {
    id: '6',
    name: 'Lead Qualification System',
    description: 'Automatically qualify leads from forms and assign them to sales representatives',
    category: 'Sales',
    subcategory: 'Lead Management',
    tags: ['leads', 'qualification', 'sales', 'forms'],
    difficulty_level: 'intermediate',
    estimated_time_minutes: 25,
    usage_count: 1456,
    rating: 4.6,
    rating_count: 267,
    created_by: 'user6',
    creator_username: 'SalesFlow',
    is_public: true,
    is_featured: true,
    version: 1,
    workflow_config: {},
    nodes: [],
    connections: []
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Templates', icon: Grid },
  { id: 'Communication', label: 'Communication', icon: BarChart3 },
  { id: 'Data', label: 'Data', icon: BarChart3 },
  { id: 'Marketing', label: 'Marketing', icon: BarChart3 },
  { id: 'Support', label: 'Support', icon: BarChart3 },
  { id: 'Finance', label: 'Finance', icon: BarChart3 },
  { id: 'Sales', label: 'Sales', icon: BarChart3 }
];

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800'
};

export const WorkflowTemplates: React.FC<WorkflowTemplatesProps> = ({
  onApplyTemplate,
  className
}) => {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>(SAMPLE_TEMPLATES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('popularity');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Filter templates based on search and filters
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchQuery === '' || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || template.difficulty_level === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  // Sort templates
  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    switch (sortBy) {
      case 'popularity':
        return b.usage_count - a.usage_count;
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'newest':
        return b.version - a.version;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const handleFavoriteToggle = (templateId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(templateId)) {
      newFavorites.delete(templateId);
    } else {
      newFavorites.add(templateId);
    }
    setFavorites(newFavorites);
  };

  const renderTemplateCard = (template: WorkflowTemplate) => {
    const IconComponent = CATEGORIES.find(cat => cat.id === template.category)?.icon || BarChart3;
    
    return (
      <Card 
        key={template.id}
        className="cursor-pointer transition-all duration-200 hover:shadow-lg group"
        onClick={() => onApplyTemplate(template)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <IconComponent className="h-4 w-4 text-gray-500" />
                <Badge variant="outline" className="text-xs">
                  {template.category}
                </Badge>
                {template.is_featured && (
                  <Badge className="text-xs bg-yellow-100 text-yellow-800">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
              <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                {template.name}
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleFavoriteToggle(template.id);
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Heart 
                className={cn(
                  "h-4 w-4",
                  favorites.has(template.id) 
                    ? "fill-red-500 text-red-500" 
                    : "text-gray-400"
                )} 
              />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-600 line-clamp-2">
            {template.description}
          </p>
          
          <div className="flex items-center space-x-2">
            <Badge className={cn("text-xs", DIFFICULTY_COLORS[template.difficulty_level])}>
              {template.difficulty_level}
            </Badge>
            {template.estimated_time_minutes && (
              <div className="flex items-center text-xs text-gray-500">
                <Clock className="h-3 w-3 mr-1" />
                {template.estimated_time_minutes}m
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Users className="h-3 w-3 mr-1" />
                {template.usage_count}
              </div>
              {template.rating && (
                <div className="flex items-center">
                  <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                  {template.rating.toFixed(1)}
                </div>
              )}
            </div>
            <span>by {template.creator_username}</span>
          </div>
          
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map(tag => (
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
        </CardContent>
      </Card>
    );
  };

  const renderTemplateList = (template: WorkflowTemplate) => {
    return (
      <Card 
        key={template.id}
        className="cursor-pointer transition-all duration-200 hover:shadow-md"
        onClick={() => onApplyTemplate(template)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="font-semibold text-lg">{template.name}</h3>
                <Badge variant="outline">{template.category}</Badge>
                <Badge className={cn("text-xs", DIFFICULTY_COLORS[template.difficulty_level])}>
                  {template.difficulty_level}
                </Badge>
                {template.is_featured && (
                  <Badge className="text-xs bg-yellow-100 text-yellow-800">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2">{template.description}</p>
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span>by {template.creator_username}</span>
                <div className="flex items-center">
                  <Users className="h-3 w-3 mr-1" />
                  {template.usage_count} uses
                </div>
                {template.rating && (
                  <div className="flex items-center">
                    <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                    {template.rating.toFixed(1)}
                  </div>
                )}
                {template.estimated_time_minutes && (
                  <div className="flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {template.estimated_time_minutes}m
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFavoriteToggle(template.id);
                }}
              >
                <Heart 
                  className={cn(
                    "h-4 w-4",
                    favorites.has(template.id) 
                      ? "fill-red-500 text-red-500" 
                      : "text-gray-400"
                  )} 
                />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={cn("h-full flex flex-col", className)}>
      {/* Header */}
      <div className="p-4 border-b bg-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Workflow Templates</h2>
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(category => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popular</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {sortedTemplates.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or browse different categories
            </p>
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? "grid grid-cols-1 lg:grid-cols-2 gap-4"
              : "space-y-3"
          }>
            {sortedTemplates.map(template => 
              viewMode === 'grid' 
                ? renderTemplateCard(template)
                : renderTemplateList(template)
            )}
          </div>
        )}
      </div>

      {/* Featured Templates */}
      <div className="border-t bg-gray-50 p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Featured Templates</h3>
        <div className="flex space-x-2 overflow-x-auto">
          {templates.filter(t => t.is_featured).slice(0, 5).map(template => (
            <Button
              key={template.id}
              variant="outline"
              size="sm"
              onClick={() => onApplyTemplate(template)}
              className="flex-shrink-0"
            >
              <Star className="h-3 w-3 mr-1" />
              {template.name}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};