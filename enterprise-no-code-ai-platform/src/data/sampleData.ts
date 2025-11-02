// Sample data for the enterprise no-code AI platform

export const sampleProjects = [
  {
    id: 'proj-1',
    name: 'E-commerce Dashboard',
    description: 'Modern analytics dashboard for online store performance',
    createdAt: new Date('2024-10-15'),
    updatedAt: new Date('2024-11-01'),
    owner: {
      id: 'user-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'admin'
    },
    collaborators: [
      {
        id: 'user-2',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        role: 'editor'
      },
      {
        id: 'user-3',
        name: 'Mike Johnson',
        email: 'mike.johnson@example.com',
        role: 'viewer'
      }
    ],
    components: [],
    settings: {
      theme: 'light',
      gridSize: 16,
      snapToGrid: true,
      showGrid: true,
      canvasSize: { width: 1920, height: 1080 }
    }
  },
  {
    id: 'proj-2',
    name: 'CRM Application',
    description: 'Customer relationship management system with AI insights',
    createdAt: new Date('2024-09-20'),
    updatedAt: new Date('2024-10-28'),
    owner: {
      id: 'user-1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'admin'
    },
    collaborators: [
      {
        id: 'user-4',
        name: 'Sarah Wilson',
        email: 'sarah.wilson@example.com',
        role: 'editor'
      }
    ],
    components: [],
    settings: {
      theme: 'light',
      gridSize: 8,
      snapToGrid: true,
      showGrid: true,
      canvasSize: { width: 1920, height: 1080 }
    }
  }
];

export const sampleUsers = [
  {
    id: 'user-1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: '/api/placeholder/32/32',
    role: 'admin' as const
  },
  {
    id: 'user-2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    avatar: '/api/placeholder/32/32',
    role: 'editor' as const
  },
  {
    id: 'user-3',
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    avatar: '/api/placeholder/32/32',
    role: 'viewer' as const
  },
  {
    id: 'user-4',
    name: 'Sarah Wilson',
    email: 'sarah.wilson@example.com',
    avatar: '/api/placeholder/32/32',
    role: 'editor' as const
  }
];

export const sampleAIProviders = [
  {
    id: 'openai',
    name: 'OpenAI',
    icon: '/api/placeholder/24/24',
    models: [
      {
        id: 'gpt-4',
        name: 'GPT-4',
        description: 'Most capable model for complex tasks',
        contextWindow: 8192,
        costPerToken: 0.03,
        capabilities: ['text-generation', 'reasoning', 'code'],
        isAvailable: true
      },
      {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        description: 'Fast and efficient for most tasks',
        contextWindow: 4096,
        costPerToken: 0.002,
        capabilities: ['text-generation', 'chat'],
        isAvailable: true
      }
    ],
    isConfigured: true,
    usage: {
      totalTokens: 15420,
      totalCost: 4.63,
      requests: 67,
      period: 'month' as const,
      startDate: new Date('2024-10-01'),
      endDate: new Date('2024-10-31')
    }
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    icon: '/api/placeholder/24/24',
    models: [
      {
        id: 'claude-3',
        name: 'Claude 3',
        description: 'Powerful AI assistant with safety focus',
        contextWindow: 200000,
        costPerToken: 0.015,
        capabilities: ['text-generation', 'analysis', 'coding'],
        isAvailable: true
      }
    ],
    isConfigured: false,
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    icon: '/api/placeholder/24/24',
    models: [
      {
        id: 'distilbert',
        name: 'DistilBERT',
        description: 'Efficient model for text classification',
        contextWindow: 512,
        costPerToken: 0.0001,
        capabilities: ['classification', 'sentiment-analysis'],
        isAvailable: true
      }
    ],
    isConfigured: false,
  }
];

export const sampleAIUsage = {
  totalTokens: 15420,
  totalCost: 4.63,
  requests: 67,
  period: 'month' as const,
  startDate: new Date('2024-10-01'),
  endDate: new Date('2024-10-31')
};

