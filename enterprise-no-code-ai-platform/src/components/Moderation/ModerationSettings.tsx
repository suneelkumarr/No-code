import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, 
  Shield, 
  Users, 
  Bell,
  Workflow,
  FileText,
  Bot,
  Scale,
  Clock,
  Target,
  Zap,
  Save,
  Plus,
  Edit,
  Trash2,
  Eye,
  AlertCircle
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ModerationRule {
  id: string;
  name: string;
  description: string;
  rule_type: string;
  content_type_filter: string[];
  severity_mapping: any;
  action_config: any;
  confidence_threshold: number;
  enabled: boolean;
}

interface Moderator {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  role: 'admin' | 'senior_reviewer' | 'reviewer' | 'intern';
  specializations: string[];
  is_active: boolean;
  max_daily_reviews: number;
  current_daily_reviews: number;
}

interface NotificationSetting {
  id: string;
  name: string;
  notification_type: string;
  channel: string;
  template_content: string;
  enabled: boolean;
  variables: string[];
}

interface WorkflowRule {
  id: string;
  name: string;
  description: string;
  trigger_conditions: any;
  workflow_steps: any[];
  escalation_rules: any;
  auto_execution: boolean;
  enabled: boolean;
}

export function ModerationSettings() {
  const [moderationRules, setModerationRules] = useState<ModerationRule[]>([]);
  const [moderators, setModerators] = useState<Moderator[]>([]);
  const [notifications, setNotifications] = useState<NotificationSetting[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('rules');

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      // In a real implementation, this would call the API
      const mockRules: ModerationRule[] = [
        {
          id: '1',
          name: 'Profanity Filter',
          description: 'Automatically detects and filters profane language',
          rule_type: 'profanity',
          content_type_filter: ['all'],
          severity_mapping: { '0.9': 'critical', '0.7': 'high', '0.5': 'medium' },
          action_config: { 'auto_reject_threshold': 0.9, 'flag_threshold': 0.7 },
          confidence_threshold: 0.7,
          enabled: true
        },
        {
          id: '2',
          name: 'Spam Detection',
          description: 'Identifies spam and promotional content',
          rule_type: 'spam',
          content_type_filter: ['article', 'comment'],
          severity_mapping: { '0.8': 'high', '0.6': 'medium', '0.4': 'low' },
          action_config: { 'auto_reject_threshold': 0.8, 'flag_threshold': 0.6 },
          confidence_threshold: 0.6,
          enabled: true
        },
        {
          id: '3',
          name: 'Harassment Detection',
          description: 'Detects harassing and bullying behavior',
          rule_type: 'harassment',
          content_type_filter: ['all'],
          severity_mapping: { '0.8': 'critical', '0.6': 'high', '0.4': 'medium' },
          action_config: { 'auto_reject_threshold': 0.8, 'escalate_threshold': 0.6 },
          confidence_threshold: 0.6,
          enabled: true
        },
        {
          id: '4',
          name: 'Hate Speech Filter',
          description: 'Blocks hate speech and discriminatory content',
          rule_type: 'hate_speech',
          content_type_filter: ['all'],
          severity_mapping: { '0.7': 'critical', '0.5': 'high' },
          action_config: { 'auto_reject_threshold': 0.7, 'escalate_threshold': 0.5 },
          confidence_threshold: 0.5,
          enabled: true
        },
        {
          id: '5',
          name: 'Misinformation Detection',
          description: 'Identifies potentially false or misleading information',
          rule_type: 'misinformation',
          content_type_filter: ['article', 'tutorial'],
          severity_mapping: { '0.9': 'critical', '0.7': 'high', '0.5': 'medium' },
          action_config: { 'flag_threshold': 0.7, 'require_review': true },
          confidence_threshold: 0.7,
          enabled: false
        }
      ];

      const mockModerators: Moderator[] = [
        {
          id: '1',
          user_id: 'user-123',
          user_name: 'Sarah Johnson',
          user_email: 'sarah@company.com',
          role: 'senior_reviewer',
          specializations: ['article', 'tutorial'],
          is_active: true,
          max_daily_reviews: 50,
          current_daily_reviews: 23
        },
        {
          id: '2',
          user_id: 'user-456',
          user_name: 'Mike Chen',
          user_email: 'mike@company.com',
          role: 'reviewer',
          specializations: ['comment', 'review'],
          is_active: true,
          max_daily_reviews: 30,
          current_daily_reviews: 18
        },
        {
          id: '3',
          user_id: 'user-789',
          user_name: 'Alice Brown',
          user_email: 'alice@company.com',
          role: 'reviewer',
          specializations: ['all'],
          is_active: true,
          max_daily_reviews: 25,
          current_daily_reviews: 12
        },
        {
          id: '4',
          user_id: 'user-101',
          user_name: 'Bob Wilson',
          user_email: 'bob@company.com',
          role: 'intern',
          specializations: ['article'],
          is_active: false,
          max_daily_reviews: 15,
          current_daily_reviews: 0
        }
      ];

      const mockNotifications: NotificationSetting[] = [
        {
          id: '1',
          name: 'Content Approved',
          notification_type: 'content_approved',
          channel: 'email',
          template_content: 'Your content "{content_title}" has been approved and is now live.',
          enabled: true,
          variables: ['content_title', 'author_name']
        },
        {
          id: '2',
          name: 'Content Rejected',
          notification_type: 'content_rejected',
          channel: 'email',
          template_content: 'Your content "{content_title}" has been rejected. Reason: {rejection_reason}',
          enabled: true,
          variables: ['content_title', 'rejection_reason', 'author_name']
        },
        {
          id: '3',
          name: 'High Priority Alert',
          notification_type: 'escalation',
          channel: 'in_app',
          template_content: 'High priority content requires immediate attention: {content_title}',
          enabled: true,
          variables: ['content_title', 'priority_level']
        },
        {
          id: '4',
          name: 'Policy Violation',
          notification_type: 'policy_violation',
          channel: 'webhook',
          template_content: '{"type": "violation", "content": "{content_title}", "policy": "{policy_name}"}',
          enabled: false,
          variables: ['content_title', 'policy_name', 'violation_type']
        }
      ];

      const mockWorkflows: WorkflowRule[] = [
        {
          id: '1',
          name: 'Auto-approve High Quality',
          description: 'Automatically approve content with quality score > 90%',
          trigger_conditions: { quality_score: { greater_than: 0.9 }, no_violations: true },
          workflow_steps: [
            { action: 'calculate_quality_score', delay: 0 },
            { action: 'check_violations', delay: 0 },
            { action: 'approve_content', delay: 0 }
          ],
          escalation_rules: { timeout_minutes: 60 },
          auto_execution: true,
          enabled: true
        },
        {
          id: '2',
          name: 'Escalate Critical Issues',
          description: 'Escalate critical violations to senior reviewers',
          trigger_conditions: { severity: 'critical', violation_type: ['harassment', 'hate_speech'] },
          workflow_steps: [
            { action: 'flag_content', delay: 0 },
            { action: 'notify_senior_reviewer', delay: 0 },
            { action: 'create_ticket', delay: 0 }
          ],
          escalation_rules: { timeout_minutes: 30, auto_assign: true },
          auto_execution: true,
          enabled: true
        },
        {
          id: '3',
          name: 'Quality Review Process',
          description: 'Route content to appropriate reviewers based on specialization',
          trigger_conditions: { requires_manual_review: true },
          workflow_steps: [
            { action: 'determine_reviewer', delay: 0 },
            { action: 'assign_to_queue', delay: 0 },
            { action: 'send_notification', delay: 0 }
          ],
          escalation_rules: { timeout_hours: 24 },
          auto_execution: false,
          enabled: true
        }
      ];

      setModerationRules(mockRules);
      setModerators(mockModerators);
      setNotifications(mockNotifications);
      setWorkflows(mockWorkflows);
    } catch (error) {
      console.error('Failed to fetch settings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // In a real implementation, this would save to the API
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRule = async (ruleId: string, enabled: boolean) => {
    setModerationRules(prev => 
      prev.map(rule => 
        rule.id === ruleId ? { ...rule, enabled } : rule
      )
    );
  };

  const handleToggleModerator = async (moderatorId: string, active: boolean) => {
    setModerators(prev => 
      prev.map(mod => 
        mod.id === moderatorId ? { ...mod, is_active: active } : mod
      )
    );
  };

  const handleUpdateMaxReviews = async (moderatorId: string, maxReviews: number) => {
    setModerators(prev => 
      prev.map(mod => 
        mod.id === moderatorId ? { ...mod, max_daily_reviews: maxReviews } : mod
      )
    );
  };

  const handleToggleNotification = async (notificationId: string, enabled: boolean) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, enabled } : notif
      )
    );
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'senior_reviewer': return 'default';
      case 'reviewer': return 'secondary';
      case 'intern': return 'outline';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Moderation Settings</h1>
          <p className="text-muted-foreground">
            Configure moderation rules, workflows, and team settings
          </p>
        </div>
        <Button onClick={handleSaveSettings} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="rules">Content Rules</TabsTrigger>
          <TabsTrigger value="moderators">Team</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Content Moderation Rules
              </CardTitle>
              <CardDescription>
                Configure automated content scanning and filtering rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moderationRules.map((rule) => (
                  <div key={rule.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{rule.name}</h3>
                        <p className="text-sm text-muted-foreground">{rule.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={rule.enabled ? 'default' : 'secondary'}>
                          {rule.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                        <Switch
                          checked={rule.enabled}
                          onCheckedChange={(checked) => handleToggleRule(rule.id, checked)}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium">Rule Type:</span>
                        <p className="text-sm capitalize">{rule.rule_type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Confidence Threshold:</span>
                        <p className="text-sm">{(rule.confidence_threshold * 100).toFixed(0)}%</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Content Types:</span>
                        <p className="text-sm">
                          {rule.content_type_filter.includes('all') ? 'All' : rule.content_type_filter.join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Severity Mapping:</span>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-1">
                        {JSON.stringify(rule.severity_mapping, null, 2)}
                      </pre>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Test
                      </Button>
                      <Button size="sm" variant="outline">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        Logs
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moderators" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Moderation Team
              </CardTitle>
              <CardDescription>
                Manage moderator assignments and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moderators.map((moderator) => (
                  <div key={moderator.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{moderator.user_name}</h3>
                        <p className="text-sm text-muted-foreground">{moderator.user_email}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getRoleColor(moderator.role)}>
                          {moderator.role.replace('_', ' ')}
                        </Badge>
                        <Badge variant={moderator.is_active ? 'default' : 'secondary'}>
                          {moderator.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        <Switch
                          checked={moderator.is_active}
                          onCheckedChange={(checked) => handleToggleModerator(moderator.id, checked)}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium">Specializations:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {moderator.specializations.map((spec, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Daily Review Limit:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <Input
                            type="number"
                            value={moderator.max_daily_reviews}
                            onChange={(e) => handleUpdateMaxReviews(moderator.id, parseInt(e.target.value))}
                            className="w-20"
                          />
                          <span className="text-sm text-muted-foreground">
                            ({moderator.current_daily_reviews} today)
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Performance:</span>
                        <p className="text-sm">92% accuracy • 4.7 rating</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View Stats
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600">
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notification Settings
              </CardTitle>
              <CardDescription>
                Configure notifications for moderation events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div key={notification.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{notification.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {notification.notification_type} • {notification.channel}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={notification.enabled ? 'default' : 'secondary'}>
                          {notification.enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                        <Switch
                          checked={notification.enabled}
                          onCheckedChange={(checked) => handleToggleNotification(notification.id, checked)}
                        />
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <span className="text-sm font-medium">Template:</span>
                      <pre className="text-sm bg-gray-50 p-2 rounded mt-1">
                        {notification.template_content}
                      </pre>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Variables:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {notification.variables.map((variable, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {`{${variable}}`}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit Template
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </Button>
                      <Button size="sm" variant="outline">
                        <Zap className="h-4 w-4 mr-1" />
                        Test Send
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Workflow className="h-5 w-5 mr-2" />
                Moderation Workflows
              </CardTitle>
              <CardDescription>
                Configure automated workflows and escalation rules
              </CardDescription>
            </CardHeader>
            <Content>
              <div className="space-y-4">
                {workflows.map((workflow) => (
                  <div key={workflow.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{workflow.name}</h3>
                        <p className="text-sm text-muted-foreground">{workflow.description}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={workflow.enabled ? 'default' : 'secondary'}>
                          {workflow.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                        <Badge variant={workflow.auto_execution ? 'default' : 'outline'}>
                          {workflow.auto_execution ? 'Auto' : 'Manual'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <span className="text-sm font-medium">Trigger Conditions:</span>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-1">
                        {JSON.stringify(workflow.trigger_conditions, null, 2)}
                      </pre>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Workflow Steps:</span>
                      <div className="space-y-1 mt-1">
                        {workflow.workflow_steps.map((step, index) => (
                          <div key={index} className="flex items-center space-x-2 text-xs bg-gray-50 p-2 rounded">
                            <span className="font-medium">Step {index + 1}:</span>
                            <span>{step.action}</span>
                            {step.delay > 0 && (
                              <Badge variant="outline" className="text-xs">
                                +{step.delay}s delay
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Escalation Rules:</span>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-1">
                        {JSON.stringify(workflow.escalation_rules, null, 2)}
                      </pre>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View Runs
                      </Button>
                      <Button size="sm" variant="outline">
                        <Zap className="h-4 w-4 mr-1" />
                        Test
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Content>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* General Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  General Settings
                </CardTitle>
                <CardDescription>
                  Configure global moderation preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto-approval Threshold</p>
                    <p className="text-sm text-muted-foreground">
                      Automatically approve content above this quality score
                    </p>
                  </div>
                  <Select defaultValue="0.9">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.95">95%</SelectItem>
                      <SelectItem value="0.9">90%</SelectItem>
                      <SelectItem value="0.85">85%</SelectItem>
                      <SelectItem value="0.8">80%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Review Timeout</p>
                    <p className="text-sm text-muted-foreground">
                      Auto-escalate reviews that exceed this time
                    </p>
                  </div>
                  <Select defaultValue="24">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 hour</SelectItem>
                      <SelectItem value="4">4 hours</SelectItem>
                      <SelectItem value="24">24 hours</SelectItem>
                      <SelectItem value="48">48 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Require Human Review</p>
                    <p className="text-sm text-muted-foreground">
                      Always require human review for critical content
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Enable Appeals</p>
                    <p className="text-sm text-muted-foreground">
                      Allow users to appeal moderation decisions
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Quality Feedback Loop</p>
                    <p className="text-sm text-muted-foreground">
                      Collect feedback to improve automated detection
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            {/* System Health */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  System Health
                </CardTitle>
                <CardDescription>
                  Monitor moderation system performance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Automated Detection Rate</span>
                    <span className="text-sm">94.2%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '94.2%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">False Positive Rate</span>
                    <span className="text-sm">2.8%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '2.8%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Average Response Time</span>
                    <span className="text-sm">3.2 minutes</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '85%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Queue Efficiency</span>
                    <span className="text-sm">96.7%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '96.7%' }} />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-lg font-semibold text-green-600">99.8%</div>
                      <div className="text-xs text-muted-foreground">Uptime</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-blue-600">1.2M</div>
                      <div className="text-xs text-muted-foreground">Content Processed</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}