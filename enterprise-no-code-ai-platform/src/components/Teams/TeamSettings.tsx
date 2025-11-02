import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Settings, 
  Building, 
  Users, 
  Shield,
  Bell,
  Palette,
  Globe,
  Save,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

interface Team {
  id: string;
  name: string;
  description: string;
  slug: string;
  plan: string;
}

interface TeamSettings {
  general: {
    name: string;
    description: string;
    website?: string;
    industry?: string;
    timezone: string;
    language: string;
  };
  privacy: {
    isPublic: boolean;
    allowMemberInvites: boolean;
    allowProjectSharing: boolean;
    showMemberList: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    weeklyDigest: boolean;
    projectUpdates: boolean;
    memberActivities: boolean;
    billingAlerts: boolean;
  };
  appearance: {
    primaryColor: string;
    logoUrl?: string;
    faviconUrl?: string;
    customCss?: string;
  };
  integrations: {
    slackEnabled: boolean;
    slackWebhook?: string;
    discordEnabled: boolean;
    discordWebhook?: string;
    githubEnabled: boolean;
    githubRepo?: string;
  };
}

interface TeamSettingsProps {
  team: Team;
}

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Australia/Sydney'
];

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' }
];

const TeamSettings: React.FC<TeamSettingsProps> = ({ team }) => {
  const [settings, setSettings] = useState<TeamSettings>({
    general: {
      name: team.name,
      description: team.description,
      website: '',
      industry: '',
      timezone: 'UTC',
      language: 'en'
    },
    privacy: {
      isPublic: false,
      allowMemberInvites: true,
      allowProjectSharing: true,
      showMemberList: false
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      weeklyDigest: true,
      projectUpdates: true,
      memberActivities: true,
      billingAlerts: true
    },
    appearance: {
      primaryColor: '#3b82f6',
      logoUrl: '',
      faviconUrl: '',
      customCss: ''
    },
    integrations: {
      slackEnabled: false,
      discordEnabled: false,
      githubEnabled: false
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    loadSettings();
  }, [team.id]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Mock data - replace with actual API call
      setTimeout(() => {
        setSettings({
          general: {
            name: team.name,
            description: team.description,
            website: 'https://example.com',
            industry: 'Technology',
            timezone: 'America/New_York',
            language: 'en'
          },
          privacy: {
            isPublic: false,
            allowMemberInvites: true,
            allowProjectSharing: true,
            showMemberList: false
          },
          notifications: {
            emailNotifications: true,
            pushNotifications: true,
            weeklyDigest: true,
            projectUpdates: true,
            memberActivities: true,
            billingAlerts: true
          },
          appearance: {
            primaryColor: '#3b82f6',
            logoUrl: '',
            faviconUrl: '',
            customCss: ''
          },
          integrations: {
            slackEnabled: true,
            slackWebhook: 'https://hooks.slack.com/services/...',
            discordEnabled: false,
            githubEnabled: true,
            githubRepo: 'org/team-repo'
          }
        });
        setLoading(false);
      }, 800);
      
    } catch (error) {
      console.error('Failed to load settings:', error);
      setLoading(false);
    }
  };

  const handleSettingChange = (section: keyof TeamSettings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    setHasChanges(true);
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSaving(false);
      setSaved(true);
      setHasChanges(false);
      
      // Hide saved message after 3 seconds
      setTimeout(() => setSaved(false), 3000);
      
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaving(false);
    }
  };

  const SettingSection: React.FC<{ 
    title: string; 
    description: string; 
    icon: React.ReactNode; 
    children: React.ReactNode;
  }> = ({ title, description, icon, children }) => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="h-10 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Team Settings</h2>
          <p className="text-gray-600">
            Configure your team preferences and settings
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {saved && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Settings saved</span>
            </div>
          )}
          
          {hasChanges && (
            <div className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm">Unsaved changes</span>
            </div>
          )}
          
          <Button 
            onClick={handleSave} 
            disabled={!hasChanges || saving}
            className="min-w-24"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <SettingSection
            title="Basic Information"
            description="Update your team's basic details"
            icon={<Building className="h-5 w-5" />}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Team Name</label>
                <Input
                  value={settings.general.name}
                  onChange={(e) => handleSettingChange('general', 'name', e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Industry</label>
                <Input
                  value={settings.general.industry}
                  onChange={(e) => handleSettingChange('general', 'industry', e.target.value)}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={settings.general.description}
                onChange={(e) => handleSettingChange('general', 'description', e.target.value)}
                placeholder="Describe what your team does..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Website</label>
              <Input
                value={settings.general.website}
                onChange={(e) => handleSettingChange('general', 'website', e.target.value)}
                placeholder="https://your-team-website.com"
                className="mt-1"
              />
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Timezone</label>
                <Select 
                  value={settings.general.timezone} 
                  onValueChange={(value) => handleSettingChange('general', 'timezone', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((timezone) => (
                      <SelectItem key={timezone} value={timezone}>
                        {timezone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Language</label>
                <Select 
                  value={settings.general.language} 
                  onValueChange={(value) => handleSettingChange('general', 'language', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map((language) => (
                      <SelectItem key={language.code} value={language.code}>
                        {language.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <SettingSection
            title="Privacy Settings"
            description="Control who can see and access your team"
            icon={<Shield className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Public Team</h4>
                  <p className="text-sm text-gray-600">
                    Allow anyone to discover and view your team
                  </p>
                </div>
                <Switch
                  checked={settings.privacy.isPublic}
                  onCheckedChange={(checked) => handleSettingChange('privacy', 'isPublic', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Member Invitations</h4>
                  <p className="text-sm text-gray-600">
                    Allow any team member to send invitations
                  </p>
                </div>
                <Switch
                  checked={settings.privacy.allowMemberInvites}
                  onCheckedChange={(checked) => handleSettingChange('privacy', 'allowMemberInvites', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Project Sharing</h4>
                  <p className="text-sm text-gray-600">
                    Allow team members to share projects externally
                  </p>
                </div>
                <Switch
                  checked={settings.privacy.allowProjectSharing}
                  onCheckedChange={(checked) => handleSettingChange('privacy', 'allowProjectSharing', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Show Member List</h4>
                  <p className="text-sm text-gray-600">
                    Display team members to visitors
                  </p>
                </div>
                <Switch
                  checked={settings.privacy.showMemberList}
                  onCheckedChange={(checked) => handleSettingChange('privacy', 'showMemberList', checked)}
                />
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <SettingSection
            title="Notification Preferences"
            description="Choose how you want to be notified about team activities"
            icon={<Bell className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-gray-600">
                    Receive notifications via email
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.emailNotifications}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'emailNotifications', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Push Notifications</h4>
                  <p className="text-sm text-gray-600">
                    Receive browser push notifications
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.pushNotifications}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'pushNotifications', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Weekly Digest</h4>
                  <p className="text-sm text-gray-600">
                    Get a weekly summary of team activities
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.weeklyDigest}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'weeklyDigest', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Project Updates</h4>
                  <p className="text-sm text-gray-600">
                    Notify when projects are created or updated
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.projectUpdates}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'projectUpdates', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Member Activities</h4>
                  <p className="text-sm text-gray-600">
                    Notify when team members join or leave
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.memberActivities}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'memberActivities', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Billing Alerts</h4>
                  <p className="text-sm text-gray-600">
                    Important billing and payment notifications
                  </p>
                </div>
                <Switch
                  checked={settings.notifications.billingAlerts}
                  onCheckedChange={(checked) => handleSettingChange('notifications', 'billingAlerts', checked)}
                />
              </div>
            </div>
          </SettingSection>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <SettingSection
            title="Team Appearance"
            description="Customize how your team looks and feels"
            icon={<Palette className="h-5 w-5" />}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Primary Color</label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    type="color"
                    value={settings.appearance.primaryColor}
                    onChange={(e) => handleSettingChange('appearance', 'primaryColor', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={settings.appearance.primaryColor}
                    onChange={(e) => handleSettingChange('appearance', 'primaryColor', e.target.value)}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Logo URL</label>
                <Input
                  value={settings.appearance.logoUrl}
                  onChange={(e) => handleSettingChange('appearance', 'logoUrl', e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Favicon URL</label>
              <Input
                value={settings.appearance.faviconUrl}
                onChange={(e) => handleSettingChange('appearance', 'faviconUrl', e.target.value)}
                placeholder="https://example.com/favicon.ico"
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Custom CSS</label>
              <Textarea
                value={settings.appearance.customCss}
                onChange={(e) => handleSettingChange('appearance', 'customCss', e.target.value)}
                placeholder="/* Custom styles for your team interface */"
                className="mt-1 font-mono text-sm"
                rows={6}
              />
              <p className="text-xs text-gray-500 mt-1">
                Custom CSS will be applied to your team's interface
              </p>
            </div>
          </SettingSection>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <SettingSection
            title="Integrations"
            description="Connect with external tools and services"
            icon={<Globe className="h-5 w-5" />}
          >
            <div className="space-y-6">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-purple-600 font-bold text-sm">S</span>
                    </div>
                    <div>
                      <h4 className="font-medium">Slack</h4>
                      <p className="text-sm text-gray-600">Send notifications to Slack channels</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.integrations.slackEnabled}
                    onCheckedChange={(checked) => handleSettingChange('integrations', 'slackEnabled', checked)}
                  />
                </div>
                
                {settings.integrations.slackEnabled && (
                  <div>
                    <label className="text-sm font-medium">Webhook URL</label>
                    <Input
                      value={settings.integrations.slackWebhook}
                      onChange={(e) => handleSettingChange('integrations', 'slackWebhook', e.target.value)}
                      placeholder="https://hooks.slack.com/services/..."
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <span className="text-indigo-600 font-bold text-sm">D</span>
                    </div>
                    <div>
                      <h4 className="font-medium">Discord</h4>
                      <p className="text-sm text-gray-600">Send notifications to Discord channels</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.integrations.discordEnabled}
                    onCheckedChange={(checked) => handleSettingChange('integrations', 'discordEnabled', checked)}
                  />
                </div>
                
                {settings.integrations.discordEnabled && (
                  <div>
                    <label className="text-sm font-medium">Webhook URL</label>
                    <Input
                      value={settings.integrations.discordWebhook}
                      onChange={(e) => handleSettingChange('integrations', 'discordWebhook', e.target.value)}
                      placeholder="https://discord.com/api/webhooks/..."
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
              
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="text-gray-600 font-bold text-sm">G</span>
                    </div>
                    <div>
                      <h4 className="font-medium">GitHub</h4>
                      <p className="text-sm text-gray-600">Link repositories for project management</p>
                    </div>
                  </div>
                  <Switch
                    checked={settings.integrations.githubEnabled}
                    onCheckedChange={(checked) => handleSettingChange('integrations', 'githubEnabled', checked)}
                  />
                </div>
                
                {settings.integrations.githubEnabled && (
                  <div>
                    <label className="text-sm font-medium">Repository</label>
                    <Input
                      value={settings.integrations.githubRepo}
                      onChange={(e) => handleSettingChange('integrations', 'githubRepo', e.target.value)}
                      placeholder="organization/repository"
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
            </div>
          </SettingSection>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TeamSettings;