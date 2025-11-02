# Real-Time Inference API Documentation

## Overview

The Real-Time Inference API provides high-performance machine learning model serving with load balancing, caching, batch processing, and streaming capabilities. Built with Redis and Bull queues for optimal performance and scalability.

## Features

- **Load Balancing**: Redis-based job queue with multiple workers
- **Model Serving**: Support for TensorFlow, PyTorch, ONNX, and custom models
- **Auto Warming**: Automatic model warmup and cold start optimization
- **Request Batching**: Intelligent batch processing for improved throughput
- **Rate Limiting**: Per-user and global rate limiting
- **Response Caching**: LRU cache with configurable TTL
- **Streaming**: Real-time streaming for long-running tasks
- **Versioning**: API versioning with backward compatibility
- **Monitoring**: Comprehensive logging and metrics
- **Compression**: Gzip compression for all responses

## Quick Start

### Basic Setup

```typescript
import { createInferenceService } from './services/inferenceService';
import Redis from 'redis';

// Initialize Redis
const redis = Redis.createClient({
  host: 'localhost',
  port: 6379,
  password: 'your-redis-password'
});

// Create inference service
const inferenceService = createInferenceService({
  redis,
  cacheSize: 100 * 1024 * 1024, // 100MB cache
  cacheEntries: 1000
});

// Register a model
await inferenceService.registerModel({
  id: 'image-classifier',
  name: 'ResNet50 Image Classifier',
  version: '1.0',
  framework: 'tensorflow',
  modelPath: '/models/resnet50',
  maxBatchSize: 32,
  maxConcurrency: 4,
  memoryLimit: 2048,
  gpuEnabled: true,
  warmupData: { image: 'sample.jpg' },
  preprocessing: (input) => {
    // Normalize image data
    return { pixels: normalizeImage(input), shape: [224, 224, 3] };
  },
  postprocessing: (output) => {
    // Convert predictions to class names
    return {
      predictions: output.map((pred, idx) => ({
        class: CLASS_NAMES[idx],
        confidence: pred,
        label: `${idx}: ${CLASS_NAMES[idx]}`
      }))
    };
  }
});
```

### Basic Inference

```typescript
import { InferenceRequest } from './services/inferenceService';

const request: InferenceRequest = {
  id: 'req-123',
  modelId: 'image-classifier',
  version: '1.0',
  input: {
    image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...'
  },
  options: {
    cacheKey: 'cache-key-for-this-request'
  },
  metadata: {
    userId: 'user-456',
    sessionId: 'session-789',
    timestamp: Date.now()
  }
};

const response = await inferenceService.inference(request);

console.log('Prediction:', response.output);
console.log('Execution time:', response.executionTime, 'ms');
console.log('Cached:', response.cached);
```

## API Endpoints

### 1. Single Inference

**POST** `/api/v1/inference`

Request body:
```typescript
{
  "modelId": "string",
  "version": "string",
  "input": "any",
  "options": {
    "priority": "number",
    "timeout": "number",
    "cacheKey": "string"
  },
  "metadata": {
    "userId": "string",
    "sessionId": "string",
    "timestamp": "number"
  }
}
```

Response:
```typescript
{
  "id": "string",
  "requestId": "string",
  "modelId": "string",
  "version": "string",
  "output": "any",
  "executionTime": "number",
  "cached": "boolean",
  "metadata": "object"
}
```

### 2. Batch Inference

**POST** `/api/v1/batch-inference`

Request body:
```typescript
{
  "requests": [
    {
      "id": "string",
      "modelId": "string",
      "version": "string",
      "input": "any",
      "options": {
        "batch": true,
        "priority": "number"
      },
      "metadata": {
        "userId": "string",
        "timestamp": "number"
      }
    }
  ],
  "options": {
    "maxWaitTime": "number",
    "batchSize": "number"
  }
}
```

Response:
```typescript
{
  "results": [
    {
      "id": "string",
      "requestId": "string",
      "modelId": "string",
      "output": "any",
      "executionTime": "number",
      "cached": "boolean"
    }
  ],
  "batchInfo": {
    "totalRequests": "number",
    "avgLatency": "number",
    "throughput": "number"
  }
}
```

