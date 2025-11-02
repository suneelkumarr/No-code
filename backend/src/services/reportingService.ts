/**
 * Custom Reporting and Business Intelligence Service
 * Handles report creation, scheduling, dashboards, and data visualization
 */

import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';
import nodemailer from 'nodemailer';

interface ReportConfig {
  id: string;
  name: string;
  description?: string;
  type: 'standard' | 'dashboard' | 'executive' | 'scheduled';
  dataSourceId: string;
  query: string;
  parameters: Record<string, any>;
  visualizations: ReportVisualization[];
  filters: ReportFilter[];
  schedule?: ReportSchedule;
  permissions: ReportPermissions;
  metadata: ReportMetadata;
}

interface ReportVisualization {
  id: string;
  type: 'chart' | 'table' | 'kpi' | 'map' | 'gauge' | 'funnel' | 'heatmap';
  title: string;
  config: {
    chartType?: string;
    xAxis?: string;
    yAxis?: string;
    aggregation?: string;
    colorScheme?: string;
    height?: number;
    width?: number;
    position: { x: number; y: number; w: number; h: number };
  };
  dataSource: {
    query: string;
    parameters: Record<string, any>;
  };
}

interface ReportFilter {
  id: string;
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'not_in';
  value: any;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect';
}

interface ReportSchedule {
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  time: string;
  timezone: string;
  emailRecipients: string[];
  format: 'pdf' | 'excel' | 'csv' | 'json';
  conditions?: {
    onDataChange?: boolean;
    onThreshold?: boolean;
    threshold?: number;
    metric?: string;
  };
}

interface ReportPermissions {
  public: boolean;
  sharedUsers: string[];
  sharedTeams: string[];
  viewOnly: boolean;
  editAccess: boolean;
  exportAccess: boolean;
}

interface ReportMetadata {
  createdBy: string;
  lastModified: string;
  version: number;
  tags: string[];
  category: string;
  refreshRate?: number;
  cacheEnabled: boolean;
  thumbnail?: string;
}

interface DashboardConfig {
  id: string;
  name: string;
  description?: string;
  layout: DashboardLayout[];
  filters: DashboardFilter[];
  dataSourceId: string;
  permissions: ReportPermissions;
  isPublic: boolean;
  refreshInterval: number;
}

interface DashboardLayout {
  reportId: string;
  position: { x: number; y: number; w: number; h: number };
  visualizationId?: string;
}

interface DashboardFilter {
  id: string;
  name: string;
  type: 'global' | 'local';
  field: string;
  operator: string;
  defaultValue?: any;
  options?: { label: string; value: any }[];
}

interface DataSourceConfig {
  id: string;
  name: string;
  type: 'postgresql' | 'mysql' | 'mongodb' | 'api' | 'csv' | 'json' | 'warehouse';
  connection: {
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
    ssl?: boolean;
    connectionString?: string;
    apiEndpoint?: string;
    apiKey?: string;
  };
  isActive: boolean;
  lastSync?: string;
  schema?: string;
}

interface QueryPerformance {
  queryId: string;
  executionTime: number;
  rowCount: number;
  cached: boolean;
  timestamp: string;
  query: string;
  errors?: string;
}

interface ReportVersion {
  id: string;
  reportId: string;
  version: number;
  config: ReportConfig;
  changes: string[];
  createdBy: string;
  createdAt: string;
}

export class ReportingService extends EventEmitter {
  private db: Pool;
  private cache: Map<string, any>;
  private scheduledJobs: Map<string, NodeJS.Timeout>;
  private queryOptimizer: QueryOptimizer;
  private emailTransporter: nodemailer.Transporter;

  constructor(db: Pool) {
    super();
    this.db = db;
    this.cache = new Map();
    this.scheduledJobs = new Map();
    this.queryOptimizer = new QueryOptimizer();
    
    // Initialize email transporter for report delivery
    this.emailTransporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    this.initializeCache();
  }

