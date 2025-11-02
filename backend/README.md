# Real-Time Inference API

A high-performance, production-ready inference service for machine learning models with load balancing, caching, batch processing, and streaming capabilities.

## 🚀 Features

### Core Features
- **Load Balancing**: Redis-based job queue with BullMQ for optimal performance
- **Multi-Framework Support**: TensorFlow, PyTorch, ONNX, and custom models
- **Auto Warming**: Automatic model warmup and cold start optimization
- **Request Batching**: Intelligent batch processing for improved throughput
- **Rate Limiting**: Per-user and global rate limiting with Redis
- **Response Caching**: LRU cache with configurable TTL and compression
- **Streaming Responses**: Server-Sent Events for long-running tasks
- **API Versioning**: Built-in versioning with backward compatibility
- **Monitoring**: Comprehensive logging, metrics, and health checks

### Performance Optimizations
- **Memory Management**: Configurable memory limits and cleanup
- **Concurrency Control**: Dynamic worker scaling based on load
- **GPU Acceleration**: Support for GPU-enabled models
- **Compression**: Gzip compression for all responses
- **Connection Pooling**: Efficient Redis connection management

### Monitoring & Observability
- **Prometheus Metrics**: Built-in metrics endpoint
- **Winston Logging**: Structured logging with multiple transports
- **Health Checks**: Comprehensive system health monitoring
- **Performance Analytics**: Latency, throughput, and error tracking
- **Cache Analytics**: Hit rates, eviction statistics

## 📁 Project Structure

```
backend/
├── src/
│   ├── services/
│   │   ├── inferenceService.ts       # Main inference service
│   │   └── inferenceTestInterface.ts # Testing interface
│   ├── config/
│   │   └── modelConfigurations.ts    # Predefined model configs
│   ├── integrationExample.ts         # Full integration example
│   └── index.ts                      # Main entry point
├── docs/
│   └── inference-api.md              # Comprehensive API docs
├── monitoring/
│   ├── prometheus.yml               # Prometheus configuration
│   └── grafana/                     # Grafana dashboards
├── Dockerfile                       # Container configuration
├── docker-compose.yml              # Multi-service setup
└── package.json                    # Dependencies
```

## 🛠️ Quick Start

### Prerequisites

- Node.js 18+
- Redis 6+
- Optional: Docker & Docker Compose

### Installation

1. **Clone and setup**:
```bash
cd backend
npm install
```

2. **Configure environment**:
```bash
cp .env.example .env
# Edit .env with your Redis configuration
```

3. **Start Redis** (if not using Docker):
```bash
redis-server
```

4. **Run the application**:
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

### Docker Deployment

1. **Build and run**:
```bash
docker-compose up -d
```

2. **Access services**:
- API: http://localhost:3000
- Test Interface: http://localhost:3001
- Grafana: http://localhost:3002
- Prometheus: http://localhost:9090

## 🔧 Configuration

### Environment Variables

```bash
# Server Configuration
PORT=3000
TEST_PORT=3001
NODE_ENV=production

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# Performance Tuning
MAX_CACHE_SIZE=104857600      # 100MB cache
MAX_CACHE_ENTRIES=1000        # Max cache entries
MAX_WORKERS=10                # Worker processes

# Logging
LOG_LEVEL=info                # debug, info, warn, error
```

### Model Configuration

```typescript
const modelConfig = {
  id: 'my-model',
  name: 'My Custom Model',
  version: '1.0',
  framework: 'tensorflow',     // 'tensorflow', 'pytorch', 'onnx', 'custom'
  modelPath: '/models/my-model',
  maxBatchSize: 32,
  maxConcurrency: 4,
  memoryLimit: 2048,
  gpuEnabled: true,
  preprocessing: (input) => input,    // Custom preprocessing
  postprocessing: (output) => output  // Custom postprocessing
};

await inferenceService.registerModel(modelConfig);
```

## 📖 API Usage

### Single Inference

```typescript
const response = await inferenceService.inference({
  id: 'req-123',
  modelId: 'text-classifier',
  version: '1.0',
  input: { text: 'I love this product!' },
  options: { timeout: 30000 },
  metadata: {
    userId: 'user-456',
    sessionId: 'session-789',
    timestamp: Date.now()
  }
});

console.log(response.output);     // Model predictions
console.log(response.executionTime); // Processing time
console.log(response.cached);      // Was response cached?
```

### Batch Inference

```typescript
const results = await inferenceService.batchInference([
  { modelId: 'text-classifier', input: { text: 'Hello' } },
  { modelId: 'image-classifier', input: { image: '...' } }
], {
  maxWaitTime: 200,
  batchSize: 32
});

console.log(`Processed ${results.length} requests`);
```

