import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Globe,
  Code,
  Database,
  Cloud,
  Zap,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Plus,
  Settings,
  Link,
  Shield,
  BarChart3,
  GitBranch,
  ArrowRightLeft,
  FileText,
  Key,
  Clock
} from 'lucide-react';

interface ApiTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  apiType: 'REST' | 'GraphQL' | 'SOAP' | 'Webhook';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  tags: string[];
  icon: React.ReactNode;
  triggers: string[];
  actions: string[];
  parameters: {
    name: string;
    label: string;
    type: 'text' | 'email' | 'select' | 'number' | 'boolean' | 'datetime' | 'url' | 'json';
    required: boolean;
    description: string;
    options?: string[];
    defaultValue?: string;
  }[];
  example: string;
  useCases: string[];
}

// REST API Templates
const restApiTemplates: ApiTemplate[] = [
  {
    id: 'rest-crud-operations',
    name: 'REST API CRUD Operations',
    description: 'Complete CRUD (Create, Read, Update, Delete) operations template for REST APIs',
    category: 'Data Operations',
    apiType: 'REST',
    difficulty: 'Beginner',
    estimatedTime: '15 minutes',
    tags: ['crud', 'rest', 'data', 'operations'],
    icon: <Database className="w-5 h-5" />,
    triggers: ['Manual trigger', 'Scheduled time', 'File upload', 'Web form submission'],
    actions: ['GET data', 'POST new record', 'PUT update record', 'DELETE record', 'Batch operations'],
    parameters: [
      {
        name: 'apiBaseUrl',
        label: 'API Base URL',
        type: 'url',
        required: true,
        description: 'Base URL of the REST API',
        defaultValue: 'https://api.example.com/v1'
      },
      {
        name: 'endpoints',
        label: 'API Endpoints',
        type: 'text',
        required: true,
        description: 'Endpoint paths for CRUD operations',
        defaultValue: '/users,/users/{id},/users/{id},/users/{id}'
      },
      {
        name: 'authentication',
        label: 'Authentication Method',
        type: 'select',
        required: true,
        description: 'How to authenticate with the API',
        options: ['API Key', 'Bearer Token', 'Basic Auth', 'OAuth 2.0', 'None'],
        defaultValue: 'API Key'
      },
      {
        name: 'headers',
        label: 'Request Headers',
        type: 'json',
        required: false,
        description: 'Additional headers to include (JSON format)',
        defaultValue: '{"Content-Type": "application/json", "Accept": "application/json"}'
      },
      {
        name: 'rateLimiting',
        label: 'Rate Limiting',
        type: 'text',
        required: false,
        description: 'Rate limiting configuration',
        defaultValue: '{"requests_per_minute": 60, "requests_per_hour": 1000}'
      }
    ],
    example: 'Sync customer data with external CRM using REST API endpoints',
    useCases: [
      'Data synchronization',
      'External system integration',
      'Database operations',
      'API workflow automation'
    ]
  },
  {
    id: 'rest-webhook-handler',
    name: 'REST Webhook Event Handler',
    description: 'Handle incoming webhook events from external services and trigger automated responses',
    category: 'Event Processing',
    apiType: 'REST',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['webhook', 'events', 'automation', 'integration'],
    icon: <Zap className="w-5 h-5" />,
    triggers: ['Webhook received', 'Event fired', 'External system event', 'Status change'],
    actions: ['Validate signature', 'Parse payload', 'Process event', 'Trigger workflow', 'Send response'],
    parameters: [
      {
        name: 'webhookUrl',
        label: 'Webhook Endpoint URL',
        type: 'url',
        required: true,
        description: 'URL to receive webhook events',
        defaultValue: 'https://your-app.com/webhooks/events'
      },
      {
        name: 'secretKey',
        label: 'Webhook Secret',
        type: 'text',
        required: true,
        description: 'Secret key to verify webhook authenticity',
        defaultValue: 'your-webhook-secret-key'
      },
      {
        name: 'eventTypes',
        label: 'Event Types to Handle',
        type: 'text',
        required: true,
        description: 'Types of events to process (comma-separated)',
        defaultValue: 'user.created,order.paid,subscription.updated'
      },
      {
        name: 'responseStrategy',
        label: 'Response Strategy',
        type: 'select',
        required: true,
        description: 'How to handle webhook responses',
        options: ['Immediate 200', 'Async processing', 'Queue for retry', 'Custom response'],
        defaultValue: 'Immediate 200'
      },
      {
        name: 'retryPolicy',
        label: 'Retry Policy',
        type: 'text',
        required: false,
        description: 'Retry configuration for failed webhooks',
        defaultValue: '{"max_retries": 3, "backoff_multiplier": 2, "max_backoff": "1h"}'
      }
    ],
    example: 'Process payment webhook events and update order status in your system',
    useCases: [
      'Payment processing',
      'Third-party integrations',
      'Real-time event handling',
      'System synchronization'
    ]
  },
  {
    id: 'rest-data-transformation',
    name: 'REST API Data Transformation',
    description: 'Transform data between different API formats with mapping and validation',
    category: 'Data Processing',
    apiType: 'REST',
    difficulty: 'Advanced',
    estimatedTime: '30 minutes',
    tags: ['transformation', 'mapping', 'validation', 'restructuring'],
    icon: <GitBranch className="w-5 h-5" />,
    triggers: ['Data received', 'Transformation scheduled', 'Manual trigger', 'Batch process'],
    actions: ['Extract data', 'Transform format', 'Validate schema', 'Map fields', 'Load to destination'],
    parameters: [
      {
        name: 'sourceApi',
        label: 'Source API Configuration',
        type: 'json',
        required: true,
        description: 'Source API endpoint and credentials',
        defaultValue: '{"url": "https://source-api.com/data", "method": "GET", "headers": {"Authorization": "Bearer token"}}'
      },
      {
        name: 'targetApi',
        label: 'Target API Configuration',
        type: 'json',
        required: true,
        description: 'Target API endpoint and credentials',
        defaultValue: '{"url": "https://target-api.com/records", "method": "POST", "headers": {"Content-Type": "application/json"}}'
      },
      {
        name: 'fieldMappings',
        label: 'Field Mapping Rules',
        type: 'json',
        required: true,
        description: 'Rules for mapping fields between systems',
        defaultValue: '{"source.field1": "target.fieldA", "source.field2": "target.fieldB", "source.field3": "target.fieldC"}'
      },
      {
        name: 'transformationRules',
        label: 'Data Transformation Rules',
        type: 'json',
        required: false,
        description: 'Rules for transforming data values',
        defaultValue: '{"date_format": "YYYY-MM-DD", "uppercase": ["name"], "phone_format": "(XXX) XXX-XXXX"}'
      },
      {
        name: 'validationSchema',
        label: 'Data Validation Schema',
        type: 'json',
        required: false,
        description: 'Schema for validating transformed data',
        defaultValue: '{"required": ["id", "name"], "types": {"id": "string", "age": "number"}}'
      }
    ],
    example: 'Transform customer data from legacy system format to modern API format',
    useCases: [
      'Data migration',
      'System integration',
      'Format standardization',
      'Legacy system modernization'
    ]
  }
];

