import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Twitter, 
  Linkedin, 
  Facebook,
  Instagram,
  Share2,
  Heart,
  MessageCircle,
  Image,
  Video,
  Users,
  TrendingUp,
  Calendar,
  BarChart3,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Send,
  Plus
} from 'lucide-react';

interface SocialMediaTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  platform: 'Twitter' | 'LinkedIn' | 'Facebook' | 'Instagram';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  tags: string[];
  icon: React.ReactNode;
  triggers: string[];
  actions: string[];
  parameters: {
    name: string;
    label: string;
    type: 'text' | 'email' | 'select' | 'number' | 'boolean' | 'datetime' | 'url';
    required: boolean;
    description: string;
    options?: string[];
    defaultValue?: string;
  }[];
  example: string;
  useCases: string[];
}

// Twitter Templates
const twitterTemplates: SocialMediaTemplate[] = [
  {
    id: 'twitter-auto-post',
    name: 'Automated Twitter Posting',
    description: 'Schedule and automatically post tweets with media and hashtags',
    category: 'Content Publishing',
    platform: 'Twitter',
    difficulty: 'Beginner',
    estimatedTime: '10 minutes',
    tags: ['scheduling', 'posting', 'automation', 'twitter'],
    icon: <Twitter className="w-5 h-5" />,
    triggers: ['Scheduled time', 'RSS feed update', 'Content publish', 'Manual trigger'],
    actions: ['Post tweet', 'Upload media', 'Add hashtags', 'Schedule post', 'Reply to mentions'],
    parameters: [
      {
        name: 'contentSource',
        label: 'Content Source',
        type: 'select',
        required: true,
        description: 'Source of content to post',
        options: ['RSS feed', 'Manual input', 'Blog posts', 'CSV file', 'API endpoint'],
        defaultValue: 'Manual input'
      },
      {
        name: 'postingSchedule',
        label: 'Posting Schedule',
        type: 'text',
        required: true,
        description: 'Schedule for posting (cron format)',
        defaultValue: '0 9,17 * * 1-5'
      },
      {
        name: 'hashtags',
        label: 'Default Hashtags',
        type: 'text',
        required: false,
        description: 'Default hashtags to include (comma-separated)',
        defaultValue: '#marketing, #socialmedia'
      },
      {
        name: 'maxPostsPerDay',
        label: 'Max Posts Per Day',
        type: 'number',
        required: false,
        description: 'Maximum number of posts per day',
        defaultValue: '5'
      },
      {
        name: 'includeMedia',
        label: 'Include Media',
        type: 'boolean',
        required: false,
        description: 'Include media from content source',
        defaultValue: 'true'
      }
    ],
    example: 'Post daily industry news with relevant hashtags every morning at 9 AM',
    useCases: [
      'Content marketing automation',
      'News aggregation',
      'Product announcements',
      'Industry insights sharing'
    ]
  },
  {
    id: 'twitter-engagement-monitor',
    name: 'Twitter Engagement Monitor',
    description: 'Monitor mentions, keywords, and hashtags with automated responses',
    category: 'Engagement',
    platform: 'Twitter',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['monitoring', 'engagement', 'responses', 'analytics'],
    icon: <MessageCircle className="w-5 h-5" />,
    triggers: ['New mention', 'Keyword detected', 'Hashtag used', 'Direct message'],
    actions: ['Reply to mention', 'Send DM', 'Like tweet', 'Retweet', 'Add to list'],
    parameters: [
      {
        name: 'keywords',
        label: 'Keywords to Monitor',
        type: 'text',
        required: true,
        description: 'Keywords to track (comma-separated)',
        defaultValue: 'yourbrand, yourcompany, yourproduct'
      },
      {
        name: 'responseMode',
        label: 'Response Mode',
        type: 'select',
        required: true,
        description: 'How to handle detected mentions',
        options: ['Auto-reply', 'Manual approval', 'Like only', 'Add to list', 'Send DM'],
        defaultValue: 'Manual approval'
      },
      {
        name: 'responseTemplate',
        label: 'Response Template',
        type: 'text',
        required: false,
        description: 'Template for automated responses',
        defaultValue: 'Thanks for mentioning us! We\'ll get back to you soon.'
      },
      {
        name: 'excludeUsers',
        label: 'Exclude Users',
        type: 'text',
        required: false,
        description: 'User handles to exclude (comma-separated)',
        defaultValue: 'bot1, bot2, spam_account'
      },
      {
        name: 'notificationEmail',
        label: 'Notification Email',
        type: 'email',
        required: false,
        description: 'Email to send engagement alerts',
        defaultValue: 'social@company.com'
      }
    ],
    example: 'Monitor brand mentions and alert marketing team for engagement opportunities',
    useCases: [
      'Brand monitoring',
      'Customer support',
      'Competitor tracking',
      'Influencer identification'
    ]
  },
  {
    id: 'twitter-analytics-sync',
    name: 'Twitter Analytics Sync',
    description: 'Sync Twitter analytics data to spreadsheet or CRM for reporting',
    category: 'Analytics',
    platform: 'Twitter',
    difficulty: 'Advanced',
    estimatedTime: '25 minutes',
    tags: ['analytics', 'sync', 'reporting', 'data-export'],
    icon: <BarChart3 className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Tweet published', 'Campaign completed', 'Monthly review'],
    actions: ['Export metrics', 'Sync to spreadsheet', 'Generate report', 'Email summary'],
    parameters: [
      {
        name: 'accountTypes',
        label: 'Account Types',
        type: 'select',
        required: true,
        description: 'Types of accounts to analyze',
        options: ['Personal account', 'Business account', 'Both'],
        defaultValue: 'Business account'
      },
      {
        name: 'metricsToSync',
        label: 'Metrics to Sync',
        type: 'text',
        required: true,
        description: 'Metrics to include (comma-separated)',
        defaultValue: 'impressions,engagement_rate,click_through_rate,follower_growth'
      },
      {
        name: 'syncDestination',
        label: 'Sync Destination',
        type: 'select',
        required: true,
        description: 'Where to send the analytics data',
        options: ['Google Sheets', 'Excel', 'Salesforce', 'HubSpot', 'Custom API'],
        defaultValue: 'Google Sheets'
      },
      {
        name: 'reportingFrequency',
        label: 'Reporting Frequency',
        type: 'select',
        required: true,
        description: 'How often to generate reports',
        options: ['Daily', 'Weekly', 'Monthly', 'Quarterly'],
        defaultValue: 'Weekly'
      },
      {
        name: 'emailRecipients',
        label: 'Email Recipients',
        type: 'email',
        required: false,
        description: 'Email addresses to send reports to',
        defaultValue: 'marketing@company.com'
      }
    ],
    example: 'Weekly sync of Twitter performance metrics to marketing dashboard',
    useCases: [
      'Social media reporting',
      'Campaign performance tracking',
      'ROI measurement',
      'Team performance monitoring'
    ]
  }
];

