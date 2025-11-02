import { Queue, Worker, Job, QueueScheduler } from 'bullmq';
import Redis from 'redis';
import compression from 'compression';
import { v4 as uuidv4 } from 'uuid';
import winston from 'winston';
import { EventEmitter } from 'events';

// Types and Interfaces
interface ModelConfig {
  id: string;
  name: string;
  version: string;
  framework: 'tensorflow' | 'pytorch' | 'onnx' | 'custom';
  modelPath: string;
  warmupData?: any;
  maxBatchSize: number;
  maxConcurrency: number;
  memoryLimit: number;
  gpuEnabled: boolean;
  preprocessing?: (input: any) => any;
  postprocessing?: (output: any) => any;
}

interface InferenceRequest {
  id: string;
  modelId: string;
  version: string;
  input: any;
  options?: {
    batch?: boolean;
    stream?: boolean;
    priority?: number;
    timeout?: number;
    cacheKey?: string;
  };
  metadata?: {
    userId?: string;
    sessionId?: string;
    timestamp: number;
  };
}

interface InferenceResponse {
  id: string;
  requestId: string;
  modelId: string;
  version: string;
  output: any;
  executionTime: number;
  cached: boolean;
  metadata?: any;
}

interface BatchRequest {
  requests: InferenceRequest[];
  maxWaitTime: number;
}

interface CacheEntry {
  key: string;
  data: any;
  timestamp: number;
  ttl: number;
  size: number;
}

interface ModelMetrics {
  modelId: string;
  totalRequests: number;
  avgLatency: number;
  errorRate: number;
  cacheHitRate: number;
  gpuUtilization?: number;
  memoryUsage: number;
  lastRequest: number;
}

// Model Registry
class ModelRegistry {
  private models: Map<string, ModelConfig> = new Map();
  private loadedModels: Map<string, any> = new Map();
  private metrics: Map<string, ModelMetrics> = new Map();
  private logger: winston.Logger;

  constructor(logger: winston.Logger) {
    this.logger = logger;
  }

  async registerModel(config: ModelConfig): Promise<void> {
    this.models.set(config.id, config);
    this.metrics.set(config.id, {
      modelId: config.id,
      totalRequests: 0,
      avgLatency: 0,
      errorRate: 0,
      cacheHitRate: 0,
      memoryUsage: 0,
      lastRequest: 0
    });
    
    this.logger.info(`Model registered: ${config.id} v${config.version}`);
  }

  async loadModel(modelId: string): Promise<any> {
    const config = this.models.get(modelId);
    if (!config) {
      throw new Error(`Model not found: ${modelId}`);
    }

    if (this.loadedModels.has(modelId)) {
      return this.loadedModels.get(modelId);
    }

    try {
      this.logger.info(`Loading model: ${modelId}`);
      
      // Simulate model loading based on framework
      let model: any;
      
      switch (config.framework) {
        case 'tensorflow':
          model = await this.loadTensorFlowModel(config);
          break;
        case 'pytorch':
          model = await this.loadPyTorchModel(config);
          break;
        case 'onnx':
          model = await this.loadONNXModel(config);
          break;
        case 'custom':
          model = await this.loadCustomModel(config);
          break;
        default:
          throw new Error(`Unsupported framework: ${config.framework}`);
      }

      // Warmup the model
      if (config.warmupData) {
        await this.warmupModel(model, config.warmupData);
      }

      this.loadedModels.set(modelId, model);
      this.logger.info(`Model loaded successfully: ${modelId}`);
      
      return model;
    } catch (error) {
      this.logger.error(`Failed to load model ${modelId}:`, error);
      throw error;
    }
  }

  private async loadTensorFlowModel(config: ModelConfig): Promise<any> {
    // Simulate TensorFlow model loading
    return {
      predict: async (input: any) => {
        // Simulate prediction
        await this.delay(10);
        return { predictions: [[0.8, 0.2]], confidence: 0.8 };
      },
      config
    };
  }

