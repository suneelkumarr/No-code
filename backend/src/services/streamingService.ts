import { Queue, Worker, Job, QueueScheduler, ConnectionOptions } from 'bullmq';
import { Server as SocketIOServer } from 'socket.io';
import { createClient, RedisClientType } from 'redis';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';
import winston from 'winston';
import { Pool } from 'pg';
import cron from 'node-cron';

// Type definitions
interface StreamingConfig {
    id: string;
    name: string;
    description: string;
    protocol_type: 'websocket' | 'sse' | 'http-stream' | 'mqtt';
    source_type: 'database' | 'api' | 'file' | 'redis' | 'kafka' | 'iot-device';
    source_config: any;
    destination_type: 'web' | 'mobile' | 'api' | 'webhook';
    destination_config: any;
    filters: any[];
    transformations: any[];
    data_validation: any;
    rate_limits: any;
    backpressure_config: any;
    is_active: boolean;
}

interface MessageQueue {
    id: string;
    name: string;
    config: any;
    processing_priority: number;
    max_retries: number;
    retry_delay: number;
    dead_letter_queue: string;
    message_ttl: number;
    rate_limit: any;
    quality_checks: any;
    is_active: boolean;
}

interface StreamingSubscription {
    id: string;
    subscription_name: string;
    stream_config_id: string;
    consumer_id: string;
    consumer_type: 'web' | 'mobile' | 'api' | 'iot-device';
    connection_details: any;
    subscription_filters: any[];
    delivery_guarantee: 'at-most-once' | 'at-least-once' | 'exactly-once';
    rate_limiting: any;
    quality_requirements: any;
    subscription_metadata: any;
    is_active: boolean;
}

interface StreamProcessor {
    id: string;
    name: string;
    queue_id: string;
    processor_type: 'filter' | 'transform' | 'aggregate' | 'validate' | 'enrich';
    processor_config: any;
    pipeline_order: number;
    error_handling: any;
    metrics_config: any;
    is_active: boolean;
}

interface AnalyticsWindow {
    id: string;
    name: string;
    window_type: 'tumbling' | 'sliding' | 'session';
    window_size: number;
    slide_interval?: number;
    session_timeout?: number;
    aggregation_functions: string[];
    metrics_config: any;
    retention_period: number;
    is_active: boolean;
}

interface DataValidationRule {
    id: string;
    rule_name: string;
    stream_config_id: string;
    validation_type: 'schema' | 'range' | 'pattern' | 'custom';
    validation_config: any;
    error_handling: 'reject' | 'log' | 'transform' | 'quarantine';
    severity: 'low' | 'medium' | 'high' | 'critical';
    is_active: boolean;
}

interface BackpressureConfig {
    max_buffer_size: number;
    flush_interval: number;
    drop_strategy: 'drop-oldest' | 'drop-newest' | 'throttle';
    recovery_timeout: number;
}

interface QualityMetrics {
    message_count: number;
    error_count: number;
    average_latency: number;
    throughput: number;
    data_quality_score: number;
    backpressure_events: number;
}

class DataValidator {
    private rules: Map<string, DataValidationRule[]> = new Map();

    constructor() {}

    async loadValidationRules(db: Pool): Promise<void> {
        const result = await db.query(
            'SELECT * FROM data_validation_rules WHERE is_active = true'
        );
        
        const rulesByStream = new Map<string, DataValidationRule[]>();
        result.rows.forEach(rule => {
            const streamId = rule.stream_config_id;
            if (!rulesByStream.has(streamId)) {
                rulesByStream.set(streamId, []);
            }
            rulesByStream.get(streamId)!.push(rule);
        });
        
        this.rules = rulesByStream;
    }