// LinkedIn Templates
const linkedinTemplates: SocialMediaTemplate[] = [
  {
    id: 'linkedin-article-scheduler',
    name: 'LinkedIn Article Scheduler',
    description: 'Schedule and publish LinkedIn articles with engagement tracking',
    category: 'Content Publishing',
    platform: 'LinkedIn',
    difficulty: 'Intermediate',
    estimatedTime: '15 minutes',
    tags: ['articles', 'scheduling', 'linkedin', 'b2b'],
    icon: <Linkedin className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Content ready', 'Manual trigger'],
    actions: ['Publish article', 'Schedule post', 'Add tags', 'Cross-post', 'Track performance'],
    parameters: [
      {
        name: 'contentSource',
        label: 'Content Source',
        type: 'select',
        required: true,
        description: 'Source of article content',
        options: ['Blog RSS', 'WordPress', 'Medium', 'Custom content', 'Industry feeds'],
        defaultValue: 'Blog RSS'
      },
      {
        name: 'publishingSchedule',
        label: 'Publishing Schedule',
        type: 'select',
        required: true,
        description: 'When to publish articles',
        options: ['Daily 9 AM', 'Tuesday & Thursday 10 AM', 'Weekly Monday', 'Custom schedule'],
        defaultValue: 'Tuesday & Thursday 10 AM'
      },
      {
        name: 'articleCategories',
        label: 'Article Categories',
        type: 'text',
        required: false,
        description: 'Categories to include (comma-separated)',
        defaultValue: 'Technology,Business,Leadership'
      },
      {
        name: 'autoHashtags',
        label: 'Auto-generate Hashtags',
        type: 'boolean',
        required: false,
        description: 'Generate hashtags based on content',
        defaultValue: 'true'
      },
      {
        name: 'linkedinPages',
        label: 'LinkedIn Pages',
        type: 'text',
        required: false,
        description: 'Company pages to post to (comma-separated)',
        defaultValue: 'Company Page'
      }
    ],
    example: 'Publish company blog articles to LinkedIn twice a week at optimal times',
    useCases: [
      'B2B content marketing',
      'Thought leadership',
      'Industry insights sharing',
      'Company news distribution'
    ]
  },
  {
    id: 'linkedin-lead-capture',
    name: 'LinkedIn Lead Capture',
    description: 'Capture leads from LinkedIn interactions and sync to CRM',
    category: 'Lead Generation',
    platform: 'LinkedIn',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['lead-generation', 'crm', 'linkedin', 'automation'],
    icon: <Users className="w-5 h-5" />,
    triggers: ['New connection', 'Profile view', 'Message received', 'Post engagement'],
    actions: ['Extract contact info', 'Score lead', 'Add to CRM', 'Send follow-up', 'Update profile'],
    parameters: [
      {
        name: 'leadCriteria',
        label: 'Lead Criteria',
        type: 'text',
        required: true,
        description: 'Criteria to identify qualified leads',
        defaultValue: 'job_title:CEO OR job_title:Director, company_size:50-500, industry:Technology'
      },
      {
        name: 'crmDestination',
        label: 'CRM Destination',
        type: 'select',
        required: true,
        description: 'CRM system to sync leads to',
        options: ['Salesforce', 'HubSpot', 'Pipedrive', 'Custom API', 'Google Sheets'],
        defaultValue: 'Salesforce'
      },
      {
        name: 'scoringRules',
        label: 'Lead Scoring Rules',
        type: 'text',
        required: false,
        description: 'Rules for lead scoring (JSON format)',
        defaultValue: '{"seniority": {"CEO": 10, "Director": 8, "Manager": 6}, "engagement": {"comment": 5, "share": 10}}'
      },
      {
        name: 'followUpAction',
        label: 'Follow-up Action',
        type: 'select',
        required: true,
        description: 'Action to take for new leads',
        options: ['Send connection request', 'Send personalized message', 'Add to nurture sequence', 'Assign to sales rep'],
        defaultValue: 'Send connection request'
      },
      {
        name: 'deduplication',
        label: 'Prevent Duplicates',
        type: 'boolean',
        required: false,
        description: 'Check for existing leads before adding new ones',
        defaultValue: 'true'
      }
    ],
    example: 'Automatically capture and score leads from LinkedIn interactions',
    useCases: [
      'Sales lead generation',
      'Networking automation',
      'B2B prospecting',
      'Relationship building'
    ]
  },
  {
    id: 'linkedin-employee-advocacy',
    name: 'Employee Advocacy Program',
    description: 'Coordinate employee sharing of company content on LinkedIn',
    category: 'Employee Engagement',
    platform: 'LinkedIn',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['employee-advocacy', 'sharing', 'company-content', 'coordination'],
    icon: <Share2 className="w-5 h-5" />,
    triggers: ['Content published', 'Scheduled time', 'Employee opt-in', 'Campaign launch'],
    actions: ['Share content', 'Tag employees', 'Track sharing', 'Generate report', 'Send reminders'],
    parameters: [
      {
        name: 'employeeList',
        label: 'Employee List',
        type: 'text',
        required: true,
        description: 'Email addresses or LinkedIn IDs of participating employees',
        defaultValue: 'employee1@company.com, employee2@company.com'
      },
      {
        name: 'contentTypes',
        label: 'Content Types',
        type: 'select',
        required: true,
        description: 'Types of content to share',
        options: ['Company news', 'Industry insights', 'Product updates', 'Event announcements', 'All content'],
        defaultValue: 'Company news'
      },
      {
        name: 'sharingSchedule',
        label: 'Sharing Schedule',
        type: 'select',
        required: true,
        description: 'How often to request sharing',
        options: ['Immediately', '24 hours', '48 hours', '1 week', 'On employee schedule'],
        defaultValue: '24 hours'
      },
      {
        name: 'optInRequired',
        label: 'Require Employee Opt-in',
        type: 'boolean',
        required: false,
        description: 'Employees must approve before sharing',
        defaultValue: 'true'
      },
      {
        name: 'trackingEnabled',
        label: 'Enable Sharing Tracking',
        type: 'boolean',
        required: false,
        description: 'Track and report on employee sharing activity',
        defaultValue: 'true'
      }
    ],
    example: 'Coordinate weekly sharing of company content by employees on LinkedIn',
    useCases: [
      'Employee advocacy',
      'Company culture promotion',
      'Brand amplification',
      'Employee engagement'
    ]
  }
];

