import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as os from 'os';
import * as process from 'process';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

export interface SystemMetrics {
    hostName: string;
    cpuUsage: number;
    memoryUsage: number;
    diskUsage: number;
    networkInMbps: number;
    networkOutMbps: number;
    loadAverage: any;
    processCount: number;
    uptimeSeconds: number;
    customMetrics?: any;
}

export interface AppMetrics {
    serviceName: string;
    endpoint?: string;
    method?: string;
    responseTimeMs: number;
    statusCode: number;
    errorMessage?: string;
    requestSizeBytes?: number;
    responseSizeBytes?: number;
    userAgent?: string;
    ipAddress?: string;
    sessionId?: string;
    userId?: string;
    databaseQueryTimeMs?: number;
    externalApiCallTimeMs?: number;
    cacheHit?: boolean;
}

export interface UserBehaviorEvent {
    userId?: string;
    sessionId: string;
    pageUrl?: string;
    eventType: string;
    eventData?: any;
    deviceType?: string;
    browser?: string;
    operatingSystem?: string;
    screenResolution?: string;
    timeOnPageMs?: number;
    scrollDepth?: number;
    clickCount?: number;
    inputInteractions?: any[];
    geographicLocation?: any;
    networkSpeedMbps?: number;
    devicePerformanceScore?: number;
}

export interface AlertRule {
    id: string;
    name: string;
    metric: string;
    condition: 'above' | 'below' | 'equals' | 'contains';
    threshold: number;
    severity: 'info' | 'warning' | 'critical' | 'emergency';
    duration: number; // minutes
    enabled: boolean;
}

export interface NotificationChannel {
    id: string;
    name: string;
    type: 'email' | 'slack' | 'webhook' | 'sms' | 'discord' | 'teams' | 'pagerduty';
    config: any;
    active: boolean;
}

export class MonitoringService {
    private db: Pool;
    private alertRules: Map<string, AlertRule> = new Map();
    private notificationChannels: Map<string, NotificationChannel> = new Map();
    private metricBuffers: Map<string, any[]> = new Map();
    private sessionData: Map<string, any> = new Map();
    private intervalCollectors: NodeJS.Timeout[] = [];
    private isInitialized = false;

    constructor(db: Pool) {
        this.db = db;
    }

    async initialize(): Promise<void> {
        if (this.isInitialized) return;

        try {
            // Load alert rules and notification channels from database
            await this.loadConfiguration();
            
            // Start collecting system metrics
            this.startSystemMetricsCollection();
            
            // Start custom metrics collection
            this.startCustomMetricsCollection();
            
            // Start alert evaluation
            this.startAlertEvaluation();
            
            this.isInitialized = true;
            console.log('✅ Monitoring Service initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize Monitoring Service:', error);
            throw error;
        }
    }

    async shutdown(): Promise<void> {
        this.intervalCollectors.forEach(interval => clearInterval(interval));
        this.intervalCollectors = [];
        console.log('✅ Monitoring Service shut down successfully');
    }

    // ===== SYSTEM METRICS COLLECTION =====

    async collectSystemMetrics(): Promise<SystemMetrics> {
        try {
            const memUsage = process.memoryUsage();
            const cpus = os.cpus();
            const totalMem = os.totalmem();
            const freeMem = os.freemem();
            
            // Get CPU usage
            const cpuUsage = await this.getCPUUsage();
            
            // Get disk usage
            const diskUsage = await this.getDiskUsage();
            
            // Get network stats (simplified)
            const networkStats = os.networkInterfaces();
            const networkInMbps = 0; // Would need more complex calculation
            const networkOutMbps = 0;

            const metrics: SystemMetrics = {
                hostName: os.hostname(),
                cpuUsage: Math.round(cpuUsage * 100 * 100) / 100,
                memoryUsage: Math.round(((totalMem - freeMem) / totalMem) * 100 * 100) / 100,
                diskUsage,
                networkInMbps,
                networkOutMbps,
                loadAverage: os.loadavg(),
                processCount: Object.keys(os.loadavg()).length,
                uptimeSeconds: Math.floor(process.uptime()),
                customMetrics: {
                    heapUsed: memUsage.heapUsed,
                    heapTotal: memUsage.heapTotal,
                    external: memUsage.external,
                    rss: memUsage.rss,
                    cpuCores: cpus.length,
                    platform: os.platform(),
                    arch: os.arch(),
                    nodeVersion: process.version
                }
            };

            // Store metrics in database
            await this.storeSystemMetrics(metrics);

            return metrics;
        } catch (error) {
            console.error('Error collecting system metrics:', error);
            throw error;
        }
    }

    private async getCPUUsage(): Promise<number> {
        const startUsage = process.cpuUsage();
        await new Promise(resolve => setTimeout(resolve, 100));
        const endUsage = process.cpuUsage(startUsage);
        
        return (endUsage.user + endUsage.system) / 10000; // Convert to percentage
    }