  private async loadPyTorchModel(config: ModelConfig): Promise<any> {
    // Simulate PyTorch model loading
    return {
      predict: async (input: any) => {
        await this.delay(15);
        return { scores: [0.85], labels: ['class1'] };
      },
      config
    };
  }

  private async loadONNXModel(config: ModelConfig): Promise<any> {
    // Simulate ONNX model loading
    return {
      predict: async (input: any) => {
        await this.delay(8);
        return { output: [0.9, 0.1] };
      },
      config
    };
  }

  private async loadCustomModel(config: ModelConfig): Promise<any> {
    // Simulate custom model loading
    return {
      predict: async (input: any) => {
        await this.delay(20);
        return { result: 'custom_prediction', input };
      },
      config
    };
  }

  private async warmupModel(model: any, warmupData: any): Promise<void> {
    try {
      await model.predict(warmupData);
      this.logger.info(`Model warmed up successfully`);
    } catch (error) {
      this.logger.warn(`Model warmup failed, but continuing:`, error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getModelConfig(modelId: string): ModelConfig | undefined {
    return this.models.get(modelId);
  }

  updateMetrics(modelId: string, latency: number, success: boolean, cached: boolean = false): void {
    const metrics = this.metrics.get(modelId);
    if (!metrics) return;

    metrics.totalRequests++;
    metrics.lastRequest = Date.now();
    
    // Update average latency with exponential moving average
    if (metrics.avgLatency === 0) {
      metrics.avgLatency = latency;
    } else {
      metrics.avgLatency = metrics.avgLatency * 0.9 + latency * 0.1;
    }

    // Update cache hit rate
    const cacheUpdate = cached ? 1 : 0;
    if (metrics.cacheHitRate === 0) {
      metrics.cacheHitRate = cacheUpdate;
    } else {
      metrics.cacheHitRate = metrics.cacheHitRate * 0.9 + cacheUpdate * 0.1;
    }

    // Update error rate
    const errorUpdate = success ? 0 : 1;
    if (metrics.errorRate === 0) {
      metrics.errorRate = errorUpdate;
    } else {
      metrics.errorRate = metrics.errorRate * 0.9 + errorUpdate * 0.1;
    }
  }

  getMetrics(modelId: string): ModelMetrics | undefined {
    return this.metrics.get(modelId);
  }

  getAllMetrics(): Map<string, ModelMetrics> {
    return this.metrics;
  }
}

// Cache Manager with LRU eviction
class CacheManager {
  private cache: Map<string, CacheEntry> = new Map();
  private accessOrder: string[] = [];
  private maxSize: number;
  private maxEntries: number;
  private logger: winston.Logger;

  constructor(maxSize: number = 100 * 1024 * 1024, maxEntries: number = 1000, logger: winston.Logger) {
    this.maxSize = maxSize;
    this.maxEntries = maxEntries;
    this.logger = logger;
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.delete(key);
      return null;
    }

    // Update access order
    this.updateAccessOrder(key);
    
    return entry.data;
  }

  set(key: string, data: any, ttl: number = 3600): void {
    // Calculate entry size (simplified)
    const size = JSON.stringify(data).length * 2;
    
    // Check if we need to evict entries
    while (this.accessOrder.length >= this.maxEntries || this.getTotalSize() + size > this.maxSize) {
      this.evict();
    }

    // Add new entry
    const entry: CacheEntry = {
      key,
      data,
      timestamp: Date.now(),
      ttl,
      size
    };

    this.cache.set(key, entry);
    this.updateAccessOrder(key);
  }

  delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (entry) {
      this.cache.delete(key);
      this.accessOrder = this.accessOrder.filter(k => k !== key);
      return true;
    }
    return false;
  }

  clear(): void {
    this.cache.clear();
    this.accessOrder = [];
  }

  private updateAccessOrder(key: string): void {
    this.accessOrder = this.accessOrder.filter(k => k !== key);
    this.accessOrder.push(key);
  }

  private evict(): void {
    if (this.accessOrder.length === 0) return;
    
    // Remove least recently used entry
    const lruKey = this.accessOrder.shift()!;
    this.delete(lruKey);
  }

  private getTotalSize(): number {
    let total = 0;
    for (const entry of this.cache.values()) {
      total += entry.size;
    }
    return total;
  }

  getStats(): { size: number; entries: number; hitRate: number } {
    return {
      size: this.getTotalSize(),
      entries: this.cache.size,
      hitRate: 0.85 // Simplified - would track actual hits in production
    };
  }
}

// Rate Limiter with Redis support
class RateLimiter {
  private redis?: Redis.RedisClientType;
  private localLimits: Map<string, { count: number; resetTime: number }> = new Map();
  private logger: winston.Logger;