// Facebook Templates
const facebookTemplates: SocialMediaTemplate[] = [
  {
    id: 'facebook-post-automation',
    name: 'Facebook Page Automation',
    description: 'Automate Facebook page posts with media and engagement optimization',
    category: 'Content Publishing',
    platform: 'Facebook',
    difficulty: 'Beginner',
    estimatedTime: '12 minutes',
    tags: ['facebook', 'posting', 'automation', 'media'],
    icon: <Facebook className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Content ready', 'RSS update', 'Manual trigger'],
    actions: ['Post to page', 'Upload media', 'Add location', 'Schedule post', 'Cross-promote'],
    parameters: [
      {
        name: 'pageIds',
        label: 'Facebook Page IDs',
        type: 'text',
        required: true,
        description: 'Facebook page IDs to post to',
        defaultValue: 'your-page-id'
      },
      {
        name: 'contentTypes',
        label: 'Content Types',
        type: 'select',
        required: true,
        description: 'Types of content to post',
        options: ['Text posts', 'Photos', 'Videos', 'Links', 'All types'],
        defaultValue: 'All types'
      },
      {
        name: 'postingTimes',
        label: 'Optimal Posting Times',
        type: 'text',
        required: true,
        description: 'Best times to post (24-hour format, comma-separated)',
        defaultValue: '09:00,13:00,18:00'
      },
      {
        name: 'hashtagStrategy',
        label: 'Hashtag Strategy',
        type: 'select',
        required: true,
        description: 'How to use hashtags',
        options: ['None', 'Branded hashtags only', 'Popular industry hashtags', 'Auto-generate', 'Manual selection'],
        defaultValue: 'Popular industry hashtags'
      },
      {
        name: 'mediaSource',
        label: 'Media Source',
        type: 'select',
        required: false,
        description: 'Source of images/videos',
        options: ['Local files', 'Cloud storage', 'RSS media', 'Generated content'],
        defaultValue: 'Cloud storage'
      }
    ],
    example: 'Post daily content to Facebook pages at optimal engagement times',
    useCases: [
      'Social media marketing',
      'Customer engagement',
      'Brand awareness',
      'Content distribution'
    ]
  },
  {
    id: 'facebook-customer-service',
    name: 'Facebook Customer Service Bot',
    description: 'Automate customer service responses on Facebook Messenger',
    category: 'Customer Service',
    platform: 'Facebook',
    difficulty: 'Advanced',
    estimatedTime: '35 minutes',
    tags: ['customer-service', 'chatbot', 'facebook', 'automation'],
    icon: <MessageCircle className="w-5 h-5" />,
    triggers: ['New message', 'Post comment', 'Page mention', 'DM received'],
    actions: ['Send auto-reply', 'Create ticket', 'Escalate to agent', 'Update knowledge base'],
    parameters: [
      {
        name: 'botPersonality',
        label: 'Bot Personality',
        type: 'select',
        required: true,
        description: 'Personality and tone for the bot',
        options: ['Professional', 'Friendly', 'Casual', 'Formal', 'Custom'],
        defaultValue: 'Friendly'
      },
      {
        name: 'responseTypes',
        label: 'Response Types',
        type: 'text',
        required: true,
        description: 'Types of queries to handle automatically',
        defaultValue: 'hours,location,pricing,faq,support'
      },
      {
        name: 'escalationKeywords',
        label: 'Escalation Keywords',
        type: 'text',
        required: false,
        description: 'Keywords that trigger human escalation',
        defaultValue: 'human,agent,manager,complaint,urgent'
      },
      {
        name: 'workingHours',
        label: 'Bot Working Hours',
        type: 'text',
        required: false,
        description: 'Hours when bot is active (24-hour format)',
        defaultValue: '08:00-18:00'
      },
      {
        name: 'handoffEmail',
        label: 'Agent Handoff Email',
        type: 'email',
        required: false,
        description: 'Email to notify when human escalation is needed',
        defaultValue: 'support@company.com'
      }
    ],
    example: 'Handle common customer inquiries automatically with intelligent escalation',
    useCases: [
      'Customer support automation',
      'FAQ handling',
      'Lead qualification',
      'Brand engagement'
    ]
  },
  {
    id: 'facebook-event-promotion',
    name: 'Facebook Event Promotion',
    description: 'Promote events across Facebook pages and groups with targeted messaging',
    category: 'Event Marketing',
    platform: 'Facebook',
    difficulty: 'Intermediate',
    estimatedTime: '18 minutes',
    tags: ['events', 'promotion', 'facebook', 'marketing'],
    icon: <Calendar className="w-5 h-5" />,
    triggers: ['Event creation', 'Event reminder', 'Event update', 'Registration milestone'],
    actions: ['Create event', 'Send invites', 'Share in groups', 'Boost posts', 'Track RSVPs'],
    parameters: [
      {
        name: 'eventSource',
        label: 'Event Source',
        type: 'select',
        required: true,
        description: 'Source of event information',
        options: ['Calendar integration', 'Manual input', 'Event platform', 'CRM events'],
        defaultValue: 'Calendar integration'
      },
      {
        name: 'targetPages',
        label: 'Target Pages',
        type: 'text',
        required: true,
        description: 'Facebook pages to promote on',
        defaultValue: 'your-page-id'
      },
      {
        name: 'targetGroups',
        label: 'Target Groups',
        type: 'text',
        required: false,
        description: 'Facebook groups to share in (group IDs)',
        defaultValue: 'relevant-group-1,relevant-group-2'
      },
      {
        name: 'promotionTiming',
        label: 'Promotion Timeline',
        type: 'text',
        required: true,
        description: 'When to promote (days before event)',
        defaultValue: '7,3,1'
      },
      {
        name: 'rsvpTracking',
        label: 'Track RSVPs',
        type: 'boolean',
        required: false,
        description: 'Track and report on event RSVPs',
        defaultValue: 'true'
      }
    ],
    example: 'Automatically promote company events on Facebook with targeted messaging',
    useCases: [
      'Event marketing',
      'Webinar promotion',
      'Product launches',
      'Community building'
    ]
  }
];

