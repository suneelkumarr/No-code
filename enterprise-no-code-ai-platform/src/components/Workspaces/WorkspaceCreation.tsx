import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Building2,
  Users,
  FolderOpen,
  HardDrive,
  Globe,
  Lock,
  Shield,
  Zap,
  Settings,
  Check,
  ArrowRight,
  Sparkles,
  Database,
  Code,
  Palette
} from 'lucide-react';

interface WorkspaceCreationProps {
  onClose: () => void;
  onWorkspaceCreated: (workspace: any) => void;
}

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  template_type: string;
  is_featured: boolean;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_time: string;
  tags: string[];
  preview_images: string[];
  thumbnail_url?: string;
}

export const WorkspaceCreation: React.FC<WorkspaceCreationProps> = ({
  onClose,
  onWorkspaceCreated
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    description: '',
    workspace_type: 'standard',
    visibility: 'private'
  });

  const [settings, setSettings] = useState({
    max_members: 10,
    max_projects: 5,
    max_storage_gb: 10,
    allow_public_sharing: false,
    enable_collaboration: true,
    enable_analytics: true,
    enable_backups: true
  });

  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customizations, setCustomizations] = useState<Record<string, any>>({});

  // Mock templates data
  const templates: Template[] = [
    {
      id: '1',
      name: 'Data Science Workspace',
      description: 'Complete data science workspace with Jupyter notebooks, data visualization tools, and ML pipelines',
      category: 'Data Science',
      template_type: 'workspace',
      is_featured: true,
      difficulty_level: 'intermediate',
      estimated_time: '2-3 hours',
      tags: ['data-science', 'machine-learning', 'analytics', 'jupyter'],
      preview_images: []
    },
    {
      id: '2',
      name: 'AI Development Workspace',
      description: 'AI/ML development environment with model training, evaluation, and deployment tools',
      category: 'AI/ML',
      template_type: 'workspace',
      is_featured: true,
      difficulty_level: 'advanced',
      estimated_time: '4-6 hours',
      tags: ['ai', 'machine-learning', 'deep-learning', 'training'],
      preview_images: []
    },
    {
      id: '3',
      name: 'Business Analytics Workspace',
      description: 'Business intelligence and analytics workspace with dashboards and reporting tools',
      category: 'Business',
      template_type: 'workspace',
      is_featured: true,
      difficulty_level: 'beginner',
      estimated_time: '1-2 hours',
      tags: ['business', 'analytics', 'dashboard', 'reporting'],
      preview_images: []
    },
    {
      id: '4',
      name: 'Research Collaboration Workspace',
      description: 'Academic research workspace with literature management, data analysis, and paper writing tools',
      category: 'Research',
      template_type: 'workspace',
      is_featured: false,
      difficulty_level: 'intermediate',
      estimated_time: '3-4 hours',
      tags: ['research', 'academic', 'collaboration', 'literature'],
      preview_images: []
    },
    {
      id: '5',
      name: 'Startup MVP Workspace',
      description: 'Fast-paced startup workspace for building MVPs and validating ideas quickly',
      category: 'Startup',
      template_type: 'workspace',
      is_featured: false,
      difficulty_level: 'beginner',
      estimated_time: '1-2 hours',
      tags: ['startup', 'mvp', 'prototype', 'validation'],
      preview_images: []
    },
    {
      id: '6',
      name: 'Custom Workspace',
      description: 'Start from scratch with a blank workspace',
      category: 'General',
      template_type: 'workspace',
      is_featured: false,
      difficulty_level: 'beginner',
      estimated_time: '30 minutes',
      tags: ['custom', 'blank', 'flexible'],
      preview_images: []
    }
  ];

  const getTemplateIcon = (category: string) => {
    switch (category) {
      case 'Data Science': return <Database className="h-5 w-5" />;
      case 'AI/ML': return <Zap className="h-5 w-5" />;
      case 'Business': return <BarChart className="h-5 w-5" />;
      case 'Research': return <FileText className="h-5 w-5" />;
      case 'Startup': return <Rocket className="h-5 w-5" />;
      default: return <Code className="h-5 w-5" />;
    }
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleBasicInfoChange = (field: string, value: string) => {
    setBasicInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleSettingsChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleCreate = async () => {
    setLoading(true);
    try {
      // Create workspace API call
      const workspace = {
        id: Math.random().toString(36).substr(2, 9),
        name: basicInfo.name,
        description: basicInfo.description,
        slug: basicInfo.name.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/\s+/g, '-'),
        status: 'active',
        visibility: basicInfo.visibility,
        workspace_type: basicInfo.workspace_type,
        settings: settings,
        tags: [],
        max_members: settings.max_members,
        max_projects: settings.max_projects,
        max_storage_gb: settings.max_storage_gb,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      onWorkspaceCreated(workspace);
    } catch (error) {
      console.error('Error creating workspace:', error);
    } finally {
      setLoading(false);
    }
  };

  const isStepValid = (step: number) => {
    switch (step) {
      case 1:
        return basicInfo.name.trim().length > 0 && basicInfo.workspace_type && basicInfo.visibility;
      case 2:
        return true; // Template selection is optional
      case 3:
        return true; // Settings are optional
      case 4:
        return true; // Review step
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="name">Workspace Name *</Label>
              <Input
                id="name"
                placeholder="Enter workspace name"
                value={basicInfo.name}
                onChange={(e) => handleBasicInfoChange('name', e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your workspace purpose and goals"
                value={basicInfo.description}
                onChange={(e) => handleBasicInfoChange('description', e.target.value)}
                className="mt-1"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Workspace Type *</Label>
                <Select value={basicInfo.workspace_type} onValueChange={(value) => handleBasicInfoChange('workspace_type', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Standard</div>
                          <div className="text-xs text-gray-500">Basic collaboration features</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="enterprise">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Enterprise</div>
                          <div className="text-xs text-gray-500">Advanced security and admin controls</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="sandbox">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Sandbox</div>
                          <div className="text-xs text-gray-500">Experimental workspace with testing tools</div>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Visibility *</Label>
                <Select value={basicInfo.visibility} onValueChange={(value) => handleBasicInfoChange('visibility', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Private</div>
                          <div className="text-xs text-gray-500">Only invited members can access</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="team">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Team</div>
                          <div className="text-xs text-gray-500">Visible to team members only</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="organization">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Organization</div>
                          <div className="text-xs text-gray-500">Visible to organization members</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="public">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <div>
                          <div className="font-medium">Public</div>
                          <div className="text-xs text-gray-500">Anyone can discover and request access</div>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">Choose a Template</h3>
              <p className="text-sm text-gray-600">
                Start with a pre-configured workspace or create from scratch
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all ${
                    selectedTemplate === template.id 
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getTemplateIcon(template.category)}
                        <CardTitle className="text-base">{template.name}</CardTitle>
                      </div>
                      {selectedTemplate === template.id && (
                        <Check className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                    <CardDescription className="text-sm">
                      {template.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <Badge className={getDifficultyColor(template.difficulty_level)} variant="secondary">
                        {template.difficulty_level}
                      </Badge>
                      <Badge variant="outline">
                        {template.estimated_time}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {template.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {template.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.tags.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {selectedTemplate && selectedTemplate !== '6' && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Template Preview</h4>
                <p className="text-sm text-gray-600 mb-3">
                  This template includes pre-configured projects, tools, and collaboration settings.
                </p>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>• Pre-built project templates</span>
                  <span>• Configured development tools</span>
                  <span>• Collaboration workflows</span>
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">Workspace Settings</h3>
              <p className="text-sm text-gray-600">
                Configure limits and features for your workspace
              </p>
            </div>

            <div className="space-y-6">
              {/* Limits */}
              <div className="space-y-4">
                <h4 className="font-medium">Resource Limits</h4>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Max Members</Label>
                    <Select 
                      value={settings.max_members.toString()} 
                      onValueChange={(value) => handleSettingsChange('max_members', parseInt(value))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 members</SelectItem>
                        <SelectItem value="10">10 members</SelectItem>
                        <SelectItem value="25">25 members</SelectItem>
                        <SelectItem value="50">50 members</SelectItem>
                        <SelectItem value="100">100 members</SelectItem>
                        <SelectItem value="unlimited">Unlimited</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Max Projects</Label>
                    <Select 
                      value={settings.max_projects.toString()} 
                      onValueChange={(value) => handleSettingsChange('max_projects', parseInt(value))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3">3 projects</SelectItem>
                        <SelectItem value="5">5 projects</SelectItem>
                        <SelectItem value="10">10 projects</SelectItem>
                        <SelectItem value="25">25 projects</SelectItem>
                        <SelectItem value="50">50 projects</SelectItem>
                        <SelectItem value="unlimited">Unlimited</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Storage (GB)</Label>
                    <Select 
                      value={settings.max_storage_gb.toString()} 
                      onValueChange={(value) => handleSettingsChange('max_storage_gb', parseInt(value))}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 GB</SelectItem>
                        <SelectItem value="10">10 GB</SelectItem>
                        <SelectItem value="25">25 GB</SelectItem>
                        <SelectItem value="50">50 GB</SelectItem>
                        <SelectItem value="100">100 GB</SelectItem>
                        <SelectItem value="500">500 GB</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-4">
                <h4 className="font-medium">Features</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Enable Collaboration</Label>
                      <p className="text-xs text-gray-500">Allow real-time collaboration features</p>
                    </div>
                    <Switch
                      checked={settings.enable_collaboration}
                      onCheckedChange={(checked) => handleSettingsChange('enable_collaboration', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Enable Analytics</Label>
                      <p className="text-xs text-gray-500">Track workspace usage and performance</p>
                    </div>
                    <Switch
                      checked={settings.enable_analytics}
                      onCheckedChange={(checked) => handleSettingsChange('enable_analytics', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Enable Backups</Label>
                      <p className="text-xs text-gray-500">Automatic workspace backup and recovery</p>
                    </div>
                    <Switch
                      checked={settings.enable_backups}
                      onCheckedChange={(checked) => handleSettingsChange('enable_backups', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Allow Public Sharing</Label>
                      <p className="text-xs text-gray-500">Share workspace resources publicly</p>
                    </div>
                    <Switch
                      checked={settings.allow_public_sharing}
                      onCheckedChange={(checked) => handleSettingsChange('allow_public_sharing', checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">Review & Create</h3>
              <p className="text-sm text-gray-600">
                Review your workspace configuration before creating
              </p>
            </div>

            <div className="space-y-6">
              {/* Basic Info Review */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Name:</span>
                    <span className="text-sm font-medium">{basicInfo.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Description:</span>
                    <span className="text-sm font-medium">{basicInfo.description || 'No description'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Type:</span>
                    <Badge className="text-xs">{basicInfo.workspace_type}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Visibility:</span>
                    <Badge className="text-xs">{basicInfo.visibility}</Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Template Review */}
              {selectedTemplate && selectedTemplate !== '6' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Selected Template:</span>
                      <span className="text-sm font-medium">
                        {templates.find(t => t.id === selectedTemplate)?.name}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Settings Review */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Max Members:</span>
                    <span className="text-sm font-medium">{settings.max_members === 'unlimited' ? 'Unlimited' : settings.max_members}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Max Projects:</span>
                    <span className="text-sm font-medium">{settings.max_projects === 'unlimited' ? 'Unlimited' : settings.max_projects}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Storage:</span>
                    <span className="text-sm font-medium">{settings.max_storage_gb === 'unlimited' ? 'Unlimited' : `${settings.max_storage_gb}GB`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Features:</span>
                    <div className="flex gap-1">
                      {settings.enable_collaboration && <Badge variant="outline" className="text-xs">Collaboration</Badge>}
                      {settings.enable_analytics && <Badge variant="outline" className="text-xs">Analytics</Badge>}
                      {settings.enable_backups && <Badge variant="outline" className="text-xs">Backups</Badge>}
                      {settings.allow_public_sharing && <Badge variant="outline" className="text-xs">Public Sharing</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const progress = (currentStep / 4) * 100;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Workspace</DialogTitle>
          <DialogDescription>
            Set up a new workspace for your team collaboration
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Step {currentStep} of 4</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Navigation */}
        <Tabs value={currentStep.toString()} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="1" className="text-xs">Basic Info</TabsTrigger>
            <TabsTrigger value="2" className="text-xs">Template</TabsTrigger>
            <TabsTrigger value="3" className="text-xs">Settings</TabsTrigger>
            <TabsTrigger value="4" className="text-xs">Review</TabsTrigger>
          </TabsList>
          
          <div className="mt-6">
            {renderStepContent()}
          </div>
        </Tabs>

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            
            {currentStep < 4 ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid(currentStep)}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleCreate}
                disabled={loading || !isStepValid(currentStep)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Create Workspace
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Missing imports
const BarChart = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

const FileText = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

const Rocket = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);