// GraphQL Templates
const graphqlTemplates: ApiTemplate[] = [
  {
    id: 'graphql-query-automation',
    name: 'GraphQL Query Automation',
    description: 'Automate GraphQL queries for data retrieval and real-time synchronization',
    category: 'Data Query',
    apiType: 'GraphQL',
    difficulty: 'Intermediate',
    estimatedTime: '25 minutes',
    tags: ['graphql', 'query', 'automation', 'data-sync'],
    icon: <Code className="w-5 h-5" />,
    triggers: ['Scheduled time', 'Data needed', 'Manual trigger', 'Cache invalidation'],
    actions: ['Execute query', 'Fetch data', 'Update cache', 'Transform response', 'Store results'],
    parameters: [
      {
        name: 'graphqlEndpoint',
        label: 'GraphQL Endpoint',
        type: 'url',
        required: true,
        description: 'URL of the GraphQL endpoint',
        defaultValue: 'https://api.example.com/graphql'
      },
      {
        name: 'queries',
        label: 'GraphQL Queries',
        type: 'json',
        required: true,
        description: 'GraphQL queries to execute',
        defaultValue: '{"users": "query { users { id name email } }", "products": "query { products { id title price } }"}'
      },
      {
        name: 'authentication',
        label: 'Authentication',
        type: 'select',
        required: true,
        description: 'Authentication method for GraphQL',
        options: ['Bearer Token', 'API Key', 'JWT', 'OAuth 2.0', 'None'],
        defaultValue: 'Bearer Token'
      },
      {
        name: 'caching',
        label: 'Caching Strategy',
        type: 'select',
        required: false,
        description: 'How to cache GraphQL responses',
        options: ['No caching', 'Memory cache', 'Redis cache', 'Database cache'],
        defaultValue: 'Memory cache'
      },
      {
        name: 'errorHandling',
        label: 'Error Handling',
        type: 'text',
        required: false,
        description: 'How to handle GraphQL errors',
        defaultValue: '{"retry_on_error": true, "max_retries": 3, "fallback_data": null}'
      }
    ],
    example: 'Automatically fetch user data every hour from GraphQL API and update local database',
    useCases: [
      'Data synchronization',
      'Real-time updates',
      'API integration',
      'Dashboard data refresh'
    ]
  },
  {
    id: 'graphql-mutation-workflow',
    name: 'GraphQL Mutation Workflow',
    description: 'Execute complex GraphQL mutations with workflow orchestration and rollback capabilities',
    category: 'Data Manipulation',
    apiType: 'GraphQL',
    difficulty: 'Advanced',
    estimatedTime: '35 minutes',
    tags: ['graphql', 'mutation', 'workflow', 'rollback'],
    icon: <ArrowRightLeft className="w-5 h-5" />,
    triggers: ['User action', 'Business process', 'System event', 'Approval received'],
    actions: ['Execute mutations', 'Validate data', 'Handle transactions', 'Rollback on error', 'Log operations'],
    parameters: [
      {
        name: 'mutationSequence',
        label: 'Mutation Sequence',
        type: 'json',
        required: true,
        description: 'Ordered sequence of mutations to execute',
        defaultValue: '[{"name": "createUser", "query": "mutation { createUser(input: $input) { id } }"}, {"name": "sendWelcomeEmail", "query": "mutation { sendEmail(userId: $userId) }"}]'
      },
      {
        name: 'variables',
        label: 'Mutation Variables',
        type: 'json',
        required: true,
        description: 'Variables to pass to mutations',
        defaultValue: '{"input": {"name": "John Doe", "email": "john@example.com"}, "userId": "user-123"}'
      },
      {
        name: 'transactionMode',
        label: 'Transaction Mode',
        type: 'select',
        required: true,
        description: 'How to handle multiple mutations',
        options: ['All or nothing', 'Partial success', 'Individual execution', 'Sequential with validation'],
        defaultValue: 'All or nothing'
      },
      {
        name: 'rollbackStrategy',
        label: 'Rollback Strategy',
        type: 'text',
        required: false,
        description: 'How to rollback on failure',
        defaultValue: '{"enabled": true, "timeout": "30s", "compensating_actions": true}'
      },
      {
        name: 'validationRules',
        label: 'Pre-execution Validation',
        type: 'json',
        required: false,
        description: 'Rules to validate before executing mutations',
        defaultValue: '{"check_permissions": true, "validate_data": true, "confirm_approval": false}'
      }
    ],
    example: 'Complete user onboarding process with multiple GraphQL mutations and rollback on failure',
    useCases: [
      'Business workflows',
      'User onboarding',
      'Complex transactions',
      'System automation'
    ]
  },
  {
    id: 'graphql-subscription-monitor',
    name: 'GraphQL Subscription Monitor',
    description: 'Monitor real-time GraphQL subscriptions and trigger actions based on events',
    category: 'Real-time Monitoring',
    apiType: 'GraphQL',
    difficulty: 'Advanced',
    estimatedTime: '40 minutes',
    tags: ['subscription', 'real-time', 'monitoring', 'events'],
    icon: <RefreshCw className="w-5 h-5" />,
    triggers: ['Subscription event', 'Data changed', 'User action', 'System alert'],
    actions: ['Handle subscription', 'Process event', 'Trigger workflow', 'Update UI', 'Send notifications'],
    parameters: [
      {
        name: 'subscriptions',
        label: 'GraphQL Subscriptions',
        type: 'json',
        required: true,
        description: 'Subscriptions to monitor',
        defaultValue: '{"newMessage": "subscription { newMessage { id text user } }", "orderUpdate": "subscription { orderUpdate { id status } }"}'
      },
      {
        name: 'eventFilters',
        label: 'Event Filters',
        type: 'json',
        required: false,
        description: 'Filters to apply to subscription events',
        defaultValue: '{"newMessage": {"userType": "customer"}, "orderUpdate": {"status": "delivered"}}'
      },
      {
        name: 'reconnectionStrategy',
        label: 'Reconnection Strategy',
        type: 'text',
        required: false,
        description: 'How to handle connection drops',
        defaultValue: '{"auto_reconnect": true, "max_reconnect_attempts": 10, "reconnect_interval": "5s"}'
      },
      {
        name: 'eventProcessing',
        label: 'Event Processing Mode',
        type: 'select',
        required: true,
        description: 'How to process subscription events',
        options: ['Synchronous', 'Asynchronous queue', 'Webhook trigger', 'Database update'],
        defaultValue: 'Asynchronous queue'
      },
      {
        name: 'alerts',
        label: 'Alert Configuration',
        type: 'json',
        required: false,
        description: 'When to send alerts',
        defaultValue: '{"connection_lost": true, "high_volume": ">100/min", "error_rate": ">5%"}'
      }
    ],
    example: 'Monitor real-time order updates and trigger customer notifications',
    useCases: [
      'Real-time dashboards',
      'Live tracking',
      'Event-driven automation',
      'System monitoring'
    ]
  }
];