export const sampleAISuggestions = [
  {
    id: 'suggestion-1',
    type: 'improvement' as const,
    title: 'Optimize Button Layout',
    description: 'Consider using a grid layout to better organize the 5 buttons on this page',
    confidence: 0.85,
    componentId: 'component-1',
    applied: false
  },
  {
    id: 'suggestion-2',
    type: 'error-fix' as const,
    title: 'Missing Alt Text',
    description: 'Add alt text to the image component for better accessibility',
    confidence: 0.92,
    componentId: 'component-2',
    applied: false
  },
  {
    id: 'suggestion-3',
    type: 'optimization' as const,
    title: 'AI Model Selection',
    description: 'For sentiment analysis, GPT-3.5-turbo would be more cost-effective than GPT-4',
    confidence: 0.78,
    componentId: 'component-3',
    applied: false
  }
];

export const sampleDeploymentEnvironments = [
  {
    id: 'dev-1',
    name: 'Development',
    type: 'development' as const,
    url: 'https://app-dev.example.com',
    isActive: true,
    lastDeployed: new Date('2024-11-01T10:30:00Z'),
    status: 'healthy' as const
  },
  {
    id: 'staging-1',
    name: 'Staging',
    type: 'staging' as const,
    url: 'https://app-staging.example.com',
    isActive: true,
    lastDeployed: new Date('2024-10-31T16:45:00Z'),
    status: 'healthy' as const
  },
  {
    id: 'prod-1',
    name: 'Production',
    type: 'production' as const,
    url: 'https://app.example.com',
    isActive: true,
    lastDeployed: new Date('2024-10-30T14:20:00Z'),
    status: 'healthy' as const
  }
];

export const sampleAnalyticsData = {
  totalProjects: 12,
  totalComponents: 247,
  totalDeployments: 34,
  aiUsage: sampleAIUsage,
  performance: {
    averageLoadTime: 1.2,
    errorRate: 0.03,
    availability: 99.9,
    responseTime: 0.8
  },
  errors: {
    total: 23,
    byType: {
      'network': 8,
      'validation': 7,
      'runtime': 5,
      'build': 3
    },
    byComponent: {
      'button': 5,
      'input': 8,
      'chart': 4,
      'modal': 6
    },
    trend: [
      { date: new Date('2024-10-25'), count: 12, type: 'network' },
      { date: new Date('2024-10-26'), count: 8, type: 'network' },
      { date: new Date('2024-10-27'), count: 15, type: 'validation' },
      { date: new Date('2024-10-28'), count: 6, type: 'network' },
      { date: new Date('2024-10-29'), count: 9, type: 'runtime' },
      { date: new Date('2024-10-30'), count: 11, type: 'validation' },
      { date: new Date('2024-10-31'), count: 7, type: 'network' }
    ]
  },
  userActivity: {
    activeUsers: 8,
    sessions: 23,
    actions: 156,
    timeSpent: 1247
  }
};

export const sampleRealTimeData = {
  usersOnline: 8,
  requestsPerSecond: 12.5,
  averageResponseTime: 0.8,
  errorRate: 0.02,
  timestamp: new Date()
};

export const sampleDeploymentLogs = [
  {
    id: 'log-1',
    timestamp: new Date('2024-11-01T14:30:00Z'),
    level: 'success' as const,
    message: 'Deployment completed successfully',
    details: 'All components built and deployed to production environment'
  },
  {
    id: 'log-2',
    timestamp: new Date('2024-11-01T14:29:00Z'),
    level: 'info' as const,
    message: 'Starting deployment process',
    details: 'Building application bundle...'
  },
  {
    id: 'log-3',
    timestamp: new Date('2024-11-01T14:28:00Z'),
    level: 'info' as const,
    message: 'Running tests',
    details: 'All 247 components validated successfully'
  },
  {
    id: 'log-4',
    timestamp: new Date('2024-11-01T14:27:00Z'),
    level: 'warning' as const,
    message: 'Slow component detected',
    details: 'Chart component taking longer than expected to render'
  },
  {
    id: 'log-5',
    timestamp: new Date('2024-11-01T14:26:00Z'),
    level: 'error' as const,
    message: 'Failed to connect to AI service',
    details: 'Retrying connection in 5 seconds...'
  }
];