### Streaming Inference

```typescript
// Client-side (Server-Sent Events)
const eventSource = new EventSource('/api/v1/stream-inference');
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'progress') {
    console.log(`Progress: ${data.progress}%`);
  } else if (data.type === 'result') {
    console.log('Result:', data.output);
  }
};
```

### Integration Example

```typescript
import { InferenceIntegrationExample } from './src/integrationExample';

const server = new InferenceIntegrationExample();
await server.start(3000);

// The server provides:
// - REST API endpoints
// - Health checks
// - Metrics endpoint
// - Built-in documentation
// - Performance monitoring
```

## 🧪 Testing

### Test Interface

Access the interactive test interface:
```
http://localhost:3001/test
```

Features:
- Single inference testing
- Batch inference testing
- Performance test suite
- Real-time monitoring
- Cache statistics

### Automated Testing

```typescript
// Run performance test
const results = await server.runPerformanceTest('text-classifier', 100, true);
console.log(`Throughput: ${results.testInfo.throughput} req/s`);
console.log(`Success Rate: ${results.results.successRate}`);
```

### Load Testing

```bash
# Install artillery for load testing
npm install -g artillery

# Run load test
artillery run load-test.yml
```

## 📊 Monitoring

### Built-in Metrics

Access Prometheus-formatted metrics:
```
GET /api/v1/metrics
```

Available metrics:
- `inference_requests_total` - Total requests by model
- `inference_latency_seconds` - Request latency histogram
- `inference_error_rate` - Error rate by model
- `inference_cache_hit_rate` - Cache hit rate
- `inference_memory_used_bytes` - Memory usage

### Health Checks

```bash
# System health
curl http://localhost:3000/api/v1/health

# Model status
curl http://localhost:3000/api/v1/models/image-classifier/status

# Cache statistics
curl http://localhost:3000/api/v1/cache/stats
```

### Grafana Dashboards

Access pre-configured dashboards:
```
http://localhost:3002
```

Dashboards include:
- Inference performance metrics
- Model utilization
- Cache performance
- System resources
- Error tracking

## 🔧 Advanced Configuration

### Rate Limiting

```typescript
// Configure rate limits
const rateLimiter = new RateLimiter(redisClient, logger);
await rateLimiter.checkLimit('user-123', 100, 60000); // 100 requests/minute
```

### Caching Strategy

```typescript
// Configure cache
const cacheManager = new CacheManager(
  500 * 1024 * 1024,  // 500MB
  5000,               // 5000 entries
  logger
);

// Cache with custom TTL
cacheManager.set('my-key', data, 7200); // 2 hours
```

### Model Warming

```typescript
// Automatic warmup
const modelConfig = {
  id: 'my-model',
  warmupData: { sample: 'data' }, // Used for model warming
  preprocessing: (input) => normalizedInput,
  postprocessing: (output) => formattedOutput
};
```

## 🚀 Deployment

### Production Deployment

1. **Build Docker image**:
```bash
docker build -t inference-api:latest .
```

2. **Deploy with Docker Compose**:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

3. **Scale workers**:
```bash
docker-compose up --scale inference-api=3
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: inference-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: inference-api
  template:
    metadata:
      labels:
        app: inference-api
    spec:
      containers:
      - name: inference-api
        image: inference-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: REDIS_HOST
          value: "redis-service"
        - name: MAX_CACHE_SIZE
          value: "104857600"
```

### Environment-specific Configs

**Production** (docker-compose.prod.yml):
- Multiple API instances
- External Redis cluster
- Prometheus + Grafana
- Log aggregation

**Staging** (docker-compose.staging.yml):
- Single API instance
- Local Redis
- Basic monitoring

**Development** (docker-compose.yml):
- Hot reload
- Debug logging
- Test interface enabled

## 🔍 Troubleshooting

### Common Issues

1. **Redis Connection Failed**:
```bash
# Check Redis status
redis-cli ping

# Check logs
docker-compose logs redis
```

2. **Model Loading Error**:
```bash
# Verify model files exist
ls -la /models/

# Check permissions
chmod 644 /models/*
```

3. **High Memory Usage**:
```bash
# Monitor memory
curl http://localhost:3000/api/v1/health

# Clear cache
curl -X DELETE http://localhost:3000/api/v1/cache
```

4. **Performance Issues**:
```bash
# Check metrics
curl http://localhost:3000/api/v1/metrics

# Monitor in Grafana
open http://localhost:3002
```

### Debug Commands