### 3. Streaming Inference

**POST** `/api/v1/stream-inference`

Enable Server-Sent Events for long-running predictions.

Request:
```typescript
{
  "modelId": "string",
  "version": "string",
  "input": "any",
  "options": {
    "stream": true,
    "timeout": "number"
  },
  "metadata": {
    "userId": "string"
  }
}
```

Response: Server-Sent Events stream
```
data: {"type": "progress", "stage": "preprocessing", "progress": 25}

data: {"type": "progress", "stage": "inference", "progress": 60}

data: {"type": "result", "output": {...}}

data: {"type": "complete", "executionTime": 1250}
```

### 4. Model Management

#### Register Model
**POST** `/api/v1/models/register`

```typescript
{
  "id": "string",
  "name": "string",
  "version": "string",
  "framework": "tensorflow|pytorch|onnx|custom",
  "modelPath": "string",
  "maxBatchSize": "number",
  "maxConcurrency": "number",
  "memoryLimit": "number",
  "gpuEnabled": "boolean",
  "warmupData": "any",
  "preprocessing": "function",
  "postprocessing": "function"
}
```

#### List Models
**GET** `/api/v1/models`

Response:
```typescript
{
  "models": [
    {
      "id": "string",
      "name": "string",
      "version": "string",
      "loaded": "boolean",
      "metrics": {
        "totalRequests": "number",
        "avgLatency": "number",
        "errorRate": "number",
        "cacheHitRate": "number",
        "memoryUsage": "number",
        "lastRequest": "number"
      }
    }
  ]
}
```

#### Model Status
**GET** `/api/v1/models/{modelId}/status`

Response:
```typescript
{
  "loaded": "boolean",
  "metrics": {
    "totalRequests": "number",
    "avgLatency": "number",
    "errorRate": "number",
    "cacheHitRate": "number",
    "memoryUsage": "number",
    "lastRequest": "number"
  },
  "config": {
    "id": "string",
    "name": "string",
    "version": "string",
    "framework": "string",
    "maxBatchSize": "number",
    "maxConcurrency": "number"
  }
}
```

### 5. Cache Management

#### Get Cache Stats
**GET** `/api/v1/cache/stats`

Response:
```typescript
{
  "size": "number",
  "entries": "number",
  "hitRate": "number",
  "totalEntries": "number",
  "evictedEntries": "number"
}
```

#### Clear Cache
**DELETE** `/api/v1/cache`

Response:
```typescript
{
  "success": true,
  "clearedEntries": "number",
  "freedSize": "number"
}
```

### 6. Health and Monitoring

#### Health Check
**GET** `/api/v1/health`

Response:
```typescript
{
  "status": "healthy|degraded|unhealthy",
  "timestamp": "number",
  "services": {
    "redis": {
      "status": "healthy|degraded|unhealthy",
      "latency": "number"
    },
    "models": {
      "loaded": "number",
      "total": "number",
      "avgLatency": "number"
    },
    "queue": {
      "pending": "number",
      "completed": "number",
      "failed": "number"
    }
  }
}
```

#### Metrics
**GET** `/api/v1/metrics`

Response: Prometheus-formatted metrics
```
# HELP inference_requests_total Total number of inference requests
# TYPE inference_requests_total counter
inference_requests_total{model="image-classifier",version="1.0",status="success"} 150
inference_requests_total{model="image-classifier",version="1.0",status="error"} 5

# HELP inference_latency Latency of inference requests in milliseconds
# TYPE inference_latency histogram
inference_latency_bucket{model="image-classifier",le="10"} 80
inference_latency_bucket{model="image-classifier",le="50"} 145
inference_latency_bucket{model="image-classifier",le="100"} 149
inference_latency_bucket{model="image-classifier",le="+Inf"} 150
inference_latency_sum{model="image-classifier"} 7890
inference_latency_count{model="image-classifier"} 150
```

## Configuration

### Model Configuration Options