  /**
   * Create a new report
   */
  async createReport(config: Omit<ReportConfig, 'id' | 'metadata'>): Promise<string> {
    const reportId = this.generateId();
    const now = new Date().toISOString();

    const query = `
      INSERT INTO reports (
        id, name, description, type, data_source_id, query, parameters,
        visualizations, filters, schedule, permissions, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id
    `;

    const values = [
      reportId,
      config.name,
      config.description,
      config.type,
      config.dataSourceId,
      config.query,
      JSON.stringify(config.parameters),
      JSON.stringify(config.visualizations),
      JSON.stringify(config.filters),
      JSON.stringify(config.schedule),
      JSON.stringify(config.permissions),
      now,
      now
    ];

    await this.db.query(query, values);

    // Initialize report metadata
    await this.createReportVersion(reportId, config, 'Initial report creation');

    // Cache the report configuration
    this.cache.set(`report:${reportId}`, config);

    this.emit('report:created', { reportId, config });
    return reportId;
  }

  /**
   * Get report by ID
   */
  async getReport(reportId: string): Promise<ReportConfig | null> {
    // Check cache first
    const cached = this.cache.get(`report:${reportId}`);
    if (cached) return cached;

    const query = 'SELECT * FROM reports WHERE id = $1';
    const result = await this.db.query(query, [reportId]);

    if (result.rows.length === 0) return null;

    const report = result.rows[0];
    const config: ReportConfig = {
      id: report.id,
      name: report.name,
      description: report.description,
      type: report.type,
      dataSourceId: report.data_source_id,
      query: report.query,
      parameters: report.parameters,
      visualizations: report.visualizations,
      filters: report.filters,
      schedule: report.schedule,
      permissions: report.permissions,
      metadata: {
        createdBy: report.created_by,
        lastModified: report.updated_at,
        version: report.version,
        tags: report.tags || [],
        category: report.category,
        refreshRate: report.refresh_rate,
        cacheEnabled: report.cache_enabled,
        thumbnail: report.thumbnail
      }
    };

    // Cache for future use
    this.cache.set(`report:${reportId}`, config);
    return config;
  }

  /**
   * Update report configuration
   */
  async updateReport(reportId: string, updates: Partial<ReportConfig>): Promise<void> {
    const existing = await this.getReport(reportId);
    if (!existing) throw new Error('Report not found');

    const updatedConfig = { ...existing, ...updates };
    const now = new Date().toISOString();

    // Create new version
    await this.createReportVersion(reportId, updatedConfig, 'Report updated');

    const query = `
      UPDATE reports SET
        name = $2, description = $3, type = $4, data_source_id = $5,
        query = $6, parameters = $7, visualizations = $8, filters = $9,
        schedule = $10, permissions = $11, updated_at = $12
      WHERE id = $1
    `;

    const values = [
      reportId,
      updatedConfig.name,
      updatedConfig.description,
      updatedConfig.type,
      updatedConfig.dataSourceId,
      updatedConfig.query,
      JSON.stringify(updatedConfig.parameters),
      JSON.stringify(updatedConfig.visualizations),
      JSON.stringify(updatedConfig.filters),
      JSON.stringify(updatedConfig.schedule),
      JSON.stringify(updatedConfig.permissions),
      now
    ];

    await this.db.query(query, values);

    // Update cache
    this.cache.set(`report:${reportId}`, updatedConfig);
    this.cache.delete(`report:${reportId}:data`);

    this.emit('report:updated', { reportId, updates });
  }

