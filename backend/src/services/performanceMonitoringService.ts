import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';

interface SystemMetrics {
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

interface ApplicationMetrics {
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

interface AlertRule {
  alertType: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  title: string;
  message: string;
  metricName: string;
  thresholdValue: number;
  condition: 'above' | 'below' | 'equals' | 'contains';
  serviceAffected?: string;
  hostAffected?: string;
  alertData?: any;
  resolutionSuggestion?: string;
}

interface CustomMetric {
  metricName: string;
  metricType: 'counter' | 'gauge' | 'histogram' | 'timer' | 'percentage';
  metricCategory: string;
  description?: string;
  calculationMethod?: string;
  targetValue?: number;
  unitOfMeasurement?: string;
  aggregationInterval?: string;
  tags?: any;
}

interface PerformanceRecommendation {
  recommendationType: string;
  title: string;
  description: string;
  impactScore: number;
  effortScore: number;
  estimatedImprovement?: number;
  implementationSteps?: string[];
  prerequisites?: string[];
  resourcesRequired?: string[];
  roiEstimate?: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

class PerformanceMonitoringService {
  private pool: Pool;
  private metricsBuffer: Map<string, any[]> = new Map();
  private alertRules: Map<string, AlertRule> = new Map();
  private baselines: Map<string, any> = new Map();

  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/monitoring',
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
    
    this.initializeAlertRules();
    this.initializeBaselines();
  }

  private initializeAlertRules(): void {
    const rules: AlertRule[] = [
      {
        alertType: 'high_cpu_usage',
        severity: 'critical',
        title: 'High CPU Usage Detected',
        message: 'CPU usage has exceeded the threshold',
        metricName: 'cpu_usage',
        thresholdValue: 80,
        condition: 'above',
        resolutionSuggestion: 'Consider scaling up resources or optimizing CPU-intensive processes'
      },
      {
        alertType: 'high_memory_usage',
        severity: 'critical',
        title: 'High Memory Usage Detected',
        message: 'Memory usage has exceeded the threshold',
        metricName: 'memory_usage',
        thresholdValue: 85,
        condition: 'above',
        resolutionSuggestion: 'Consider adding more memory or optimizing memory-intensive processes'
      },
      {
        alertType: 'high_response_time',
        severity: 'critical',
        title: 'High Response Time Detected',
        message: 'API response time is above acceptable threshold',
        metricName: 'response_time_ms',
        thresholdValue: 500,
        condition: 'above',
        serviceAffected: 'api-gateway',
        resolutionSuggestion: 'Review and optimize slow queries, consider implementing caching'
      },
      {
        alertType: 'high_error_rate',
        severity: 'critical',
        title: 'High Error Rate Detected',
        message: 'Error rate has increased significantly',
        metricName: 'error_rate',
        thresholdValue: 5,
        condition: 'above',
        serviceAffected: 'api-gateway',
        resolutionSuggestion: 'Review recent deployments and check for application errors'
      },
      {
        alertType: 'disk_space_low',
        severity: 'warning',
        title: 'Low Disk Space',
        message: 'Disk usage is approaching capacity',
        metricName: 'disk_usage',
        thresholdValue: 90,
        condition: 'above',
        resolutionSuggestion: 'Consider cleaning up old files or adding more storage'
      }
    ];

    rules.forEach(rule => {
      this.alertRules.set(rule.alertType, rule);
    });
  }

  private initializeBaselines(): void {
    this.baselines.set('cpu_usage', { average: 45, deviation: 15 });
    this.baselines.set('memory_usage', { average: 60, deviation: 20 });
    this.baselines.set('response_time_ms', { average: 150, deviation: 50 });
    this.baselines.set('error_rate', { average: 2, deviation: 1 });
  }

  /**
   * System Performance Monitoring
   */
  async recordSystemMetrics(metrics: SystemMetrics): Promise<void> {
    const query = `
      INSERT INTO system_performance_metrics (
        host_name, cpu_usage, memory_usage, disk_usage, 
        network_in_mbps, network_out_mbps, load_average, 
        process_count, uptime_seconds, custom_metrics
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `;

    await this.pool.query(query, [
      metrics.hostName,
      metrics.cpuUsage,
      metrics.memoryUsage,
      metrics.diskUsage,
      metrics.networkInMbps,
      metrics.networkOutMbps,
      JSON.stringify(metrics.loadAverage || {}),
      metrics.processCount,
      metrics.uptimeSeconds,
      JSON.stringify(metrics.customMetrics || {})
    ]);

    // Check for alerts
    await this.checkSystemAlerts(metrics);
  }