// Generic API Templates
const genericApiTemplates: ApiTemplate[] = [
  {
    id: 'api-rate-limiter',
    name: 'API Rate Limiting & Throttling',
    description: 'Intelligent rate limiting and throttling for API calls to prevent overload',
    category: 'API Management',
    apiType: 'REST',
    difficulty: 'Intermediate',
    estimatedTime: '20 minutes',
    tags: ['rate-limiting', 'throttling', 'api-management', 'performance'],
    icon: <Clock className="w-5 h-5" />,
    triggers: ['API call', 'Rate limit reached', 'High load detected', 'Scheduled check'],
    actions: ['Limit requests', 'Queue calls', 'Apply backoff', 'Monitor usage', 'Send alerts'],
    parameters: [
      {
        name: 'rateLimits',
        label: 'Rate Limit Configuration',
        type: 'json',
        required: true,
        description: 'Rate limits for different endpoints',
        defaultValue: '{"default": "100/minute", "auth": "10/minute", "premium": "1000/minute"}'
      },
      {
        name: 'throttlingStrategy',
        label: 'Throttling Strategy',
        type: 'select',
        required: true,
        description: 'How to handle rate limit exceeded',
        options: ['Queue requests', 'Reject immediately', 'Exponential backoff', 'Circuit breaker'],
        defaultValue: 'Exponential backoff'
      },
      {
        name: 'priorityLevels',
        label: 'Request Priority Levels',
        type: 'json',
        required: false,
        description: 'Priority levels and their limits',
        defaultValue: '{"critical": "unlimited", "high": "500/hour", "normal": "100/hour", "low": "10/hour"}'
      },
      {
        name: 'monitoring',
        label: 'Usage Monitoring',
        type: 'text',
        required: false,
        description: 'Monitoring and alerting configuration',
        defaultValue: '{"alert_threshold": "80%", "metrics_retention": "30d", "dashboard_enabled": true}'
      },
      {
        name: 'circuitBreaker',
        label: 'Circuit Breaker Settings',
        type: 'json',
        required: false,
        description: 'Circuit breaker configuration',
        defaultValue: '{"failure_threshold": 5, "timeout": "60s", "half_open_max_calls": 3}'
      }
    ],
    example: 'Implement intelligent rate limiting for third-party API calls with priority-based queuing',
    useCases: [
      'API cost management',
      'Service protection',
      'Performance optimization',
      'Resource allocation'
    ]
  },
  {
    id: 'api-authentication-gateway',
    name: 'API Authentication Gateway',
    description: 'Centralized authentication and authorization gateway for multiple APIs',
    category: 'Security',
    apiType: 'REST',
    difficulty: 'Advanced',
    estimatedTime: '45 minutes',
    tags: ['authentication', 'authorization', 'security', 'gateway'],
    icon: <Shield className="w-5 h-5" />,
    triggers: ['API request', 'Token expiration', 'Permission check', 'Security alert'],
    actions: ['Validate token', 'Check permissions', 'Forward request', 'Log security events', 'Handle errors'],
    parameters: [
      {
        name: 'authMethods',
        label: 'Authentication Methods',
        type: 'json',
        required: true,
        description: 'Supported authentication methods',
        defaultValue: '{"jwt": {"enabled": true}, "api_key": {"enabled": true}, "oauth2": {"enabled": false}}'
      },
      {
        name: 'tokenValidation',
        label: 'Token Validation Rules',
        type: 'json',
        required: true,
        description: 'Rules for validating tokens',
        defaultValue: '{"validate_signature": true, "check_expiration": true, "verify_audience": true}'
      },
      {
        name: 'permissionMatrix',
        label: 'Permission Matrix',
        type: 'json',
        required: true,
        description: 'User roles and permissions mapping',
        defaultValue: '{"admin": ["*"], "user": ["read"], "guest": ["public"]}'
      },
      {
        name: 'logging',
        label: 'Security Logging',
        type: 'text',
        required: false,
        description: 'Security event logging configuration',
        defaultValue: '{"log_auth_failures": true, "log_permission_denied": true, "log_rate_limits": false}'
      },
      {
        name: 'failover',
        label: 'Failover Strategy',
        type: 'select',
        required: false,
        description: 'What to do when auth service is down',
        options: ['Deny all requests', 'Allow cached permissions', 'Use backup auth', 'Queue requests'],
        defaultValue: 'Allow cached permissions'
      }
    ],
    example: 'Centralized authentication for microservices with JWT validation and role-based access control',
    useCases: [
      'Microservices security',
      'Zero-trust architecture',
      'Compliance management',
      'Security auditing'
    ]
  },
  {
    id: 'api-monitoring-dashboard',
    name: 'API Monitoring & Analytics',
    description: 'Comprehensive API monitoring with real-time analytics and performance insights',
    category: 'Monitoring',
    apiType: 'REST',
    difficulty: 'Intermediate',
    estimatedTime: '30 minutes',
    tags: ['monitoring', 'analytics', 'performance', 'dashboard'],
    icon: <BarChart3 className="w-5 h-5" />,
    triggers: ['API call', 'Threshold exceeded', 'Error occurred', 'Scheduled report'],
    actions: ['Collect metrics', 'Generate alerts', 'Create reports', 'Update dashboard', 'Store data'],
    parameters: [
      {
        name: 'metricsToTrack',
        label: 'Metrics to Track',
        type: 'text',
        required: true,
        description: 'API metrics to monitor',
        defaultValue: 'response_time,error_rate,throughput,availability,user_satisfaction'
      },
      {
        name: 'alertThresholds',
        label: 'Alert Thresholds',
        type: 'json',
        required: true,
        description: 'Thresholds for triggering alerts',
        defaultValue: '{"response_time": ">2s", "error_rate": ">5%", "availability": "<99%"}'
      },
      {
        name: 'reportingSchedule',
        label: 'Report Schedule',
        type: 'text',
        required: true,
        description: 'How often to generate reports',
        defaultValue: 'daily_summary,weekly_trends,monthly_analysis'
      },
      {
        name: 'dataRetention',
        label: 'Data Retention Policy',
        type: 'text',
        required: false,
        description: 'How long to keep monitoring data',
        defaultValue: '{"raw_data": "90d", "aggregated": "1y", "reports": "7y"}'
      },
      {
        name: 'integrationEndpoints',
        label: 'Integration Endpoints',
        type: 'text',
        required: false,
        description: 'External systems to send data to',
        defaultValue: 'prometheus,grafana,datadog,custom_analytics'
      }
    ],
    example: 'Monitor API performance and send alerts when response times exceed 2 seconds',
    useCases: [
      'Performance monitoring',
      'SLA tracking',
      'Capacity planning',
      'User experience optimization'
    ]
  }
];

