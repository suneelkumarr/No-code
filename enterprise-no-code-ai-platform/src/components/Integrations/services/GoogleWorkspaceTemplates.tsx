import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import {
  FileSpreadsheet,
  Cloud,
  Mail,
  Calendar,
  Table,
  RefreshCw,
  BarChart3,
  Users,
  Zap,
  Clock,
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  FileText,
  MailPlus,
  CalendarPlus,
  Download,
  Upload,
  Database,
  Share2,
  Settings
} from 'lucide-react';

const GoogleWorkspaceTemplates: React.FC = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const mockTemplates = [
    {
      id: 1,
      name: 'Spreadsheet Data Sync',
      description: 'Automatically sync data between your database and Google Sheets',
      category: 'sheets',
      service: 'Google Sheets',
      complexity: 'beginner',
      setupTime: 5,
      popularity: 96,
      isOfficial: true,
      features: [
        'Real-time sync',
        'Bidirectional updates',
        'Formula preservation',
        'Data validation'
      ],
      useCases: ['Data Analysis', 'Reporting', 'Collaboration'],
      icon: FileSpreadsheet,
      color: '#34A853'
    },
    {
      id: 2,
      name: 'Drive File Backup',
      description: 'Automatically backup files to Google Drive with version control',
      category: 'drive',
      service: 'Google Drive',
      complexity: 'intermediate',
      setupTime: 12,
      popularity: 89,
      isOfficial: true,
      features: [
        'Scheduled backups',
        'Version control',
        'Incremental sync',
        'File encryption'
      ],
      useCases: ['File Backup', 'Version Control', 'Data Security'],
      icon: Cloud,
      color: '#4285F4'
    },
    {
      id: 3,
      name: 'Email Campaign Manager',
      description: 'Send targeted email campaigns using Gmail API integration',
      category: 'gmail',
      service: 'Gmail',
      complexity: 'intermediate',
      setupTime: 15,
      popularity: 84,
      isOfficial: false,
      features: [
        'Template management',
        'Contact segmentation',
        'Performance tracking',
        'A/B testing'
      ],
      useCases: ['Email Marketing', 'Customer Communication', 'Newsletters'],
      icon: Mail,
      color: '#EA4335'
    },
    {
      id: 4,
      name: 'Calendar Event Sync',
      description: 'Synchronize events between Google Calendar and external systems',
      category: 'calendar',
      service: 'Google Calendar',
      complexity: 'beginner',
      setupTime: 8,
      popularity: 91,
      isOfficial: true,
      features: [
        'Real-time sync',
        'Conflict detection',
        'Time zone handling',
        'Attendee management'
      ],
      useCases: ['Event Management', 'Team Scheduling', 'Appointment Booking'],
      icon: Calendar,
      color: '#FBBC04'
    },
    {
      id: 5,
      name: 'Dashboard Analytics',
      description: 'Create automated analytics dashboards from multiple Google services',
      category: 'analytics',
      service: 'Multiple Services',
      complexity: 'advanced',
      setupTime: 25,
      popularity: 78,
      isOfficial: true,
      features: [
        'Multi-source data',
        'Custom visualizations',
        'Scheduled reports',
        'Data aggregation'
      ],
      useCases: ['Business Intelligence', 'Performance Monitoring', 'Executive Reporting'],
      icon: BarChart3,
      color: '#9C27B0'
    },
    {
      id: 6,
      name: 'Document Collaboration',
      description: 'Automate document creation and collaboration workflows',
      category: 'docs',
      service: 'Google Docs',
      complexity: 'intermediate',
      setupTime: 10,
      popularity: 82,
      isOfficial: false,
      features: [
        'Template automation',
        'Approval workflows',
        'Comment management',
        'Version tracking'
      ],
      useCases: ['Document Management', 'Workflow Automation', 'Team Collaboration'],
      icon: FileText,
      color: '#673AB7'
    },
    {
      id: 7,
      name: 'Contact Synchronization',
      description: 'Sync contacts between Google Contacts and external CRMs',
      category: 'contacts',
      service: 'Google Contacts',
      complexity: 'beginner',
      setupTime: 7,
      popularity: 86,
      isOfficial: true,
      features: [
        'Contact sync',
        'Duplicate detection',
        'Data enrichment',
        'Group management'
      ],
      useCases: ['Contact Management', 'CRM Integration', 'Marketing Campaigns'],
      icon: Users,
      color: '#FF9800'
    },
    {
      id: 8,
      name: 'Slides Presentation Sync',
      description: 'Automate presentation creation and updates from data sources',
      category: 'slides',
      service: 'Google Slides',
      complexity: 'advanced',
      setupTime: 18,
      popularity: 73,
      isOfficial: false,
      features: [
        'Auto slide generation',
        'Data visualization',
        'Template management',
        'Content updates'
      ],
      useCases: ['Presentation Automation', 'Report Generation', 'Business Graphics'],
      icon: Table,
      color: '#F44336'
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
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">G</span>
            </div>
            <div>
              <CardTitle className="text-2xl">Google Workspace Integration Templates</CardTitle>
              <CardDescription className="text-lg">
                Boost productivity with Google Workspace integrations for Sheets, Drive, Gmail, and Calendar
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
              <FileSpreadsheet className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{templates.filter(t => t.category === 'sheets').length}</p>
                <p className="text-sm text-gray-600">Sheets Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Cloud className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{templates.filter(t => t.category === 'drive').length}</p>
                <p className="text-sm text-gray-600">Drive Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{templates.filter(t => t.category === 'gmail').length}</p>
                <p className="text-sm text-gray-600">Gmail Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">{templates.filter(t => t.category === 'calendar').length}</p>
                <p className="text-sm text-gray-600">Calendar Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <FileSpreadsheet className="h-4 w-4 text-green-600" />
          <span>Sheets</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Cloud className="h-4 w-4 text-blue-600" />
          <span>Drive</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Mail className="h-4 w-4 text-red-600" />
          <span>Gmail</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Calendar className="h-4 w-4 text-yellow-600" />
          <span>Calendar</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Users className="h-4 w-4 text-orange-600" />
          <span>Contacts</span>
        </Button>
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <FileText className="h-4 w-4 text-purple-600" />
          <span>Docs</span>
        </Button>
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="sheets">Sheets</TabsTrigger>
          <TabsTrigger value="drive">Drive</TabsTrigger>
          <TabsTrigger value="gmail">Gmail</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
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
                          <CardDescription>{template.service}</CardDescription>
                        </div>
                      </div>
                      <Badge variant={template.isOfficial ? "default" : "outline"}>
                        {template.isOfficial ? 'Official' : 'Community'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
                      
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
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="sheets" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'sheets').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-100"
                      >
                        <FileSpreadsheet className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Google Sheets Integration</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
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

        <TabsContent value="drive" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'drive').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100"
                      >
                        <Cloud className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Google Drive Integration</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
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

        <TabsContent value="gmail" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'gmail').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-100"
                      >
                        <Mail className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Gmail Integration</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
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

        <TabsContent value="calendar" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'calendar').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-yellow-100"
                      >
                        <Calendar className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Google Calendar Integration</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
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
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100"
                      >
                        <BarChart3 className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Analytics Dashboard</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">{template.description}</p>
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

export default GoogleWorkspaceTemplates;