```bash
# Check API health
curl -v http://localhost:3000/api/v1/health

# Test inference endpoint
curl -X POST http://localhost:3000/api/v1/inference \
  -H "Content-Type: application/json" \
  -d '{"modelId": "text-classifier", "input": {"text": "Hello"}}'

# Monitor Redis
redis-cli monitor

# Check application logs
docker-compose logs -f inference-api
```

## 🤝 Contributing

1. **Setup Development Environment**:
```bash
npm install
npm run dev
```

2. **Run Tests**:
```bash
npm test
npm run test:integration
```

3. **Code Quality**:
```bash
npm run lint
npm run format
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋 Support

For support and questions:
- 📧 Email: support@inference-api.com
- 💬 Discord: [Join our community](https://discord.gg/inference-api)
- 📖 Documentation: [Full API docs](docs/inference-api.md)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/inference-api/issues)

## 🗺️ Roadmap

- [ ] GraphQL API support
- [ ] Kubernetes operator for model management
- [ ] Auto-scaling based on load
- [ ] Advanced model versioning
- [ ] Multi-cloud deployment support
- [ ] Real-time model training integration
- [ ] Advanced analytics dashboard
- [ ] Custom model pipeline builder

---

**Built with ❤️ for the ML community**

---

## 🔧 Developer Tools & API Access System

This project now includes a comprehensive **Developer Tools and API Access System** for managing API keys, webhooks, analytics, SDK generation, and developer onboarding.

### 🚀 Developer Portal Features

- **REST & GraphQL APIs**: Complete API ecosystem for developers
- **Developer Portal**: Full-featured React-based management interface
- **API Key Management**: Create, rotate, and manage API keys with scopes
- **Real-time Analytics**: Usage monitoring and performance metrics
- **Webhook System**: Event-driven notifications with retry logic
- **SDK Generation**: Automatic code generation for 7+ languages (JS, Python, Java, C#, Go, Ruby, PHP)
- **API Testing Tools**: Interactive testing interface with request builder
- **Documentation Viewer**: Searchable API documentation with examples
- **Onboarding Wizard**: Step-by-step developer setup flow

### 🛠 Quick Setup

```bash
# 1. Database migration
psql -d your_database -f database/developer_tools_migration.sql

# 2. Environment setup
cp .env.example .env
# Edit .env with your configuration

# 3. Start server
npm run dev

# 4. Test developer APIs
npm run test:developer

# 5. Access Developer Portal
# Frontend: http://localhost:3000/developer
# Backend API: http://localhost:8000/api/developer
```

### 📚 Key Components

**Backend Services:**
- `src/services/apiService.ts` - Core API management
- `src/services/webhookService.ts` - Webhook delivery system
- `src/services/notificationService.ts` - Developer notifications
- `src/controllers/apiController.ts` - REST API endpoints
- `src/middleware/auth.ts` - API key authentication
- `src/middleware/rateLimit.ts` - Rate limiting with Redis
- `src/graphql/schema.ts` - GraphQL API schema

**Frontend Components:**
- `src/components/Developer/DeveloperDashboard.tsx` - Main dashboard
- `src/components/Developer/ApiKeyManager.tsx` - Key management
- `src/components/Developer/AnalyticsDashboard.tsx` - Usage analytics
- `src/components/Developer/WebhookManager.tsx` - Webhook configuration
- `src/components/Developer/SdkGenerator.tsx` - SDK code generation
- `src/components/Developer/TestingTools.tsx` - API testing interface
- `src/components/Developer/DocumentationViewer.tsx` - API docs
- `src/components/Developer/OnboardingWizard.tsx` - Developer onboarding

**Database Schema:**
- `database/developer_tools_migration.sql` - Complete database schema

**Testing & Integration:**
- `test-developer-api.js` - Comprehensive API test suite
- `.env.example` - Environment configuration template

### 🔗 API Integration

Access the developer portal at:
- **Main Portal**: `http://localhost:3000/developer`
- **API Base**: `http://localhost:8000/api/developer`
- **GraphQL**: `http://localhost:8000/graphql`

### 🧪 Testing

Run comprehensive API tests:
```bash
npm run test:developer
```

Test individual features:
```bash
# Test with custom config
API_BASE_URL=http://localhost:8000/api \
MOCK_API_KEY=test-key-123 \
node test-developer-api.js
```

### 📊 Monitoring & Analytics

- **Real-time Metrics**: Live usage tracking
- **Usage Reports**: Detailed analytics with export
- **Performance Monitoring**: Response times and error rates
- **Rate Limit Tracking**: Per-developer usage monitoring
- **Webhook Delivery**: Success/failure tracking with retries

For complete documentation, see the [Developer Tools README](../docs/developer-tools.md).