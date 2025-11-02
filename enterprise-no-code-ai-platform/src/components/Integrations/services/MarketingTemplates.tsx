import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Mail,
  Send,
  Users,
  TrendingUp,
  Target,
  BarChart3,
  UserPlus,
  MessageSquare,
  Zap,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Plus,
  Settings,
  Calendar,
  Share2,
  Filter,
  Clock,
  MailOpen
} from 'lucide-react';

interface MarketingTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  platform: 'Mailchimp' | 'HubSpot' | 'SendGrid';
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

// Mailchimp Templates
const mailchimpTemplates: MarketingTemplate[] = [
  {
    id: 'mailchimp-newsletter-automation',
    name: 'Mailchimp Newsletter Automation',
    description: 'Automate newsletter creation and distribution with personalized content and A/B testing',
    category: 'Email Marketing',
    platform: 'Mailchimp',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['newsletter', 'automation', 'personalization', 'ab-testing'],
    icon: <Mail className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Content published', 'Segment update', 'Frequency milestone'],
    actions: ['Create campaign', 'Personalize content', 'A/B test', 'Send newsletter', 'Track performance'],
    parameters: [
      {
        name: 'audienceSegments',
        label: 'Audience Segments',
        type: 'text',
        required: true,
        description: 'Email segments to target (comma-separated)',
        defaultValue: 'new_subscribers,engaged_subscribers'
      },
      {
        name: 'contentSource',
        label: 'Content Source',
        type: 'select',
        required: true,
        description: 'Source of newsletter content',
        options: ['Blog RSS', 'Manual content', 'Content calendar', 'CSV import', 'API endpoint'],
        defaultValue: 'Blog RSS'
      },
      {
        name: 'sendingSchedule',
        label: 'Sending Schedule',
        type: 'text',
        required: true,
        description: 'Newsletter schedule (cron format or natural language)',
        defaultValue: 'every Tuesday at 10 AM'
      },
      {
        name: 'abTestSettings',
        label: 'A/B Test Configuration',
        type: 'text',
        required: false,
        description: 'A/B testing parameters (JSON format)',
        defaultValue: '{"subject_line": true, "send_time": false, "test_percentage": 20}'
      },
      {
        name: 'personalizationFields',
        label: 'Personalization Fields',
        type: 'text',
        required: false,
        description: 'Fields to personalize content with',
        defaultValue: 'first_name,company,interests'
      }
    ],
    example: 'Send personalized weekly newsletters to engaged subscribers every Tuesday with A/B tested subject lines',
    useCases: [
      'Content marketing',
      'Customer retention',
      'Lead nurturing',
      'Brand engagement'
    ]
  },
  {
    id: 'mailchimp-lead-scoring',
    name: 'Mailchimp Lead Scoring & Nurturing',
    description: 'Score leads based on email engagement and trigger automated nurturing sequences',
    category: 'Lead Management',
    platform: 'Mailchimp',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['lead-scoring', 'nurturing', 'automation', 'segmentation'],
    icon: <Target className="w-5 h-5" />,
    triggers: ['Email opened', 'Link clicked', 'Form submitted', 'Page visited', 'Download completed'],
    actions: ['Update lead score', 'Move to segment', 'Trigger nurture sequence', 'Add tag', 'Send notification'],
    parameters: [
      {
        name: 'scoringRules',
        label: 'Scoring Rules',
        type: 'text',
        required: true,
        description: 'Lead scoring rules (JSON format)',
        defaultValue: '{"email_open": 1, "link_click": 5, "form_submit": 10, "page_visit": 2}'
      },
      {
        name: 'segmentThresholds',
        label: 'Segment Thresholds',
        type: 'text',
        required: true,
        description: 'Lead score thresholds for segments',
        defaultValue: '{"cold": "0-9", "warm": "10-24", "hot": "25+"}'
      },
      {
        name: 'nurtureSequences',
        label: 'Nurture Sequences',
        type: 'text',
        required: true,
        description: 'Email sequences for each segment',
        defaultValue: '{"cold": "Welcome Series", "warm": "Educational Series", "hot": "Sales Sequence"}'
      },
      {
        name: 'dataSource',
        label: 'Engagement Data Source',
        type: 'select',
        required: true,
        description: 'Source of engagement data',
        options: ['Mailchimp only', 'Mailchimp + Website', 'Mailchimp + CRM', 'Multi-channel'],
        defaultValue: 'Mailchimp + Website'
      },
      {
        name: 'notificationRules',
        label: 'Sales Team Notifications',
        type: 'text',
        required: false,
        description: 'When to notify sales team',
        defaultValue: '{"lead_score": ">25", "hot_segment": true, "no_activity_30d": false}'
      }
    ],
    example: 'Score leads based on email engagement and automatically enroll hot leads in sales sequences',
    useCases: [
      'Lead qualification',
      'Sales acceleration',
      'Revenue optimization',
      'Marketing attribution'
    ]
  },
  {
    id: 'mailchimp-abandoned-cart-recovery',
    name: 'Mailchimp Abandoned Cart Recovery',
    description: 'Recover abandoned carts through automated email sequences with personalized product recommendations',
    category: 'E-commerce Recovery',
    platform: 'Mailchimp',
    difficulty: 'Intermediate',
    estimatedTime: '25 minutes',
    tags: ['abandoned-cart', 'recovery', 'personalization', 'ecommerce'],
    icon: <RefreshCw className="w-5 h-5" />,
    triggers: ['Cart abandoned', 'Checkout started', 'Payment failed', '1 hour passed', '24 hours passed'],
    actions: ['Send recovery email', 'Include product recommendations', 'Offer discount', 'Update customer journey'],
    parameters: [
      {
        name: 'recoveryTimeline',
        label: 'Recovery Email Timeline',
        type: 'text',
        required: true,
        description: 'Timeline for recovery emails',
        defaultValue: '1h,24h,72h'
      },
      {
        name: 'productRecommendationEngine',
        label: 'Recommendation Algorithm',
        type: 'select',
        required: true,
        description: 'How to select products for recommendations',
        options: ['Similar products', 'Bought together', 'Popular items', 'Customer history', 'AI-powered'],
        defaultValue: 'Similar products'
      },
      {
        name: 'discountStrategy',
        label: 'Discount Strategy',
        type: 'text',
        required: false,
        description: 'Discount offer progression',
        defaultValue: '{"email1": "Free shipping", "email2": "10% off", "email3": "15% off"}'
      },
      {
        name: 'cartValueThresholds',
        label: 'Cart Value Thresholds',
        type: 'text',
        required: false,
        description: 'Minimum cart values to trigger recovery',
        defaultValue: '{"standard": ">25", "vip": ">100"}'
      },
      {
        name: 'excludeSegments',
        label: 'Exclude Segments',
        type: 'text',
        required: false,
        description: 'Customer segments to exclude from recovery',
        defaultValue: 'recent_customers,employees,vip_customers'
      }
    ],
    example: 'Send 3-email cart recovery sequence with product recommendations and escalating discounts',
    useCases: [
      'Revenue recovery',
      'Customer journey optimization',
      'Sales conversion',
      'E-commerce automation'
    ]
  }
];