// Instagram Templates (Bonus)
const instagramTemplates: SocialMediaTemplate[] = [
  {
    id: 'instagram-visual-content',
    name: 'Instagram Visual Content Scheduler',
    description: 'Schedule and publish visual content to Instagram with hashtag optimization',
    category: 'Content Publishing',
    platform: 'Instagram',
    difficulty: 'Intermediate',
    estimatedTime: '15 minutes',
    tags: ['instagram', 'visual-content', 'hashtags', 'scheduling'],
    icon: <Instagram className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Content approved', 'Daily batch'],
    actions: ['Post image/video', 'Add caption', 'Include hashtags', 'Tag users', 'Add location'],
    parameters: [
      {
        name: 'visualSource',
        label: 'Visual Content Source',
        type: 'select',
        required: true,
        description: 'Source of images/videos',
        options: ['Cloud storage', 'Design platform', 'User generated content', 'Stock photos'],
        defaultValue: 'Cloud storage'
      },
      {
        name: 'postingFrequency',
        label: 'Posting Frequency',
        type: 'select',
        required: true,
        description: 'How often to post',
        options: ['Daily', 'Every other day', '3x per week', 'Weekly'],
        defaultValue: 'Daily'
      },
      {
        name: 'hashtagStrategy',
        label: 'Hashtag Strategy',
        type: 'select',
        required: true,
        description: 'Hashtag approach',
        options: ['Popular hashtags', 'Niche hashtags', 'Branded hashtags', 'Mixed strategy'],
        defaultValue: 'Mixed strategy'
      },
      {
        name: 'captionTemplates',
        label: 'Caption Templates',
        type: 'text',
        required: false,
        description: 'Templates for captions (separated by ||)',
        defaultValue: 'Check out our latest || Behind the scenes || Customer spotlight'
      },
      {
        name: 'storyCrossPosting',
        label: 'Cross-post to Stories',
        type: 'boolean',
        required: false,
        description: 'Also post to Instagram Stories',
        defaultValue: 'true'
      }
    ],
    example: 'Post daily branded visual content to Instagram with optimized hashtags',
    useCases: [
      'Brand visual identity',
      'Product showcases',
      'Behind-the-scenes content',
      'User-generated content campaigns'
    ]
  }
];