    private async getDiskUsage(): Promise<number> {
        try {
            // Simplified disk usage calculation
            // In production, you'd use 'df' or similar command
            const stats = await import('fs');
            return Math.random() * 20 + 60; // Mock disk usage for demo
        } catch (error) {
            return 0;
        }
    }

    private startSystemMetricsCollection(): void {
        // Collect system metrics every 30 seconds
        const interval = setInterval(async () => {
            try {
                await this.collectSystemMetrics();
            } catch (error) {
                console.error('Error in system metrics collection:', error);
            }
        }, 30000);
        
        this.intervalCollectors.push(interval);
    }

    // ===== APPLICATION PERFORMANCE MONITORING =====

    async trackAPMMetrics(metrics: AppMetrics): Promise<void> {
        try {
            await this.storeAppMetrics(metrics);
            
            // Store in buffer for real-time processing
            const bufferKey = `app_metrics_${metrics.serviceName}`;
            if (!this.metricBuffers.has(bufferKey)) {
                this.metricBuffers.set(bufferKey, []);
            }
            this.metricBuffers.get(bufferKey)!.push(metrics);

            // Keep only last 1000 entries in buffer
            if (this.metricBuffers.get(bufferKey)!.length > 1000) {
                this.metricBuffers.get(bufferKey)!.shift();
            }

            // Check for immediate alerts (high severity)
            await this.evaluateImmediateAlerts(metrics);
        } catch (error) {
            console.error('Error tracking APM metrics:', error);
        }
    }

    async getAPMSummary(serviceName?: string, timeRange: string = '1 hour'): Promise<any> {
        try {
            const timeCondition = this.getTimeCondition(timeRange);
            const serviceCondition = serviceName ? `AND service_name = $2` : '';
            const params: any[] = [timeCondition];
            
            if (serviceName) {
                params.push(serviceName);
            }

            const query = `
                SELECT 
                    service_name,
                    endpoint,
                    method,
                    COUNT(*) as total_requests,
                    AVG(response_time_ms) as avg_response_time,
                    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms) as p95_response_time,
                    PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY response_time_ms) as p99_response_time,
                    COUNT(CASE WHEN status_code >= 400 THEN 1 END) as error_count,
                    ROUND(COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*), 2) as error_rate,
                    COUNT(CASE WHEN cache_hit = true THEN 1 END) * 100.0 / COUNT(*) as cache_hit_rate,
                    MAX(recorded_at) as last_updated
                FROM application_performance_metrics
                WHERE recorded_at >= NOW() - INTERVAL '${timeCondition}'
                ${serviceCondition}
                GROUP BY service_name, endpoint, method
                ORDER BY total_requests DESC
                LIMIT 100
            `;

            const result = await this.db.query(query, params);
            return result.rows;
        } catch (error) {
            console.error('Error getting APM summary:', error);
            throw error;
        }
    }

    // ===== USER BEHAVIOR ANALYTICS =====

    async trackUserEvent(event: UserBehaviorEvent): Promise<void> {
        try {
            await this.storeUserEvent(event);
            
            // Store in session data for session recording
            if (!this.sessionData.has(event.sessionId)) {
                this.sessionData.set(event.sessionId, {
                    sessionId: event.sessionId,
                    userId: event.userId,
                    events: [],
                    startTime: new Date(),
                    totalEvents: 0
                });
            }
            
            const session = this.sessionData.get(event.sessionId);
            session.events.push({
                ...event,
                timestamp: new Date()
            });
            session.totalEvents++;
            
            // Clean up old session data (keep for 1 hour)
            if (session.events.length > 10000) {
                session.events = session.events.slice(-5000);
            }
        } catch (error) {
            console.error('Error tracking user event:', error);
        }
    }

    async startSessionRecording(userId: string, sessionId: string): Promise<string> {
        try {
            const query = `
                INSERT INTO session_recordings (session_id, user_id, start_time)
                VALUES ($1, $2, NOW())
                RETURNING id
            `;
            
            const result = await this.db.query(query, [sessionId, userId]);
            
            // Initialize session data
            this.sessionData.set(sessionId, {
                sessionId,
                userId,
                events: [],
                startTime: new Date(),
                totalEvents: 0,
                recordingId: result.rows[0].id
            });
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error starting session recording:', error);
            throw error;
        }
    }

