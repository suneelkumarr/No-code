import express from 'express';
import cors from 'cors';
import compression from 'compression';
import { createInferenceService } from './services/inferenceService';
import { InferenceTestInterface } from './services/inferenceTestInterface';
import { modelConfigurations } from './config/modelConfigurations';
import Redis from 'redis';
import winston from 'winston';

// Comprehensive integration example showing real-world usage
export class InferenceIntegrationExample {
  private app: express.Application;
  private inferenceService: any;
  private redis?: Redis.RedisClientType;
  private logger: winston.Logger;

  constructor() {
    this.app = express();
    this.logger = this.createLogger();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private createLogger(): winston.Logger {
    return winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
        }),
        new winston.transports.File({ 
          filename: 'logs/integration.log',
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5
        })
      ]
    });
  }

  private setupMiddleware(): void {
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID']
    }));

    this.app.use(compression());
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging middleware
    this.app.use((req, res, next) => {
      const start = Date.now();
      const requestId = req.headers['x-request-id'] || this.generateRequestId();

      res.setHeader('X-Request-ID', requestId);
      res.setHeader('X-Response-Time', `${start}ms`);

      res.on('finish', () => {
        const duration = Date.now() - start;
        this.logger.info('HTTP Request', {
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
          duration,
          requestId,
          userAgent: req.get('User-Agent'),
          ip: req.ip
        });
      });

      next();
    });

    // Error handling middleware
    this.app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      this.logger.error('Application Error', {
        error: error.message,
        stack: error.stack,
        requestId: req.headers['x-request-id'],
        url: req.url,
        method: req.method
      });

      res.status(error.status || 500).json({
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message: error.message || 'Internal server error',
          timestamp: Date.now(),
          requestId: req.headers['x-request-id']
        }
      });
    });
  }

  private async initializeServices(): Promise<void> {
    try {
      // Initialize Redis
      this.redis = Redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
        lazyConnect: true
      });

      await this.redis.connect();
      this.logger.info('Redis connected successfully');

      // Create inference service
      this.inferenceService = createInferenceService({
        redis: this.redis,
        logger: this.logger,
        cacheSize: parseInt(process.env.MAX_CACHE_SIZE || '104857600'), // 100MB
        cacheEntries: parseInt(process.env.MAX_CACHE_ENTRIES || '1000')
      });

      // Register models using configurations
      await this.registerModels();

      this.logger.info('Inference service initialized successfully');

    } catch (error) {
      this.logger.error('Failed to initialize services:', error);
      throw error;
    }
  }

  private async registerModels(): Promise<void> {
    const models = [
      // Image classification model
      modelConfigurations.imageClassification(
        '/models/resnet50',
        ['cat', 'dog', 'bird', 'car', 'plane', 'person', 'bicycle', 'motorcycle', 'boat', 'traffic_light']
      ),

      // Text sentiment analysis
      modelConfigurations.textClassification('/models/bert-sentiment'),

      // Recommendation engine
      modelConfigurations.recommendationEngine('/models/collaborative-filter', []),

      // Object detection
      modelConfigurations.objectDetection(
        '/models/yolo-v5',
        ['person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat', 'traffic_light']
      ),

      // Time series forecasting
      modelConfigurations.timeSeriesForecasting('/models/lstm-forecaster'),

      // Audio classification
      modelConfigurations.audioClassification(
        '/models/audio-classifier',
        ['music', 'speech', 'dog_barking', 'cat_meowing', 'car_horn', 'siren', 'alarm']
      ),

      // Anomaly detection
      modelConfigurations.anomalyDetection('/models/isolation-forest'),

      // Machine translation
      modelConfigurations.machineTranslation('/models/transformer-nmt', 'en', 'es')
    ];

    for (const model of models) {
      try {
        await this.inferenceService.registerModel(model);
        this.logger.info(`Registered model: ${model.name} (${model.id})`);
      } catch (error) {
        this.logger.error(`Failed to register model ${model.id}:`, error);
        // Continue with other models even if one fails
      }
    }
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/api/v1/health', async (req, res) => {
      try {
        const models = await this.inferenceService.getAllModels();
        const cacheStats = await this.inferenceService.getCacheStats();

        const health = {
          status: 'healthy',
          timestamp: Date.now(),
          uptime: process.uptime(),
          version: process.env.npm_package_version || '1.0.0',
          services: {
            redis: this.redis?.isOpen ? 'connected' : 'disconnected',
            models: {
              loaded: models.filter(m => m.loaded).length,
              total: models.length
            },
            cache: cacheStats,
            memory: {
              used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
              total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
            }
          }
        };

        res.json(health);
      } catch (error) {
        res.status(503).json({
          status: 'unhealthy',
          error: error.message,
          timestamp: Date.now()
        });
      }
    });

    // Get available models
    this.app.get('/api/v1/models', async (req, res) => {
      try {
        const models = await this.inferenceService.getAllModels();
        res.json({ models });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Single inference endpoint
    this.app.post('/api/v1/inference', async (req, res) => {
      try {
        const requestId = req.headers['x-request-id'] as string;
        const startTime = Date.now();

        // Validate request
        this.validateInferenceRequest(req.body);

        // Create inference request
        const request = {
          id: requestId || this.generateRequestId(),
          modelId: req.body.modelId,
          version: req.body.version || '1.0',
          input: req.body.input,
          options: {
            priority: req.body.options?.priority || 0,
            timeout: req.body.options?.timeout || 30000,
            cacheKey: req.body.options?.cacheKey
          },
          metadata: {
            userId: req.headers['x-user-id'] as string || 'anonymous',
            sessionId: req.headers['x-session-id'] as string,
            timestamp: Date.now(),
            clientInfo: {
              ip: req.ip,
              userAgent: req.get('User-Agent'),
              referer: req.get('Referer')
            }
          }
        };

        this.logger.info('Processing inference request', {
          requestId: request.id,
          modelId: request.modelId,
          userId: request.metadata?.userId
        });

        const response = await this.inferenceService.inference(request);

        const totalTime = Date.now() - startTime;
        this.logger.info('Inference completed', {
          requestId: request.id,
          modelId: request.modelId,
          totalTime,
          executionTime: response.executionTime,
          cached: response.cached
        });

        res.json({
          requestId: request.id,
          ...response,
          performance: {
            totalTime,
            executionTime: response.executionTime,
            cached: response.cached
          }
        });

      } catch (error) {
        const requestId = req.headers['x-request-id'] as string;
        this.logger.error('Inference failed', {
          requestId,
          error: error.message,
          stack: error.stack
        });

        res.status(error.message?.includes('not found') ? 404 : 500).json({
          error: {
            code: error.code || 'INFERENCE_FAILED',
            message: error.message,
            timestamp: Date.now(),
            requestId
          }
        });
      }
    });

    // Batch inference endpoint
    this.app.post('/api/v1/batch-inference', async (req, res) => {
      try {
        const requestId = this.generateRequestId();
        const startTime = Date.now();

        const requests = req.body.requests?.map((req_data: any, index: number) => ({
          id: `${requestId}-${index}`,
          modelId: req_data.modelId,
          version: req_data.version || '1.0',
          input: req_data.input,
          metadata: {
            userId: req.headers['x-user-id'] as string || 'anonymous',
            timestamp: Date.now(),
            batchRequestId: requestId
          }
        })) || [];

        if (requests.length === 0) {
          throw new Error('No requests provided');
        }

        this.logger.info('Processing batch inference', {
          batchId: requestId,
          requestCount: requests.length
        });

        const results = await this.inferenceService.batchInference(requests, {
          maxWaitTime: req.body.options?.maxWaitTime || 100,
          batchSize: req.body.options?.batchSize || 32
        });

        const totalTime = Date.now() - startTime;
        const avgLatency = results.reduce((sum: number, r: any) => sum + r.executionTime, 0) / results.length;

        this.logger.info('Batch inference completed', {
          batchId: requestId,
          totalTime,
          requestCount: requests.length,
          resultCount: results.length,
          avgLatency
        });

        res.json({
          batchId: requestId,
          results,
          batchInfo: {
            totalRequests: requests.length,
            totalResults: results.length,
            totalTime,
            avgLatency,
            throughput: (results.length / (totalTime / 1000)).toFixed(2)
          }
        });

      } catch (error) {
        this.logger.error('Batch inference failed', {
          error: error.message
        });

        res.status(500).json({
          error: {
            code: 'BATCH_INFERENCE_FAILED',
            message: error.message,
            timestamp: Date.now()
          }
        });
      }
    });

    // Streaming inference endpoint
    this.app.post('/api/v1/stream-inference', async (req, res) => {
      try {
        const requestId = this.generateRequestId();
        
        // Set up streaming response
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Connection': 'keep-alive',
          'Cache-Control': 'no-cache',
          'X-Request-ID': requestId
        });

        const request = {
          id: requestId,
          modelId: req.body.modelId,
          version: req.body.version || '1.0',
          input: req.body.input,
          options: { ...req.body.options, stream: true },
          metadata: {
            userId: req.headers['x-user-id'] as string || 'anonymous',
            timestamp: Date.now()
          }
        };

        // Send initial acknowledgment
        res.write(`data: ${JSON.stringify({ type: 'ack', requestId })}\n\n`);

        this.logger.info('Starting streaming inference', {
          requestId,
          modelId: request.modelId
        });

        // Process and stream results
        try {
          const job = await this.inferenceService.queue.add('inference', request, {
            priority: request.options?.priority || 0
          });

          job.on('completed', (result: any) => {
            res.write(`data: ${JSON.stringify({ 
              type: 'result', 
              output: result.output,
              executionTime: result.executionTime 
            })}\n\n`);
            res.write(`data: ${JSON.stringify({ 
              type: 'complete', 
              totalTime: Date.now() - result.metadata?.timestamp 
            })}\n\n`);
            res.end();
          });

          job.on('failed', (error: any) => {
            res.write(`data: ${JSON.stringify({ 
              type: 'error', 
              message: error.message 
            })}\n\n`);
            res.end();
          });

          // Send progress updates
          const progressInterval = setInterval(() => {
            res.write(`data: ${JSON.stringify({ 
              type: 'progress', 
              progress: Math.random() * 100,
              message: 'Processing...' 
            })}\n\n`);
          }, 1000);

          res.on('finish', () => {
            clearInterval(progressInterval);
          });

        } catch (error) {
          res.write(`data: ${JSON.stringify({ 
            type: 'error', 
            message: error.message 
          })}\n\n`);
          res.end();
        }

      } catch (error) {
        res.status(500).json({
          error: {
            code: 'STREAM_ERROR',
            message: error.message,
            timestamp: Date.now()
          }
        });
      }
    });

    // Cache management
    this.app.get('/api/v1/cache/stats', async (req, res) => {
      try {
        const stats = await this.inferenceService.getCacheStats();
        res.json(stats);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.delete('/api/v1/cache', async (req, res) => {
      try {
        const initialStats = await this.inferenceService.getCacheStats();
        await this.inferenceService.clearCache();
        res.json({
          success: true,
          clearedEntries: initialStats.entries,
          freedSize: initialStats.size
        });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Metrics endpoint (Prometheus format)
    this.app.get('/api/v1/metrics', async (req, res) => {
      try {
        const models = await this.inferenceService.getAllModels();
        const metrics = [];

        // Model metrics
        models.forEach(model => {
          if (model.metrics) {
            metrics.push(`inference_requests_total{model="${model.id}",version="${model.version}"} ${model.metrics.totalRequests}`);
            metrics.push(`inference_latency_seconds{model="${model.id}",version="${model.version}"} ${model.metrics.avgLatency / 1000}`);
            metrics.push(`inference_error_rate{model="${model.id}"} ${model.metrics.errorRate}`);
            metrics.push(`inference_cache_hit_rate{model="${model.id}"} ${model.metrics.cacheHitRate}`);
          }
        });

        // System metrics
        const memUsage = process.memoryUsage();
        metrics.push(`inference_memory_used_bytes{mtype="heap"} ${memUsage.heapUsed}`);
        metrics.push(`inference_memory_total_bytes{mtype="heap"} ${memUsage.heapTotal}`);
        metrics.push(`inference_uptime_seconds ${process.uptime()}`);

        res.set('Content-Type', 'text/plain');
        res.send(metrics.join('\n') + '\n');

      } catch (error) {
        res.status(500).send('# Error generating metrics\n');
      }
    });

    // Model-specific endpoints
    this.app.get('/api/v1/models/:modelId/status', async (req, res) => {
      try {
        const status = await this.inferenceService.getModelStatus(req.params.modelId);
        res.json(status);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.post('/api/v1/models/:modelId/warmup', async (req, res) => {
      try {
        // Trigger model warmup
        const modelId = req.params.modelId;
        const model = await this.inferenceService.modelRegistry.loadModel(modelId);
        
        res.json({
          success: true,
          modelId,
          message: 'Model warmup triggered'
        });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Test interface (for development/demo)
    this.app.use('/test', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Inference Service Test Interface</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            .endpoint { background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .method { color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
            .get { background: #61affe; }
            .post { background: #49cc90; }
            .put { background: #fca130; }
            .delete { background: #f93e3e; }
            code { background: #f8f8f8; padding: 2px 4px; border-radius: 3px; }
            pre { background: #f8f8f8; padding: 10px; border-radius: 4px; overflow-x: auto; }
          </style>
        </head>
        <body>
          <h1>🚀 Inference Service Integration Example</h1>
          <p>This demonstrates the real-time inference API with all features:</p>
          
          <div class="endpoint">
            <h3><span class="method get">GET</span> Health Check</h3>
            <p><code>/api/v1/health</code></p>
            <p>Check system health and status</p>
          </div>

          <div class="endpoint">
            <h3><span class="method post">POST</span> Single Inference</h3>
            <p><code>/api/v1/inference</code></p>
            <pre>{
  "modelId": "text-classifier",
  "version": "1.0",
  "input": { "text": "I love this product!" },
  "options": { "timeout": 30000 }
}</pre>
          </div>

          <div class="endpoint">
            <h3><span class="method post">POST</span> Batch Inference</h3>
            <p><code>/api/v1/batch-inference</code></p>
            <pre>{
  "requests": [
    { "modelId": "text-classifier", "input": { "text": "Hello" } },
    { "modelId": "image-classifier", "input": { "image": "..." } }
  ],
  "options": { "batchSize": 10, "maxWaitTime": 200 }
}</pre>
          </div>

          <div class="endpoint">
            <h3><span class="method post">POST</span> Streaming Inference</h3>
            <p><code>/api/v1/stream-inference</code></p>
            <p>Server-Sent Events for real-time updates</p>
          </div>

          <div class="endpoint">
            <h3><span class="method get">GET</span> Model List</h3>
            <p><code>/api/v1/models</code></p>
            <p>Get all available models and their status</p>
          </div>

          <div class="endpoint">
            <h3><span class="method get">GET</span> Metrics</h3>
            <p><code>/api/v1/metrics</code></p>
            <p>Prometheus-formatted metrics for monitoring</p>
          </div>

          <div class="endpoint">
            <h3><span class="method get">GET</span> Cache Stats</h3>
            <p><code>/api/v1/cache/stats</code></p>
            <p>View cache performance and usage</p>
          </div>

          <h2>Available Models</h2>
          <ul>
            <li><strong>text-classifier</strong> - BERT sentiment analysis</li>
            <li><strong>image-classifier</strong> - ResNet50 image classification</li>
            <li><strong>recommender</strong> - Collaborative filtering recommendations</li>
            <li><strong>object-detector</strong> - YOLO object detection</li>
            <li><strong>forecaster</strong> - LSTM time series forecasting</li>
            <li><strong>audio-classifier</strong> - Audio event classification</li>
            <li><strong>anomaly-detector</strong> - Isolation forest anomaly detection</li>
            <li><strong>translator</strong> - Transformer machine translation</li>
          </ul>

          <h2>Testing</h2>
          <p>Start the test interface: <code>node dist/services/inferenceTestInterface.js</code></p>
          <p>Access at: <a href="http://localhost:3001/test">http://localhost:3001/test</a></p>
        </body>
        </html>
      `);
    });
  }

  private validateInferenceRequest(body: any): void {
    if (!body.modelId) {
      throw new Error('modelId is required');
    }

    if (!body.input) {
      throw new Error('input is required');
    }

    if (body.options?.timeout && body.options.timeout > 300000) {
      throw new Error('timeout cannot exceed 5 minutes');
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public async start(port: number = 3000): Promise<void> {
    await this.initializeServices();
    
    return new Promise((resolve) => {
      this.app.listen(port, () => {
        this.logger.info(`🚀 Inference Integration Server running on port ${port}`);
        this.logger.info(`📖 API Documentation: http://localhost:${port}/test`);
        this.logger.info(`❤️  Health Check: http://localhost:${port}/api/v1/health`);
        this.logger.info(`📊 Metrics: http://localhost:${port}/api/v1/metrics`);
        resolve();
      });
    });
  }

  public async stop(): Promise<void> {
    if (this.inferenceService) {
      await this.inferenceService.shutdown();
    }
    
    if (this.redis) {
      await this.redis.quit();
    }
    
    this.logger.info('Inference service stopped');
  }

  public getApp(): express.Application {
    return this.app;
  }
}

// Export for use
export { InferenceIntegrationExample };

// Standalone execution
if (require.main === module) {
  const server = new InferenceIntegrationExample();
  
  const port = parseInt(process.env.PORT || '3000');
  server.start(port).catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down gracefully...');
    await server.stop();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('Received SIGINT, shutting down gracefully...');
    await server.stop();
    process.exit(0);
  });
}