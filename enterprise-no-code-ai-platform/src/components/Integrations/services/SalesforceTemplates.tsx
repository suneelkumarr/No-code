import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import {
  UserPlus,
  RefreshCw,
  BarChart3,
  Settings,
  Database,
  Zap,
  Clock,
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  FileText,
  Users,
  Target,
  Phone,
  Mail,
  Calendar
} from 'lucide-react';

const SalesforceTemplates: React.FC = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const mockTemplates = [
    {
      id: 1,
      name: 'Lead Synchronization',
      description: 'Automatically sync leads between Salesforce and your CRM system',
      category: 'sync',
      complexity: 'intermediate',
      setupTime: 15,
      popularity: 95,
      isOfficial: true,
      features: [
        'Real-time sync',
        'Bidirectional updates',
        'Field mapping',
        'Conflict resolution'
      ],
      useCases: ['Sales Operations', 'Lead Management', 'Data Integration'],
      icon: RefreshCw,
      color: '#1877F2'
    },
    {
      id: 2,
      name: 'Opportunity Tracking',
      description: 'Track and update opportunities automatically based on external events',
      category: 'automation',
      complexity: 'beginner',
      setupTime: 10,
      popularity: 88,
      isOfficial: true,
      features: [
        'Automatic updates',
        'Status tracking',
        'Revenue forecasting',
        'Alert notifications'
      ],
      useCases: ['Sales Pipeline', 'Revenue Management', 'Forecasting'],
      icon: TrendingUp,
      color: '#10B981'
    },
    {
      id: 3,
      name: 'Contact Management',
      description: 'Maintain up-to-date contact information across multiple systems',
      category: 'sync',
      complexity: 'beginner',
      setupTime: 8,
      popularity: 82,
      isOfficial: true,
      features: [
        'Contact validation',
        'Duplicate detection',
        'Profile enrichment',
        'Data cleaning'
      ],
      useCases: ['Contact Management', 'Data Quality', 'Lead Scoring'],
      icon: Users,
      color: '#8B5CF6'
    },
    {
      id: 4,
      name: 'Case Management',
      description: 'Automate case creation and routing based on predefined rules',
      category: 'automation',
      complexity: 'advanced',
      setupTime: 25,
      popularity: 75,
      isOfficial: false,
      features: [
        'Smart routing',
        'Escalation rules',
        'SLA tracking',
        'Team assignment'
      ],
      useCases: ['Customer Support', 'Issue Tracking', 'Service Management'],
      icon: FileText,
      color: '#F59E0B'
    },
    {
      id: 5,
      name: 'Account Analytics',
      description: 'Sync account data for advanced analytics and reporting',
      category: 'analytics',
      complexity: 'intermediate',
      setupTime: 12,
      popularity: 79,
      isOfficial: true,
      features: [
        'Data aggregation',
        'Historical tracking',
        'Custom metrics',
        'Export capabilities'
      ],
      useCases: ['Business Intelligence', 'Performance Analysis', 'Strategic Planning'],
      icon: BarChart3,
      color: '#EF4444'
    },
    {
      id: 6,
      name: 'Activity Logging',
      description: 'Automatically log customer interactions and activities',
      category: 'automation',
      complexity: 'beginner',
      setupTime: 5,
      popularity: 85,
      isOfficial: false,
      features: [
        'Auto logging',
        'Activity tracking',
        'Timeline updates',
        'Team visibility'
      ],
      useCases: ['Activity Tracking', 'Customer Engagement', 'Team Collaboration'],
      icon: Calendar,
      color: '#06B6D4'
    }
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setTemplates(mockTemplates);
      setLoading(false);
    }, 1000);
  };

  const getComplexityColor = (level: string) => {
    switch (level) {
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Salesforce Integration Templates</CardTitle>
              <CardDescription className="text-lg">
                Streamline your CRM operations with these pre-built Salesforce integrations
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{templates.length}</p>
                <p className="text-sm text-gray-600">Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">4.8</p>
                <p className="text-sm text-gray-600">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-sm text-gray-600">Avg Setup (min)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-sm text-gray-600">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="sync">Data Sync</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${template.color}20` }}
                        >
                          <IconComponent className="w-5 h-5" style={{ color: template.color }} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription>{template.description}</CardDescription>
                        </div>
                      </div>
                      <Badge variant={template.isOfficial ? "default" : "outline"}>
                        {template.isOfficial ? 'Official' : 'Community'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Features */}
                      <div>
                        <h4 className="text-sm font-medium mb-2">Features</h4>
                        <div className="flex flex-wrap gap-1">
                          {template.features.slice(0, 3).map((feature, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                          {template.features.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{template.features.length - 3}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-1">
                            <Star className="h-3 w-3 text-yellow-400" />
                            <span>{template.popularity}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-3 w-3" />
                            <span>{template.setupTime} min</span>
                          </div>
                        </div>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                      </div>

                      {/* Use Cases */}
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Use cases:</p>
                        <p className="text-xs text-gray-700">{template.useCases.join(', ')}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 pt-2 border-t">
                        <Button size="sm" className="flex-1">
                          <Settings className="h-3 w-3 mr-1" />
                          Configure
                        </Button>
                        <Button variant="outline" size="sm">
                          <FileText className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'sync').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${template.color}20` }}
                        >
                          <IconComponent className="w-5 h-5" style={{ color: template.color }} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription>{template.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-400" />
                          <span>{template.popularity}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{template.setupTime} min</span>
                        </div>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                      </div>
                      <Button size="sm" className="w-full">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'automation').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${template.color}20` }}
                        >
                          <IconComponent className="w-5 h-5" style={{ color: template.color }} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription>{template.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-400" />
                          <span>{template.popularity}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{template.setupTime} min</span>
                        </div>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                      </div>
                      <Button size="sm" className="w-full">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'analytics').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${template.color}20` }}
                        >
                          <IconComponent className="w-5 h-5" style={{ color: template.color }} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                          <CardDescription>{template.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-400" />
                          <span>{template.popularity}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{template.setupTime} min</span>
                        </div>
                        <Badge className={getComplexityColor(template.complexity)}>
                          {template.complexity}
                        </Badge>
                      </div>
                      <Button size="sm" className="w-full">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SalesforceTemplates;