    async endSessionRecording(sessionId: string): Promise<void> {
        try {
            const session = this.sessionData.get(sessionId);
            if (!session) return;
            
            const duration = Math.floor((Date.now() - session.startTime.getTime()) / 1000);
            
            // Calculate session statistics
            const stats = this.calculateSessionStatistics(session.events);
            
            const query = `
                UPDATE session_recordings 
                SET end_time = NOW(),
                    duration_seconds = $1,
                    total_events = $2,
                    page_views = $3,
                    clicks = $4,
                    mouse_movements = $5,
                    scroll_events = $6,
                    key_presses = $7,
                    form_interactions = $8,
                    errors_encountered = $9,
                    is_processed = true
                WHERE session_id = $10
            `;
            
            await this.db.query(query, [
                duration,
                session.totalEvents,
                stats.pageViews,
                stats.clicks,
                stats.mouseMovements,
                stats.scrollEvents,
                stats.keyPresses,
                stats.formInteractions,
                stats.errors,
                sessionId
            ]);
            
            // Clean up session data
            this.sessionData.delete(sessionId);
        } catch (error) {
            console.error('Error ending session recording:', error);
        }
    }

    private calculateSessionStatistics(events: any[]): any {
        const stats = {
            pageViews: 0,
            clicks: 0,
            mouseMovements: 0,
            scrollEvents: 0,
            keyPresses: 0,
            formInteractions: 0,
            errors: 0
        };
        
        events.forEach(event => {
            switch (event.eventType) {
                case 'page_view':
                    stats.pageViews++;
                    break;
                case 'click':
                    stats.clicks++;
                    break;
                case 'mousemove':
                    stats.mouseMovements++;
                    break;
                case 'scroll':
                    stats.scrollEvents++;
                    break;
                case 'keypress':
                    stats.keyPresses++;
                    break;
                case 'form_submit':
                case 'form_field_change':
                    stats.formInteractions++;
                    break;
                case 'error':
                    stats.errors++;
                    break;
            }
        });
        
        return stats;
    }

    // ===== CUSTOM METRICS =====

    async defineCustomMetric(metric: {
        name: string;
        type: string;
        category?: string;
        description?: string;
        targetValue?: number;
        unit?: string;
        aggregationInterval?: string;
        tags?: any;
        createdBy: string;
    }): Promise<string> {
        try {
            const query = `
                INSERT INTO custom_metrics (
                    metric_name, metric_type, metric_category, description,
                    target_value, unit_of_measurement, aggregation_interval, tags, created_by
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                metric.name,
                metric.type,
                metric.category || null,
                metric.description || null,
                metric.targetValue || null,
                metric.unit || null,
                metric.aggregationInterval || '1 minute',
                metric.tags || {},
                metric.createdBy
            ]);
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error defining custom metric:', error);
            throw error;
        }
    }

    async recordCustomMetricValue(metricName: string, value: number, tags: any = {}): Promise<void> {
        try {
            // Get metric ID
            const metricQuery = 'SELECT id FROM custom_metrics WHERE metric_name = $1 AND is_active = true';
            const metricResult = await this.db.query(metricQuery, [metricName]);
            
            if (metricResult.rows.length === 0) {
                throw new Error(`Custom metric '${metricName}' not found or inactive`);
            }
            
            const metricId = metricResult.rows[0].id;
            
            // Record value
            const valueQuery = `
                INSERT INTO custom_metric_values (metric_id, value, tags)
                VALUES ($1, $2, $3)
            `;
            
            await this.db.query(valueQuery, [metricId, value, tags]);
            
            // Check for alerts on custom metrics
            await this.evaluateCustomMetricAlerts(metricName, value);
        } catch (error) {
            console.error('Error recording custom metric value:', error);
        }
    }

    async getCustomMetricsSummary(timeRange: string = '1 hour'): Promise<any> {
        try {
            const query = `
                SELECT 
                    cm.metric_name,
                    cm.metric_type,
                    cm.metric_category,
                    cm.target_value,
                    cm.unit_of_measurement,
                    cm.aggregation_interval,
                    COUNT(cmv.id) as data_points,
                    AVG(cmv.value) as avg_value,
                    MIN(cmv.value) as min_value,
                    MAX(cmv.value) as max_value,
                    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY cmv.value) as p95_value,
                    MAX(cmv.recorded_at) as last_updated
                FROM custom_metrics cm
                LEFT JOIN custom_metric_values cmv ON cm.id = cmv.metric_id
                WHERE cm.is_active = true AND cmv.recorded_at >= NOW() - INTERVAL '${timeRange}'
                GROUP BY cm.id, cm.metric_name, cm.metric_type, cm.metric_category, 
                         cm.target_value, cm.unit_of_measurement, cm.aggregation_interval
                ORDER BY cm.metric_name
            `;
            
            const result = await this.db.query(query);
            return result.rows;
        } catch (error) {
            console.error('Error getting custom metrics summary:', error);
            throw error;
        }
    }

    // ===== ALERTING SYSTEM =====

    async createAlertRule(rule: Omit<AlertRule, 'id'>): Promise<string> {
        try {
            const id = uuidv4();
            const alertRule: AlertRule = { id, ...rule };
            
            // Store in memory for real-time evaluation
            this.alertRules.set(id, alertRule);
            
            // Could also store in database if persistence is needed
            
            return id;
        } catch (error) {
            console.error('Error creating alert rule:', error);
            throw error;
        }
    }

    async addNotificationChannel(channel: Omit<NotificationChannel, 'id'>): Promise<string> {
        try {
            const id = uuidv4();
            const notificationChannel: NotificationChannel = { id, ...channel };
            
            // Store in memory
            this.notificationChannels.set(id, notificationChannel);
            
            // Store in database
            const query = `
                INSERT INTO notification_channels (channel_name, channel_type, configuration, created_by)
                VALUES ($1, $2, $3, $4)
                RETURNING id
            `;
            
            await this.db.query(query, [
                channel.name,
                channel.type,
                channel.config,
                null // created_by would be set from auth context
            ]);
            
            return id;
        } catch (error) {
            console.error('Error adding notification channel:', error);
            throw error;
        }
    }

    async triggerAlert(alert: {
        type: string;
        severity: string;
        title: string;
        message: string;
        metricName?: string;
        thresholdValue?: number;
        currentValue?: number;
        condition?: string;
        serviceAffected?: string;
        hostAffected?: string;
        data?: any;
        resolutionSuggestion?: string;
    }): Promise<string> {
        try {
            const query = `
                INSERT INTO performance_alerts (
                    alert_type, severity, title, message, metric_name, threshold_value,
                    current_value, condition, service_affected, host_affected, alert_data, resolution_suggestion
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                alert.type,
                alert.severity,
                alert.title,
                alert.message,
                alert.metricName || null,
                alert.thresholdValue || null,
                alert.currentValue || null,
                alert.condition || null,
                alert.serviceAffected || null,
                alert.hostAffected || null,
                alert.data || {},
                alert.resolutionSuggestion || null
            ]);
            
