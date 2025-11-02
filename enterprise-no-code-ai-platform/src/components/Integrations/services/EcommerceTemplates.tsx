import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ShoppingBag,
  CreditCard,
  DollarSign,
  TrendingUp,
  Package,
  Users,
  Mail,
  BarChart3,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Plus,
  Settings,
  ShoppingCart,
  Zap,
  Globe,
  Calendar
} from 'lucide-react';

interface EcommerceTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  platform: 'Shopify' | 'WooCommerce' | 'Stripe';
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

// Shopify Templates
const shopifyTemplates: EcommerceTemplate[] = [
  {
    id: 'shopify-order-sync',
    name: 'Shopify Order Synchronization',
    description: 'Automatically sync orders between Shopify and external systems like CRM, inventory management, or accounting',
    category: 'Order Management',
    platform: 'Shopify',
    difficulty: 'Beginner',
    estimatedTime: '15 minutes',
    tags: ['orders', 'sync', 'crm', 'automation'],
    icon: <ShoppingCart className="w-5 h-5" />,
    triggers: ['Order placed', 'Order fulfilled', 'Order cancelled', 'Payment received'],
    actions: ['Sync order data', 'Update inventory', 'Send notification', 'Create invoice', 'Tag customer'],
    parameters: [
      {
        name: 'shopifyStore',
        label: 'Shopify Store URL',
        type: 'text',
        required: true,
        description: 'Your Shopify store URL',
        defaultValue: 'your-store.myshopify.com'
      },
      {
        name: 'syncDestination',
        label: 'Sync Destination',
        type: 'select',
        required: true,
        description: 'Where to sync order data',
        options: ['Salesforce', 'HubSpot', 'Google Sheets', 'Custom API', 'Zapier'],
        defaultValue: 'Google Sheets'
      },
      {
        name: 'orderFilters',
        label: 'Order Filters',
        type: 'text',
        required: false,
        description: 'Filter orders by status (comma-separated)',
        defaultValue: 'paid,fulfilled,pending'
      },
      {
        name: 'syncFrequency',
        label: 'Sync Frequency',
        type: 'select',
        required: true,
        description: 'How often to sync orders',
        options: ['Real-time', 'Every 15 minutes', 'Hourly', 'Daily'],
        defaultValue: 'Real-time'
      },
      {
        name: 'includeCustomerData',
        label: 'Include Customer Data',
        type: 'boolean',
        required: false,
        description: 'Sync customer information with orders',
        defaultValue: 'true'
      }
    ],
    example: 'Automatically sync all new Shopify orders to Google Sheets for inventory tracking',
    useCases: [
      'Inventory management',
      'Customer service tracking',
      'Sales reporting',
      'Order fulfillment automation'
    ]
  },
  {
    id: 'shopify-abandoned-cart',
    name: 'Shopify Abandoned Cart Recovery',
    description: 'Recover abandoned carts through automated email sequences and notifications',
    category: 'Sales Recovery',
    platform: 'Shopify',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['abandoned-cart', 'email', 'recovery', 'marketing'],
    icon: <Mail className="w-5 h-5" />,
    triggers: ['Cart abandoned', 'Checkout started', 'Payment failed', '1 hour passed'],
    actions: ['Send recovery email', 'Create reminder task', 'Apply discount code', 'Update customer segment'],
    parameters: [
      {
        name: 'recoveryEmails',
        label: 'Recovery Email Sequence',
        type: 'text',
        required: true,
        description: 'Email sequence timing (e.g., 1h,24h,72h)',
        defaultValue: '1h,24h'
      },
      {
        name: 'discountCode',
        label: 'Discount Code',
        type: 'text',
        required: false,
        description: 'Discount code to offer in recovery emails',
        defaultValue: 'COMEBACK10'
      },
      {
        name: 'emailTemplate',
        label: 'Email Template',
        type: 'select',
        required: true,
        description: 'Template for recovery emails',
        options: ['Cart Abandonment V1', 'Limited Offer', 'Friendly Reminder', 'Custom Template'],
        defaultValue: 'Cart Abandonment V1'
      },
      {
        name: 'excludeConditions',
        label: 'Exclude Conditions',
        type: 'text',
        required: false,
        description: 'Conditions to exclude from recovery (JSON)',
        defaultValue: '{"customer_tags": ["VIP", "Wholesale"], "cart_value": "<20"}'
      },
      {
        name: 'trackingEnabled',
        label: 'Enable Recovery Tracking',
        type: 'boolean',
        required: false,
        description: 'Track recovery rate and performance',
        defaultValue: 'true'
      }
    ],
    example: 'Send personalized recovery emails 1 hour and 24 hours after cart abandonment',
    useCases: [
      'Revenue recovery',
      'Customer retention',
      'Sales optimization',
      'Marketing automation'
    ]
  },
  {
    id: 'shopify-inventory-alerts',
    name: 'Shopify Inventory Management',
    description: 'Monitor inventory levels and automatically reorder or alert when stock is low',
    category: 'Inventory Management',
    platform: 'Shopify',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['inventory', 'alerts', 'reordering', 'stock-management'],
    icon: <Package className="w-5 h-5" />,
    triggers: ['Stock level reached', 'Product out of stock', 'Daily inventory check', 'Sales spike'],
    actions: ['Send low stock alert', 'Create purchase order', 'Update product status', 'Pause ads'],
    parameters: [
      {
        name: 'lowStockThreshold',
        label: 'Low Stock Threshold',
        type: 'number',
        required: true,
        description: 'Number of units that triggers low stock alert',
        defaultValue: '10'
      },
      {
        name: 'outOfStockAction',
        label: 'Out of Stock Action',
        type: 'select',
        required: true,
        description: 'Action when product goes out of stock',
        options: ['Hide product', 'Show "Out of Stock"', 'Create backorder', 'Redirect to similar'],
        defaultValue: 'Show "Out of Stock"'
      },
      {
        name: 'reorderPoints',
        label: 'Reorder Points',
        type: 'text',
        required: false,
        description: 'Product-specific reorder points (JSON format)',
        defaultValue: '{"product-1": 50, "product-2": 25}'
      },
      {
        name: 'notificationRecipients',
        label: 'Notification Recipients',
        type: 'email',
        required: true,
        description: 'Email addresses for inventory alerts',
        defaultValue: 'inventory@company.com'
      },
      {
        name: 'supplierIntegration',
        label: 'Supplier Integration',
        type: 'select',
        required: false,
        description: 'Integrate with supplier for auto-reordering',
        options: ['None', 'Supplier API', 'Email reorder', 'Generate PDF PO'],
        defaultValue: 'None'
      }
    ],
    example: 'Alert inventory manager when stock drops below 10 units and auto-hide out-of-stock products',
    useCases: [
      'Stock management',
      'Supplier coordination',
      'Demand forecasting',
      'Automated reordering'
    ]
  }
];

