import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search,
  Plus,
  Star,
  Download,
  Copy,
  Trash2,
  Eye,
  Filter,
  Grid,
  List,
  BookOpen,
  Clock,
  Users,
  Tag,
  Award,
  TrendingUp,
  RefreshCw,
  Settings
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_time_minutes?: number;
  rating: number;
  usage_count: number;
  created_by: string;
  creator_username: string;
  is_public: boolean;
  preview_steps: {
    id: string;
    name: string;
    step_type: string;
    approvers?: number;
  }[];
  features: string[];
  popularity_trend: 'up' | 'down' | 'stable';
}

interface TemplateFilters {
  category: string;
  difficulty: string;
  rating: string;
  sortBy: string;
  search: string;
}

interface TemplateLibraryProps {
  onUseTemplate?: (templateId: string) => void;
  onCreateFromTemplate?: (templateId: string) => void;
  className?: string;
}

export function TemplateLibrary({ 
  onUseTemplate, 
  onCreateFromTemplate, 
  className 
}: TemplateLibraryProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [filters, setFilters] = useState<TemplateFilters>({
    category: 'all',
    difficulty: 'all',
    rating: 'all',
    sortBy: 'popularity',
    search: ''
  });

  // Load templates on component mount
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    
    // Mock data - in real implementation, this would come from API
    const mockTemplates: Template[] = [
      {
        id: '1',
        name: 'Standard Purchase Approval',
        description: 'Complete approval process for purchase orders including manager and finance approval',
        category: 'Procurement',
        tags: ['purchase', 'finance', 'standard'],
        difficulty_level: 'beginner',
        estimated_time_minutes: 120,
        rating: 4.8,
        usage_count: 1247,
        created_by: '1',
        creator_username: 'admin',
        is_public: true,
        preview_steps: [
          { id: '1', name: 'Manager Approval', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'Finance Review', step_type: 'approval', approvers: 1 },
          { id: '3', name: 'Procurement Notification', step_type: 'notification' }
        ],
        features: ['Automatic escalation', 'Budget validation', 'Vendor integration'],
        popularity_trend: 'up'
      },
      {
        id: '2',
        name: 'Employee Onboarding',
        description: 'Comprehensive onboarding approval workflow for new employees',
        category: 'HR',
        tags: ['onboarding', 'hr', 'new-hire'],
        difficulty_level: 'intermediate',
        estimated_time_minutes: 240,
        rating: 4.6,
        usage_count: 892,
        created_by: '2',
        creator_username: 'hr_admin',
        is_public: true,
        preview_steps: [
          { id: '1', name: 'Department Head Review', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'HR Manager Approval', step_type: 'approval', approvers: 1 },
          { id: '3', name: 'IT Setup', step_type: 'notification' },
          { id: '4', name: 'Equipment Provision', step_type: 'notification' }
        ],
        features: ['Multi-department coordination', 'Automated task creation', 'Compliance tracking'],
        popularity_trend: 'up'
      },
      {
        id: '3',
        name: 'Budget Amendment',
        description: 'Approval workflow for budget changes and amendments',
        category: 'Finance',
        tags: ['budget', 'finance', 'amendment'],
        difficulty_level: 'advanced',
        estimated_time_minutes: 180,
        rating: 4.4,
        usage_count: 634,
        created_by: '3',
        creator_username: 'finance_lead',
        is_public: true,
        preview_steps: [
          { id: '1', name: 'Department Manager', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'Finance Director', step_type: 'approval', approvers: 1 },
          { id: '3', name: 'CFO Review', step_type: 'approval', approvers: 1 },
          { id: '4', name: 'Board Notification', step_type: 'notification' }
        ],
        features: ['Budget impact analysis', 'Multi-level approval', 'Audit trail'],
        popularity_trend: 'stable'
      },
      {
        id: '4',
        name: 'Contract Review',
        description: 'Legal and business review process for contracts and agreements',
        category: 'Legal',
        tags: ['contract', 'legal', 'review'],
        difficulty_level: 'intermediate',
        estimated_time_minutes: 360,
        rating: 4.7,
        usage_count: 445,
        created_by: '4',
        creator_username: 'legal_team',
        is_public: false,
        preview_steps: [
          { id: '1', name: 'Business Owner Review', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'Legal Review', step_type: 'approval', approvers: 1 },
          { id: '3', name: 'Risk Assessment', step_type: 'approval', approvers: 1 }
        ],
        features: ['Legal compliance check', 'Risk scoring', 'Version control'],
        popularity_trend: 'up'
      },
      {
        id: '5',
        name: 'Access Request',
        description: 'Quick approval process for system and application access requests',
        category: 'IT',
        tags: ['access', 'it', 'security'],
        difficulty_level: 'beginner',
        estimated_time_minutes: 60,
        rating: 4.5,
        usage_count: 2156,
        created_by: '5',
        creator_username: 'it_admin',
        is_public: true,
        preview_steps: [
          { id: '1', name: 'Manager Approval', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'IT Security Review', step_type: 'approval', approvers: 1 },
          { id: '3', name: 'System Provisioning', step_type: 'notification' }
        ],
        features: ['Auto-provisioning', 'Security validation', 'Audit logging'],
        popularity_trend: 'up'
      },
      {
        id: '6',
        name: 'Travel Authorization',
        description: 'Approval workflow for business travel requests and expenses',
        category: 'Travel',
        tags: ['travel', 'expense', 'business'],
        difficulty_level: 'beginner',
        estimated_time_minutes: 90,
        rating: 4.3,
        usage_count: 1789,
        created_by: '6',
        creator_username: 'travel_admin',
        is_public: true,
        preview_steps: [
          { id: '1', name: 'Manager Approval', step_type: 'approval', approvers: 1 },
          { id: '2', name: 'Expense Policy Check', step_type: 'condition' },
          { id: '3', name: 'Travel Booking', step_type: 'notification' }
        ],
        features: ['Policy validation', 'Cost calculation', 'Booking integration'],
        popularity_trend: 'stable'
      }
    ];

    setTimeout(() => {
      setTemplates(mockTemplates);
      setLoading(false);
    }, 500);
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(filters.search.toLowerCase()) ||
                         template.description.toLowerCase().includes(filters.search.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()));
    
    const matchesCategory = filters.category === 'all' || template.category === filters.category;
    const matchesDifficulty = filters.difficulty === 'all' || template.difficulty_level === filters.difficulty;
    const matchesRating = filters.rating === 'all' || 
                         (filters.rating === 'high' && template.rating >= 4.5) ||
                         (filters.rating === 'medium' && template.rating >= 4.0 && template.rating < 4.5) ||
                         (filters.rating === 'low' && template.rating < 4.0);

    return matchesSearch && matchesCategory && matchesDifficulty && matchesRating;
  });

  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    switch (filters.sortBy) {
      case 'popularity':
        return b.usage_count - a.usage_count;
      case 'rating':
        return b.rating - a.rating;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'newest':
        return b.usage_count - a.usage_count; // Using usage_count as proxy for recency
      default:
        return 0;
    }
  });

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'procurement': return '🛒';
      case 'hr': return '👥';
      case 'finance': return '💰';
      case 'legal': return '⚖️';
      case 'it': return '💻';
      case 'travel': return '✈️';
      default: return '📋';
    }
  };

  const handleUseTemplate = (templateId: string) => {
    onUseTemplate?.(templateId);
  };

  const handleCreateFromTemplate = (templateId: string) => {
    onCreateFromTemplate?.(templateId);
  };

  const handlePreviewTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={cn(
          "h-3 w-3",
          i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        )}
      />
    ));
  };

  const TemplateCard = ({ template }: { template: Template }) => (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">{getCategoryIcon(template.category)}</span>
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{template.category}</p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handlePreviewTemplate(template)}>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleUseTemplate(template.id)}>
                <Download className="h-4 w-4 mr-2" />
                Use Template
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateFromTemplate(template.id)}>
                <Copy className="h-4 w-4 mr-2" />
                Create from Template
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Star className="h-4 w-4 mr-2" />
                Add to Favorites
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {template.description}
        </p>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            {renderStars(template.rating)}
            <span className="text-sm text-muted-foreground ml-1">
              {template.rating} ({template.usage_count})
            </span>
          </div>
          
          {template.popularity_trend === 'up' && (
            <TrendingUp className="h-4 w-4 text-green-600" />
          )}
        </div>
        
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline" className={getDifficultyColor(template.difficulty_level)}>
            {template.difficulty_level}
          </Badge>
          {template.estimated_time_minutes && (
            <Badge variant="outline" className="text-blue-600">
              <Clock className="h-3 w-3 mr-1" />
              {template.estimated_time_minutes}m
            </Badge>
          )}
          <Badge variant="outline">
            <Users className="h-3 w-3 mr-1" />
            {template.preview_steps.length} steps
          </Badge>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            size="sm" 
            className="flex-1"
            onClick={() => handleUseTemplate(template.id)}
          >
            Use Template
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handlePreviewTemplate(template)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const TemplateListItem = ({ template }: { template: Template }) => (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-2xl">{getCategoryIcon(template.category)}</div>
            
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h4 className="font-medium">{template.name}</h4>
                <Badge variant="outline" className={getDifficultyColor(template.difficulty_level)}>
                  {template.difficulty_level}
                </Badge>
                {template.popularity_trend === 'up' && (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mt-1">
                {template.description}
              </p>
              
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-1">
                  {renderStars(template.rating)}
                  <span className="text-sm text-muted-foreground">
                    {template.rating} • {template.usage_count} uses
                  </span>
                </div>
                
                {template.estimated_time_minutes && (
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{template.estimated_time_minutes} minutes</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <BookOpen className="h-3 w-3" />
                  <span>{template.preview_steps.length} steps</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handlePreviewTemplate(template)}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button 
              size="sm"
              onClick={() => handleUseTemplate(template.id)}
            >
              Use Template
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Approval Templates</h2>
          <p className="text-muted-foreground">
            Pre-built approval workflows for common business processes
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search templates..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Procurement">Procurement</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Legal">Legal</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="Travel">Travel</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.difficulty} onValueChange={(value) => setFilters(prev => ({ ...prev, difficulty: value }))}>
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

              <Select value={filters.rating} onValueChange={(value) => setFilters(prev => ({ ...prev, rating: value }))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="high">4.5+ Stars</SelectItem>
                  <SelectItem value="medium">4.0-4.5 Stars</SelectItem>
                  <SelectItem value="low">Below 4.0 Stars</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popularity">Most Popular</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-1 border rounded-md p-1">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Templates */}
      {loading ? (
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading templates...</span>
        </div>
      ) : sortedTemplates.length === 0 ? (
        <Card>
          <CardContent className="text-center p-8">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No templates found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or create a new template
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className={cn(
          viewMode === 'grid' 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
            : "space-y-4"
        )}>
          {sortedTemplates.map(template => (
            viewMode === 'grid' ? (
              <TemplateCard key={template.id} template={template} />
            ) : (
              <TemplateListItem key={template.id} template={template} />
            )
          ))}
        </div>
      )}

      {/* Template Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <span>{selectedTemplate && getCategoryIcon(selectedTemplate.category)}</span>
              <span>{selectedTemplate?.name}</span>
            </DialogTitle>
            <DialogDescription>
              {selectedTemplate?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <Badge className={getDifficultyColor(selectedTemplate.difficulty_level)}>
                  {selectedTemplate.difficulty_level}
                </Badge>
                <Badge variant="outline">
                  {selectedTemplate.category}
                </Badge>
                {selectedTemplate.estimated_time_minutes && (
                  <Badge variant="outline">
                    <Clock className="h-3 w-3 mr-1" />
                    {selectedTemplate.estimated_time_minutes} minutes
                  </Badge>
                )}
                <div className="flex items-center space-x-1">
                  {renderStars(selectedTemplate.rating)}
                  <span className="text-sm text-muted-foreground ml-1">
                    {selectedTemplate.rating} ({selectedTemplate.usage_count} uses)
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Workflow Steps</h4>
                <div className="space-y-3">
                  {selectedTemplate.preview_steps.map((step, index) => (
                    <div key={step.id} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{step.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {step.step_type === 'approval' && `${step.approvers} approver${step.approvers !== 1 ? 's' : ''}`}
                          {step.step_type === 'notification' && 'Send notification'}
                          {step.step_type === 'condition' && 'Conditional logic'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.features.map((feature, index) => (
                    <Badge key={index} variant="secondary">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    handleUseTemplate(selectedTemplate.id);
                    setShowPreview(false);
                  }}
                >
                  Use This Template
                </Button>
                <Button variant="outline" onClick={() => setShowPreview(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Template Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Template</DialogTitle>
            <DialogDescription>
              Start from scratch or use an existing template as a base
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="template-name">Template Name</Label>
              <Input
                id="template-name"
                placeholder="Enter template name"
              />
            </div>
            
            <div>
              <Label htmlFor="template-description">Description</Label>
              <Textarea
                id="template-description"
                placeholder="Describe what this template is for"
                rows={3}
              />
            </div>
            
            <div>
              <Label htmlFor="template-category">Category</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="procurement">Procurement</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="legal">Legal</SelectItem>
                  <SelectItem value="it">IT</SelectItem>
                  <SelectItem value="travel">Travel</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex space-x-2">
              <Button className="flex-1">
                Start from Scratch
              </Button>
              <Button variant="outline" className="flex-1">
                Use Template as Base
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}