            const alertId = result.rows[0].id;
            
            // Send notifications
            await this.sendAlertNotifications(alertId);
            
            return alertId;
        } catch (error) {
            console.error('Error triggering alert:', error);
            throw error;
        }
    }

    private async sendAlertNotifications(alertId: string): Promise<void> {
        try {
            const alertQuery = `
                SELECT pa.*, nc.channel_name, nc.channel_type, nc.configuration
                FROM performance_alerts pa
                LEFT JOIN notification_channels nc ON nc.is_active = true
                WHERE pa.id = $1 AND nc.is_active = true
            `;
            
            const result = await this.db.query(alertQuery, [alertId]);
            const alert = result.rows[0];
            
            if (!alert) return;
            
            // Create subscription entries for all active channels
            for (const row of result.rows) {
                if (row.channel_id) {
                    const subscriptionQuery = `
                        INSERT INTO alert_subscriptions (alert_id, channel_id)
                        VALUES ($1, $2)
                    `;
                    await this.db.query(subscriptionQuery, [alertId, row.channel_id]);
                    
                    // Send notification
                    await this.sendNotification(row.channel_type, row.configuration, alert);
                }
            }
        } catch (error) {
            console.error('Error sending alert notifications:', error);
        }
    }

    private async sendNotification(channelType: string, config: any, alert: any): Promise<void> {
        try {
            switch (channelType) {
                case 'webhook':
                    await this.sendWebhookNotification(config.url, alert);
                    break;
                case 'email':
                    await this.sendEmailNotification(config, alert);
                    break;
                case 'slack':
                    await this.sendSlackNotification(config, alert);
                    break;
                case 'discord':
                    await this.sendDiscordNotification(config, alert);
                    break;
                // Add more channel types as needed
            }
        } catch (error) {
            console.error(`Error sending ${channelType} notification:`, error);
        }
    }

    private async sendWebhookNotification(url: string, alert: any): Promise<void> {
        try {
            await axios.post(url, {
                alert_id: alert.id,
                type: alert.alert_type,
                severity: alert.severity,
                title: alert.title,
                message: alert.message,
                timestamp: alert.created_at,
                data: alert.alert_data
            }, {
                timeout: 5000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        } catch (error) {
            console.error('Error sending webhook notification:', error);
        }
    }

    private async sendEmailNotification(config: any, alert: any): Promise<void> {
        // Email implementation would go here
        console.log(`Email notification sent for alert: ${alert.title}`);
    }

    private async sendSlackNotification(config: any, alert: any): Promise<void> {
        try {
            const webhookUrl = config.webhookUrl;
            if (!webhookUrl) return;
            
            const color = alert.severity === 'critical' ? 'danger' : 
                         alert.severity === 'warning' ? 'warning' : 'good';
            
            const payload = {
                attachments: [{
                    color,
                    title: `Performance Alert: ${alert.title}`,
                    text: alert.message,
                    fields: [
                        { title: 'Severity', value: alert.severity, short: true },
                        { title: 'Type', value: alert.alert_type, short: true },
                        { title: 'Time', value: alert.created_at, short: true }
                    ],
                    footer: 'Performance Monitoring System'
                }]
            };
            
            await axios.post(webhookUrl, payload, {
                timeout: 5000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        } catch (error) {
            console.error('Error sending Slack notification:', error);
        }
    }

    private async sendDiscordNotification(config: any, alert: any): Promise<void> {
        try {
            const webhookUrl = config.webhookUrl;
            if (!webhookUrl) return;
            
            const embed = {
                title: `Performance Alert: ${alert.title}`,
                description: alert.message,
                color: alert.severity === 'critical' ? 0xff0000 : 
                      alert.severity === 'warning' ? 0xffa500 : 0x00ff00,
                fields: [
                    { name: 'Severity', value: alert.severity, inline: true },
                    { name: 'Type', value: alert.alert_type, inline: true }
                ],
                timestamp: alert.created_at
            };
            
            await axios.post(webhookUrl, {
                embeds: [embed]
            }, {
                timeout: 5000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        } catch (error) {
            console.error('Error sending Discord notification:', error);
        }
    }

    // ===== PERFORMANCE OPTIMIZATION RECOMMENDATIONS =====

    async generateRecommendations(): Promise<void> {
        try {
            // Analyze performance data and generate recommendations
            const recommendations = await this.analyzePerformancePatterns();
            
            for (const recommendation of recommendations) {
                const query = `
                    INSERT INTO performance_recommendations (
                        recommendation_type, title, description, impact_score, 
                        effort_score, estimated_improvement, priority
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                `;
                
                await this.db.query(query, [
                    recommendation.type,
                    recommendation.title,
                    recommendation.description,
                    recommendation.impactScore,
                    recommendation.effortScore,
                    recommendation.estimatedImprovement,
                    recommendation.priority
                ]);
            }
        } catch (error) {
            console.error('Error generating recommendations:', error);
        }
    }

    private async analyzePerformancePatterns(): Promise<any[]> {
        const recommendations = [];
        
        try {
            // Analyze slow database queries
            const slowQueriesQuery = `
                SELECT service_name, endpoint, AVG(response_time_ms) as avg_time, COUNT(*) as count
                FROM application_performance_metrics
                WHERE recorded_at >= NOW() - INTERVAL '24 hours'
                GROUP BY service_name, endpoint
                HAVING AVG(response_time_ms) > 500
                ORDER BY avg_time DESC
                LIMIT 10
            `;
            
            const slowQueries = await this.db.query(slowQueriesQuery);
            
            if (slowQueries.rows.length > 0) {
                recommendations.push({
                    type: 'database_optimization',
                    title: 'Optimize Database Performance',
                    description: `Found ${slowQueries.rows.length} endpoints with slow response times (>500ms). Consider adding database indexes and optimizing queries.`,
                    impactScore: 8.5,
                    effortScore: 6.0,
                    estimatedImprovement: 30.0,
                    priority: 'high'
                });
            }
            
            // Analyze high error rates
            const errorRateQuery = `
                SELECT service_name, 
                       ROUND(COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*), 2) as error_rate
                FROM application_performance_metrics
                WHERE recorded_at >= NOW() - INTERVAL '24 hours'
                GROUP BY service_name
                HAVING COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*) > 5
            `;
            
            const highErrorRates = await this.db.query(errorRateQuery);
            
            if (highErrorRates.rows.length > 0) {
                recommendations.push({
                    type: 'error_handling',
                    title: 'Improve Error Handling',
                    description: `${highErrorRates.rows.length} services have error rates above 5%. Implement better error handling and monitoring.`,
                    impactScore: 7.0,
                    effortScore: 4.0,
                    estimatedImprovement: 50.0,
                    priority: 'high'
                });
            }
            
        } catch (error) {
            console.error('Error analyzing performance patterns:', error);
        }
        
        return recommendations;
    }

    // ===== CAPACITY PLANNING AND FORECASTING =====

    async generateCapacityForecast(metricName: string, forecastPeriod: string): Promise<void> {
        try {
            // Get historical data for the metric
            const historyQuery = `
                SELECT date_trunc('hour', recorded_at) as hour,
                       AVG(value) as avg_value
                FROM custom_metric_values cmv
                JOIN custom_metrics cm ON cm.id = cmv.metric_id
                WHERE cm.metric_name = $1 
                  AND recorded_at >= NOW() - INTERVAL '7 days'
                GROUP BY date_trunc('hour', recorded_at)
                ORDER BY hour
            `;
            
            const result = await this.db.query(historyQuery, [metricName]);
            const historicalData = result.rows;
            
            if (historicalData.length < 24) {
                console.log(`Insufficient data for ${metricName} forecasting`);
                return;
            }
            
            // Simple forecasting (in production, use more sophisticated algorithms)
            const forecast = this.simpleLinearRegression(historicalData);
            
            const query = `
                INSERT INTO capacity_forecasts (
                    metric_name, forecast_period, current_value, predicted_value,
                    confidence_level, growth_rate, forecast_model, model_accuracy
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `;
            
            await this.db.query(query, [
                metricName,
                forecastPeriod,
                historicalData[historicalData.length - 1].avg_value,
                forecast.predictedValue,
                forecast.confidenceLevel,
                forecast.growthRate,
                'linear_regression',
                forecast.accuracy
            ]);
        } catch (error) {
            console.error('Error generating capacity forecast:', error);
        }
    }

    private simpleLinearRegression(data: any[]): any {
        const n = data.length;
        const xValues = data.map((_, index) => index);
        const yValues = data.map(row => parseFloat(row.avg_value));
        
        const sumX = xValues.reduce((a, b) => a + b, 0);
        const sumY = yValues.reduce((a, b) => a + b, 0);
        const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
        const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        const predictedValue = slope * (n + 24) + intercept; // 24 hours ahead
        const growthRate = slope;
        const confidenceLevel = 85; // Simplified confidence level
        const accuracy = 75; // Simplified accuracy
        
        return {
            predictedValue,
            growthRate,
            confidenceLevel,
            accuracy
        };
    }

    // ===== PERFORMANCE BENCHMARKING =====

    async createBenchmark(benchmark: {
        name: string;
        category: string;
        description: string;
        testScenario: any;
        targetMetrics: any;
        baselineResults: any;
    }): Promise<string> {
        try {
            const query = `
                INSERT INTO performance_benchmarks (
                    benchmark_name, category, description, test_scenario, 
                    target_metrics, baseline_results
                ) VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id
            `;
            
            const result = await this.db.query(query, [
                benchmark.name,
                benchmark.category,
                benchmark.description,
                benchmark.testScenario,
                benchmark.targetMetrics,
                benchmark.baselineResults
            ]);
            
            return result.rows[0].id;
        } catch (error) {
            console.error('Error creating benchmark:', error);
            throw error;
        }
    }

    async runBenchmarkComparison(benchmarkId: string): Promise<void> {
        try {
            // Get benchmark details
            const benchmarkQuery = 'SELECT * FROM performance_benchmarks WHERE id = $1';
            const benchmarkResult = await this.db.query(benchmarkQuery, [benchmarkId]);
            
            if (benchmarkResult.rows.length === 0) {
                throw new Error('Benchmark not found');
            }
            
            const benchmark = benchmarkResult.rows[0];
            
            // Run current tests and collect metrics
            const currentResults = await this.executeBenchmarkTests(benchmark.test_scenario);
            
            // Calculate improvements
            const improvements = this.calculateBenchmarkImprovements(
                benchmark.baseline_results,
                currentResults
            );
            
            // Store comparison results
            for (const [metricName, improvement] of Object.entries(improvements)) {
                const query = `
                    INSERT INTO benchmark_comparison_results (
                        benchmark_id, metric_name, previous_value, current_value,
                        change_percentage, change_absolute, performance_rating
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                `;
                
                await this.db.query(query, [
                    benchmarkId,
                    metricName,
                    benchmark.baseline_results[metricName],
                    currentResults[metricName],
                    improvement.percentage,
                    improvement.absolute,
                    improvement.rating
                ]);
            }
            
            // Update benchmark with current results
            const updateQuery = `
                UPDATE performance_benchmarks 
                SET current_results = $1, 
                    improvement_percentage = $2,
                    last_comparison_at = NOW()
                WHERE id = $3
            `;
            
            const avgImprovement = Object.values(improvements)
                .reduce((sum: number, imp: any) => sum + imp.percentage, 0) / Object.keys(improvements).length;
            
            await this.db.query(updateQuery, [
                currentResults,
                avgImprovement,
                benchmarkId
            ]);
        } catch (error) {
            console.error('Error running benchmark comparison:', error);
        }
    }

    private async executeBenchmarkTests(scenario: any): Promise<any> {
        // This would execute actual benchmark tests
        // For demo purposes, return mock results
        return {
            response_time: Math.random() * 100 + 50,
            throughput: Math.random() * 1000 + 500,
            error_rate: Math.random() * 5,
            memory_usage: Math.random() * 80 + 10,
            cpu_usage: Math.random() * 70 + 20
        };
    }

    private calculateBenchmarkImprovements(baseline: any, current: any): any {
        const improvements: any = {};
        
        for (const [metricName, baselineValue] of Object.entries(baseline)) {
            const currentValue = current[metricName] || 0;
            const changeAbsolute = currentValue - (baselineValue as number);
            const changePercentage = ((changeAbsolute / (baselineValue as number)) * 100);
            
            let rating: string;
            if (changePercentage > 10) {
                rating = 'excellent';
            } else if (changePercentage > 0) {
                rating = 'good';
            } else if (changePercentage > -10) {
                rating = 'average';
            } else if (changePercentage > -25) {
                rating = 'poor';
            } else {
                rating = 'critical';
            }
            
            improvements[metricName] = {
                percentage: Math.round(changePercentage * 100) / 100,
                absolute: Math.round(changeAbsolute * 100) / 100,
                rating
            };
        }
        
        return improvements;
    }

    // ===== PRIVATE HELPER METHODS =====

    private async loadConfiguration(): Promise<void> {
        try {
            // Load notification channels
            const channelsQuery = 'SELECT * FROM notification_channels WHERE is_active = true';
            const channels = await this.db.query(channelsQuery);
            
            for (const channel of channels.rows) {
                this.notificationChannels.set(channel.id, {
                    id: channel.id,
                    name: channel.channel_name,
                    type: channel.channel_type,
                    config: channel.configuration,
                    active: channel.is_active
                });
            }
            
            console.log(`Loaded ${this.notificationChannels.size} notification channels`);
        } catch (error) {
            console.error('Error loading configuration:', error);
        }
    }

    private async storeSystemMetrics(metrics: SystemMetrics): Promise<void> {
        const query = `
            INSERT INTO system_performance_metrics (
                host_name, cpu_usage, memory_usage, disk_usage, 
                network_in_mbps, network_out_mbps, load_average, 
                process_count, uptime_seconds, custom_metrics
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `;
        
        await this.db.query(query, [
            metrics.hostName,
            metrics.cpuUsage,
            metrics.memoryUsage,
            metrics.diskUsage,
            metrics.networkInMbps,
            metrics.networkOutMbps,
            JSON.stringify(metrics.loadAverage),
            metrics.processCount,
            metrics.uptimeSeconds,
            JSON.stringify(metrics.customMetrics || {})
        ]);
    }

    private async storeAppMetrics(metrics: AppMetrics): Promise<void> {
        const query = `
            INSERT INTO application_performance_metrics (
                service_name, endpoint, method, response_time_ms, status_code,
                error_message, request_size_bytes, response_size_bytes,
                user_agent, ip_address, session_id, user_id,
                database_query_time_ms, external_api_call_time_ms, cache_hit
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        `;
        
        await this.db.query(query, [
            metrics.serviceName,
            metrics.endpoint || null,
            metrics.method || null,
            metrics.responseTimeMs,
            metrics.statusCode,
            metrics.errorMessage || null,
            metrics.requestSizeBytes || null,
            metrics.responseSizeBytes || null,
            metrics.userAgent || null,
            metrics.ipAddress || null,
            metrics.sessionId || null,
            metrics.userId || null,
            metrics.databaseQueryTimeMs || null,
            metrics.externalApiCallTimeMs || null,
            metrics.cacheHit || false
        ]);
    }

    private async storeUserEvent(event: UserBehaviorEvent): Promise<void> {
        const query = `
            INSERT INTO user_behavior_analytics (
                user_id, session_id, page_url, event_type, event_data,
                device_type, browser, operating_system, screen_resolution,
                time_on_page_ms, scroll_depth, click_count, input_interactions,
                geographic_location, network_speed_mbps, device_performance_score
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        `;
        
        await this.db.query(query, [
            event.userId || null,
            event.sessionId,
            event.pageUrl || null,
            event.eventType,
            JSON.stringify(event.eventData || {}),
            event.deviceType || null,
            event.browser || null,
            event.operatingSystem || null,
            event.screenResolution || null,
            event.timeOnPageMs || null,
            event.scrollDepth || null,
            event.clickCount || 0,
            JSON.stringify(event.inputInteractions || []),
            JSON.stringify(event.geographicLocation || {}),
            event.networkSpeedMbps || null,
            event.devicePerformanceScore || null
        ]);
    }

    private getTimeCondition(timeRange: string): string {
        const ranges: { [key: string]: string } = {
            '1 hour': '1 hour',
            '6 hours': '6 hours',
            '24 hours': '24 hours',
            '7 days': '7 days',
            '30 days': '30 days'
        };
        return ranges[timeRange] || '1 hour';
    }

    private startCustomMetricsCollection(): void {
        // Collect custom metrics every minute
        const interval = setInterval(async () => {
            try {
                await this.collectPredefinedMetrics();
            } catch (error) {
                console.error('Error in custom metrics collection:', error);
            }
        }, 60000);
        
        this.intervalCollectors.push(interval);
    }

    private async collectPredefinedMetrics(): Promise<void> {
        // Collect some predefined system metrics
        const memUsage = process.memoryUsage();
        const cpuUsage = await this.getCPUUsage();
        
        await this.recordCustomMetricValue('cpu_utilization', cpuUsage);
        await this.recordCustomMetricValue('memory_utilization', (memUsage.heapUsed / memUsage.heapTotal) * 100);
        
        // Add more custom metric collections as needed
    }

    private startAlertEvaluation(): void {
        // Evaluate alerts every minute
        const interval = setInterval(async () => {
            try {
                await this.evaluateAlertRules();
            } catch (error) {
                console.error('Error in alert evaluation:', error);
            }
        }, 60000);
        
        this.intervalCollectors.push(interval);
    }

    private async evaluateAlertRules(): Promise<void> {
        for (const [ruleId, rule] of this.alertRules) {
            if (!rule.enabled) continue;
            
            try {
                await this.evaluateAlertRule(rule);
            } catch (error) {
                console.error(`Error evaluating alert rule ${ruleId}:`, error);
            }
        }
    }

    private async evaluateAlertRule(rule: AlertRule): Promise<void> {
        // This would implement the logic to evaluate alert rules
        // For now, just a placeholder implementation
        console.log(`Evaluating alert rule: ${rule.name}`);
    }

    private async evaluateImmediateAlerts(metrics: AppMetrics): Promise<void> {
        // Check for critical alerts immediately
        if (metrics.statusCode >= 500) {
            await this.triggerAlert({
                type: 'server_error',
                severity: 'critical',
                title: 'Server Error Detected',
                message: `Server error (${metrics.statusCode}) on ${metrics.endpoint}`,
                serviceAffected: metrics.serviceName,
                data: { metrics }
            });
        }
    }

    private async evaluateCustomMetricAlerts(metricName: string, value: number): Promise<void> {
        // Check if there are any alert rules for this metric
        // This would need to be implemented based on your specific alert rules
    }

    // ===== PUBLIC API METHODS =====

    async getDashboardSummary(dashboardType: string, timeRange: string = '1 hour'): Promise<any> {
        try {
            let query = '';
            let params: any[] = [];
            
            switch (dashboardType) {
                case 'executive':
                    query = this.buildExecutiveSummaryQuery(timeRange);
                    break;
                case 'technical':
                    query = this.buildTechnicalSummaryQuery(timeRange);
                    break;
                case 'user_behavior':
                    query = this.buildUserBehaviorSummaryQuery(timeRange);
                    break;
                default:
                    throw new Error(`Unknown dashboard type: ${dashboardType}`);
            }
            
            const result = await this.db.query(query, params);
            return result.rows;
        } catch (error) {
            console.error('Error getting dashboard summary:', error);
            throw error;
        }
    }

    private buildExecutiveSummaryQuery(timeRange: string): string {
        return `
            -- Executive Summary Query
            WITH user_metrics AS (
                SELECT 
                    COUNT(DISTINCT user_id) as active_users,
                    COUNT(*) as total_events
                FROM user_behavior_analytics 
                WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
            ),
            performance_metrics AS (
                SELECT 
                    AVG(response_time_ms) as avg_response_time,
                    PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms) as p95_response_time,
                    ROUND(COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*), 2) as error_rate
                FROM application_performance_metrics
                WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
            ),
            system_metrics AS (
                SELECT 
                    AVG(cpu_usage) as avg_cpu_usage,
                    AVG(memory_usage) as avg_memory_usage,
                    AVG(disk_usage) as avg_disk_usage
                FROM system_performance_metrics
                WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
            )
            SELECT 
                um.*,
                pm.*,
                sm.*,
                NOW() as generated_at
            FROM user_metrics um
            CROSS JOIN performance_metrics pm
            CROSS JOIN system_metrics sm
        `;
    }

    private buildTechnicalSummaryQuery(timeRange: string): string {
        return `
            -- Technical Summary Query
            SELECT 
                service_name,
                endpoint,
                method,
                COUNT(*) as total_requests,
                AVG(response_time_ms) as avg_response_time,
                PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms) as p95_response_time,
                COUNT(CASE WHEN status_code >= 400 THEN 1 END) as error_count,
                ROUND(COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*), 2) as error_rate
            FROM application_performance_metrics
            WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
            GROUP BY service_name, endpoint, method
            ORDER BY total_requests DESC
            LIMIT 50
        `;
    }

    private buildUserBehaviorSummaryQuery(timeRange: string): string {
        return `
            -- User Behavior Summary Query
            SELECT 
                event_type,
                COUNT(*) as event_count,
                COUNT(DISTINCT user_id) as unique_users,
                COUNT(DISTINCT session_id) as unique_sessions,
                AVG(time_on_page_ms) as avg_time_on_page,
                AVG(scroll_depth) as avg_scroll_depth
            FROM user_behavior_analytics
            WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
            GROUP BY event_type
            ORDER BY event_count DESC
        `;
    }
}

export default MonitoringService;