// WooCommerce Templates
const wooCommerceTemplates: EcommerceTemplate[] = [
  {
    id: 'woocommerce-customer-segmentation',
    name: 'WooCommerce Customer Segmentation',
    description: 'Automatically segment customers based on purchase behavior and trigger targeted campaigns',
    category: 'Customer Management',
    platform: 'WooCommerce',
    difficulty: 'Intermediate',
    estimatedTime: '25 minutes',
    tags: ['customer-segmentation', 'marketing', 'automation', 'targeting'],
    icon: <Users className="w-5 h-5" />,
    triggers: ['Purchase completed', 'Order value reached', 'Frequency milestone', 'Product purchased'],
    actions: ['Add to segment', 'Trigger campaign', 'Update customer meta', 'Send special offer'],
    parameters: [
      {
        name: 'segmentRules',
        label: 'Segmentation Rules',
        type: 'text',
        required: true,
        description: 'Rules for customer segmentation (JSON format)',
        defaultValue: '{"high_value": {"order_value": ">500", "frequency": ">5"}, "frequent_buyer": {"orders": ">10"}}'
      },
      {
        name: 'campaignMapping',
        label: 'Campaign Mapping',
        type: 'text',
        required: true,
        description: 'Map segments to marketing campaigns',
        defaultValue: '{"high_value": "VIP Campaign", "frequent_buyer": "Loyalty Rewards"}'
      },
      {
        name: 'customerMetaFields',
        label: 'Custom Customer Fields',
        type: 'text',
        required: false,
        description: 'Additional fields to track (comma-separated)',
        defaultValue: 'lifetime_value,last_purchase_date,favorite_category'
      },
      {
        name: 'triggerActions',
        label: 'Trigger Actions',
        type: 'select',
        required: true,
        description: 'Actions to trigger for new segment members',
        options: ['Add tag', 'Send email', 'Apply discount', 'Update list', 'Webhook call'],
        defaultValue: 'Add tag'
      },
      {
        name: 'integrationDestination',
        label: 'Marketing Platform',
        type: 'select',
        required: false,
        description: 'Export segments to marketing platform',
        options: ['Mailchimp', 'Klaviyo', 'ActiveCampaign', 'Custom API'],
        defaultValue: 'Mailchimp'
      }
    ],
    example: 'Automatically add high-value customers to VIP campaign when they spend over $500',
    useCases: [
      'Targeted marketing',
      'Customer lifecycle management',
      'Loyalty programs',
      'Personalized campaigns'
    ]
  },
  {
    id: 'woocommerce-product-sync',
    name: 'WooCommerce Product Synchronization',
    description: 'Sync products across multiple platforms including marketplaces and affiliate networks',
    category: 'Product Management',
    platform: 'WooCommerce',
    difficulty: 'Advanced',
    estimatedTime: '35 minutes',
    tags: ['product-sync', 'marketplace', 'multi-platform', 'inventory'],
    icon: <RefreshCw className="w-5 h-5" />,
    triggers: ['Product updated', 'Price changed', 'Stock updated', 'Manual sync'],
    actions: ['Sync to marketplace', 'Update pricing', 'Update inventory', 'Create marketplace listing'],
    parameters: [
      {
        name: 'marketplacePlatforms',
        label: 'Marketplace Platforms',
        type: 'text',
        required: true,
        description: 'Platforms to sync products to (comma-separated)',
        defaultValue: 'Amazon,eBay,Etsy'
      },
      {
        name: 'syncFields',
        label: 'Fields to Sync',
        type: 'text',
        required: true,
        description: 'Product fields to synchronize',
        defaultValue: 'title,description,price,images,inventory'
      },
      {
        name: 'priceStrategy',
        label: 'Pricing Strategy',
        type: 'select',
        required: true,
        description: 'How to handle pricing across platforms',
        options: ['Exact match', 'Percentage markup', 'Fixed markup', 'Platform-specific'],
        defaultValue: 'Platform-specific'
      },
      {
        name: 'syncFrequency',
        label: 'Sync Frequency',
        type: 'select',
        required: true,
        description: 'How often to synchronize products',
        options: ['Real-time', 'Hourly', 'Daily', 'Manual only'],
        defaultValue: 'Hourly'
      },
      {
        name: 'conflictResolution',
        label: 'Conflict Resolution',
        type: 'select',
        required: false,
        description: 'How to resolve data conflicts',
        options: ['WooCommerce source', 'Latest update wins', 'Manual review', 'Platform priority'],
        defaultValue: 'WooCommerce source'
      }
    ],
    example: 'Automatically sync product inventory and pricing to Amazon and eBay hourly',
    useCases: [
      'Multi-channel selling',
      'Inventory synchronization',
      'Price optimization',
      'Marketplace management'
    ]
  },
  {
    id: 'woocommerce-affiliate-tracking',
    name: 'WooCommerce Affiliate Tracking',
    description: 'Track affiliate sales and automatically calculate commissions and payouts',
    category: 'Affiliate Management',
    platform: 'WooCommerce',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['affiliate', 'tracking', 'commissions', 'payments'],
    icon: <DollarSign className="w-5 h-5" />,
    triggers: ['Order with affiliate', 'Commission threshold reached', 'Monthly payout date', 'Affiliate signup'],
    actions: ['Track affiliate sale', 'Calculate commission', 'Generate payout', 'Send affiliate report'],
    parameters: [
      {
        name: 'commissionStructure',
        label: 'Commission Structure',
        type: 'text',
        required: true,
        description: 'Commission rules by product/category',
        defaultValue: '{"default": "5%", "electronics": "3%", "software": "10%"}'
      },
      {
        name: 'payoutThreshold',
        label: 'Minimum Payout Threshold',
        type: 'number',
        required: true,
        description: 'Minimum amount for affiliate payout',
        defaultValue: '50'
      },
      {
        name: 'payoutSchedule',
        label: 'Payout Schedule',
        type: 'select',
        required: true,
        description: 'How often to process affiliate payouts',
        options: ['Weekly', 'Bi-weekly', 'Monthly', 'Quarterly'],
        defaultValue: 'Monthly'
      },
      {
        name: 'trackingMethod',
        label: 'Tracking Method',
        type: 'select',
        required: true,
        description: 'How to track affiliate referrals',
        options: ['Cookie-based', 'URL parameters', 'Coupon codes', 'UTM tracking'],
        defaultValue: 'Cookie-based'
      },
      {
        name: 'integrationDestination',
        label: 'Reporting Platform',
        type: 'select',
        required: false,
        description: 'Platform for affiliate reporting',
        options: ['Custom dashboard', 'Google Sheets', 'Affiliate network API', 'Email reports'],
        defaultValue: 'Custom dashboard'
      }
    ],
    example: 'Track affiliate sales and calculate 5% commissions with monthly payouts',
    useCases: [
      'Affiliate program management',
      'Commission tracking',
      'Performance reporting',
      'Partner payouts'
    ]
  }
];

