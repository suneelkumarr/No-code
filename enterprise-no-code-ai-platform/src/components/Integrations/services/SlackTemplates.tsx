import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import {
  MessageSquare,
  RefreshCw,
  Bell,
  FileText,
  Users,
  Zap,
  Clock,
  Star,
  AlertCircle,
  CheckCircle,
  Send,
  Upload,
  Download,
  Settings,
  Hash,
  AtSign,
  Volume2,
  VolumeX
} from 'lucide-react';

const SlackTemplates: React.FC = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const mockTemplates = [
    {
      id: 1,
      name: 'Team Notifications',
      description: 'Send automated notifications to your team channels',
      category: 'notifications',
      complexity: 'beginner',
      setupTime: 3,
      popularity: 98,
      isOfficial: true,
      features: [
        'Custom triggers',
        'Rich formatting',
        'Channel targeting',
        'User mentions'
      ],
      useCases: ['Team Communication', 'Status Updates', 'Alerts'],
      icon: MessageSquare,
      color: '#4A154B'
    },
    {
      id: 2,
      name: 'File Sharing Hub',
      description: 'Automatically share files and documents to Slack channels',
      category: 'files',
      complexity: 'intermediate',
      setupTime: 8,
      popularity: 87,
      isOfficial: true,
      features: [
        'Auto sharing',
        'File categorization',
        'Preview generation',
        'Access control'
      ],
      useCases: ['Document Sharing', 'Asset Management', 'Team Resources'],
      icon: Upload,
      color: '#36C5F0'
    },
    {
      id: 3,
      name: 'Bot Interactions',
      description: 'Create interactive Slack bots for enhanced team engagement',
      category: 'bots',
      complexity: 'advanced',
      setupTime: 20,
      popularity: 82,
      isOfficial: false,
      features: [
        'Interactive commands',
        'Custom responses',
        'Workflow automation',
        'User input handling'
      ],
      useCases: ['Team Productivity', 'Customer Service', 'Internal Tools'],
      icon: Users,
      color: '#2EB67D'
    },
    {
      id: 4,
      name: 'Alert Monitoring',
      description: 'Monitor systems and send alerts to dedicated channels',
      category: 'alerts',
      complexity: 'intermediate',
      setupTime: 12,
      popularity: 94,
      isOfficial: true,
      features: [
        'Multi-channel alerts',
        'Escalation rules',
        'Alert prioritization',
        'Response tracking'
      ],
      useCases: ['System Monitoring', 'Incident Management', 'DevOps'],
      icon: Bell,
      color: '#ECB22E'
    },
    {
      id: 5,
      name: 'Workflow Integration',
      description: 'Trigger Slack notifications based on workflow events',
      category: 'workflows',
      complexity: 'intermediate',
      setupTime: 15,
      popularity: 79,
      isOfficial: false,
      features: [
        'Event triggers',
        'Message formatting',
        'Thread management',
        'Reaction handling'
      ],
      useCases: ['Process Automation', 'Project Management', 'Approval Workflows'],
      icon: Zap,
      color: '#E01E5A'
    },
    {
      id: 6,
      name: 'Direct Message Automation',
      description: 'Send automated DMs for personal notifications and updates',
      category: 'dm',
      complexity: 'beginner',
      setupTime: 5,
      popularity: 76,
      isOfficial: true,
      features: [
        'Personal notifications',
        'Scheduled messages',
        'Status updates',
        'Reminder system'
      ],
      useCases: ['Personal Productivity', 'Reminders', 'Status Updates'],
      icon: Send,
      color: '#36C5F0'
    }
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setLoading(true);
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
        <RefreshCw className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Slack Integration Templates</CardTitle>
              <CardDescription className="text-lg">
                Enhance team communication and productivity with Slack integrations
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
              <MessageSquare className="h-5 w-5 text-purple-600" />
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
                <p className="text-2xl font-bold">4.9</p>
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
                <p className="text-2xl font-bold">9</p>
                <p className="text-sm text-gray-600">Avg Setup (min)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">2.1K</p>
                <p className="text-sm text-gray-600">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="files">File Sharing</TabsTrigger>
          <TabsTrigger value="bots">Bots</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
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
                          <CardDescription>Slack Integration</CardDescription>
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
                          <MessageSquare className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'notifications').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-purple-100"
                      >
                        <MessageSquare className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Slack Notifications</CardDescription>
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

        <TabsContent value="files" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'files').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-blue-100"
                      >
                        <Upload className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>File Sharing</CardDescription>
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

        <TabsContent value="bots" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'bots').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-green-100"
                      >
                        <Users className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Slack Bot</CardDescription>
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

        <TabsContent value="alerts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.filter(t => t.category === 'alerts').map((template) => {
              const IconComponent = template.icon;
              return (
                <Card key={template.id} className="group hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-yellow-100"
                      >
                        <Bell className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <CardDescription>Alert System</CardDescription>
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

export default SlackTemplates;