    async validateData(data: any, streamConfigId: string): Promise<{
        isValid: boolean;
        errors: string[];
        cleanedData?: any;
    }> {
        const rules = this.rules.get(streamConfigId) || [];
        const errors: string[] = [];
        let cleanedData = { ...data };

        for (const rule of rules) {
            try {
                const result = await this.applyValidationRule(cleanedData, rule);
                if (!result.isValid) {
                    errors.push(...result.errors);
                    if (result.cleanedData) {
                        cleanedData = result.cleanedData;
                    }
                }
            } catch (error) {
                errors.push(`Validation error: ${rule.rule_name} - ${error.message}`);
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            cleanedData: errors.length > 0 ? cleanedData : undefined
        };
    }

    private async applyValidationRule(data: any, rule: DataValidationRule): Promise<{
        isValid: boolean;
        errors: string[];
        cleanedData?: any;
    }> {
        const result = { isValid: true, errors: [] as string[] };

        switch (rule.validation_type) {
            case 'schema':
                // Schema validation logic
                break;
            case 'range':
                result.isValid = this.validateRange(data, rule.validation_config);
                if (!result.isValid) {
                    result.errors.push(`Data out of range: ${rule.rule_name}`);
                }
                break;
            case 'pattern':
                result.isValid = this.validatePattern(data, rule.validation_config);
                if (!result.isValid) {
                    result.errors.push(`Data does not match pattern: ${rule.rule_name}`);
                }
                break;
            case 'custom':
                // Custom validation logic
                break;
        }

        return result;
    }

    private validateRange(data: any, config: any): boolean {
        // Range validation implementation
        return true;
    }

    private validatePattern(data: any, config: any): boolean {
        // Pattern validation implementation
        return true;
    }
}

class DataProcessor {
    private processors: StreamProcessor[] = [];
    private processingStats: Map<string, QualityMetrics> = new Map();

    constructor() {}

    async loadProcessors(db: Pool): Promise<void> {
        const result = await db.query(
            'SELECT * FROM stream_processors WHERE is_active = true ORDER BY pipeline_order ASC'
        );
        this.processors = result.rows;
    }

    async processData(data: any, streamConfigId: string, logger: winston.Logger): Promise<{
        processedData: any;
        metrics: QualityMetrics;
    }> {
        let processedData = { ...data };
        const metrics: QualityMetrics = {
            message_count: 1,
            error_count: 0,
            average_latency: 0,
            throughput: 1,
            data_quality_score: 100,
            backpressure_events: 0
        };

        const startTime = Date.now();

        for (const processor of this.processors) {
            if (!processor.is_active) continue;

            try {
                processedData = await this.applyProcessor(processedData, processor);
            } catch (error) {
                logger.error(`Processor ${processor.name} failed:`, error);
                metrics.error_count++;
                metrics.data_quality_score = Math.max(0, metrics.data_quality_score - 10);
            }
        }

        const processingTime = Date.now() - startTime;
        metrics.average_latency = processingTime;

        return { processedData, metrics };
    }

    private async applyProcessor(data: any, processor: StreamProcessor): Promise<any> {
        switch (processor.processor_type) {
            case 'filter':
                return this.applyFilter(data, processor.processor_config);
            case 'transform':
                return this.applyTransform(data, processor.processor_config);
            case 'aggregate':
                return this.applyAggregate(data, processor.processor_config);
            case 'validate':
                return this.applyValidate(data, processor.processor_config);
            case 'enrich':
                return this.applyEnrich(data, processor.processor_config);
            default:
                return data;
        }
    }

    private applyFilter(data: any, config: any): any {
        // Filter implementation
        return data;
    }

    private applyTransform(data: any, config: any): any {
        // Transform implementation
        return data;
    }

    private applyAggregate(data: any, config: any): any {
        // Aggregate implementation
        return data;
    }

    private applyValidate(data: any, config: any): any {
        // Validate implementation
        return data;
    }

    private applyEnrich(data: any, config: any): any {
        // Enrichment implementation
        return data;
    }
}

class BackpressureManager {
    private buffers: Map<string, any[]> = new Map();
    private config: BackpressureConfig;

    constructor(config: BackpressureConfig) {
        this.config = config;
    }

    async handleData(subscriptionId: string, data: any, callback: (data: any) => void): Promise<void> {
        if (!this.buffers.has(subscriptionId)) {
            this.buffers.set(subscriptionId, []);
        }

        const buffer = this.buffers.get(subscriptionId)!;
        buffer.push(data);

        if (buffer.length >= this.config.max_buffer_size) {
            await this.flushBuffer(subscriptionId, callback);
        }
    }

    async flushBuffer(subscriptionId: string, callback: (data: any) => void): Promise<void> {
        const buffer = this.buffers.get(subscriptionId);
        if (!buffer || buffer.length === 0) return;

        if (buffer.length > this.config.max_buffer_size) {
            // Apply backpressure strategy
            switch (this.config.drop_strategy) {
                case 'drop-oldest':
                    buffer.splice(0, buffer.length - this.config.max_buffer_size);
                    break;
                case 'drop-newest':
                    buffer.splice(this.config.max_buffer_size);
                    break;
                case 'throttle':
                    // Throttle processing
                    break;
            }
        }

        const batch = buffer.splice(0);
        callback(batch);

        // Schedule next flush
        setTimeout(() => {
            this.flushBuffer(subscriptionId, callback);
        }, this.config.flush_interval);
    }

