import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';

// Types for analytics system
export interface AnalyticsConfiguration {
  id?: number;
  name: string;
  description?: string;
  config_data: Record<string, any>;
  is_active?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ReportDefinition {
  id?: number;
  name: string;
  description?: string;
  query_sql: string;
  report_type: 'dashboard' | 'custom' | 'template';
  config_data: Record<string, any>;
  parameters?: Record<string, any>;
  is_scheduled?: boolean;
  schedule_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ReportExecution {
  id?: number;
  report_id: number;
  execution_status: 'pending' | 'running' | 'completed' | 'failed';
  execution_params?: Record<string, any>;
  result_data?: any;
  error_message?: string;
  execution_time_ms?: number;
  created_at?: Date;
  completed_at?: Date;
}

export interface DashboardTemplate {
  id?: number;
  name: string;
  description?: string;
  category?: string;
  template_data: Record<string, any>;
  preview_image_url?: string;
  is_public?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface CalculationField {
  id?: number;
  name: string;
  formula: string;
  field_type: 'numeric' | 'percentage' | 'currency' | 'date' | 'text';
  input_fields: string[];
  output_format?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export interface ChartConfig {
  type: 'line' | 'bar' | 'pie' | 'scatter' | 'heatmap' | 'geographic';
  title?: string;
  x_axis?: string;
  y_axis?: string;
  data_source?: string;
  aggregation?: 'sum' | 'avg' | 'count' | 'min' | 'max';
  filters?: Record<string, any>;
  colors?: string[];
  theme?: Record<string, any>;
}

export interface WidgetConfig {
  id: string;
  type: 'kpi' | 'chart' | 'table' | 'text' | 'image';
  position: { x: number; y: number; w: number; h: number };
  config: Record<string, any>;
  data_binding?: Record<string, any>;
  interactions?: Record<string, any>;
}

export interface DashboardLayout {
  id?: number;
  dashboard_id?: number;
  layout_data: Record<string, any>;
  widget_config: Record<string, any>;
  filters_config?: Record<string, any>;
  theme_config?: Record<string, any>;
  is_template?: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface SQLBuilder {
  select: string[];
  from: string;
  joins?: string[];
  where?: string[];
  group_by?: string[];
  order_by?: string[];
  limit?: number;
}

export interface RealtimeSubscription {
  id?: number;
  dashboard_id?: number;
  report_id?: number;
  subscription_type: 'dashboard' | 'report' | 'data';
  refresh_interval?: number;
  is_active?: boolean;
  connection_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export interface ExportConfig {
  id?: number;
  name: string;
  export_format: 'pdf' | 'excel' | 'csv' | 'image';
  template_config?: Record<string, any>;
  branding_config?: Record<string, any>;
  created_by?: number;
  created_at?: Date;
}

export class AnalyticsService {
  private pool: Pool;
  private eventEmitter: EventEmitter;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'analytics_db',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production'
    });
    this.eventEmitter = new EventEmitter();
  }

  // Configuration Management
  async createConfiguration(config: AnalyticsConfiguration): Promise<AnalyticsConfiguration> {
    const query = `
      INSERT INTO analytics_configurations (name, description, config_data, created_by)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const values = [
      config.name,
      config.description || null,
      config.config_data,
      config.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create analytics configuration: ${error.message}`);
    }
  }

  async getConfigurations(userId?: number): Promise<AnalyticsConfiguration[]> {
    let query = 'SELECT * FROM analytics_configurations WHERE is_active = true';
    const values: any[] = [];

    if (userId) {
      query += ' AND created_by = $1';
      values.push(userId);
    }

    query += ' ORDER BY updated_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch analytics configurations: ${error.message}`);
    }
  }