  constructor(redisClient?: Redis.RedisClientType, logger: winston.Logger) {
    this.redis = redisClient;
    this.logger = logger;
  }

  async checkLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
    const now = Date.now();
    const resetTime = now + windowMs;

    if (this.redis) {
      try {
        const current = await this.redis.incr(`rate_limit:${key}`);
        if (current === 1) {
          await this.redis.expire(`rate_limit:${key}`, Math.ceil(windowMs / 1000));
        }
        
        const ttl = await this.redis.ttl(`rate_limit:${key}`);
        if (current > limit) {
          this.logger.warn(`Rate limit exceeded for ${key}: ${current}/${limit}`);
          return false;
        }
      } catch (error) {
        this.logger.error('Redis rate limit error, falling back to local:', error);
        return this.checkLocalLimit(key, limit, resetTime);
      }
    } else {
      return this.checkLocalLimit(key, limit, resetTime);
    }

    return true;
  }

  private checkLocalLimit(key: string, limit: number, resetTime: number): boolean {
    const now = Date.now();
    const current = this.localLimits.get(key);

    if (!current || current.resetTime <= now) {
      this.localLimits.set(key, { count: 1, resetTime });
      return true;
    }

    if (current.count >= limit) {
      return false;
    }

    current.count++;
    return true;
  }
}

// Streaming Response Manager
class StreamingResponseManager extends EventEmitter {
  private streams: Map<string, NodeJS.WritableStream> = new Map();

  createStream(requestId: string, res: any): void {
    const stream = new (require('stream').Readable)({
      read() {}
    });

    this.streams.set(requestId, stream);
    
    // Set up response headers for streaming
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Transfer-Encoding': 'chunked',
      'Connection': 'keep-alive'
    });

    stream.on('data', (chunk) => {
      res.write(chunk);
    });

    stream.on('end', () => {
      res.end();
      this.streams.delete(requestId);
    });

    stream.on('error', (error) => {
      this.logger.error('Stream error:', error);
      res.end();
      this.streams.delete(requestId);
    });

    this.emit('streamCreated', { requestId, stream });
  }

  sendChunk(requestId: string, data: any): void {
    const stream = this.streams.get(requestId);
    if (stream) {
      stream.push(JSON.stringify(data) + '\n');
    }
  }

  endStream(requestId: string): void {
    const stream = this.streams.get(requestId);
    if (stream) {
      stream.push(null); // Signal end of stream
    }
  }

  errorStream(requestId: string, error: any): void {
    const stream = this.streams.get(requestId);
    if (stream) {
      stream.push(JSON.stringify({ error: error.message }) + '\n');
      stream.push(null);
    }
  }
}

// Main Inference Service
export class InferenceService {
  private redis?: Redis.RedisClientType;
  private queue: Queue;
  private queueScheduler: QueueScheduler;
  private worker: Worker;
  private modelRegistry: ModelRegistry;
  private cacheManager: CacheManager;
  private rateLimiter: RateLimiter;
  private streamingManager: StreamingResponseManager;
  private batchQueue: Queue;
  private logger: winston.Logger;
  private healthCheckInterval: NodeJS.Timeout;