    async cleanup(subscriptionId: string): Promise<void> {
        const buffer = this.buffers.get(subscriptionId);
        if (buffer && buffer.length > 0) {
            this.buffers.delete(subscriptionId);
        }
    }
}

class StreamAnalytics {
    private windows: Map<string, AnalyticsWindow> = new Map();
    private windowData: Map<string, Map<string, any[]>> = new Map();
    private aggregations: Map<string, any> = new Map();

    constructor() {}

    async loadWindows(db: Pool): Promise<void> {
        const result = await db.query(
            'SELECT * FROM analytics_windows WHERE is_active = true'
        );
        
        result.rows.forEach(window => {
            this.windows.set(window.id, window);
            if (!this.windowData.has(window.id)) {
                this.windowData.set(window.id, new Map());
            }
        });
    }

    async processData(windowId: string, data: any, timestamp: Date): Promise<any> {
        const window = this.windows.get(windowId);
        if (!window) return null;

        const windowKey = this.getWindowKey(window, timestamp);
        if (!this.windowData.get(windowId)!.has(windowKey)) {
            this.windowData.get(windowId)!.set(windowKey, []);
        }

        const windowBuffer = this.windowData.get(windowId)!.get(windowKey)!;
        windowBuffer.push({ ...data, timestamp });

        // Clean old data based on retention
        await this.cleanupWindowData(windowId);

        // Check if window should be processed
        if (this.shouldProcessWindow(window, timestamp)) {
            return this.processWindow(window, windowKey);
        }

        return null;
    }

    private getWindowKey(window: AnalyticsWindow, timestamp: Date): string {
        const timeMs = timestamp.getTime();
        
        switch (window.window_type) {
            case 'tumbling':
                const windowSizeMs = window.window_size;
                return Math.floor(timeMs / windowSizeMs).toString();
            case 'sliding':
                const slideSizeMs = window.slide_interval!;
                return Math.floor(timeMs / slideSizeMs).toString();
            case 'session':
                return 'session';
            default:
                return timeMs.toString();
        }
    }

    private shouldProcessWindow(window: AnalyticsWindow, timestamp: Date): boolean {
        const now = new Date();
        const timeDiff = now.getTime() - timestamp.getTime();
        
        switch (window.window_type) {
            case 'tumbling':
                return timeDiff >= window.window_size;
            case 'sliding':
                return timeDiff >= window.slide_interval!;
            case 'session':
                return timeDiff >= window.session_timeout!;
            default:
                return false;
        }
    }

    private async processWindow(window: AnalyticsWindow, windowKey: string): Promise<any> {
        const windowData = this.windowData.get(window.id)!.get(windowKey) || [];
        const results: any = {};

        for (const aggFunc of window.aggregation_functions) {
            results[aggFunc] = this.calculateAggregation(aggFunc, windowData);
        }

        // Store aggregated results
        this.aggregations.set(`${window.id}:${windowKey}`, results);

        return {
            window_id: window.id,
            window_name: window.name,
            window_key: windowKey,
            aggregation_results: results,
            data_count: windowData.length,
            timestamp: new Date()
        };
    }

    private calculateAggregation(aggFunc: string, data: any[]): number {
        switch (aggFunc) {
            case 'avg':
                return data.reduce((sum, item) => sum + (item.value || 0), 0) / data.length;
            case 'sum':
                return data.reduce((sum, item) => sum + (item.value || 0), 0);
            case 'count':
                return data.length;
            case 'max':
                return Math.max(...data.map(item => item.value || 0));
            case 'min':
                return Math.min(...data.map(item => item.value || 0));
            case 'stddev':
                const mean = data.reduce((sum, item) => sum + (item.value || 0), 0) / data.length;
                const variance = data.reduce((sum, item) => sum + Math.pow((item.value || 0) - mean, 2), 0) / data.length;
                return Math.sqrt(variance);
            default:
                return 0;
        }
    }