  async updateConfiguration(id: number, updates: Partial<AnalyticsConfiguration>): Promise<AnalyticsConfiguration> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);

    const query = `
      UPDATE analytics_configurations 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, values);
      if (result.rows.length === 0) {
        throw new Error('Configuration not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update analytics configuration: ${error.message}`);
    }
  }

  // Report Definitions
  async createReport(report: ReportDefinition): Promise<ReportDefinition> {
    const query = `
      INSERT INTO report_definitions (name, description, query_sql, report_type, config_data, parameters, is_scheduled, schedule_config, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      report.name,
      report.description || null,
      report.query_sql,
      report.report_type,
      report.config_data,
      report.parameters || {},
      report.is_scheduled || false,
      report.schedule_config || {},
      report.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create report definition: ${error.message}`);
    }
  }

  async getReport(id: number): Promise<ReportDefinition> {
    const query = 'SELECT * FROM report_definitions WHERE id = $1';
    
    try {
      const result = await this.pool.query(query, [id]);
      if (result.rows.length === 0) {
        throw new Error('Report not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to fetch report: ${error.message}`);
    }
  }

  async getReports(userId?: number, type?: string): Promise<ReportDefinition[]> {
    let query = 'SELECT * FROM report_definitions WHERE 1=1';
    const values: any[] = [];

    if (type) {
      query += ` AND report_type = $${values.length + 1}`;
      values.push(type);
    }

    if (userId) {
      query += ` AND created_by = $${values.length + 1}`;
      values.push(userId);
    }

    query += ' ORDER BY updated_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch reports: ${error.message}`);
    }
  }

  // Report Execution
  async executeReport(reportId: number, params?: Record<string, any>): Promise<ReportExecution> {
    // Create execution record
    const executionQuery = `
      INSERT INTO report_executions (report_id, execution_status, execution_params)
      VALUES ($1, 'running', $2)
      RETURNING *
    `;

    try {
      const execution = await this.pool.query(executionQuery, [reportId, params || {}]);
      const executionId = execution.rows[0].id;

      // Get report definition
      const report = await this.getReport(reportId);
      
      // Execute the SQL query
      const startTime = Date.now();
      let queryText = report.query_sql;

      // Replace parameters in query
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          const regex = new RegExp(`:${key}`, 'g');
          queryText = queryText.replace(regex, typeof value === 'string' ? `'${value}'` : value.toString());
        });
      }

      const result = await this.pool.query(queryText);
      const executionTime = Date.now() - startTime;

      // Update execution with results
      const updateQuery = `
        UPDATE report_executions 
        SET execution_status = 'completed', result_data = $2, execution_time_ms = $3, completed_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `;

      await this.pool.query(updateQuery, [executionId, result.rows, executionTime]);

      return {
        id: executionId,
        report_id: reportId,
        execution_status: 'completed',
        execution_params: params,
        result_data: result.rows,
        execution_time_ms: executionTime,
        created_at: execution.rows[0].created_at,
        completed_at: new Date()
      };
    } catch (error) {
      // Update execution with error
      const updateQuery = `
        UPDATE report_executions 
        SET execution_status = 'failed', error_message = $2
        WHERE report_id = $1 AND execution_status = 'running'
        RETURNING *
      `;
      
      await this.pool.query(updateQuery, [reportId, error.message]);
      throw new Error(`Report execution failed: ${error.message}`);
    }
  }

  // SQL Builder
  buildSQLQuery(builder: SQLBuilder): string {
    let query = 'SELECT ';

    // Select fields
    if (builder.select && builder.select.length > 0) {
      query += builder.select.join(', ');
    } else {
      query += '*';
    }

    // From clause
    query += ` FROM ${builder.from}`;

    // Joins
    if (builder.joins && builder.joins.length > 0) {
      query += ' ' + builder.joins.join(' ');
    }

    // Where clause
    if (builder.where && builder.where.length > 0) {
      query += ' WHERE ' + builder.where.join(' AND ');
    }

    // Group by
    if (builder.group_by && builder.group_by.length > 0) {
      query += ' GROUP BY ' + builder.group_by.join(', ');
    }

    // Order by
    if (builder.order_by && builder.order_by.length > 0) {
      query += ' ORDER BY ' + builder.order_by.join(', ');
    }

    // Limit
    if (builder.limit) {
      query += ` LIMIT ${builder.limit}`;
    }

    return query;
  }

  // Dashboard Templates
  async getDashboardTemplates(category?: string, userId?: number): Promise<DashboardTemplate[]> {
    let query = 'SELECT * FROM dashboard_templates WHERE is_public = true OR created_by = $1';
    const values = [userId || 0];

    if (category) {
      query += ` AND category = $${values.length + 1}`;
      values.push(category);
    }

    query += ' ORDER BY created_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch dashboard templates: ${error.message}`);
    }
  }

  async createDashboardTemplate(template: DashboardTemplate): Promise<DashboardTemplate> {
    const query = `
      INSERT INTO dashboard_templates (name, description, category, template_data, preview_image_url, is_public, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      template.name,
      template.description || null,
      template.category || null,
      template.template_data,
      template.preview_image_url || null,
      template.is_public || false,
      template.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create dashboard template: ${error.message}`);
    }
  }

  // Calculation Fields
  async createCalculationField(field: CalculationField): Promise<CalculationField> {
    const query = `
      INSERT INTO calculation_fields (name, formula, field_type, input_fields, output_format, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      field.name,
      field.formula,
      field.field_type,
      field.input_fields,
      field.output_format || {},
      field.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create calculation field: ${error.message}`);
    }
  }

  async evaluateCalculation(formula: string, data: Record<string, any>): Promise<any> {
    // Simple formula evaluation - in production, use a proper expression parser
    let evaluatedFormula = formula;
    
    // Replace field references with actual values
    Object.entries(data).forEach(([field, value]) => {
      const regex = new RegExp(`\\b${field}\\b`, 'g');
      evaluatedFormula = evaluatedFormula.replace(regex, value.toString());
    });

    try {
      // Basic math evaluation - for production, use a secure expression evaluator
      return Function(`"use strict"; return (${evaluatedFormula})`)();
    } catch (error) {
      throw new Error(`Failed to evaluate formula: ${error.message}`);
    }
  }

  // Dashboard Layouts
  async saveDashboardLayout(layout: DashboardLayout): Promise<DashboardLayout> {
    let query: string;
    let values: any[];

    if (layout.id) {
      query = `
        UPDATE dashboard_layouts 
        SET layout_data = $1, widget_config = $2, filters_config = $3, theme_config = $4, updated_at = CURRENT_TIMESTAMP
        WHERE id = $5
        RETURNING *
      `;
      values = [
        layout.layout_data,
        layout.widget_config,
        layout.filters_config || {},
        layout.theme_config || {},
        layout.id
      ];
    } else {
      query = `
        INSERT INTO dashboard_layouts (dashboard_id, layout_data, widget_config, filters_config, theme_config, created_by)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;
      values = [
        layout.dashboard_id || null,
        layout.layout_data,
        layout.widget_config,
        layout.filters_config || {},
        layout.theme_config || {},
        layout.created_by
      ];
    }

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to save dashboard layout: ${error.message}`);
    }
  }

  async getDashboardLayout(dashboardId: number): Promise<DashboardLayout> {
    const query = 'SELECT * FROM dashboard_layouts WHERE dashboard_id = $1 ORDER BY updated_at DESC LIMIT 1';
    
    try {
      const result = await this.pool.query(query, [dashboardId]);
      if (result.rows.length === 0) {
        throw new Error('Dashboard layout not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to fetch dashboard layout: ${error.message}`);
    }
  }

  // Real-time Subscriptions
  async createRealtimeSubscription(subscription: RealtimeSubscription): Promise<RealtimeSubscription> {
    const query = `
      INSERT INTO realtime_subscriptions (dashboard_id, report_id, subscription_type, refresh_interval, connection_config, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      subscription.dashboard_id || null,
      subscription.report_id || null,
      subscription.subscription_type,
      subscription.refresh_interval || 30,
      subscription.connection_config || {},
      subscription.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create real-time subscription: ${error.message}`);
    }
  }

  async getActiveSubscriptions(dashboardId?: number, reportId?: number): Promise<RealtimeSubscription[]> {
    let query = 'SELECT * FROM realtime_subscriptions WHERE is_active = true';
    const values: any[] = [];

    if (dashboardId) {
      query += ` AND dashboard_id = $${values.length + 1}`;
      values.push(dashboardId);
    }

    if (reportId) {
      query += ` AND report_id = $${values.length + 1}`;
      values.push(reportId);
    }

    query += ' ORDER BY created_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch real-time subscriptions: ${error.message}`);
    }
  }

  // Export functionality
  async exportReport(reportId: number, format: 'pdf' | 'excel' | 'csv', config?: Record<string, any>): Promise<any> {
    // Get the latest execution results
    const query = `
      SELECT re.*, rd.name as report_name, rd.description as report_description
      FROM report_executions re
      JOIN report_definitions rd ON re.report_id = rd.id
      WHERE re.report_id = $1 AND re.execution_status = 'completed'
      ORDER BY re.created_at DESC
      LIMIT 1
    `;

    try {
      const result = await this.pool.query(query, [reportId]);
      if (result.rows.length === 0) {
        throw new Error('No completed execution found for this report');
      }

      const execution = result.rows[0];
      
      // Export based on format
      switch (format) {
        case 'csv':
          return this.exportToCSV(execution.result_data, config);
        case 'excel':
          return this.exportToExcel(execution.result_data, config);
        case 'pdf':
          return this.exportToPDF(execution, config);
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      throw new Error(`Export failed: ${error.message}`);
    }
  }

  private exportToCSV(data: any[], config?: Record<string, any>): Buffer {
    if (!data || data.length === 0) {
      throw new Error('No data to export');
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');

    return Buffer.from(csvContent, 'utf-8');
  }

  private async exportToExcel(data: any[], config?: Record<string, any>): Promise<Buffer> {
    // In a real implementation, you would use a library like exceljs
    // For now, return a mock buffer
    return Buffer.from('Excel export not implemented', 'utf-8');
  }

  private async exportToPDF(execution: any, config?: Record<string, any>): Promise<Buffer> {
    // In a real implementation, you would use a library like puppeteer or jsPDF
    // For now, return a mock buffer
    return Buffer.from('PDF export not implemented', 'utf-8');
  }

  // Event handling for real-time updates
  onExecutionComplete(callback: (execution: ReportExecution) => void) {
    this.eventEmitter.on('executionComplete', callback);
  }

  onRealTimeUpdate(callback: (data: any) => void) {
    this.eventEmitter.on('realTimeUpdate', callback);
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: Date; uptime: number }> {
    try {
      const result = await this.pool.query('SELECT NOW() as current_time, pg_postmaster_start_time() as start_time');
      const currentTime = new Date(result.rows[0].current_time);
      const startTime = new Date(result.rows[0].start_time);
      
      return {
        status: 'healthy',
        timestamp: currentTime,
        uptime: currentTime.getTime() - startTime.getTime()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        uptime: 0
      };
    }
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
  }

  // API-Specific Analytics Methods
  
  /**
   * Update API usage metrics
   */
  async updateApiUsage(developerAccountId: string): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    
    // Update daily analytics
    await this.updateDailyApiAnalytics(developerAccountId, today);
  }

  /**
   * Get API metrics for developer
   */
  async getDeveloperApiMetrics(
    developerAccountId: string, 
    timeframe: '1h' | '24h' | '7d' | '30d' | '90d' = '24h'
  ): Promise<{
    developerId: string;
    totalRequests: number;
    topEndpoints: Array<{
      endpoint: string;
      method: string;
      totalRequests: number;
      averageResponseTime: number;
      errorRate: number;
      lastUsed: Date;
    }>;
    errorBreakdown: Record<string, number>;
    usageByHour: number[];
    usageByDay: number[];
  }> {
    // Calculate timeframe dates
    const now = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '1h':
        startDate.setHours(now.getHours() - 1);
        break;
      case '24h':
        startDate.setDate(now.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
    }

    try {
      // Get overall metrics
      const metricsQuery = `
        SELECT 
          COUNT(*) as total_requests,
          AVG(response_time_ms) as avg_response_time,
          SUM(CASE WHEN status_code < 400 THEN 1 ELSE 0 END) as successful_requests,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as failed_requests,
          COUNT(DISTINCT path) as unique_endpoints
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
      `;
      
      const metricsResult = await this.pool.query(metricsQuery, [developerAccountId, startDate]);
      const metrics = metricsResult.rows[0];

      // Get top endpoints
      const endpointsQuery = `
        SELECT 
          method,
          path,
          COUNT(*) as total_requests,
          AVG(response_time_ms) as average_response_time,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate,
          MAX(timestamp) as last_used
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        GROUP BY method, path
        ORDER BY total_requests DESC
        LIMIT 10
      `;
      
      const endpointsResult = await this.pool.query(endpointsQuery, [developerAccountId, startDate]);

      // Get error breakdown
      const errorQuery = `
        SELECT 
          status_code,
          COUNT(*) as count
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        AND status_code >= 400
        GROUP BY status_code
        ORDER BY count DESC
      `;
      
      const errorResult = await this.pool.query(errorQuery, [developerAccountId, startDate]);
      const errorBreakdown: Record<string, number> = {};
      errorResult.rows.forEach(row => {
        errorBreakdown[row.status_code] = parseInt(row.count);
      });

      // Get hourly usage (for 24h timeframe)
      const usageByHour = new Array(24).fill(0);
      if (timeframe === '24h') {
        const hourQuery = `
          SELECT 
            EXTRACT(hour FROM timestamp) as hour,
            COUNT(*) as count
          FROM api_access_logs 
          WHERE developer_account_id = $1 
          AND timestamp >= $2
          GROUP BY EXTRACT(hour FROM timestamp)
          ORDER BY hour
        `;
        
        const hourResult = await this.pool.query(hourQuery, [developerAccountId, startDate]);
        hourResult.rows.forEach(row => {
          usageByHour[parseInt(row.hour)] = parseInt(row.count);
        });
      }

      // Get daily usage (for longer timeframes)
      const usageByDay = new Array(timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90).fill(0);
      if (timeframe !== '1h') {
        const dayQuery = `
          SELECT 
            DATE(timestamp) as date,
            COUNT(*) as count
          FROM api_access_logs 
          WHERE developer_account_id = $1 
          AND timestamp >= $2
          GROUP BY DATE(timestamp)
          ORDER BY date
        `;
        
        const dayResult = await this.pool.query(dayQuery, [developerAccountId, startDate]);
        dayResult.rows.forEach((row, index) => {
          if (index < usageByDay.length) {
            usageByDay[index] = parseInt(row.count);
          }
        });
      }

      return {
        developerId: developerAccountId,
        totalRequests: parseInt(metrics.total_requests) || 0,
        topEndpoints: endpointsResult.rows.map(row => ({
          endpoint: row.path,
          method: row.method,
          totalRequests: parseInt(row.total_requests),
          averageResponseTime: parseFloat(row.average_response_time) || 0,
          errorRate: parseFloat(row.error_rate) || 0,
          lastUsed: new Date(row.last_used)
        })),
        errorBreakdown,
        usageByHour,
        usageByDay
      };
    } catch (error) {
      console.error('Error fetching API metrics:', error);
      throw error;
    }
  }

  /**
   * Get overall API health metrics
   */
  async getApiHealthMetrics(timeframe: '1h' | '24h' | '7d' = '24h'): Promise<{
    totalRequests: number;
    errorRate: number;
    averageResponseTime: number;
    topEndpoints: Array<{
      endpoint: string;
      method: string;
      totalRequests: number;
      averageResponseTime: number;
      errorRate: number;
      lastUsed: Date;
    }>;
    developerBreakdown: Array<{
      developerId: string;
      requests: number;
      errorRate: number;
    }>;
  }> {
    const now = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '1h':
        startDate.setHours(now.getHours() - 1);
        break;
      case '24h':
        startDate.setDate(now.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
    }

    try {
      // Get overall health metrics
      const healthQuery = `
        SELECT 
          COUNT(*) as total_requests,
          AVG(response_time_ms) as avg_response_time,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate
        FROM api_access_logs 
        WHERE timestamp >= $1
      `;
      
      const healthResult = await this.pool.query(healthQuery, [startDate]);
      const health = healthResult.rows[0];

      // Get top endpoints
      const endpointsQuery = `
        SELECT 
          method,
          path,
          COUNT(*) as total_requests,
          AVG(response_time_ms) as average_response_time,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate,
          MAX(timestamp) as last_used
        FROM api_access_logs 
        WHERE timestamp >= $1
        GROUP BY method, path
        ORDER BY total_requests DESC
        LIMIT 10
      `;
      
      const endpointsResult = await this.pool.query(endpointsQuery, [startDate]);

      // Get developer breakdown
      const developerQuery = `
        SELECT 
          developer_account_id,
          COUNT(*) as requests,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate
        FROM api_access_logs 
        WHERE timestamp >= $1
        GROUP BY developer_account_id
        ORDER BY requests DESC
        LIMIT 20
      `;
      
      const developerResult = await this.pool.query(developerQuery, [startDate]);

      return {
        totalRequests: parseInt(health.total_requests) || 0,
        errorRate: parseFloat(health.error_rate) || 0,
        averageResponseTime: parseFloat(health.avg_response_time) || 0,
        topEndpoints: endpointsResult.rows.map(row => ({
          endpoint: row.path,
          method: row.method,
          totalRequests: parseInt(row.total_requests),
          averageResponseTime: parseFloat(row.average_response_time) || 0,
          errorRate: parseFloat(row.error_rate) || 0,
          lastUsed: new Date(row.last_used)
        })),
        developerBreakdown: developerResult.rows.map(row => ({
          developerId: row.developer_account_id,
          requests: parseInt(row.requests),
          errorRate: parseFloat(row.error_rate) || 0
        }))
      };
    } catch (error) {
      console.error('Error fetching API health metrics:', error);
      throw error;
    }
  }

  /**
   * Generate usage report
   */
  async generateUsageReport(
    developerAccountId: string,
    startDate: Date,
    endDate: Date
  ): Promise<{
    period: string;
    totalRequests: number;
    totalBytes: number;
    averageResponseTime: number;
    dailyBreakdown: Array<{
      date: string;
      requests: number;
      bytes: number;
      averageResponseTime: number;
    }>;
    endpointBreakdown: Array<{
      endpoint: string;
      method: string;
      totalRequests: number;
      averageResponseTime: number;
      errorRate: number;
      lastUsed: Date;
    }>;
    errorAnalysis: Array<{
      statusCode: number;
      count: number;
      percentage: number;
    }>;
  }> {
    try {
      // Get overall metrics
      const overviewQuery = `
        SELECT 
          COUNT(*) as total_requests,
          SUM(response_size_bytes) as total_bytes,
          AVG(response_time_ms) as average_response_time
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        AND timestamp <= $3
      `;
      
      const overviewResult = await this.pool.query(overviewQuery, [developerAccountId, startDate, endDate]);
      const overview = overviewResult.rows[0];

      // Get daily breakdown
      const dailyQuery = `
        SELECT 
          DATE(timestamp) as date,
          COUNT(*) as requests,
          SUM(response_size_bytes) as bytes,
          AVG(response_time_ms) as average_response_time
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        AND timestamp <= $3
        GROUP BY DATE(timestamp)
        ORDER BY date
      `;
      
      const dailyResult = await this.pool.query(dailyQuery, [developerAccountId, startDate, endDate]);

      // Get endpoint breakdown
      const endpointQuery = `
        SELECT 
          method,
          path,
          COUNT(*) as total_requests,
          AVG(response_time_ms) as average_response_time,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate,
          MAX(timestamp) as last_used
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        AND timestamp <= $3
        GROUP BY method, path
        ORDER BY total_requests DESC
      `;
      
      const endpointResult = await this.pool.query(endpointQuery, [developerAccountId, startDate, endDate]);

      // Get error analysis
      const errorQuery = `
        SELECT 
          status_code,
          COUNT(*) as count,
          COUNT(*) * 100.0 / (SELECT COUNT(*) FROM api_access_logs WHERE developer_account_id = $1 AND timestamp >= $2 AND timestamp <= $3) as percentage
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND timestamp >= $2
        AND timestamp <= $3
        AND status_code >= 400
        GROUP BY status_code
        ORDER BY count DESC
      `;
      
      const errorResult = await this.pool.query(errorQuery, [developerAccountId, startDate, endDate]);

      return {
        period: `${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
        totalRequests: parseInt(overview.total_requests) || 0,
        totalBytes: parseInt(overview.total_bytes) || 0,
        averageResponseTime: parseFloat(overview.average_response_time) || 0,
        dailyBreakdown: dailyResult.rows.map(row => ({
          date: row.date,
          requests: parseInt(row.requests),
          bytes: parseInt(row.bytes) || 0,
          averageResponseTime: parseFloat(row.average_response_time) || 0
        })),
        endpointBreakdown: endpointResult.rows.map(row => ({
          endpoint: row.path,
          method: row.method,
          totalRequests: parseInt(row.total_requests),
          averageResponseTime: parseFloat(row.average_response_time) || 0,
          errorRate: parseFloat(row.error_rate) || 0,
          lastUsed: new Date(row.last_used)
        })),
        errorAnalysis: errorResult.rows.map(row => ({
          statusCode: parseInt(row.status_code),
          count: parseInt(row.count),
          percentage: parseFloat(row.percentage) || 0
        }))
      };
    } catch (error) {
      console.error('Error generating usage report:', error);
      throw error;
    }
  }

  /**
   * Get real-time API metrics
   */
  async getRealTimeApiMetrics(): Promise<{
    activeConnections: number;
    requestsPerSecond: number;
    errorRate: number;
    averageResponseTime: number;
  }> {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000);

    try {
      // Get metrics from last minute
      const realtimeQuery = `
        SELECT 
          COUNT(*) as total_requests,
          COUNT(DISTINCT api_key_id) as active_connections,
          AVG(response_time_ms) as avg_response_time,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as error_rate
        FROM api_access_logs 
        WHERE timestamp >= $1
      `;
      
      const result = await this.pool.query(realtimeQuery, [oneMinuteAgo]);
      const metrics = result.rows[0];

      return {
        activeConnections: parseInt(metrics.active_connections) || 0,
        requestsPerSecond: (parseInt(metrics.total_requests) || 0) / 60,
        errorRate: parseFloat(metrics.error_rate) || 0,
        averageResponseTime: parseFloat(metrics.avg_response_time) || 0
      };
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      // Return default values on error
      return {
        activeConnections: 0,
        requestsPerSecond: 0,
        errorRate: 0,
        averageResponseTime: 0
      };
    }
  }

  /**
   * Update daily API analytics
   */
  private async updateDailyApiAnalytics(developerAccountId: string, date: string): Promise<void> {
    try {
      const updateQuery = `
        INSERT INTO api_analytics (developer_account_id, date, total_requests, successful_requests, failed_requests, average_response_time, unique_endpoints_accessed, bandwidth_used_mb)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (developer_account_id, date) 
        DO UPDATE SET 
          total_requests = EXCLUDED.total_requests,
          successful_requests = EXCLUDED.successful_requests,
          failed_requests = EXCLUDED.failed_requests,
          average_response_time = EXCLUDED.average_response_time,
          unique_endpoints_accessed = EXCLUDED.unique_endpoints_accessed,
          bandwidth_used_mb = EXCLUDED.bandwidth_used_mb
      `;

      // Calculate daily metrics
      const dailyQuery = `
        SELECT 
          COUNT(*) as total_requests,
          SUM(CASE WHEN status_code < 400 THEN 1 ELSE 0 END) as successful_requests,
          SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as failed_requests,
          AVG(response_time_ms) as average_response_time,
          COUNT(DISTINCT path) as unique_endpoints,
          SUM(response_size_bytes) / 1024.0 / 1024.0 as bandwidth_mb
        FROM api_access_logs 
        WHERE developer_account_id = $1 
        AND DATE(timestamp) = $2
      `;
      
      const dailyResult = await this.pool.query(dailyQuery, [developerAccountId, date]);
      const daily = dailyResult.rows[0];

      await this.pool.query(updateQuery, [
        developerAccountId,
        date,
        parseInt(daily.total_requests) || 0,
        parseInt(daily.successful_requests) || 0,
        parseInt(daily.failed_requests) || 0,
        parseFloat(daily.average_response_time) || 0,
        parseInt(daily.unique_endpoints) || 0,
        parseFloat(daily.bandwidth_mb) || 0
      ]);
    } catch (error) {
      console.error('Error updating daily API analytics:', error);
    }
  }
}