// Stripe Templates
const stripeTemplates: EcommerceTemplate[] = [
  {
    id: 'stripe-payment-reconciliation',
    name: 'Stripe Payment Reconciliation',
    description: 'Automatically reconcile Stripe payments with accounting systems and generate financial reports',
    category: 'Financial Management',
    platform: 'Stripe',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['payments', 'reconciliation', 'accounting', 'reporting'],
    icon: <CreditCard className="w-5 h-5" />,
    triggers: ['Payment succeeded', 'Payment failed', 'Refund processed', 'Daily batch', 'Monthly close'],
    actions: ['Record transaction', 'Update accounting', 'Generate report', 'Send notification', 'Flag discrepancies'],
    parameters: [
      {
        name: 'accountingSystem',
        label: 'Accounting System',
        type: 'select',
        required: true,
        description: 'Accounting system to sync with',
        options: ['QuickBooks', 'Xero', 'NetSuite', 'Sage', 'Custom API'],
        defaultValue: 'QuickBooks'
      },
      {
        name: 'reconciliationRules',
        label: 'Reconciliation Rules',
        type: 'text',
        required: true,
        description: 'Rules for automatic reconciliation',
        defaultValue: '{"auto_match": true, "variance_threshold": "1%"}'
      },
      {
        name: 'reportFrequency',
        label: 'Report Frequency',
        type: 'select',
        required: true,
        description: 'How often to generate financial reports',
        options: ['Daily', 'Weekly', 'Monthly', 'Quarterly'],
        defaultValue: 'Daily'
      },
      {
        name: 'notificationRules',
        label: 'Notification Rules',
        type: 'text',
        required: false,
        description: 'When to send reconciliation alerts',
        defaultValue: '{"failed_payments": true, "large_transactions": ">10000", "reconciliation_errors": true}'
      },
      {
        name: 'dataRetention',
        label: 'Data Retention (Months)',
        type: 'number',
        required: false,
        description: 'How long to keep reconciliation data',
        defaultValue: '24'
      }
    ],
    example: 'Daily reconciliation of Stripe payments with QuickBooks and alerts for discrepancies',
    useCases: [
      'Financial reconciliation',
      'Tax preparation',
      'Cash flow management',
      'Audit preparation'
    ]
  },
  {
    id: 'stripe-subscription-management',
    name: 'Stripe Subscription Management',
    description: 'Automate subscription billing, renewals, and dunning management',
    category: 'Subscription Management',
    platform: 'Stripe',
    difficulty: 'Intermediate',
    estimatedTime: '25 minutes',
    tags: ['subscriptions', 'billing', 'renewals', 'dunning'],
    icon: <RefreshCw className="w-5 h-5" />,
    triggers: ['Subscription renewal', 'Payment failed', 'Trial ending', 'Subscription cancelled'],
    actions: ['Process billing', 'Send renewal notice', 'Handle failed payment', 'Update subscription', 'Apply retention strategy'],
    parameters: [
      {
        name: 'billingCycles',
        label: 'Billing Cycles',
        type: 'text',
        required: true,
        description: 'Subscription billing frequencies',
        defaultValue: 'monthly,quarterly,annual'
      },
      {
        name: 'retentionStrategies',
        label: 'Dunning Strategies',
        type: 'text',
        required: true,
        description: 'Actions for failed payments by attempt number',
        defaultValue: '{"attempt_1": "retry_3days", "attempt_2": "email_reminder", "attempt_3": "downgrade_plan"}'
      },
      {
        name: 'trialHandling',
        label: 'Trial Conversion',
        type: 'select',
        required: true,
        description: 'How to handle trial conversions',
        options: ['Auto-convert', 'Email reminder', 'Manual approval', 'Extend trial'],
        defaultValue: 'Email reminder'
      },
      {
        name: 'communicationTemplate',
        label: 'Email Templates',
        type: 'select',
        required: true,
        description: 'Email templates for subscription lifecycle',
        options: ['Default Templates', 'Branded Templates', 'Custom HTML'],
        defaultValue: 'Branded Templates'
      },
      {
        name: 'analyticsDestination',
        label: 'Analytics Platform',
        type: 'select',
        required: false,
        description: 'Platform for subscription analytics',
        options: ['Google Analytics', 'Mixpanel', 'Custom dashboard', 'CSV export'],
        defaultValue: 'Custom dashboard'
      }
    ],
    example: 'Automated subscription billing with 3-attempt dunning and retention emails',
    useCases: [
      'SaaS billing',
      'Subscription churn reduction',
      'Revenue optimization',
      'Customer lifecycle management'
    ]
  },
  {
    id: 'stripe-fraud-detection',
    name: 'Stripe Fraud Detection & Prevention',
    description: 'Automatically detect and prevent fraudulent transactions using machine learning rules',
    category: 'Risk Management',
    platform: 'Stripe',
    difficulty: 'Advanced',
    estimatedTime: '40 minutes',
    tags: ['fraud', 'security', 'risk', 'machine-learning'],
    icon: <Zap className="w-5 h-5" />,
    triggers: ['High-risk payment', 'Velocity anomaly', 'Geo anomaly', 'Card pattern suspicious'],
    actions: ['Block payment', 'Request verification', 'Flag for review', 'Send alert', 'Update risk score'],
    parameters: [
      {
        name: 'riskThresholds',
        label: 'Risk Score Thresholds',
        type: 'text',
        required: true,
        description: 'Risk score thresholds for different actions',
        defaultValue: '{"low": "<30", "medium": "30-70", "high": ">70"}'
      },
      {
        name: 'verificationMethods',
        label: 'Verification Methods',
        type: 'select',
        required: true,
        description: 'Methods to verify suspicious transactions',
        options: ['3D Secure', 'SMS verification', 'Email verification', 'Manual review', 'Phone call'],
        defaultValue: '3D Secure'
      },
      {
        name: 'blacklistRules',
        label: 'Blacklist Rules',
        type: 'text',
        required: false,
        description: 'Patterns to automatically block',
        defaultValue: '{"emails": "*@tempmail.com", "ips": "192.168.1.*", "cards": "BIN:411111"}'
      },
      {
        name: 'notificationChannels',
        label: 'Alert Channels',
        type: 'text',
        required: false,
        description: 'Channels to send fraud alerts',
        defaultValue: '{"email": "security@company.com", "slack": "#fraud-alerts"}'
      },
      {
        name: 'learningEnabled',
        label: 'Enable Machine Learning',
        type: 'boolean',
        required: false,
        description: 'Use ML to improve fraud detection over time',
        defaultValue: 'true'
      }
    ],
    example: 'Block payments with risk score > 70 and request 3D Secure verification for medium-risk transactions',
    useCases: [
      'Payment security',
      'Chargeback prevention',
      'Risk management',
      'Compliance requirements'
    ]
  }
];

const allTemplates = [
  ...shopifyTemplates,
  ...wooCommerceTemplates,
  ...stripeTemplates
];

interface TemplateCardProps {
  template: EcommerceTemplate;
  onSelect: (template: EcommerceTemplate) => void;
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

interface EcommerceTemplatesProps {
  onTemplateSelect?: (template: EcommerceTemplate) => void;
}

export function EcommerceTemplates({ onTemplateSelect }: EcommerceTemplatesProps) {
  const [selectedPlatform, setSelectedPlatform] = React.useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = React.useState<EcommerceTemplate | null>(null);

  const platforms = ['All', ...new Set(allTemplates.map(t => t.platform))];
  
  const filteredTemplates = selectedPlatform === 'All' 
    ? allTemplates 
    : allTemplates.filter(t => t.platform === selectedPlatform);

  const handleTemplateSelect = (template: EcommerceTemplate) => {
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
          <h1 className="text-3xl font-bold">E-commerce Templates</h1>
          <p className="text-muted-foreground">
            Pre-built integration templates for Shopify, WooCommerce, and Stripe
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Import Custom Template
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

export default EcommerceTemplates;