```typescript
interface ModelConfig {
  id: string;                    // Unique model identifier
  name: string;                  // Human-readable name
  version: string;               // Model version
  framework: 'tensorflow' | 'pytorch' | 'onnx' | 'custom';
  modelPath: string;             // Path to model files
  warmupData?: any;              // Data for model warmup
  maxBatchSize: number;          // Maximum batch size
  maxConcurrency: number;        // Maximum concurrent requests
  memoryLimit: number;           // Memory limit in MB
  gpuEnabled: boolean;           // Enable GPU acceleration
  preprocessing?: (input: any) => any;    // Preprocessing function
  postprocessing?: (output: any) => any;  // Postprocessing function
}
```

### Service Configuration

```typescript
interface InferenceServiceOptions {
  redis?: Redis.RedisClientType;        // Redis client
  logger?: winston.Logger;              // Custom logger
  cacheSize?: number;                   // Cache size in bytes
  cacheEntries?: number;                // Maximum cache entries
  maxWorkers?: number;                  // Maximum worker processes
  queueTimeout?: number;                // Queue timeout in ms
}
```

## Error Handling

### Standard Error Response

```typescript
{
  "error": {
    "code": "string",
    "message": "string",
    "details": "object",
    "timestamp": "number",
    "requestId": "string"
  }
}
```

### Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `MODEL_NOT_FOUND` | 404 | Requested model does not exist |
| `MODEL_LOAD_FAILED` | 500 | Failed to load model |
| `INFERENCE_FAILED` | 500 | Inference execution failed |
| `RATE_LIMIT_EXCEEDED` | 429 | Rate limit exceeded |
| `REQUEST_TIMEOUT` | 408 | Request timed out |
| `BATCH_SIZE_EXCEEDED` | 400 | Batch size exceeds limits |
| `INVALID_INPUT` | 400 | Invalid input data |
| `CACHE_ERROR` | 500 | Cache operation failed |
| `QUEUE_ERROR` | 500 | Queue operation failed |

## Rate Limiting

### Default Limits

- **Anonymous**: 10 requests per minute
- **Authenticated**: 100 requests per minute
- **Premium**: 1000 requests per minute
- **Batch requests**: 5 batches per minute

### Custom Limits

Rate limits can be customized per user type or model in the configuration.

## Caching Strategy

### Cache Keys
Cache keys are generated based on:
- Model ID and version
- Input data hash
- User ID (optional)
- Custom cache key (if provided)

### Cache Policy
- **LRU eviction**: Least recently used entries are evicted first
- **TTL**: Time-to-live defaults to 1 hour (3600 seconds)
- **Size limit**: Configurable cache size and entry count
- **Compression**: Cached responses are compressed

### Cache Invalidation
Cache is automatically invalidated when:
- TTL expires
- Cache size limit is reached
- Model is reloaded or updated
- Explicit cache clear is requested

## Performance Optimization

### Best Practices

1. **Batch Processing**: Use batch inference for multiple requests
2. **Warmup**: Provide warmup data to reduce cold start time
3. **Caching**: Use cache keys for repeated similar requests
4. **Resource Limits**: Configure appropriate memory and concurrency limits
5. **Monitoring**: Monitor latency and adjust batch sizes accordingly

### Performance Tuning

```typescript
// Optimize for high throughput
const inferenceService = createInferenceService({
  cacheSize: 500 * 1024 * 1024,  // 500MB cache
  cacheEntries: 5000
});

// Optimize for low latency
const inferenceService = createInferenceService({
  cacheSize: 50 * 1024 * 1024,   // 50MB cache
  cacheEntries: 500
});
```

## Monitoring and Alerts

### Key Metrics
- **Latency**: P50, P95, P99 response times
- **Throughput**: Requests per second
- **Error rate**: Percentage of failed requests
- **Cache hit rate**: Percentage of cache hits
- **Queue depth**: Number of pending jobs
- **Model utilization**: Per-model request counts

### Health Indicators
- **Healthy**: All systems operational
- **Degraded**: Some performance issues
- **Unhealthy**: Critical failures or resource exhaustion