// HubSpot Templates
const hubspotTemplates: MarketingTemplate[] = [
  {
    id: 'hubspot-crm-sync',
    name: 'HubSpot CRM Integration & Sync',
    description: 'Automatically sync contact data, activities, and deals between HubSpot and external systems',
    category: 'CRM Integration',
    platform: 'HubSpot',
    difficulty: 'Advanced',
    estimatedTime: '35 minutes',
    tags: ['crm', 'sync', 'contacts', 'deals', 'activities'],
    icon: <Users className="w-5 h-5" />,
    triggers: ['Contact created', 'Deal stage changed', 'Activity logged', 'Property updated', 'Scheduled sync'],
    actions: ['Sync contact data', 'Update deal stage', 'Log activity', 'Create follow-up task', 'Trigger workflow'],
    parameters: [
      {
        name: 'syncDirection',
        label: 'Sync Direction',
        type: 'select',
        required: true,
        description: 'Direction of data synchronization',
        options: ['HubSpot to External', 'External to HubSpot', 'Bi-directional'],
        defaultValue: 'Bi-directional'
      },
      {
        name: 'objectTypes',
        label: 'HubSpot Objects',
        type: 'text',
        required: true,
        description: 'HubSpot objects to sync (comma-separated)',
        defaultValue: 'contacts,deals,companies,activities'
      },
      {
        name: 'fieldMappings',
        label: 'Field Mappings',
        type: 'text',
        required: true,
        description: 'Field mappings between systems (JSON format)',
        defaultValue: '{"email": "email", "firstname": "first_name", "lastname": "last_name", "phone": "phone"}'
      },
      {
        name: 'syncFrequency',
        label: 'Sync Frequency',
        type: 'select',
        required: true,
        description: 'How often to perform synchronization',
        options: ['Real-time', 'Every 15 minutes', 'Hourly', 'Daily', 'Weekly'],
        defaultValue: 'Every 15 minutes'
      },
      {
        name: 'conflictResolution',
        label: 'Conflict Resolution',
        type: 'select',
        required: false,
        description: 'How to handle data conflicts',
        options: ['Last modified wins', 'Source priority', 'Manual review', 'Append data'],
        defaultValue: 'Last modified wins'
      }
    ],
    example: 'Bi-directional sync of contacts and deals between HubSpot and Salesforce every 15 minutes',
    useCases: [
      'Data synchronization',
      'Lead management',
      'Sales alignment',
      'Marketing automation'
    ]
  },
  {
    id: 'hubspot-lead-qualification',
    name: 'HubSpot Lead Qualification & Routing',
    description: 'Automatically qualify leads using HubSpot forms and workflows, then route to appropriate sales teams',
    category: 'Lead Management',
    platform: 'HubSpot',
    difficulty: 'Intermediate',
    estimatedTime: '25 minutes',
    tags: ['lead-qualification', 'routing', 'automation', 'sales'],
    icon: <UserPlus className="w-5 h-5" />,
    triggers: ['Form submitted', 'Email opened', 'Page visited', 'Download completed', 'Demo requested'],
    actions: ['Score lead', 'Update lifecycle stage', 'Assign owner', 'Create task', 'Trigger sequence'],
    parameters: [
      {
        name: 'qualificationCriteria',
        label: 'Lead Qualification Criteria',
        type: 'text',
        required: true,
        description: 'Criteria for lead qualification (JSON format)',
        defaultValue: '{"job_title": ["Director", "VP", "CEO"], "company_size": ">50", "budget": ">10000"}'
      },
      {
        name: 'scoringWeights',
        label: 'Scoring Weights',
        type: 'text',
        required: true,
        description: 'Point weights for different activities',
        defaultValue: '{"form_submit": 20, "email_open": 2, "demo_request": 50, "content_download": 15}'
      },
      {
        name: 'routingRules',
        label: 'Routing Rules',
        type: 'text',
        required: true,
        description: 'Rules for assigning leads to sales teams',
        defaultValue: '{"enterprise": "sales_team_a", "mid_market": "sales_team_b", "smb": "sales_team_c"}'
      },
      {
        name: 'notificationChannels',
        label: 'Notification Channels',
        type: 'text',
        required: false,
        description: 'Channels to notify sales team',
        defaultValue: '{"email": "sales@company.com", "slack": "#sales-leads", "assignee_notification": true}'
      },
      {
        name: 'slaThresholds',
        label: 'Response SLA (Hours)',
        type: 'number',
        required: false,
        description: 'Response time SLA by lead score',
        defaultValue: '{"hot": 1, "warm": 4, "cold": 24}'
      }
    ],
    example: 'Automatically qualify incoming leads and route hot leads to senior sales reps within 1 hour',
    useCases: [
      'Sales lead management',
      'Account-based marketing',
      'Sales efficiency',
      'Lead prioritization'
    ]
  },
  {
    id: 'hubspot-customer-lifecycle',
    name: 'HubSpot Customer Lifecycle Automation',
    description: 'Automate customer lifecycle stages from lead to customer with personalized touchpoints',
    category: 'Customer Lifecycle',
    platform: 'HubSpot',
    difficulty: 'Advanced',
    estimatedTime: '40 minutes',
    tags: ['lifecycle', 'automation', 'customer-journey', 'personalization'],
    icon: <TrendingUp className="w-5 h-5" />,
    triggers: ['Lead created', 'MQL reached', 'SQL reached', 'Opportunity created', 'Customer closed won'],
    actions: ['Update lifecycle stage', 'Trigger onboarding', 'Send welcome series', 'Schedule check-ins', 'Create success plan'],
    parameters: [
      {
        name: 'lifecycleStages',
        label: 'Lifecycle Stages',
        type: 'text',
        required: true,
        description: 'Lifecycle stages and triggers',
        defaultValue: '{"subscriber": "form_submit", "lead": "mql", "mql": "score_20", "sql": "sales_ready", "opportunity": "deal_created"}'
      },
      {
        name: 'touchpointTriggers',
        label: 'Touchpoint Triggers',
        type: 'text',
        required: true,
        description: 'When to send touchpoint communications',
        defaultValue: '{"new_lead": "welcome_email", "mql": "nurture_sequence", "customer": "onboarding_series"}'
      },
      {
        name: 'personalizationData',
        label: 'Personalization Fields',
        type: 'text',
        required: true,
        description: 'Data fields for personalization',
        defaultValue: 'first_name,company,industry,use_case,team_size'
      },
      {
        name: 'handoffRules',
        label: 'Team Handoff Rules',
        type: 'text',
        required: true,
        description: 'When to handoff between teams',
        defaultValue: '{"marketing_to_sales": "sql_reached", "sales_to_success": "closed_won"}'
      },
      {
        name: 'successMetrics',
        label: 'Success Metrics',
        type: 'text',
        required: false,
        description: 'Metrics to track for optimization',
        defaultValue: 'conversion_rate,time_to_conversion,customer_ltv,churn_rate'
      }
    ],
    example: 'Automated customer journey from lead capture through onboarding with personalized touchpoints',
    useCases: [
      'Customer onboarding',
      'Revenue optimization',
      'Sales acceleration',
      'Customer success automation'
    ]
  }
];