const allTemplates = [
  ...restApiTemplates,
  ...graphqlTemplates,
  ...genericApiTemplates
];

interface TemplateCardProps {
  template: ApiTemplate;
  onSelect: (template: ApiTemplate) => void;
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

  const getApiTypeColor = (apiType: string) => {
    switch (apiType) {
      case 'REST': return 'bg-blue-100 text-blue-800';
      case 'GraphQL': return 'bg-purple-100 text-purple-800';
      case 'SOAP': return 'bg-orange-100 text-orange-800';
      case 'Webhook': return 'bg-green-100 text-green-800';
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
                {template.apiType}
              </CardDescription>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <Badge className={getDifficultyColor(template.difficulty)}>
              {template.difficulty}
            </Badge>
            <Badge className={getApiTypeColor(template.apiType)} variant="outline">
              {template.apiType}
            </Badge>
          </div>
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

interface CustomApiTemplatesProps {
  onTemplateSelect?: (template: ApiTemplate) => void;
}

export function CustomApiTemplates({ onTemplateSelect }: CustomApiTemplatesProps) {
  const [selectedApiType, setSelectedApiType] = React.useState<string>('All');
  const [selectedTemplate, setSelectedTemplate] = React.useState<ApiTemplate | null>(null);

  const apiTypes = ['All', ...new Set(allTemplates.map(t => t.apiType))];
  
  const filteredTemplates = selectedApiType === 'All' 
    ? allTemplates 
    : allTemplates.filter(t => t.apiType === selectedApiType);

  const handleTemplateSelect = (template: ApiTemplate) => {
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
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">API Type</div>
                    <Badge className={
                      selectedTemplate.apiType === 'REST' ? 'bg-blue-100 text-blue-800' :
                      selectedTemplate.apiType === 'GraphQL' ? 'bg-purple-100 text-purple-800' :
                      selectedTemplate.apiType === 'SOAP' ? 'bg-orange-100 text-orange-800' :
                      'bg-green-100 text-green-800'
                    }>
                      {selectedTemplate.apiType}
                    </Badge>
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
                    <textarea 
                      className="w-full p-2 border border-gray-300 rounded-md min-h-[80px] font-mono text-sm"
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
          <h1 className="text-3xl font-bold">Custom API Integration Templates</h1>
          <p className="text-muted-foreground">
            Pre-built templates for REST APIs, GraphQL, SOAP services, and custom integrations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Create Custom API Template
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter by API type:</span>
          <div className="flex gap-2">
            {apiTypes.map((apiType) => (
              <Button
                key={apiType}
                variant={selectedApiType === apiType ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedApiType(apiType)}
              >
                {apiType}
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
            No templates match the selected API type. Try selecting a different API type.
          </p>
        </div>
      )}
    </div>
  );
}

export default CustomApiTemplates;