### Alert Thresholds
- Response time > 5 seconds
- Error rate > 5%
- Queue depth > 1000
- Cache hit rate < 50%
- Memory usage > 90%

## Security

### Authentication
- JWT token authentication
- API key authentication
- OAuth 2.0 support

### Authorization
- Role-based access control
- Per-model permissions
- Rate limit per user

### Data Protection
- Input validation and sanitization
- Output encoding
- Secure model loading
- Memory cleanup

## Examples

### Complete Integration Example

```typescript
import express from 'express';
import { createInferenceService } from './services/inferenceService';
import Redis from 'redis';

const app = express();

// Initialize services
const redis = Redis.createClient({ host: 'localhost', port: 6379 });
const inferenceService = createInferenceService({ redis });

// Register models
await inferenceService.registerModel({
  id: 'text-sentiment',
  name: 'BERT Sentiment Analysis',
  version: '2.1',
  framework: 'custom',
  modelPath: '/models/bert-sentiment',
  maxBatchSize: 64,
  maxConcurrency: 8,
  memoryLimit: 4096,
  gpuEnabled: true,
  preprocessing: (text) => {
    return { 
      text: text.trim().toLowerCase(),
      tokens: tokenize(text),
      attention: computeAttentionMask(text)
    };
  },
  postprocessing: (scores) => {
    return {
      sentiment: scores[0] > 0.5 ? 'positive' : 'negative',
      confidence: Math.abs(scores[0] - 0.5) * 2,
      scores: {
        positive: scores[0],
        negative: 1 - scores[0]
      }
    };
  }
});

// API Routes
app.post('/api/v1/inference', async (req, res) => {
  try {
    const request = {
      id: generateRequestId(),
      modelId: req.body.modelId,
      version: req.body.version,
      input: req.body.input,
      options: req.body.options,
      metadata: {
        userId: req.user?.id,
        sessionId: req.sessionId,
        timestamp: Date.now()
      }
    };

    const response = await inferenceService.inference(request);
    res.json(response);
  } catch (error) {
    res.status(error.message.includes('not found') ? 404 : 500).json({
      error: {
        code: 'INFERENCE_FAILED',
        message: error.message,
        timestamp: Date.now(),
        requestId: request?.id
      }
    });
  }
});

// Batch inference
app.post('/api/v1/batch-inference', async (req, res) => {
  try {
    const results = await inferenceService.batchInference(
      req.body.requests,
      req.body.options
    );
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Streaming inference
app.post('/api/v1/stream-inference', async (req, res) => {
  const requestId = generateRequestId();
  
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache'
  });

  const request = {
    id: requestId,
    modelId: req.body.modelId,
    version: req.body.version,
    input: req.body.input,
    options: { ...req.body.options, stream: true },
    metadata: {
      userId: req.user?.id,
      timestamp: Date.now()
    }
  };

  // Start processing and stream results
  const job = await inferenceService.queue.add('inference', request);
  
  job.on('completed', (result) => {
    res.write(`data: ${JSON.stringify({ type: 'result', output: result.output })}\n\n`);
    res.write(`data: ${JSON.stringify({ type: 'complete', executionTime: result.executionTime })}\n\n`);
    res.end();
  });
  
  job.on('failed', (error) => {
    res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
    res.end();
  });
});

// Model management
app.get('/api/v1/models', async (req, res) => {
  const models = await inferenceService.getAllModels();
  res.json({ models });
});

app.get('/api/v1/models/:modelId/status', async (req, res) => {
  const status = await inferenceService.getModelStatus(req.params.modelId);
  res.json(status);
});

// Health check
app.get('/api/v1/health', async (req, res) => {
  // Implement health check logic
  res.json({
    status: 'healthy',
    timestamp: Date.now()
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Inference API server running on port ${PORT}`);
});
```

### Model Configuration Examples

#### TensorFlow Model

```typescript
await inferenceService.registerModel({
  id: 'image-classifier-resnet50',
  name: 'ResNet50 Image Classifier',
  version: '1.0',
  framework: 'tensorflow',
  modelPath: '/models/resnet50',
  maxBatchSize: 32,
  maxConcurrency: 4,
  memoryLimit: 2048,
  gpuEnabled: true,
  warmupData: {
    image: 'data:image/jpeg;base64,...'
  },
  preprocessing: (imageData) => {
    const img = Buffer.from(imageData.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    return tf.tidy(() => {
      const decodedImage = tf.node.decodeImage(img, 3);
      const resizedImage = tf.image.resizeBilinear(decodedImage, [224, 224]);
      const normalizedImage = resizedImage.div(255.0);
      return normalizedImage.expandDims(0);
    });
  },
  postprocessing: (predictions) => {
    const scores = Array.from(predictions.dataSync());
    const classes = predictions.argMax(-1).dataSync();
    
    return Array.from({length: 5}).map((_, i) => ({
      class: getClassName(classes[i]),
      confidence: scores[classes[i]],
      score: scores[classes[i]]
    }));
  }
});
```

#### PyTorch Model

```typescript
await inferenceService.registerModel({
  id: 'bert-sentiment',
  name: 'BERT Sentiment Analysis',
  version: '2.1',
  framework: 'pytorch',
  modelPath: '/models/bert-sentiment',
  maxBatchSize: 64,
  maxConcurrency: 8,
  memoryLimit: 4096,
  gpuEnabled: true,
  preprocessing: (text) => {
    const tokenizer = new BertTokenizer();
    const tokens = tokenizer.encode(text, {
      maxLength: 512,
      padding: 'max_length',
      truncation: true
    });
    
    return {
      input_ids: torch.tensor([tokens.input_ids]),
      attention_mask: torch.tensor([tokens.attention_mask])
    };
  },
  postprocessing: (logits) => {
    const probabilities = torch.softmax(logits, dim=-1);
    const positiveScore = probabilities[0][1].item();
    
    return {
      sentiment: positiveScore > 0.5 ? 'positive' : 'negative',
      confidence: Math.abs(positiveScore - 0.5) * 2,
      scores: {
        positive: positiveScore,
        negative: 1 - positiveScore
      }
    };
  }
});
```

#### Custom Model

```typescript
await inferenceService.registerModel({
  id: 'recommendation-engine',
  name: 'Collaborative Filtering Recommender',
  version: '1.3',
  framework: 'custom',
  modelPath: '/models/recommender',
  maxBatchSize: 128,
  maxConcurrency: 16,
  memoryLimit: 1024,
  gpuEnabled: false,
  warmupData: {
    userId: 'user123',
    itemId: 'item456'
  },
  preprocessing: (request) => {
    return {
      userFeatures: getUserFeatures(request.userId),
      itemFeatures: getItemFeatures(request.itemId),
      context: request.context || {}
    };
  },
  postprocessing: (scores) => {
    return {
      recommendations: scores
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map(item => ({
          itemId: item.itemId,
          score: item.score,
          reasons: item.explanations
        }))
    };
  }
});
```

## Troubleshooting

### Common Issues

1. **Model Loading Failures**
   - Check model path and permissions
   - Verify framework compatibility
   - Ensure sufficient memory

2. **High Latency**
   - Enable caching for repeated requests
   - Increase batch sizes
   - Optimize preprocessing/postprocessing

3. **Rate Limiting**
   - Check user authentication
   - Verify rate limit configuration
   - Monitor request patterns

4. **Memory Issues**
   - Reduce batch sizes
   - Implement memory cleanup
   - Monitor memory usage

### Debug Commands

```bash
# Check Redis connection
redis-cli ping

# Monitor queue status
curl http://localhost:3000/api/v1/health

# Get model metrics
curl http://localhost:3000/api/v1/models

# Clear cache
curl -X DELETE http://localhost:3000/api/v1/cache

# Test inference
curl -X POST http://localhost:3000/api/v1/inference \
  -H "Content-Type: application/json" \
  -d '{"modelId": "test-model", "version": "1.0", "input": {"test": "data"}}'
```

This documentation provides comprehensive coverage of the Real-Time Inference API with practical examples and troubleshooting guidance.