  /**
   * Execute report query and return data
   */
  async executeReport(reportId: string, filters?: Record<string, any>): Promise<any> {
    const report = await this.getReport(reportId);
    if (!report) throw new Error('Report not found');

    const cacheKey = `report:${reportId}:data:${JSON.stringify(filters || {})}`;
    
    // Check cache if enabled
    if (report.metadata.cacheEnabled) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < (report.metadata.refreshRate || 300000)) {
        return cached.data;
      }
    }

    const startTime = Date.now();

    try {
      // Get data source connection
      const dataSource = await this.getDataSource(report.dataSourceId);
      const query = this.buildParameterizedQuery(report.query, report.parameters, filters);

      // Execute query with performance monitoring
      const executionResult = await this.queryOptimizer.executeWithMonitoring(query, dataSource);
      
      const executionTime = Date.now() - startTime;
      
      // Log performance metrics
      await this.logQueryPerformance({
        queryId: reportId,
        executionTime,
        rowCount: executionResult.rows.length,
        cached: false,
        timestamp: new Date().toISOString(),
        query: query
      });

      const result = {
        data: executionResult.rows,
        metadata: {
          executionTime,
          rowCount: executionResult.rows.length,
          cached: false,
          timestamp: new Date().toISOString()
        }
      };

      // Cache result if enabled
      if (report.metadata.cacheEnabled) {
        this.cache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
      }

      return result;

    } catch (error) {
      await this.logQueryPerformance({
        queryId: reportId,
        executionTime: Date.now() - startTime,
        rowCount: 0,
        cached: false,
        timestamp: new Date().toISOString(),
        query: report.query,
        errors: error.message
      });
      throw error;
    }
  }

  /**
   * Create dashboard
   */
  async createDashboard(config: Omit<DashboardConfig, 'id'>): Promise<string> {
    const dashboardId = this.generateId();
    const now = new Date().toISOString();

    const query = `
      INSERT INTO dashboards (
        id, name, description, layout, filters, data_source_id,
        permissions, is_public, refresh_interval, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id
    `;

    const values = [
      dashboardId,
      config.name,
      config.description,
      JSON.stringify(config.layout),
      JSON.stringify(config.filters),
      config.dataSourceId,
      JSON.stringify(config.permissions),
      config.isPublic,
      config.refreshInterval,
      now,
      now
    ];

    await this.db.query(query, values);

    this.emit('dashboard:created', { dashboardId, config });
    return dashboardId;
  }

  /**
   * Schedule report for automated delivery
   */
  async scheduleReport(reportId: string, schedule: ReportSchedule): Promise<void> {
    const report = await this.getReport(reportId);
    if (!report) throw new Error('Report not found');

    // Update report with schedule
    await this.updateReport(reportId, { schedule });

    // Set up scheduled job
    await this.setupScheduledJob(reportId, schedule);
  }

  /**
   * Share report with users/teams
   */
  async shareReport(reportId: string, shareConfig: {
    users?: string[];
    teams?: string[];
    permissions: ReportPermissions;
    notifyUsers?: boolean;
  }): Promise<void> {
    const query = `
      INSERT INTO report_shares (report_id, shared_with_users, shared_with_teams, permissions, created_at)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (report_id) 
      DO UPDATE SET 
        shared_with_users = $2, 
        shared_with_teams = $3, 
        permissions = $4,
        updated_at = $5
    `;

    const values = [
      reportId,
      JSON.stringify(shareConfig.users || []),
      JSON.stringify(shareConfig.teams || []),
      JSON.stringify(shareConfig.permissions),
      new Date().toISOString()
    ];

    await this.db.query(query, values);

    // Send notifications if requested
    if (shareConfig.notifyUsers && shareConfig.users) {
      await this.notifyUsersOfReportShare(shareConfig.users, reportId);
    }
  }

  /**
   * Get report performance metrics
   */
  async getReportPerformance(reportId: string, timeRange?: { start: string; end: string }): Promise<{
    executionTimes: number[];
    averageExecutionTime: number;
    totalExecutions: number;
    errorRate: number;
    cachedPercentage: number;
    popularVisualizations: string[];
  }> {
    let query = `
      SELECT execution_time, row_count, cached, has_errors, query_text, timestamp
      FROM query_performance_log
      WHERE query_id = $1
    `;
    
    const params: any[] = [reportId];
    
    if (timeRange) {
      query += ' AND timestamp BETWEEN $2 AND $3';
      params.push(timeRange.start, timeRange.end);
    }

    const result = await this.db.query(query, params);
    const executions = result.rows;

    const executionTimes = executions.map(e => e.execution_time);
    const errors = executions.filter(e => e.has_errors);
    const cached = executions.filter(e => e.cached);

    // Get popular visualizations from execution logs
    const vizQuery = `
      SELECT visualization_type, COUNT(*) as usage_count
      FROM report_executions
      WHERE report_id = $1 ${timeRange ? 'AND executed_at BETWEEN $2 AND $3' : ''}
      GROUP BY visualization_type
      ORDER BY usage_count DESC
      LIMIT 5
    `;
    
    const vizParams = [reportId];
    if (timeRange) vizParams.push(timeRange.start, timeRange.end);
    
    const vizResult = await this.db.query(vizQuery, vizParams);

    return {
      executionTimes,
      averageExecutionTime: executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length || 0,
      totalExecutions: executions.length,
      errorRate: (errors.length / executions.length) * 100 || 0,
      cachedPercentage: (cached.length / executions.length) * 100 || 0,
      popularVisualizations: vizResult.rows.map(v => v.visualization_type)
    };
  }

  /**
   * Create data source connection
   */
  async createDataSource(config: Omit<DataSourceConfig, 'id'>): Promise<string> {
    const dataSourceId = this.generateId();
    const now = new Date().toISOString();

    const query = `
      INSERT INTO data_sources (
        id, name, type, connection_config, is_active, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `;

    const values = [
      dataSourceId,
      config.name,
      config.type,
      JSON.stringify(config.connection),
      config.isActive,
      now,
      now
    ];

    await this.db.query(query, values);
    return dataSourceId;
  }

  /**
   * Test data source connection
   */
  async testDataSourceConnection(dataSourceId: string): Promise<{
    success: boolean;
    error?: string;
    responseTime?: number;
  }> {
    const dataSource = await this.getDataSource(dataSourceId);
    if (!dataSource) {
      return { success: false, error: 'Data source not found' };
    }

    const startTime = Date.now();
    
    try {
      const connection = await this.createDataSourceConnection(dataSource);
      await connection.query('SELECT 1');
      connection.end();
      
      return {
        success: true,
        responseTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        responseTime: Date.now() - startTime
      };
    }
  }

  /**
   * Get executive dashboard data
   */
  async getExecutiveDashboard(filters?: Record<string, any>): Promise<{
    kpis: KPI[];
    trends: TrendData[];
    alerts: Alert[];
    summary: DashboardSummary;
  }> {
    const query = `
      SELECT 
        metric_name,
        metric_value,
        metric_type,
        trend_direction,
        target_value,
        threshold_warning,
        threshold_critical,
        last_updated
      FROM executive_metrics
      WHERE ${filters?.timeRange ? 'last_updated >= $1' : '1=1'}
      ORDER BY metric_name
    `;

    const params = filters?.timeRange ? [filters.timeRange.start] : [];
    const result = await this.db.query(query, params);

    const kpis: KPI[] = result.rows.map(row => ({
      name: row.metric_name,
      value: row.metric_value,
      type: row.metric_type,
      trend: row.trend_direction,
      target: row.target_value,
      status: this.calculateKPIStatus(row)
    }));

    // Get trend data
    const trendsQuery = `
      SELECT metric_name, date_trunc('day', timestamp) as date, 
             AVG(value) as value, metric_type
      FROM metric_trends
      WHERE ${filters?.timeRange ? 'timestamp >= $1' : '1=1'}
      GROUP BY metric_name, date_trunc('day', timestamp), metric_type
      ORDER BY metric_name, date
      LIMIT 100
    `;

    const trendsResult = await this.db.query(trendsQuery, params);

    const trends: TrendData[] = trendsResult.rows.map(row => ({
      metric: row.metric_name,
      date: row.date,
      value: parseFloat(row.value),
      type: row.metric_type
    }));

    // Get alerts
    const alertsQuery = `
      SELECT alert_type, message, severity, created_at, metric_name
      FROM executive_alerts
      WHERE ${filters?.timeRange ? 'created_at >= $1' : '1=1'}
      AND is_resolved = false
      ORDER BY created_at DESC
      LIMIT 10
    `;

    const alertsResult = await this.db.query(alertsQuery, params);
    const alerts: Alert[] = alertsResult.rows.map(row => ({
      type: row.alert_type,
      message: row.message,
      severity: row.severity,
      createdAt: row.created_at,
      metric: row.metric_name
    }));

    // Calculate summary
    const summary: DashboardSummary = {
      totalKPIs: kpis.length,
      alertsCount: alerts.length,
      criticalAlerts: alerts.filter(a => a.severity === 'critical').length,
      healthyKPIs: kpis.filter(k => k.status === 'healthy').length,
      lastUpdated: new Date().toISOString()
    };

    return { kpis, trends, alerts, summary };
  }

  /**
   * Private helper methods
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  private async createReportVersion(reportId: string, config: ReportConfig, changes: string[]): Promise<void> {
    const versionQuery = `
      INSERT INTO report_versions (report_id, version, config, changes, created_by, created_at)
      SELECT $1, COALESCE(MAX(version), 0) + 1, $3, $4, $5, $6
      FROM report_versions WHERE report_id = $1
    `;

    await this.db.query(versionQuery, [
      reportId,
      null, // version will be calculated
      JSON.stringify(config),
      JSON.stringify(changes),
      config.metadata.createdBy,
      new Date().toISOString()
    ]);
  }

  private buildParameterizedQuery(baseQuery: string, params: Record<string, any>, filters?: Record<string, any>): string {
    let query = baseQuery;
    
    // Apply base parameters
    Object.entries(params).forEach(([key, value]) => {
      const placeholder = new RegExp(`:${key}`, 'g');
      query = query.replace(placeholder, typeof value === 'string' ? `'${value}'` : value.toString());
    });

    // Apply filters
    if (filters) {
      const filterConditions = Object.entries(filters)
        .map(([field, value]) => `${field} = '${value}'`)
        .join(' AND ');
      
      if (filterConditions) {
        query += query.includes('WHERE') ? ` AND ${filterConditions}` : ` WHERE ${filterConditions}`;
      }
    }

    return query;
  }

  private async logQueryPerformance(perf: QueryPerformance): Promise<void> {
    const query = `
      INSERT INTO query_performance_log (
        query_id, execution_time, row_count, cached, has_errors, 
        query_text, timestamp, error_message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;

    await this.db.query(query, [
      perf.queryId,
      perf.executionTime,
      perf.rowCount,
      perf.cached,
      !!perf.errors,
      perf.query,
      perf.timestamp,
      perf.errors || null
    ]);
  }

  private async setupScheduledJob(reportId: string, schedule: ReportSchedule): Promise<void> {
    // Clear existing job
    if (this.scheduledJobs.has(reportId)) {
      clearTimeout(this.scheduledJobs.get(reportId)!);
    }

    // Calculate next execution time
    const nextExecution = this.calculateNextExecution(schedule);
    const delay = nextExecution.getTime() - Date.now();

    const timeout = setTimeout(async () => {
      try {
        await this.executeScheduledReport(reportId, schedule);
      } catch (error) {
        console.error(`Scheduled report ${reportId} failed:`, error);
      }
      
      // Schedule next execution
      this.setupScheduledJob(reportId, schedule);
    }, delay);

    this.scheduledJobs.set(reportId, timeout);
  }

  private calculateNextExecution(schedule: ReportSchedule): Date {
    const now = new Date();
    const [hours, minutes] = schedule.time.split(':').map(Number);
    
    let nextExecution = new Date(now);
    nextExecution.setHours(hours, minutes, 0, 0);

    switch (schedule.frequency) {
      case 'daily':
        if (nextExecution <= now) {
          nextExecution.setDate(nextExecution.getDate() + 1);
        }
        break;
      case 'weekly':
        if (nextExecution <= now) {
          nextExecution.setDate(nextExecution.getDate() + 7);
        }
        break;
      case 'monthly':
        if (nextExecution <= now) {
          nextExecution.setMonth(nextExecution.getMonth() + 1);
        }
        break;
      case 'quarterly':
        if (nextExecution <= now) {
          nextExecution.setMonth(nextExecution.getMonth() + 3);
        }
        break;
      case 'yearly':
        if (nextExecution <= now) {
          nextExecution.setFullYear(nextExecution.getFullYear() + 1);
        }
        break;
    }

    return nextExecution;
  }

  private async executeScheduledReport(reportId: string, schedule: ReportSchedule): Promise<void> {
    try {
      const reportData = await this.executeReport(reportId);
      const report = await this.getReport(reportId);

      // Generate report in specified format
      const reportContent = await this.generateReportContent(reportData, schedule.format);

      // Send email
      await this.sendReportEmail(schedule.emailRecipients, report!, reportContent, schedule.format);

      this.emit('report:delivered', { reportId, recipients: schedule.emailRecipients });
    } catch (error) {
      this.emit('report:delivery_failed', { reportId, error: error.message });
      throw error;
    }
  }

  private async sendReportEmail(recipients: string[], report: ReportConfig, content: string, format: string): Promise<void> {
    const attachments = [{
      filename: `${report.name}.${format}`,
      content: content,
      contentType: this.getContentType(format)
    }];

    await this.emailTransporter.sendMail({
      from: process.env.REPORTS_FROM_EMAIL || 'reports@platform.com',
      to: recipients.join(', '),
      subject: `Scheduled Report: ${report.name}`,
      html: `
        <h2>${report.name}</h2>
        <p>${report.description || ''}</p>
        <p>Generated on: ${new Date().toLocaleString()}</p>
        <p>Please find the attached report.</p>
      `,
      attachments
    });
  }

  private async generateReportContent(data: any, format: string): Promise<string> {
    switch (format) {
      case 'csv':
        return this.convertToCSV(data.data);
      case 'json':
        return JSON.stringify(data, null, 2);
      case 'pdf':
        return await this.generatePDF(data);
      case 'excel':
        return await this.generateExcel(data);
      default:
        return JSON.stringify(data);
    }
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header] || '').join(','))
    ];
    
    return csvRows.join('\n');
  }

  private async generatePDF(data: any): Promise<string> {
    // Implement PDF generation using a library like puppeteer or pdfkit
    // This is a simplified placeholder
    return JSON.stringify(data);
  }

  private async generateExcel(data: any): Promise<string> {
    // Implement Excel generation using a library like exceljs
    // This is a simplified placeholder
    return JSON.stringify(data);
  }

  private getContentType(format: string): string {
    const contentTypes = {
      'csv': 'text/csv',
      'json': 'application/json',
      'pdf': 'application/pdf',
      'excel': 'application/vnd.ms-excel'
    };
    return contentTypes[format] || 'application/octet-stream';
  }

  private async notifyUsersOfReportShare(userIds: string[], reportId: string): Promise<void> {
    // Get user emails
    const query = 'SELECT email, first_name FROM users WHERE id = ANY($1)';
    const result = await this.db.query(query, [userIds]);
    
    const users = result.rows;
    const report = await this.getReport(reportId);

    if (!report) return;

    // Send notification emails
    for (const user of users) {
      await this.emailTransporter.sendMail({
        from: process.env.NOTIFICATIONS_FROM_EMAIL || 'notifications@platform.com',
        to: user.email,
        subject: `Report Shared: ${report.name}`,
        html: `
          <h2>Report Shared With You</h2>
          <p>Hi ${user.first_name || 'there'},</p>
          <p>A report has been shared with you:</p>
          <ul>
            <li><strong>Report:</strong> ${report.name}</li>
            <li><strong>Description:</strong> ${report.description || 'No description'}</li>
            <li><strong>Shared by:</strong> ${report.metadata.createdBy}</li>
          </ul>
          <p>You can access this report in your dashboard.</p>
        `
      });
    }
  }

  private async getDataSource(dataSourceId: string): Promise<DataSourceConfig> {
    const query = 'SELECT * FROM data_sources WHERE id = $1';
    const result = await this.db.query(query, [dataSourceId]);
    
    if (result.rows.length === 0) {
      throw new Error('Data source not found');
    }

    const ds = result.rows[0];
    return {
      id: ds.id,
      name: ds.name,
      type: ds.type,
      connection: ds.connection_config,
      isActive: ds.is_active,
      lastSync: ds.last_sync,
      schema: ds.schema
    };
  }

  private async createDataSourceConnection(dataSource: DataSourceConfig): Promise<any> {
    const { Pool } = require('pg');
    
    switch (dataSource.type) {
      case 'postgresql':
        return new Pool({
          host: dataSource.connection.host,
          port: dataSource.connection.port || 5432,
          database: dataSource.connection.database,
          user: dataSource.connection.username,
          password: dataSource.connection.password,
          ssl: dataSource.connection.ssl
        });
      
      default:
        throw new Error(`Unsupported data source type: ${dataSource.type}`);
    }
  }

  private calculateKPIStatus(row: any): 'healthy' | 'warning' | 'critical' {
    if (row.metric_value >= row.threshold_critical) return 'critical';
    if (row.metric_value >= row.threshold_warning) return 'warning';
    return 'healthy';
  }

  private initializeCache(): void {
    // Clean up expired cache entries every 5 minutes
    setInterval(() => {
      const now = Date.now();
      for (const [key, value] of this.cache.entries()) {
        if (value.timestamp && now - value.timestamp > 3600000) { // 1 hour expiry
          this.cache.delete(key);
        }
      }
    }, 300000);
  }
}

// Supporting classes
class QueryOptimizer {
  async executeWithMonitoring(query: string, dataSource: DataSourceConfig): Promise<QueryResult> {
    // Implement query optimization logic
    const optimizedQuery = this.optimizeQuery(query);
    
    // Execute with connection pooling and monitoring
    const startTime = Date.now();
    const connection = await this.createConnection(dataSource);
    
    try {
      const result = await connection.query(optimizedQuery);
      const executionTime = Date.now() - startTime;
      
      // Log optimization suggestions if query took too long
      if (executionTime > 5000) {
        console.warn(`Slow query detected: ${executionTime}ms`);
      }
      
      return result;
    } finally {
      connection.end();
    }
  }

  private optimizeQuery(query: string): string {
    // Basic query optimization
    let optimized = query;
    
    // Add EXPLAIN ANALYZE for performance analysis
    if (!optimized.toLowerCase().includes('explain')) {
      // Note: In production, you'd analyze the query and add appropriate indexes
      // This is a simplified example
    }
    
    return optimized;
  }

  private async createConnection(dataSource: DataSourceConfig): Promise<any> {
    const { Pool } = require('pg');
    return new Pool({
      host: dataSource.connection.host,
      port: dataSource.connection.port || 5432,
      database: dataSource.connection.database,
      user: dataSource.connection.username,
      password: dataSource.connection.password,
      ssl: dataSource.connection.ssl
    });
  }
}

// Type definitions for return types
interface KPI {
  name: string;
  value: number;
  type: 'revenue' | 'conversion' | 'growth' | 'performance';
  trend: 'up' | 'down' | 'stable';
  target: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface TrendData {
  metric: string;
  date: string;
  value: number;
  type: string;
}

interface Alert {
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  createdAt: string;
  metric: string;
}

interface DashboardSummary {
  totalKPIs: number;
  alertsCount: number;
  criticalAlerts: number;
  healthyKPIs: number;
  lastUpdated: string;
}

export default ReportingService;