  constructor(options: {
    redis?: Redis.RedisClientType;
    logger?: winston.Logger;
    cacheSize?: number;
    cacheEntries?: number;
  } = {}) {
    this.redis = options.redis;
    this.logger = options.logger || this.createDefaultLogger();
    
    // Initialize components
    this.modelRegistry = new ModelRegistry(this.logger);
    this.cacheManager = new CacheManager(
      options.cacheSize || 100 * 1024 * 1024, // 100MB
      options.cacheEntries || 1000,
      this.logger
    );
    this.rateLimiter = new RateLimiter(this.redis, this.logger);
    this.streamingManager = new StreamingResponseManager();

    // Initialize queues
    this.queue = new Queue('inference', {
      connection: this.redis ? { client: this.redis } : undefined,
      defaultJobOptions: {
        removeOnComplete: 100,
        removeOnFail: 50,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000
        }
      }
    });

    this.batchQueue = new Queue('batch-inference', {
      connection: this.redis ? { client: this.redis } : undefined,
      defaultJobOptions: {
        removeOnComplete: 50,
        removeOnFail: 25,
        attempts: 2
      }
    });

    // Initialize queue scheduler
    this.queueScheduler = new QueueScheduler('inference', {
      connection: this.redis ? { client: this.redis } : undefined
    });

    // Initialize worker
    this.worker = new Worker('inference', this.processJob.bind(this), {
      connection: this.redis ? { client: this.redis } : undefined,
      concurrency: 10
    });

    // Set up event handlers
    this.setupEventHandlers();

