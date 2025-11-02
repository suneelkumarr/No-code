// Simple API Server Demo
// This demonstrates the platform's API structure without full dependencies

const http = require('http');
const url = require('url');

const PORT = process.env.PORT || 8000;

// Mock data to demonstrate platform capabilities
const mockData = {
  models: [
    { id: 'gpt-4', name: 'GPT-4', provider: 'OpenAI', category: 'Text Generation', status: 'active' },
    { id: 'claude-3', name: 'Claude 3', provider: 'Anthropic', category: 'Text Analysis', status: 'active' },
    { id: 'dall-e-3', name: 'DALL-E 3', provider: 'OpenAI', category: 'Image Generation', status: 'active' }
  ],
  
  projects: [
    { id: 1, name: 'AI Chatbot', type: 'chatbot', status: 'active', lastModified: '2024-11-01' },
    { id: 2, name: 'Document Analyzer', type: 'analysis', status: 'active', lastModified: '2024-10-30' }
  ],
  
  analytics: {
    totalRequests: 15420,
    successRate: 98.5,
    avgResponseTime: 245,
    activeUsers: 1247
  },
  
  developers: [
    { id: 1, name: 'John Developer', apiKey: 'sk-***1234', requests: 1542, status: 'active' },
    { id: 2, name: 'Jane Smith', apiKey: 'sk-***5678', requests: 987, status: 'active' }
  ]
};

// Utility functions
const jsonResponse = (res, status, data) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data, null, 2));
};

// API Routes
const routes = {
  // Health check
  'GET /api/v1/health': (req, res) => {
    jsonResponse(res, 200, {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected',
        ai_services: 'available',
        monitoring: 'active'
      },
      version: '1.0.0'
    });
  },

  // AI Model Marketplace
  'GET /api/v1/models': (req, res) => {
    jsonResponse(res, 200, {
      models: mockData.models,
      total: mockData.models.length,
      categories: ['Text Generation', 'Text Analysis', 'Image Generation', 'Speech Recognition']
    });
  },

  'GET /api/v1/models/:id': (req, res) => {
    const modelId = req.params.id;
    const model = mockData.models.find(m => m.id === modelId);
    
    if (model) {
      jsonResponse(res, 200, {
        model: model,
        specifications: {
          context_length: modelId === 'gpt-4' ? 8192 : 16384,
          max_tokens: 4000,
          pricing: modelId === 'gpt-4' ? '$0.03/1K tokens' : '$0.02/1K tokens'
        }
      });
    } else {
      jsonResponse(res, 404, { error: 'Model not found' });
    }
  },

  // Projects
  'GET /api/v1/projects': (req, res) => {
    jsonResponse(res, 200, {
      projects: mockData.projects,
      total: mockData.projects.length
    });
  },

  'POST /api/v1/projects': (req, res) => {
    const newProject = {
      id: mockData.projects.length + 1,
      name: req.body.name || 'New Project',
      type: req.body.type || 'custom',
      status: 'active',
      lastModified: new Date().toISOString().split('T')[0]
    };
    mockData.projects.push(newProject);
    jsonResponse(res, 201, { project: newProject });
  },

  // Analytics
  'GET /api/v1/analytics': (req, res) => {
    jsonResponse(res, 200, {
      analytics: mockData.analytics,
      trends: {
        requestsGrowth: '+12.5%',
        userGrowth: '+8.3%',
        performanceImprovement: '-15.2%'
      }
    });
  },

  // Developer Portal
  'GET /api/v1/developer/keys': (req, res) => {
    jsonResponse(res, 200, {
      apiKeys: mockData.developers.map(dev => ({
        id: dev.id,
        name: dev.name,
        key: dev.apiKey,
        requests: dev.requests,
        status: dev.status,
        lastUsed: '2024-11-01T10:30:00Z'
      }))
    });
  },

  'POST /api/v1/developer/keys': (req, res) => {
    const newKey = {
      id: mockData.developers.length + 1,
      name: req.body.name || 'New API Key',
      apiKey: `sk-***${Math.random().toString(36).substr(2, 8)}`,
      requests: 0,
      status: 'active'
    };
    jsonResponse(res, 201, { apiKey: newKey });
  },

  // Model Inference
  'POST /api/v1/inference': (req, res) => {
    const { model, input } = req.body;
    
    // Mock inference response
    const mockResponse = {
      model: model,
      output: `This is a mock response from ${model} for input: ${input?.text || 'text'}`,
      executionTime: Math.floor(Math.random() * 1000) + 100,
      cached: Math.random() > 0.7,
      timestamp: new Date().toISOString()
    };
    
    jsonResponse(res, 200, mockResponse);
  },

  // Webhooks
  'POST /api/v1/webhooks/:id': (req, res) => {
    const webhookId = req.params.id;
    jsonResponse(res, 200, {
      webhookId: webhookId,
      status: 'delivered',
      response: { message: 'Webhook processed successfully' },
      timestamp: new Date().toISOString()
    });
  },

  // SDK Generation
  'GET /api/v1/sdk/:language': (req, res) => {
    const language = req.params.language;
    const sdkCode = `// ${language} SDK for Enterprise AI Platform
const api = require('./client');

class EnterpriseAI {
  constructor(apiKey) {
    this.client = new api.Client(apiKey);
  }
  
  async chat(message) {
    return await this.client.post('/inference', {
      model: 'gpt-4',
      input: { text: message }
    });
  }
}

module.exports = EnterpriseAI;`;
    
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Content-Disposition': `attachment; filename="enterprise-ai-${language}-sdk.js"`
    });
    res.end(sdkCode);
  }
};