  async getSystemMetrics(timeRange: string = '1 hour', hostName?: string): Promise<any[]> {
    let query = `
      SELECT * FROM system_performance_metrics 
      WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
    `;
    
    const params: any[] = [];
    if (hostName) {
      query += ' AND host_name = $1';
      params.push(hostName);
    }
    
    query += ' ORDER BY recorded_at DESC LIMIT 1000';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Application Performance Monitoring (APM)
   */
  async recordApplicationMetrics(metrics: ApplicationMetrics): Promise<void> {
    const query = `
      INSERT INTO application_performance_metrics (
        service_name, endpoint, method, response_time_ms, status_code,
        error_message, request_size_bytes, response_size_bytes,
        user_agent, ip_address, session_id, user_id,
        database_query_time_ms, external_api_call_time_ms, cache_hit
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `;

    await this.pool.query(query, [
      metrics.serviceName,
      metrics.endpoint,
      metrics.method,
      metrics.responseTimeMs,
      metrics.statusCode,
      metrics.errorMessage,
      metrics.requestSizeBytes,
      metrics.responseSizeBytes,
      metrics.userAgent,
      metrics.ipAddress,
      metrics.sessionId,
      metrics.userId,
      metrics.databaseQueryTimeMs,
      metrics.externalApiCallTimeMs,
      metrics.cacheHit
    ]);

    // Buffer metrics for real-time processing
    this.addToMetricsBuffer('app_metrics', metrics);

    // Check for alerts
    await this.checkApplicationAlerts(metrics);
  }

  async getApplicationMetrics(timeRange: string = '1 hour', serviceName?: string): Promise<any[]> {
    let query = `
      SELECT * FROM application_performance_metrics 
      WHERE recorded_at >= NOW() - INTERVAL '${timeRange}'
    `;
    
    const params: any[] = [];
    if (serviceName) {
      query += ' AND service_name = $1';
      params.push(serviceName);
    }
    
    query += ' ORDER BY recorded_at DESC LIMIT 1000';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async getApplicationSummary(serviceName?: string): Promise<any> {
    let query = `
      SELECT 
        service_name,
        COUNT(*) as total_requests,
        AVG(response_time_ms) as avg_response_time,
        PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms) as p95_response_time,
        PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY response_time_ms) as p99_response_time,
        COUNT(CASE WHEN status_code >= 400 THEN 1 END) as error_count,
        ROUND(COUNT(CASE WHEN status_code >= 400 THEN 1 END) * 100.0 / COUNT(*), 2) as error_rate,
        COUNT(CASE WHEN cache_hit = true THEN 1 END) * 100.0 / COUNT(*) as cache_hit_rate,
        MAX(recorded_at) as last_updated
      FROM application_performance_metrics
      WHERE recorded_at >= NOW() - INTERVAL '1 hour'
    `;
    
    const params: any[] = [];
    if (serviceName) {
      query += ' AND service_name = $1';
      params.push(serviceName);
    }
    
    query += ' GROUP BY service_name';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Custom Metrics Tracking
   */
  async defineCustomMetric(metric: CustomMetric, userId?: string): Promise<string> {
    const id = uuidv4();
    const query = `
      INSERT INTO custom_metrics (
        id, metric_name, metric_type, metric_category, description,
        calculation_method, target_value, unit_of_measurement,
        aggregation_interval, tags, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;

    await this.pool.query(query, [
      id,
      metric.metricName,
      metric.metricType,
      metric.metricCategory,
      metric.description,
      metric.calculationMethod,
      metric.targetValue,
      metric.unitOfMeasurement,
      metric.aggregationInterval || '1 minute',
      JSON.stringify(metric.tags || {}),
      userId
    ]);

    return id;
  }

  async recordCustomMetricValue(metricName: string, value: number, tags: any = {}): Promise<void> {
    // First, get the metric ID
    const metricQuery = 'SELECT id FROM custom_metrics WHERE metric_name = $1 AND is_active = true';
    const metricResult = await this.pool.query(metricQuery, [metricName]);
    
    if (metricResult.rows.length === 0) {
      throw new Error(`Custom metric '${metricName}' not found or inactive`);
    }

    const metricId = metricResult.rows[0].id;
    
    const query = `
      INSERT INTO custom_metric_values (metric_id, value, tags)
      VALUES ($1, $2, $3)
    `;

    await this.pool.query(query, [metricId, value, JSON.stringify(tags)]);
    
    // Buffer metrics for real-time processing
    this.addToMetricsBuffer('custom_metrics', { metricName, value, tags, timestamp: new Date() });
  }

  async getCustomMetrics(timeRange: string = '1 hour'): Promise<any[]> {
    const query = `
      SELECT 
        cm.metric_name,
        cm.metric_type,
        cm.metric_category,
        cm.unit_of_measurement,
        cm.target_value,
        AVG(cmv.value) as avg_value,
        MAX(cmv.value) as max_value,
        MIN(cmv.value) as min_value,
        COUNT(cmv.value) as measurement_count
      FROM custom_metrics cm
      JOIN custom_metric_values cmv ON cm.id = cmv.metric_id
      WHERE cmv.recorded_at >= NOW() - INTERVAL '${timeRange}'
        AND cm.is_active = true
      GROUP BY cm.id, cm.metric_name, cm.metric_type, cm.metric_category, 
               cm.unit_of_measurement, cm.target_value
      ORDER BY cm.metric_name
    `;

    const result = await this.pool.query(query);
    return result.rows;
  }

  /**
   * Alerting System
   */
  async createAlert(alert: AlertRule): Promise<string> {
    const id = uuidv4();
    const query = `
      INSERT INTO performance_alerts (
        id, alert_type, severity, title, message, metric_name,
        threshold_value, condition, service_affected, host_affected,
        alert_data, resolution_suggestion
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `;

    await this.pool.query(query, [
      id,
      alert.alertType,
      alert.severity,
      alert.title,
      alert.message,
      alert.metricName,
      alert.thresholdValue,
      alert.condition,
      alert.serviceAffected,
      alert.hostAffected,
      JSON.stringify(alert.alertData || {}),
      alert.resolutionSuggestion
    ]);

    // Send notifications
    await this.sendAlertNotifications(id);

    return id;
  }

  async getAlerts(resolved: boolean = false, severity?: string): Promise<any[]> {
    let query = `
      SELECT * FROM performance_alerts 
      WHERE is_resolved = $1
    `;
    
    const params: any[] = [resolved];
    
    if (severity) {
      query += ' AND severity = $2';
      params.push(severity);
    }
    
    query += ' ORDER BY created_at DESC LIMIT 100';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async acknowledgeAlert(alertId: string, userId: string): Promise<void> {
    const query = `
      UPDATE performance_alerts 
      SET is_acknowledged = true, acknowledged_by = $1, acknowledged_at = NOW()
      WHERE id = $2
    `;

    await this.pool.query(query, [userId, alertId]);
  }

  async resolveAlert(alertId: string, userId: string, notes?: string): Promise<void> {
    const query = `
      UPDATE performance_alerts 
      SET is_resolved = true, resolved_by = $1, resolved_at = NOW(), resolution_notes = $2
      WHERE id = $3
    `;

    await this.pool.query(query, [userId, notes, alertId]);
  }

  /**
   * Performance Recommendations
   */
  async generateRecommendations(): Promise<any[]> {
    const recommendations: PerformanceRecommendation[] = [];

    // Analyze current performance and generate recommendations
    const systemMetrics = await this.getSystemMetrics('1 day');
    const appMetrics = await this.getApplicationMetrics('1 day');
    const alerts = await this.getAlerts(false);

    // CPU optimization recommendations
    const highCpuAlerts = alerts.filter(a => a.alert_type === 'high_cpu_usage');
    if (highCpuAlerts.length > 0) {
      recommendations.push({
        recommendationType: 'scaling',
        title: 'Implement Auto-scaling',
        description: 'Based on high CPU usage alerts, implement horizontal scaling for CPU-intensive workloads',
        impactScore: 9.0,
        effortScore: 7.0,
        estimatedImprovement: 45.0,
        implementationSteps: [
          'Set up auto-scaling groups',
          'Configure CPU utilization thresholds',
          'Test scaling policies',
          'Monitor scaling events'
        ],
        priority: 'high'
      });
    }

    // Response time optimization
    const slowEndpoints = appMetrics.filter(m => m.response_time_ms > 500);
    if (slowEndpoints.length > 0) {
      recommendations.push({
        recommendationType: 'caching',
        title: 'Implement Redis Caching',
        description: 'Implement Redis caching for frequently accessed endpoints to reduce response times',
        impactScore: 8.5,
        effortScore: 6.0,
        estimatedImprovement: 40.0,
        implementationSteps: [
          'Set up Redis cluster',
          'Identify cacheable endpoints',
          'Implement cache middleware',
          'Set appropriate TTL values',
          'Monitor cache hit rates'
        ],
        priority: 'high'
      });
    }

    // Database optimization
    const slowQueries = appMetrics.filter(m => (m.database_query_time_ms || 0) > 100);
    if (slowQueries.length > 0) {
      recommendations.push({
        recommendationType: 'database_optimization',
        title: 'Database Query Optimization',
        description: 'Optimize slow database queries with proper indexing and query restructuring',
        impactScore: 7.8,
        effortScore: 4.5,
        estimatedImprovement: 35.0,
        implementationSteps: [
          'Analyze slow query logs',
          'Add appropriate indexes',
          'Optimize complex queries',
          'Consider query caching'
        ],
        priority: 'medium'
      });
    }

    // Memory optimization
    const highMemoryAlerts = alerts.filter(a => a.alert_type === 'high_memory_usage');
    if (highMemoryAlerts.length > 0) {
      recommendations.push({
        recommendationType: 'memory_optimization',
        title: 'Memory Management Optimization',
        description: 'Implement memory optimization strategies to reduce memory pressure',
        impactScore: 7.0,
        effortScore: 5.5,
        estimatedImprovement: 25.0,
        implementationSteps: [
          'Profile memory usage',
          'Implement memory pooling',
          'Optimize object lifecycle',
          'Set memory limits'
        ],
        priority: 'medium'
      });
    }

    // Save recommendations to database
    for (const rec of recommendations) {
      await this.saveRecommendation(rec);
    }

    return recommendations;
  }

  private async saveRecommendation(rec: PerformanceRecommendation): Promise<void> {
    const id = uuidv4();
    const query = `
      INSERT INTO performance_recommendations (
        id, recommendation_type, title, description, impact_score, 
        effort_score, estimated_improvement, implementation_steps,
        priority
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;

    await this.pool.query(query, [
      id,
      rec.recommendationType,
      rec.title,
      rec.description,
      rec.impactScore,
      rec.effortScore,
      rec.estimatedImprovement,
      JSON.stringify(rec.implementationSteps || []),
      rec.priority
    ]);
  }

  /**
   * Capacity Planning and Forecasting
   */
  async generateCapacityForecast(metricName: string, period: string = '1 month'): Promise<any> {
    // Get historical data
    const query = `
      SELECT 
        recorded_at,
        value
      FROM custom_metric_values cmv
      JOIN custom_metrics cm ON cmv.metric_id = cm.id
      WHERE cm.metric_name = $1
        AND cmv.recorded_at >= NOW() - INTERVAL '3 months'
      ORDER BY cmv.recorded_at
    `;

    const result = await this.pool.query(query, [metricName]);
    const historicalData = result.rows;

    // Simple linear regression for forecasting
    const forecast = this.calculateLinearForecast(historicalData, period);
    
    // Save forecast to database
    const id = uuidv4();
    const saveQuery = `
      INSERT INTO capacity_forecasts (
        id, metric_name, forecast_period, current_value, predicted_value,
        confidence_level, growth_rate, trend_analysis, forecast_model
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;

    await this.pool.query(saveQuery, [
      id,
      metricName,
      period,
      forecast.currentValue,
      forecast.predictedValue,
      forecast.confidenceLevel,
      forecast.growthRate,
      JSON.stringify(forecast.trendAnalysis),
      'linear_regression'
    ]);

    return {
      metricName,
      period,
      ...forecast
    };
  }

  private calculateLinearForecast(data: any[], period: string): any {
    if (data.length < 2) {
      return {
        currentValue: 0,
        predictedValue: 0,
        confidenceLevel: 0,
        growthRate: 0,
        trendAnalysis: { trend: 'insufficient_data' }
      };
    }

    const recentData = data.slice(-30); // Use last 30 data points
    const values = recentData.map(d => d.value);
    const times = recentData.map((_, i) => i);

    // Calculate linear regression
    const n = values.length;
    const sumX = times.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = times.reduce((sum, x, i) => sum + x * values[i], 0);
    const sumXX = times.reduce((sum, x) => sum + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const currentValue = values[values.length - 1];
    const periodsToForecast = this.getPeriodMultiplier(period);
    const predictedValue = intercept + slope * (times.length + periodsToForecast);

    // Calculate confidence based on R-squared
    const yMean = sumY / n;
    const ssTotal = values.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
    const ssResidual = values.reduce((sum, y, i) => {
      const predicted = intercept + slope * times[i];
      return sum + Math.pow(y - predicted, 2);
    }, 0);
    const rSquared = 1 - (ssResidual / ssTotal);
    const confidenceLevel = Math.max(0, Math.min(100, rSquared * 100));

    // Calculate growth rate
    const growthRate = ((predictedValue - currentValue) / currentValue) * 100;

    return {
      currentValue,
      predictedValue: Math.max(0, predictedValue),
      confidenceLevel: Math.round(confidenceLevel * 100) / 100,
      growthRate: Math.round(growthRate * 1000) / 1000,
      trendAnalysis: {
        trend: slope > 0 ? 'increasing' : slope < 0 ? 'decreasing' : 'stable',
        slope: Math.round(slope * 1000) / 1000,
        intercept: Math.round(intercept * 1000) / 1000,
        rSquared: Math.round(rSquared * 1000) / 1000
      }
    };
  }

  private getPeriodMultiplier(period: string): number {
    switch (period) {
      case '1 day': return 24;
      case '1 week': return 168;
      case '1 month': return 720;
      case '3 months': return 2160;
      case '6 months': return 4320;
      case '1 year': return 8760;
      default: return 24;
    }
  }

  /**
   * Anomaly Detection
   */
  async detectAnomalies(metricName: string, timeRange: string = '1 hour'): Promise<any[]> {
    const baseline = this.baselines.get(metricName);
    if (!baseline) return [];

    const metrics = await this.getCustomMetrics(timeRange);
    const targetMetric = metrics.find(m => m.metric_name === metricName);
    
    if (!targetMetric) return [];

    const anomalies = [];
    const currentValue = targetMetric.avg_value;
    const expectedValue = baseline.average;
    const standardDeviation = baseline.deviation;

    // Z-score based anomaly detection
    const zScore = Math.abs((currentValue - expectedValue) / standardDeviation);
    
    if (zScore > 2) {
      anomalies.push({
        metricName,
        type: 'statistical_outlier',
        severity: zScore > 3 ? 'critical' : 'warning',
        currentValue,
        expectedValue,
        deviation: Math.round((currentValue - expectedValue) * 100) / 100,
        zScore: Math.round(zScore * 100) / 100,
        confidence: Math.min(95, zScore * 30)
      });
    }

    return anomalies;
  }

  /**
   * Distributed Tracing
   */
  async recordTrace(traceData: {
    traceId: string;
    spanId: string;
    parentSpanId?: string;
    serviceName: string;
    operationName: string;
    startTime: Date;
    endTime: Date;
    tags?: any;
    logs?: any[];
  }): Promise<void> {
    // In a full implementation, this would use a distributed tracing system like Jaeger or Zipkin
    // For now, we'll store in database for demonstration
    
    const query = `
      INSERT INTO distributed_traces (
        trace_id, span_id, parent_span_id, service_name, operation_name,
        start_time, end_time, duration_ms, tags, logs
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `;

    const duration = traceData.endTime.getTime() - traceData.startTime.getTime();

    await this.pool.query(query, [
      traceData.traceId,
      traceData.spanId,
      traceData.parentSpanId,
      traceData.serviceName,
      traceData.operationName,
      traceData.startTime,
      traceData.endTime,
      duration,
      JSON.stringify(traceData.tags || {}),
      JSON.stringify(traceData.logs || [])
    ]);
  }

  /**
   * Real-time Metrics Stream
   */
  getRealtimeMetrics(): any {
    const metrics: any = {};
    
    for (const [key, buffer] of this.metricsBuffer.entries()) {
      if (buffer.length > 0) {
        metrics[key] = buffer.slice(-10); // Return last 10 items
      }
    }
    
    return metrics;
  }

  /**
   * Private Helper Methods
   */
  private addToMetricsBuffer(type: string, data: any): void {
    if (!this.metricsBuffer.has(type)) {
      this.metricsBuffer.set(type, []);
    }
    
    const buffer = this.metricsBuffer.get(type)!;
    buffer.push(data);
    
    // Keep only last 100 items to prevent memory leaks
    if (buffer.length > 100) {
      buffer.shift();
    }
  }

  private async checkSystemAlerts(metrics: SystemMetrics): Promise<void> {
    // CPU usage alert
    if (metrics.cpuUsage > 80) {
      await this.createAlert({
        alertType: 'high_cpu_usage',
        severity: 'critical',
        title: 'High CPU Usage Detected',
        message: `CPU usage is ${metrics.cpuUsage}% on ${metrics.hostName}`,
        metricName: 'cpu_usage',
        thresholdValue: 80,
        currentValue: metrics.cpuUsage,
        condition: 'above',
        hostAffected: metrics.hostName
      });
    }

    // Memory usage alert
    if (metrics.memoryUsage > 85) {
      await this.createAlert({
        alertType: 'high_memory_usage',
        severity: 'critical',
        title: 'High Memory Usage Detected',
        message: `Memory usage is ${metrics.memoryUsage}% on ${metrics.hostName}`,
        metricName: 'memory_usage',
        thresholdValue: 85,
        currentValue: metrics.memoryUsage,
        condition: 'above',
        hostAffected: metrics.hostName
      });
    }

    // Disk usage alert
    if (metrics.diskUsage > 90) {
      await this.createAlert({
        alertType: 'disk_space_low',
        severity: 'warning',
        title: 'Low Disk Space',
        message: `Disk usage is ${metrics.diskUsage}% on ${metrics.hostName}`,
        metricName: 'disk_usage',
        thresholdValue: 90,
        currentValue: metrics.diskUsage,
        condition: 'above',
        hostAffected: metrics.hostName
      });
    }
  }

  private async checkApplicationAlerts(metrics: ApplicationMetrics): Promise<void> {
    // High response time alert
    if (metrics.responseTimeMs > 500) {
      await this.createAlert({
        alertType: 'high_response_time',
        severity: 'critical',
        title: 'High Response Time Detected',
        message: `Response time is ${metrics.responseTimeMs}ms for ${metrics.method} ${metrics.endpoint}`,
        metricName: 'response_time_ms',
        thresholdValue: 500,
        currentValue: metrics.responseTimeMs,
        condition: 'above',
        serviceAffected: metrics.serviceName
      });
    }

    // Error rate alert
    if (metrics.statusCode >= 400) {
      await this.createAlert({
        alertType: 'high_error_rate',
        severity: 'critical',
        title: 'High Error Rate Detected',
        message: `HTTP ${metrics.statusCode} error for ${metrics.method} ${metrics.endpoint}`,
        metricName: 'error_rate',
        thresholdValue: 5,
        currentValue: 100, // This would be calculated over a time window
        condition: 'above',
        serviceAffected: metrics.serviceName,
        alertData: { statusCode: metrics.statusCode, errorMessage: metrics.errorMessage }
      });
    }
  }

  private async sendAlertNotifications(alertId: string): Promise<void> {
    // Get active notification channels
    const query = 'SELECT * FROM notification_channels WHERE is_active = true';
    const result = await this.pool.query(query);
    
    // In a real implementation, this would send actual notifications
    console.log(`Alert ${alertId} notifications would be sent to ${result.rows.length} channels`);
  }

  /**
   * Dashboard Data Aggregation
   */
  async getDashboardData(dashboardType: string, timeRange: string = '1 hour'): Promise<any> {
    const data: any = {};

    switch (dashboardType) {
      case 'system':
        data.systemMetrics = await this.getSystemMetrics(timeRange);
        break;
      
      case 'application':
        data.applicationSummary = await this.getApplicationSummary();
        data.applicationMetrics = await this.getApplicationMetrics(timeRange);
        break;
      
      case 'custom':
        data.customMetrics = await this.getCustomMetrics(timeRange);
        break;
      
      case 'alerts':
        data.activeAlerts = await this.getAlerts(false);
        data.recentAlerts = await this.getAlerts(true);
        break;
      
      case 'recommendations':
        data.recommendations = await this.generateRecommendations();
        break;
      
      case 'capacity':
        const metrics = await this.getCustomMetrics('1 month');
        data.capacityForecasts = await Promise.all(
          metrics.map(m => this.generateCapacityForecast(m.metric_name, '1 month'))
        );
        break;
    }

    data.timeRange = timeRange;
    data.generatedAt = new Date();
    
    return data;
  }
}

export default PerformanceMonitoringService;