    // Start health checks
    this.startHealthChecks();
  }

  private createDefaultLogger(): winston.Logger {
    return winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'logs/inference.log' })
      ]
    });
  }

  private setupEventHandlers(): void {
    this.worker.on('completed', (job) => {
      this.logger.info(`Job completed: ${job.id}`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job failed: ${job?.id}`, err);
    });

    this.queue.on('stalled', ({ jobId }) => {
      this.logger.warn(`Job stalled: ${jobId}`);
    });

    this.streamingManager.on('streamCreated', ({ requestId, stream }) => {
      this.logger.info(`Stream created for request: ${requestId}`);
    });
  }

  private startHealthChecks(): void {
    this.healthCheckInterval = setInterval(async () => {
      try {
        await this.performHealthCheck();
      } catch (error) {
        this.logger.error('Health check failed:', error);
      }
    }, 30000); // Every 30 seconds
  }

  private async performHealthCheck(): Promise<void> {
    const metrics = this.modelRegistry.getAllMetrics();
    
    for (const [modelId, metric] of metrics) {
      const modelConfig = this.modelRegistry.getModelConfig(modelId);
      if (!modelConfig) continue;

      // Check if model needs to be loaded
      const idleTime = Date.now() - metric.lastRequest;
      const maxIdleTime = 10 * 60 * 1000; // 10 minutes

      if (idleTime > maxIdleTime) {
        this.logger.info(`Model ${modelId} idle for too long, considering unloading`);
      }
    }
  }

  // API Methods
  async inference(request: InferenceRequest): Promise<InferenceResponse> {
    const startTime = Date.now();

    try {
      // Input validation
      this.validateRequest(request);

      // Check rate limits
      const rateLimitKey = request.metadata?.userId || request.id;
      const rateLimit = await this.rateLimiter.checkLimit(
        rateLimitKey,
        100, // 100 requests per minute
        60000
      );

      if (!rateLimit) {
        throw new Error('Rate limit exceeded');
      }

      // Check cache
      const cacheKey = this.generateCacheKey(request);
      let cachedResult = this.cacheManager.get(cacheKey);
      
      if (cachedResult) {
        this.modelRegistry.updateMetrics(request.modelId, Date.now() - startTime, true, true);
        return {
          id: uuidv4(),
          requestId: request.id,
          modelId: request.modelId,
          version: request.version,
          output: cachedResult,
          executionTime: Date.now() - startTime,
          cached: true
        };
      }

      // Handle streaming requests
      if (request.options?.stream) {
        return this.handleStreamingInference(request);
      }

      // Add job to queue
      const job = await this.queue.add('inference', request, {
        priority: request.options?.priority || 0,
        removeOnComplete: true,
        removeOnFail: true
      });

      // Wait for result with timeout
      const result = await this.waitForJobResult(job, request.options?.timeout || 30000);

      // Cache the result
      this.cacheManager.set(cacheKey, result.output, 3600); // 1 hour TTL

      this.modelRegistry.updateMetrics(request.modelId, Date.now() - startTime, true, false);

      return {
        id: uuidv4(),
        requestId: request.id,
        modelId: request.modelId,
        version: request.version,
        output: result.output,
        executionTime: Date.now() - startTime,
        cached: false,
        metadata: result.metadata
      };

    } catch (error) {
      this.modelRegistry.updateMetrics(request.modelId, Date.now() - startTime, false);
      this.logger.error('Inference error:', error);
      throw error;
    }
  }

  private async handleStreamingInference(request: InferenceRequest): Promise<InferenceResponse> {
    // For streaming, we'll return immediately and the actual work happens in the background
    const response = {
      id: uuidv4(),
      requestId: request.id,
      modelId: request.modelId,
      version: request.version,
      output: null,
      executionTime: 0,
      cached: false,
      streaming: true
    };

    // The actual streaming processing is handled by the worker
    return response;
  }

  async batchInference(requests: InferenceRequest[], options?: {
    maxWaitTime?: number;
    batchSize?: number;
  }): Promise<InferenceResponse[]> {
    const startTime = Date.now();
    
    try {
      // Batch requests by model
      const modelBatches = new Map<string, InferenceRequest[]>();
      
      for (const request of requests) {
        if (!modelBatches.has(request.modelId)) {
          modelBatches.set(request.modelId, []);
        }
        modelBatches.get(request.modelId)!.push(request);
      }

      const results: InferenceResponse[] = [];

      // Process each model batch
      for (const [modelId, batchRequests] of modelBatches) {
        const batchSize = Math.min(
          options?.batchSize || 32,
          this.modelRegistry.getModelConfig(modelId)?.maxBatchSize || 32
        );

        // Split into smaller batches if needed
        for (let i = 0; i < batchRequests.length; i += batchSize) {
          const batch = batchRequests.slice(i, i + batchSize);
          
          const job = await this.batchQueue.add('batch-inference', {
            requests: batch,
            maxWaitTime: options?.maxWaitTime || 100
          });

          const result = await this.waitForJobResult(job, 60000); // 1 minute timeout
          results.push(...result.outputs);
        }
      }

      this.logger.info(`Batch inference completed: ${results.length} results in ${Date.now() - startTime}ms`);
      return results;

    } catch (error) {
      this.logger.error('Batch inference error:', error);
      throw error;
    }
  }

  async registerModel(config: ModelConfig): Promise<void> {
    await this.modelRegistry.registerModel(config);
  }

  async getModelStatus(modelId: string): Promise<{
    loaded: boolean;
    metrics: ModelMetrics | undefined;
    config: ModelConfig | undefined;
  }> {
    const config = this.modelRegistry.getModelConfig(modelId);
    const metrics = this.modelRegistry.getMetrics(modelId);
    
    return {
      loaded: true, // Would check actual loaded state
      metrics,
      config
    };
  }

  async getAllModels(): Promise<Array<{
    id: string;
    name: string;
    version: string;
    loaded: boolean;
    metrics?: ModelMetrics;
  }>> {
    const models = [];
    
    for (const [modelId, metrics] of this.modelRegistry.getAllMetrics()) {
      const config = this.modelRegistry.getModelConfig(modelId);
      if (config) {
        models.push({
          id: modelId,
          name: config.name,
          version: config.version,
          loaded: true,
          metrics
        });
      }
    }
    
    return models;
  }

  async getCacheStats(): Promise<any> {
    return this.cacheManager.getStats();
  }

  async clearCache(): Promise<void> {
    this.cacheManager.clear();
  }

  // Internal Methods
  private async processJob(job: Job): Promise<any> {
    const request = job.data as InferenceRequest;
    const startTime = Date.now();

    try {
      this.logger.info(`Processing inference job: ${job.id} for model: ${request.modelId}`);

      // Load model if not already loaded
      await this.modelRegistry.loadModel(request.modelId);
      const modelConfig = this.modelRegistry.getModelConfig(request.modelId);
      
      if (!modelConfig) {
        throw new Error(`Model configuration not found: ${request.modelId}`);
      }

      // Preprocessing
      let processedInput = request.input;
      if (modelConfig.preprocessing) {
        processedInput = modelConfig.preprocessing(request.input);
      }

      // Simulate model inference
      const inference = await this.performInference(request.modelId, processedInput);
      
      // Postprocessing
      let processedOutput = inference;
      if (modelConfig.postprocessing) {
        processedOutput = modelConfig.postprocessing(inference);
      }

      const executionTime = Date.now() - startTime;
      
      return {
        output: processedOutput,
        executionTime,
        metadata: {
          modelId: request.modelId,
          version: request.version,
          timestamp: Date.now(),
          jobId: job.id
        }
      };

    } catch (error) {
      this.logger.error(`Job processing failed: ${job.id}`, error);
      throw error;
    }
  }

  private async performInference(modelId: string, input: any): Promise<any> {
    const model = await this.modelRegistry.loadModel(modelId);
    
    // Call model predict method
    if (typeof model.predict === 'function') {
      return await model.predict(input);
    }
    
    throw new Error(`Model ${modelId} does not have a predict method`);
  }

  private async waitForJobResult(job: Job, timeoutMs: number): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Job timeout after ${timeoutMs}ms`));
      }, timeoutMs);

      job.on('completed', (result) => {
        clearTimeout(timeout);
        resolve(result);
      });

      job.on('failed', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }

  private validateRequest(request: InferenceRequest): void {
    if (!request.id) {
      throw new Error('Request ID is required');
    }
    
    if (!request.modelId) {
      throw new Error('Model ID is required');
    }
    
    if (!request.input) {
      throw new Error('Input data is required');
    }
    
    if (request.options?.timeout && request.options.timeout > 300000) {
      throw new Error('Timeout cannot exceed 5 minutes');
    }
  }

  private generateCacheKey(request: InferenceRequest): string {
    const { modelId, version, input, metadata } = request;
    const cacheData = {
      modelId,
      version,
      input,
      userId: metadata?.userId
    };
    
    return `inference:${Buffer.from(JSON.stringify(cacheData)).toString('base64')}`;
  }

  // Cleanup
  async shutdown(): Promise<void> {
    try {
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval);
      }
      
      await this.queue.close();
      await this.batchQueue.close();
      await this.queueScheduler.close();
      await this.worker.close();
      
      if (this.redis) {
        await this.redis.quit();
      }
      
      this.logger.info('Inference service shutdown complete');
    } catch (error) {
      this.logger.error('Error during shutdown:', error);
      throw error;
    }
  }
}

// Export singleton instance factory
export function createInferenceService(options?: {
  redis?: Redis.RedisClientType;
  logger?: winston.Logger;
  cacheSize?: number;
  cacheEntries?: number;
}): InferenceService {
  return new InferenceService(options);
}

// Export types for external use
export type {
  ModelConfig,
  InferenceRequest,
  InferenceResponse,
  BatchRequest,
  ModelMetrics,
  CacheEntry
};