// Request handler
const handleRequest = (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;
  
  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  // Create route key
  const routeKey = `${method} ${pathname}`;
  
  // Find matching route
  const route = routes[routeKey];
  
  if (route) {
    // Parse request body for POST requests
    if (method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      req.on('end', () => {
        try {
          req.body = body ? JSON.parse(body) : {};
          route(req, res);
        } catch (error) {
          jsonResponse(res, 400, { error: 'Invalid JSON' });
        }
      });
    } else {
      route(req, res);
    }
  } else {
    // Check for dynamic routes
    if (pathname.startsWith('/api/v1/models/') && method === 'GET') {
      req.params = { id: pathname.split('/').pop() };
      routes['GET /api/v1/models/:id'](req, res);
    } else if (pathname.startsWith('/api/v1/webhooks/') && method === 'POST') {
      req.params = { id: pathname.split('/').pop() };
      routes['POST /api/v1/webhooks/:id'](req, res);
    } else if (pathname.startsWith('/api/v1/sdk/') && method === 'GET') {
      req.params = { language: pathname.split('/').pop() };
      routes['GET /api/v1/sdk/:language'](req, res);
    } else {
      jsonResponse(res, 404, {
        error: 'API endpoint not found',
        availableEndpoints: Object.keys(routes).map(key => key.split(' ')[1])
      });
    }
  }
};

// Create and start server
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`
🚀 Enterprise No-Code AI Platform API Server
==============================================

✅ Server running on http://localhost:${PORT}
✅ CORS enabled for all origins
✅ Mock data loaded and ready

📋 Available Endpoints:
   GET  /api/v1/health                    - Health check
   GET  /api/v1/models                    - List AI models
   GET  /api/v1/models/:id                - Get model details
   GET  /api/v1/projects                  - List projects
   POST /api/v1/projects                  - Create project
   GET  /api/v1/analytics                 - Get analytics
   GET  /api/v1/developer/keys            - List API keys
   POST /api/v1/developer/keys            - Create API key
   POST /api/v1/inference                 - Run AI inference
   POST /api/v1/webhooks/:id              - Test webhook
   GET  /api/v1/sdk/:language             - Download SDK

🎯 Try these commands:
   curl http://localhost:${PORT}/api/v1/health
   curl http://localhost:${PORT}/api/v1/models
   curl http://localhost:${PORT}/api/v1/analytics

💡 This is a demonstration of the full platform structure!
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});

module.exports = server;