const allTemplates = [
  ...twitterTemplates,
  ...linkedinTemplates,
  ...facebookTemplates,
  ...instagramTemplates
];

interface TemplateCardProps {
  template: SocialMediaTemplate;
  onSelect: (template: SocialMediaTemplate) => void;
}

function TemplateCard({ template, onSelect }: TemplateCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect(template)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {template.icon}
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {template.platform}
              </CardDescription>
            </div>
          </div>
          <Badge className={getDifficultyColor(template.difficulty)}>
            {template.difficulty}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{template.description}</p>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <RefreshCw className="w-3 h-3" />
          <span>{template.estimatedTime}</span>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {template.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{template.tags.length - 3}
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground">Triggers:</div>
          <div className="text-xs text-muted-foreground">
            {template.triggers.slice(0, 2).join(', ')}
            {template.triggers.length > 2 && '...'}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-xs font-medium text-muted-foreground">Actions:</div>
          <div className="text-xs text-muted-foreground">
            {template.actions.slice(0, 2).join(', ')}
            {template.actions.length > 2 && '...'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface SocialMediaTemplatesProps {
  onTemplateSelect?: (template: SocialMediaTemplate) => void;
}

export function SocialMediaTemplates({ onTemplateSelect }: SocialMediaTemplatesProps) {
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = React.useState<SocialMediaTemplate | null>(null);

  const platforms = ['All', ...new Set(allTemplates.map(t => t.platform))];
  
  const filteredTemplates = selectedPlatform === 'All' 
    ? allTemplates 
    : allTemplates.filter(t => t.platform === selectedPlatform);

  const handleTemplateSelect = (template: SocialMediaTemplate) => {
    setSelectedTemplate(template);
    onTemplateSelect?.(template);
  };

  if (selectedTemplate) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              onClick={() => setSelectedTemplate(null)}
            >
              ← Back to Templates
            </Button>
            <div className="flex items-center gap-2">
              {selectedTemplate.icon}
              <h2 className="text-2xl font-bold">{selectedTemplate.name}</h2>
            </div>
          </div>
          <Button>
            <Send className="w-4 h-4 mr-2" />
            Configure Template
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Platform</div>
                    <div className="flex items-center gap-2">
                      {selectedTemplate.icon}
                      <span>{selectedTemplate.platform}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Difficulty</div>
                    <Badge className={
                      selectedTemplate.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                      selectedTemplate.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }>
                      {selectedTemplate.difficulty}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Estimated Time</div>
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" />
                      <span>{selectedTemplate.estimatedTime}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Category</div>
                    <span>{selectedTemplate.category}</span>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Description</div>
                  <p>{selectedTemplate.description}</p>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Example Use Case</div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <span className="text-sm">{selectedTemplate.example}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Configuration Parameters</CardTitle>
                <CardDescription>
                  Configure the template parameters to customize its behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedTemplate.parameters.map((param, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="font-medium">
                        {param.label}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <Badge variant="outline" className="text-xs">
                        {param.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{param.description}</p>
                    <input 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder={param.defaultValue} 
                      defaultValue={param.defaultValue}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Triggers</div>
                  <div className="space-y-1">
                    {selectedTemplate.triggers.map((trigger, index) => (
                      <div key={index} className="text-sm bg-blue-50 px-2 py-1 rounded">
                        {trigger}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Actions</div>
                  <div className="space-y-1">
                    {selectedTemplate.actions.map((action, index) => (
                      <div key={index} className="text-sm bg-green-50 px-2 py-1 rounded">
                        {action}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">Tags</div>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplate.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Use Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {selectedTemplate.useCases.map((useCase, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <span className="text-sm">{useCase}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Social Media Templates</h1>
          <p className="text-muted-foreground">
            Pre-built integration templates for Twitter, LinkedIn, Facebook, and Instagram
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Create Custom Template
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter by platform:</span>
          <div className="flex gap-2">
            {platforms.map((platform) => (
              <Button
                key={platform}
                variant={selectedPlatform === platform ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPlatform(platform)}
              >
                {platform}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={handleTemplateSelect}
          />
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No templates found</h3>
          <p className="text-muted-foreground">
            No templates match the selected platform. Try selecting a different platform.
          </p>
        </div>
      )}
    </div>
  );
}

export default SocialMediaTemplates;