// SendGrid Templates
const sendGridTemplates: MarketingTemplate[] = [
  {
    id: 'sendgrid-transactional-emails',
    name: 'SendGrid Transactional Email Automation',
    description: 'Automate transactional emails including order confirmations, password resets, and account notifications',
    category: 'Transactional Email',
    platform: 'SendGrid',
    difficulty: 'Beginner',
    estimatedTime: '15 minutes',
    tags: ['transactional', 'automation', 'notifications', 'confirmations'],
    icon: <Mail className="w-5 h-5" />,
    triggers: ['Order placed', 'Password reset', 'Account created', 'Payment processed', 'Subscription renewed'],
    actions: ['Send email', 'Include dynamic data', 'Add attachments', 'Track opens/clicks', 'Handle failures'],
    parameters: [
      {
        name: 'emailTypes',
        label: 'Email Types',
        type: 'text',
        required: true,
        description: 'Types of transactional emails to send',
        defaultValue: 'order_confirmation,password_reset,account_welcome,payment_receipt'
      },
      {
        name: 'templateMapping',
        label: 'Template Mapping',
        type: 'text',
        required: true,
        description: 'Map triggers to email templates',
        defaultValue: '{"order": "order_confirmation", "reset": "password_reset", "signup": "welcome_email"}'
      },
      {
        name: 'dynamicData',
        label: 'Dynamic Data Fields',
        type: 'text',
        required: true,
        description: 'Data fields to include in emails',
        defaultValue: 'customer_name,order_number,product_details,total_amount,tracking_info'
      },
      {
        name: 'retrySettings',
        label: 'Retry Settings',
        type: 'text',
        required: false,
        description: 'Retry settings for failed emails',
        defaultValue: '{"max_retries": 3, "retry_interval": "5m", "fallback_action": "queue_for_manual"}'
      },
      {
        name: 'trackingEnabled',
        label: 'Enable Tracking',
        type: 'boolean',
        required: false,
        description: 'Track email opens, clicks, and bounces',
        defaultValue: 'true'
      }
    ],
    example: 'Send order confirmation emails with tracking info and order details automatically',
    useCases: [
      'Order confirmations',
      'Password resets',
      'Account notifications',
      'Payment receipts'
    ]
  },
  {
    id: 'sendgrid-event-triggered-campaigns',
    name: 'SendGrid Event-Triggered Campaigns',
    description: 'Create sophisticated email campaigns triggered by user behavior and events',
    category: 'Behavioral Marketing',
    platform: 'SendGrid',
    difficulty: 'Advanced',
    estimatedTime: '35 minutes',
    tags: ['behavioral', 'campaigns', 'automation', 'personalization'],
    icon: <Zap className="w-5 h-5" />,
    triggers: ['Event fired', 'User behavior', 'Date/time', 'API webhook', 'External system'],
    actions: ['Send campaign', 'Update user profile', 'Score user', 'Add to segment', 'Trigger follow-up'],
    parameters: [
      {
        name: 'eventSources',
        label: 'Event Sources',
        type: 'text',
        required: true,
        description: 'Sources of behavioral events',
        defaultValue: 'web_analytics,app_events,purchase_data,engagement_metrics'
      },
      {
        name: 'campaignTriggers',
        label: 'Campaign Triggers',
        type: 'text',
        required: true,
        description: 'Event-trigger combinations',
        defaultValue: '{"app_inactive_7d": "reactivation_campaign", "purchase_abandoned_cart": "cart_recovery"}'
      },
      {
        name: 'behavioralScoring',
        label: 'Behavioral Scoring',
        type: 'text',
        required: false,
        description: 'Scoring based on user actions',
        defaultValue: '{"high_engagement": ">80", "churn_risk": "<20", "purchase_frequency": "monthly"}'
      },
      {
        name: 'suppressionRules',
        label: 'Suppression Rules',
        type: 'text',
        required: false,
        description: 'When to suppress campaigns',
        defaultValue: '{"unsubscribed": true, "recent_purchase": "3d", "support_ticket": "open"}'
      },
      {
        name: 'campaignAnalytics',
        label: 'Analytics Tracking',
        type: 'text',
        required: false,
        description: 'Metrics to track for campaign optimization',
        defaultValue: 'open_rate,click_rate,conversion_rate,revenue_attributed'
      }
    ],
    example: 'Trigger reactivation campaigns for users inactive for 7 days with personalized content',
    useCases: [
      'User reactivation',
      'Churn prevention',
      'Behavioral marketing',
      'Customer win-back'
    ]
  },
  {
    id: 'sendgrid-deliverability-optimization',
    name: 'SendGrid Email Deliverability Optimization',
    description: 'Monitor and optimize email deliverability with automated domain authentication and reputation management',
    category: 'Deliverability',
    platform: 'SendGrid',
    difficulty: 'Advanced',
    estimatedTime: '45 minutes',
    tags: ['deliverability', 'authentication', 'reputation', 'monitoring'],
    icon: <MailOpen className="w-5 h-5" />,
    triggers: ['Bounce detected', 'Spam complaint', 'Low engagement', 'Authentication failure', 'Domain issue'],
    actions: ['Update sender reputation', 'Adjust sending rates', 'Authenticate domain', 'Pause campaigns', 'Send alerts'],
    parameters: [
      {
        name: 'reputationThresholds',
        label: 'Reputation Thresholds',
        type: 'text',
        required: true,
        description: 'Reputation scores for different actions',
        defaultValue: '{"excellent": ">95", "good": "80-95", "poor": "<80", "critical": "<70"}'
      },
      {
        name: 'authenticationSetup',
        label: 'Authentication Methods',
        type: 'text',
        required: true,
        description: 'Email authentication to configure',
        defaultValue: 'SPF,DKIM,DMARC,BIMI'
      },
      {
        name: 'sendingLimits',
        label: 'Sending Rate Limits',
        type: 'text',
        required: false,
        description: 'Daily/hourly sending limits by reputation',
        defaultValue: '{"excellent": "unlimited", "good": "10000/day", "poor": "1000/day", "critical": "suspend"}'
      },
      {
        name: 'monitoringRules',
        label: 'Monitoring Rules',
        type: 'text',
        required: true,
        description: 'What to monitor for deliverability',
        defaultValue: 'bounce_rate,spam_complaints,engagement_rates,authentication_status'
      },
      {
        name: 'alertChannels',
        label: 'Alert Channels',
        type: 'text',
        required: false,
        description: 'Channels for deliverability alerts',
        defaultValue: '{"email": "marketing@company.com", "slack": "#email-alerts", "escalation": "immediate"}'
      }
    ],
    example: 'Monitor email reputation and automatically adjust sending rates to maintain >95% deliverability',
    useCases: [
      'Email reputation management',
      'Deliverability optimization',
      'Authentication management',
      'Compliance monitoring'
    ]
  }
];

const allTemplates = [
  ...mailchimpTemplates,
  ...hubspotTemplates,
  ...sendGridTemplates
];

interface TemplateCardProps {
  template: MarketingTemplate;
  onSelect: (template: MarketingTemplate) => void;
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

interface MarketingTemplatesProps {
  onTemplateSelect?: (template: MarketingTemplate) => void;
}

export function MarketingTemplates({ onTemplateSelect }: MarketingTemplatesProps) {
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = React.useState<MarketingTemplate | null>(null);

  const platforms = ['All', ...new Set(allTemplates.map(t => t.platform))];
  
  const filteredTemplates = selectedPlatform === 'All' 
    ? allTemplates 
    : allTemplates.filter(t => t.platform === selectedPlatform);

  const handleTemplateSelect = (template: MarketingTemplate) => {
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
            <Settings className="w-4 h-4 mr-2" />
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
          <h1 className="text-3xl font-bold">Marketing Automation Templates</h1>
          <p className="text-muted-foreground">
            Pre-built integration templates for Mailchimp, HubSpot, and SendGrid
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

export default MarketingTemplates;