    private async cleanupWindowData(windowId: string): Promise<void> {
        const window = this.windows.get(windowId);
        if (!window) return;

        const cutoffTime = new Date(Date.now() - window.retention_period);
        const windowMap = this.windowData.get(windowId)!;

        for (const [key, data] of windowMap.entries()) {
            const hasOldData = data.some(item => item.timestamp < cutoffTime);
            if (hasOldData) {
                windowMap.set(key, data.filter(item => item.timestamp >= cutoffTime));
            }
        }
    }

    getAggregations(windowId: string): any {
        const results = [];
        for (const [key, value] of this.aggregations.entries()) {
            if (key.startsWith(windowId)) {
                results.push({
                    window_key: key.split(':')[1],
                    aggregation_results: value
                });
            }
        }
        return results;
    }
}

export class StreamingService extends EventEmitter {
    private io: SocketIOServer | null = null;
    private redisClient: RedisClientType | null = null;
    private queues: Map<string, Queue> = new Map();
    private workers: Map<string, Worker> = new Map();
    private queueScheduler: QueueScheduler | null = null;
    private logger: winston.Logger;
    private db: Pool;
    private dataValidator: DataValidator;
    private dataProcessor: DataProcessor;
    private backpressureManager: BackpressureManager;
    private streamAnalytics: StreamAnalytics;
    
    // Subscription management
    private subscriptions: Map<string, StreamingSubscription> = new Map();
    private connectedClients: Map<string, Set<string>> = new Map(); // subscriptionId -> set of socketIds
    
    // Configuration
    private redisConnection: ConnectionOptions;
    private isInitialized: boolean = false;

    constructor(db: Pool, logger: winston.Logger) {
        super();
        this.db = db;
        this.logger = logger;
        this.dataValidator = new DataValidator();
        this.dataProcessor = new DataProcessor();
        this.backpressureManager = new BackpressureManager({
            max_buffer_size: 1000,
            flush_interval: 100,
            drop_strategy: 'drop-oldest',
            recovery_timeout: 5000
        });
        this.streamAnalytics = new StreamAnalytics();
        
        this.redisConnection = {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            password: process.env.REDIS_PASSWORD,
            retryDelayOnFailover: 100,
            maxRetriesPerRequest: 3,
        };
    }

    async initialize(): Promise<void> {
        try {
            this.logger.info('Initializing Streaming Service...');

            // Initialize Redis connection
            this.redisClient = createClient(this.redisConnection);
            await this.redisClient.connect();

            // Initialize queue scheduler
            this.queueScheduler = new QueueScheduler('streaming-queue', {
                connection: this.redisConnection
            });

            // Load configurations
            await this.loadConfigurations();
            
            // Initialize processors and analytics
            await this.dataProcessor.loadProcessors(this.db);
            await this.dataValidator.loadValidationRules(this.db);
            await this.streamAnalytics.loadWindows(this.db);

            // Start background tasks
            this.startBackgroundTasks();

            this.isInitialized = true;
            this.logger.info('Streaming Service initialized successfully');
        } catch (error) {
            this.logger.error('Failed to initialize Streaming Service:', error);
            throw error;
        }
    }

    async initializeWebSocket(server: any): Promise<void> {
        if (!this.isInitialized) {
            throw new Error('Streaming Service not initialized');
        }

        this.io = new SocketIOServer(server, {
            cors: {
                origin: process.env.FRONTEND_URL || 'http://localhost:3000',
                methods: ['GET', 'POST']
            },
            transports: ['websocket', 'polling']
        });

        this.setupSocketHandlers();
        this.logger.info('WebSocket server initialized');
    }

    private setupSocketHandlers(): void {
        if (!this.io) return;

        this.io.on('connection', (socket) => {
            this.logger.info(`Client connected: ${socket.id}`);

            socket.on('subscribe', async (data: {
                subscriptionId: string;
                filters?: any[];
            }) => {
                await this.handleSubscription(socket, data.subscriptionId, data.filters);
            });

            socket.on('unsubscribe', async (subscriptionId: string) => {
                await this.handleUnsubscription(socket, subscriptionId);
            });

            socket.on('request-stream-data', async (data: {
                streamConfigId: string;
                filters?: any[];
            }) => {
                await this.handleStreamDataRequest(socket, data.streamConfigId, data.filters);
            });

            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });

            socket.on('error', (error) => {
                this.logger.error(`Socket error for ${socket.id}:`, error);
            });
        });
    }

    private async handleSubscription(socket: any, subscriptionId: string, filters?: any[]): Promise<void> {
        const subscription = this.subscriptions.get(subscriptionId);
        if (!subscription || !subscription.is_active) {
            socket.emit('subscription-error', { 
                subscriptionId, 
                error: 'Subscription not found or inactive' 
            });
            return;
        }

        // Add socket to subscription
        if (!this.connectedClients.has(subscriptionId)) {
            this.connectedClients.set(subscriptionId, new Set());
        }
        this.connectedClients.get(subscriptionId)!.add(socket.id);

        socket.join(subscriptionId);
        
        socket.emit('subscription-success', { 
            subscriptionId, 
            message: 'Successfully subscribed to stream' 
        });

        this.logger.info(`Client ${socket.id} subscribed to ${subscriptionId}`);
    }

    private async handleUnsubscription(socket: any, subscriptionId: string): Promise<void> {
        const connectedClients = this.connectedClients.get(subscriptionId);
        if (connectedClients) {
            connectedClients.delete(socket.id);
            if (connectedClients.size === 0) {
                this.connectedClients.delete(subscriptionId);
            }
        }

        socket.leave(subscriptionId);
        socket.emit('unsubscription-success', { subscriptionId });
        
        this.logger.info(`Client ${socket.id} unsubscribed from ${subscriptionId}`);
    }

    private async handleStreamDataRequest(socket: any, streamConfigId: string, filters?: any[]): Promise<void> {
        try {
            // Create ad-hoc subscription
            const subscriptionId = `adhoc_${uuidv4()}`;
            const subscription: StreamingSubscription = {
                id: subscriptionId,
                subscription_name: `Ad-hoc stream ${streamConfigId}`,
                stream_config_id: streamConfigId,
                consumer_id: socket.id,
                consumer_type: 'web',
                connection_details: { socketId: socket.id },
                subscription_filters: filters || [],
                delivery_guarantee: 'at-least-once',
                rate_limiting: {},
                quality_requirements: {},
                subscription_metadata: {},
                is_active: true
            };

            this.subscriptions.set(subscriptionId, subscription);
            await this.handleSubscription(socket, subscriptionId, filters);

        } catch (error) {
            this.logger.error('Stream data request failed:', error);
            socket.emit('stream-error', { error: error.message });
        }
    }

    private handleDisconnect(socket: any): void {
        // Clean up subscriptions
        for (const [subscriptionId, clients] of this.connectedClients.entries()) {
            clients.delete(socket.id);
            if (clients.size === 0) {
                this.connectedClients.delete(subscriptionId);
            }
        }

        this.logger.info(`Client disconnected: ${socket.id}`);
    }

    async createMessageQueue(config: MessageQueue): Promise<string> {
        const queue = new Queue(config.name, {
            connection: this.redisConnection,
            defaultJobOptions: {
                removeOnComplete: 10,
                removeOnFail: 5,
                attempts: config.max_retries,
                backoff: {
                    type: 'exponential',
                    delay: this.parseTimeToMs(config.retry_delay)
                }
            }
        });

        // Create worker for this queue
        const worker = new Worker(config.name, async (job: Job) => {
            return await this.processQueueJob(job, config);
        }, {
            connection: this.redisConnection,
            concurrency: config.config.concurrent_workers || 1
        });

        this.queues.set(config.id, queue);
        this.workers.set(config.id, worker);

        this.logger.info(`Created message queue: ${config.name}`);
        return config.id;
    }

    private async processQueueJob(job: Job, config: MessageQueue): Promise<any> {
        const startTime = Date.now();
        
        try {
            this.logger.debug(`Processing job ${job.id} in queue ${config.name}`);
            
            // Update processing status in audit table
            await this.db.query(
                `INSERT INTO message_audit (message_id, queue_id, processing_status, metadata) 
                 VALUES ($1, $2, $3, $4)`,
                [job.id, config.id, 'processing', job.data]
            );

            // Apply rate limiting if configured
            if (config.rate_limit) {
                await this.applyRateLimit(config.name, job.data);
            }

            // Apply quality checks
            if (config.quality_checks) {
                const isValid = await this.applyQualityChecks(job.data, config.quality_checks);
                if (!isValid) {
                    throw new Error('Quality check failed');
                }
            }

            // Process the job data
            const result = await this.processJobData(job.data);

            // Update audit with success
            await this.db.query(
                `UPDATE message_audit 
                 SET processing_status = $1, processing_time = $2, processed_at = NOW()
                 WHERE message_id = $3 AND queue_id = $4`,
                ['completed', Date.now() - startTime, job.id, config.id]
            );

            return result;
        } catch (error) {
            const processingTime = Date.now() - startTime;
            
            // Update audit with error
            await this.db.query(
                `UPDATE message_audit 
                 SET processing_status = $1, error_message = $2, processing_time = $3, processed_at = NOW()
                 WHERE message_id = $4 AND queue_id = $5`,
                ['failed', error.message, processingTime, job.id, config.id]
            );

            this.logger.error(`Job ${job.id} failed:`, error);
            throw error;
        }
    }

    private async processJobData(data: any): Promise<any> {
        // Process data through pipeline
        const { processedData, metrics } = await this.dataProcessor.processData(data, '', this.logger);
        
        // Store metrics
        await this.storeMetrics(metrics);

        return processedData;
    }

    private async applyRateLimit(queueName: string, data: any): Promise<void> {
        // Rate limiting implementation
        const key = `rate_limit:${queueName}`;
        const current = await this.redisClient!.get(key);
        
        if (current && parseInt(current) >= 100) { // Example limit
            throw new Error('Rate limit exceeded');
        }
        
        await this.redisClient!.incr(key);
        await this.redisClient!.expire(key, 60); // 1 minute window
    }

    private async applyQualityChecks(data: any, checks: any): Promise<boolean> {
        // Quality check implementation
        return true;
    }

    private parseTimeToMs(timeString: string): number {
        const units = {
            'ms': 1,
            's': 1000,
            'm': 60000,
            'h': 3600000
        };
        
        const match = timeString.match(/^(\d+)\s*([a-z]+)$/);
        if (!match) return 1000;
        
        const value = parseInt(match[1]);
        const unit = match[2] as keyof typeof units;
        return value * (units[unit] || 1);
    }

    async publishData(subscriptionId: string, data: any): Promise<void> {
        const subscription = this.subscriptions.get(subscriptionId);
        if (!subscription || !subscription.is_active) {
            throw new Error('Invalid or inactive subscription');
        }

        try {
            // Validate data
            const validationResult = await this.dataValidator.validateData(
                data, 
                subscription.stream_config_id
            );

            if (!validationResult.isValid) {
                this.logger.warn(`Data validation failed for subscription ${subscriptionId}:`, 
                    validationResult.errors);
                return;
            }

            // Process data
            const processedData = validationResult.cleanedData || data;
            const { processedData: finalData } = await this.dataProcessor.processData(
                processedData, 
                subscription.stream_config_id, 
                this.logger
            );

            // Apply backpressure handling
            await this.backpressureManager.handleData(subscriptionId, finalData, 
                async (batchData) => {
                    await this.deliverData(subscriptionId, batchData);
                }
            );

        } catch (error) {
            this.logger.error(`Failed to publish data to subscription ${subscriptionId}:`, error);
        }
    }

    private async deliverData(subscriptionId: string, data: any): Promise<void> {
        const connectedClients = this.connectedClients.get(subscriptionId);
        if (!connectedClients || connectedClients.size === 0) {
            return;
        }

        // Apply subscription filters
        const subscription = this.subscriptions.get(subscriptionId)!;
        const filteredData = this.applyFilters(data, subscription.subscription_filters);

        // Emit to all connected clients
        for (const socketId of connectedClients) {
            if (this.io) {
                this.io.to(socketId).emit('stream-data', {
                    subscriptionId,
                    data: filteredData,
                    timestamp: new Date().toISOString()
                });
            }
        }

        this.logger.debug(`Delivered data to ${connectedClients.size} clients for subscription ${subscriptionId}`);
    }

    private applyFilters(data: any, filters: any[]): any {
        if (!filters || filters.length === 0) return data;
        
        let filteredData = data;
        for (const filter of filters) {
            // Apply filter logic
            switch (filter.type) {
                case 'field':
                    if (filter.operator === 'equals') {
                        filteredData = filteredData.filter((item: any) => 
                            item[filter.field] === filter.value
                        );
                    }
                    break;
                case 'range':
                    filteredData = filteredData.filter((item: any) => 
                        item[filter.field] >= filter.min && item[filter.field] <= filter.max
                    );
                    break;
            }
        }
        
        return filteredData;
    }

    async processAnalytics(windowId: string, data: any): Promise<any> {
        const result = await this.streamAnalytics.processData(windowId, data, new Date());
        
        if (result) {
            // Emit analytics results to subscribed clients
            for (const [subscriptionId, clients] of this.connectedClients.entries()) {
                for (const socketId of clients) {
                    if (this.io) {
                        this.io.to(socketId).emit('analytics-data', {
                            windowId,
                            results: result,
                            timestamp: new Date().toISOString()
                        });
                    }
                }
            }
        }
        
        return result;
    }

    getSubscriptionStats(subscriptionId: string): any {
        const connectedClients = this.connectedClients.get(subscriptionId);
        const subscription = this.subscriptions.get(subscriptionId);
        
        return {
            subscription_id: subscriptionId,
            active_connections: connectedClients ? connectedClients.size : 0,
            is_active: subscription?.is_active || false,
            consumer_type: subscription?.consumer_type || 'unknown'
        };
    }

    getQueueStats(queueId: string): any {
        const queue = this.queues.get(queueId);
        if (!queue) return null;

        return {
            queue_id: queueId,
            queue_name: queue.name,
            waiting_jobs: 0, // Would get from queue.getWaiting()
            active_jobs: 0,  // Would get from queue.getActive()
            completed_jobs: 0 // Would get from queue.getCompleted()
        };
    }

    private async loadConfigurations(): Promise<void> {
        // Load streaming configurations
        const streamingConfigs = await this.db.query(
            'SELECT * FROM streaming_configs WHERE is_active = true'
        );

        // Load subscriptions
        const subscriptions = await this.db.query(
            'SELECT * FROM streaming_subscriptions WHERE is_active = true'
        );

        // Load message queues
        const queues = await this.db.query(
            'SELECT * FROM message_queues WHERE is_active = true'
        );

        // Store in memory
        streamingConfigs.rows.forEach(config => {
            // Store streaming config
        });

        subscriptions.rows.forEach(subscription => {
            this.subscriptions.set(subscription.id, subscription);
        });

        // Create message queues
        for (const queueConfig of queues.rows) {
            await this.createMessageQueue(queueConfig);
        }

        this.logger.info('Configurations loaded successfully');
    }

    private startBackgroundTasks(): void {
        // Cleanup task every hour
        cron.schedule('0 * * * *', async () => {
            await this.cleanup();
        });

        // Metrics collection every minute
        cron.schedule('* * * * *', async () => {
            await this.collectMetrics();
        });

        // Queue health check every 30 seconds
        cron.schedule('*/30 * * * * *', async () => {
            await this.checkQueueHealth();
        });
    }

    private async cleanup(): Promise<void> {
        try {
            // Clean up old analytics data
            for (const [windowId, windowData] of this.streamAnalytics['windowData']) {
                await this.streamAnalytics['cleanupWindowData'](windowId);
            }

            // Clean up inactive subscriptions
            for (const [subscriptionId, clients] of this.connectedClients.entries()) {
                if (clients.size === 0) {
                    this.connectedClients.delete(subscriptionId);
                    this.subscriptions.delete(subscriptionId);
                }
            }

            this.logger.info('Cleanup completed');
        } catch (error) {
            this.logger.error('Cleanup failed:', error);
        }
    }

    private async collectMetrics(): Promise<void> {
        try {
            const metrics = {
                timestamp: new Date(),
                active_subscriptions: this.subscriptions.size,
                active_connections: Array.from(this.connectedClients.values())
                    .reduce((sum, clients) => sum + clients.size, 0),
                queue_count: this.queues.size,
                backpressure_events: 0 // Would track actual events
            };

            // Store metrics in database
            await this.db.query(
                'INSERT INTO stream_metrics (metric_name, metric_value, metric_metadata) VALUES ($1, $2, $3)',
                ['service_metrics', metrics.active_subscriptions, metrics]
            );

        } catch (error) {
            this.logger.error('Metrics collection failed:', error);
        }
    }

    private async checkQueueHealth(): Promise<void> {
        for (const [queueId, queue] of this.queues.entries()) {
            try {
                const waiting = await queue.getWaiting();
                const active = await queue.getActive();
                
                if (waiting.length > 1000) {
                    this.logger.warn(`Queue ${queue.name} has high backlog: ${waiting.length} waiting jobs`);
                }
                
                if (active.length === 0 && waiting.length === 0) {
                    // Queue is idle, could be scaled down
                }
            } catch (error) {
                this.logger.error(`Health check failed for queue ${queue.name}:`, error);
            }
        }
    }

    private async storeMetrics(metrics: QualityMetrics): Promise<void> {
        try {
            await this.db.query(
                'INSERT INTO stream_metrics (metric_name, metric_value, metric_metadata) VALUES ($1, $2, $3)',
                ['processing_metrics', metrics.message_count, metrics]
            );
        } catch (error) {
            this.logger.error('Failed to store metrics:', error);
        }
    }

    async shutdown(): Promise<void> {
        try {
            this.logger.info('Shutting down Streaming Service...');

            // Close all workers
            for (const worker of this.workers.values()) {
                await worker.close();
            }

            // Close queue scheduler
            if (this.queueScheduler) {
                await this.queueScheduler.close();
            }

            // Close Redis connection
            if (this.redisClient) {
                await this.redisClient.disconnect();
            }

            // Clean up backpressure buffers
            for (const subscriptionId of this.connectedClients.keys()) {
                await this.backpressureManager.cleanup(subscriptionId);
            }

            this.logger.info('Streaming Service shutdown completed');
        } catch (error) {
            this.logger.error('Error during shutdown:', error);
        }
    }

    // Public API methods for external use
    async createStreamingConfig(config: Omit<StreamingConfig, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
        const result = await this.db.query(
            `INSERT INTO streaming_configs 
             (name, description, protocol_type, source_type, source_config, destination_type, destination_config, 
              filters, transformations, data_validation, rate_limits, backpressure_config, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) 
             RETURNING id`,
            [config.name, config.description, config.protocol_type, config.source_type, 
             config.source_config, config.destination_type, config.destination_config,
             config.filters, config.transformations, config.data_validation, 
             config.rate_limits, config.backpressure_config, config.is_active]
        );

        return result.rows[0].id;
    }

    async createSubscription(subscription: Omit<StreamingSubscription, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
        const result = await this.db.query(
            `INSERT INTO streaming_subscriptions 
             (subscription_name, stream_config_id, consumer_id, consumer_type, connection_details,
              subscription_filters, delivery_guarantee, rate_limiting, quality_requirements, 
              subscription_metadata, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
             RETURNING id`,
            [subscription.subscription_name, subscription.stream_config_id, subscription.consumer_id,
             subscription.consumer_type, subscription.connection_details, subscription.subscription_filters,
             subscription.delivery_guarantee, subscription.rate_limiting, subscription.quality_requirements,
             subscription.subscription_metadata, subscription.is_active]
        );

        const subscriptionId = result.rows[0].id;
        this.subscriptions.set(subscriptionId, { ...subscription, id: subscriptionId } as StreamingSubscription);
        
        return subscriptionId;
    }

    async addProcessor(processor: Omit<StreamProcessor, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
        const result = await this.db.query(
            `INSERT INTO stream_processors 
             (name, queue_id, processor_type, processor_config, pipeline_order, 
              error_handling, metrics_config, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
             RETURNING id`,
            [processor.name, processor.queue_id, processor.processor_type, processor.processor_config,
             processor.pipeline_order, processor.error_handling, processor.metrics_config, processor.is_active]
        );

        await this.dataProcessor.loadProcessors(this.db); // Reload processors
        return result.rows[0].id;
    }

    async addAnalyticsWindow(window: Omit<AnalyticsWindow, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
        const result = await this.db.query(
            `INSERT INTO analytics_windows 
             (name, window_type, window_size, slide_interval, session_timeout, 
              aggregation_functions, metrics_config, retention_period, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
             RETURNING id`,
            [window.name, window.window_type, window.window_size, window.slide_interval,
             window.session_timeout, window.aggregation_functions, window.metrics_config,
             window.retention_period, window.is_active]
        );

        await this.streamAnalytics.loadWindows(this.db); // Reload windows
        return result.rows[0].id;
    }

    async addValidationRule(rule: Omit<DataValidationRule, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
        const result = await this.db.query(
            `INSERT INTO data_validation_rules 
             (rule_name, stream_config_id, validation_type, validation_config, 
              error_handling, severity, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7) 
             RETURNING id`,
            [rule.rule_name, rule.stream_config_id, rule.validation_type, rule.validation_config,
             rule.error_handling, rule.severity, rule.is_active]
        );

        await this.dataValidator.loadValidationRules(this.db); // Reload validation rules
        return result.rows[0].id;
    }
}

export default StreamingService;