import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';
import { v4 as uuidv4 } from 'uuid';

// Business Analytics Types
export interface BusinessMetrics {
  id?: number;
  metric_name: string;
  metric_type: 'kpi' | 'revenue' | 'user' | 'product' | 'operational';
  current_value: number;
  previous_value: number;
  target_value?: number;
  unit: string;
  format: 'number' | 'currency' | 'percentage' | 'duration';
  calculated_at: Date;
  metadata?: Record<string, any>;
}

export interface KPIDefinition {
  id?: number;
  name: string;
  description?: string;
  category: 'financial' | 'operational' | 'customer' | 'growth';
  calculation_method: string;
  data_source: string;
  refresh_frequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'monthly';
  targets: {
    min?: number;
    target?: number;
    max?: number;
    comparison_period?: string;
  };
  is_active: boolean;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface RevenueMetrics {
  id?: number;
  date: Date;
  mrr: number; // Monthly Recurring Revenue
  arr: number; // Annual Recurring Revenue
  new_revenue: number;
  expansion_revenue: number;
  contraction_revenue: number;
  churned_revenue: number;
  net_revenue: number;
  gross_revenue: number;
  net_dollar_retention: number;
  customer_count: number;
  new_customers: number;
  churned_customers: number;
  average_revenue_per_user: number;
  average_revenue_per_account: number;
  calculated_at: Date;
}

export interface UserAnalytics {
  id?: number;
  date: Date;
  total_users: number;
  active_users: number;
  new_users: number;
  returning_users: number;
  churned_users: number;
  activation_rate: number;
  retention_rate: number;
  user_acquisition_cost: number;
  lifetime_value: number;
  engagement_score: number;
  feature_adoption_rate: Record<string, number>;
  usage_frequency: Record<string, number>;
  calculated_at: Date;
}

export interface CustomerCohort {
  id?: number;
  cohort_date: Date;
  cohort_size: number;
  period_number: number; // 0 = signup month, 1 = month after, etc.
  retained_users: number;
  retention_rate: number;
  revenue_generated: number;
  lifetime_value: number;
  churn_rate: number;
  calculated_at: Date;
}

export interface TrendAnalysis {
  id?: number;
  metric_name: string;
  current_trend: 'increasing' | 'decreasing' | 'stable';
  trend_strength: number; // 0-1, where 1 is very strong
  seasonality_detected: boolean;
  seasonal_pattern?: Record<string, number>;
  forecast_period: number; // days/weeks/months ahead
  forecast_values: Array<{
    period: Date;
    predicted_value: number;
    confidence_interval: {
      lower: number;
      upper: number;
    };
  }>;
  anomalies_detected: Array<{
    period: Date;
    actual_value: number;
    expected_value: number;
    deviation_percentage: number;
  }>;
  calculated_at: Date;
}

export interface InsightGeneration {
  id?: number;
  insight_type: 'trend' | 'anomaly' | 'correlation' | 'recommendation' | 'alert';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact_score: number; // 0-100
  confidence_level: number; // 0-100
  actionable_steps: string[];
  related_metrics: string[];
  data_sources: string[];
  generated_at: Date;
  expires_at?: Date;
  is_acknowledged: boolean;
  is_dismissed: boolean;
}

export interface CustomerSegmentation {
  id?: number;
  customer_id: string;
  segment_name: string;
  segment_criteria: Record<string, any>;
  segment_score: number;
  created_at: Date;
  updated_at: Date;
}

export interface GoalTracking {
  id?: number;
  goal_name: string;
  goal_type: 'metric_target' | 'growth_target' | 'efficiency_target';
  target_value: number;
  current_value: number;
  target_date: Date;
  progress_percentage: number;
  status: 'on_track' | 'at_risk' | 'behind' | 'achieved' | 'missed';
  milestones: Array<{
    name: string;
    target_date: Date;
    target_value: number;
    achieved: boolean;
    achieved_at?: Date;
  }>;
  created_by?: number;
  created_at: Date;
  updated_at: Date;
}

export class BusinessAnalyticsService {
  private pool: Pool;
  private eventEmitter: EventEmitter;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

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
    
    // Start background processing
    this.startBackgroundProcessing();
  }

  // KPI Management
  async createKPI(kpi: KPIDefinition): Promise<KPIDefinition> {
    const query = `
      INSERT INTO kpi_definitions (
        name, description, category, calculation_method, data_source, 
        refresh_frequency, targets, is_active, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      kpi.name,
      kpi.description || null,
      kpi.category,
      kpi.calculation_method,
      kpi.data_source,
      kpi.refresh_frequency,
      JSON.stringify(kpi.targets),
      kpi.is_active,
      kpi.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create KPI: ${error.message}`);
    }
  }

  async getKPIs(category?: string, isActive?: boolean): Promise<KPIDefinition[]> {
    let query = 'SELECT * FROM kpi_definitions WHERE 1=1';
    const values: any[] = [];

    if (category) {
      query += ` AND category = $${values.length + 1}`;
      values.push(category);
    }

    if (isActive !== undefined) {
      query += ` AND is_active = $${values.length + 1}`;
      values.push(isActive);
    }

    query += ' ORDER BY category, name';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch KPIs: ${error.message}`);
    }
  }

  async calculateKPI(kpiId: number, customParams?: Record<string, any>): Promise<BusinessMetrics> {
    try {
      // Get KPI definition
      const kpiQuery = 'SELECT * FROM kpi_definitions WHERE id = $1';
      const kpiResult = await this.pool.query(kpiQuery, [kpiId]);
      
      if (kpiResult.rows.length === 0) {
        throw new Error('KPI not found');
      }

      const kpi = kpiResult.rows[0];

      // Execute calculation
      let query = kpi.calculation_method;
      
      // Replace parameters
      if (customParams) {
        Object.entries(customParams).forEach(([key, value]) => {
          const regex = new RegExp(`:${key}`, 'g');
          query = query.replace(regex, typeof value === 'string' ? `'${value}'` : value.toString());
        });
      }

      const result = await this.pool.query(query);
      
      if (result.rows.length === 0) {
        throw new Error('No data returned from KPI calculation');
      }

      const data = result.rows[0];
      const currentValue = Object.values(data)[0] as number;

      // Get previous period value for comparison
      const previousQuery = `
        SELECT current_value 
        FROM business_metrics 
        WHERE metric_name = $1 
        AND calculated_at < $2
        ORDER BY calculated_at DESC 
        LIMIT 1
      `;
      
      const previousResult = await this.pool.query(previousQuery, [kpi.name, new Date()]);
      const previousValue = previousResult.rows.length > 0 ? previousResult.rows[0].current_value : 0;

      // Calculate target achievement
      const targetValue = kpi.targets.target || kpi.targets.max || 0;
      const targetAchieved = targetValue > 0 ? (currentValue / targetValue) * 100 : 0;

      // Store the metric
      const storeQuery = `
        INSERT INTO business_metrics (
          metric_name, metric_type, current_value, previous_value, 
          target_value, unit, format, metadata, calculated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const storeValues = [
        kpi.name,
        this.mapKPITypeToMetric(kpi.category),
        currentValue,
        previousValue,
        targetValue,
        this.determineUnit(kpi.category),
        this.determineFormat(kpi.category),
        JSON.stringify({
          kpi_id: kpiId,
          target_achievement: targetAchieved,
          ...customParams
        }),
        new Date()
      ];

      const storeResult = await this.pool.query(storeQuery, storeValues);

      // Emit event for real-time updates
      this.eventEmitter.emit('kpiUpdated', storeResult.rows[0]);

      return storeResult.rows[0];
    } catch (error) {
      throw new Error(`Failed to calculate KPI: ${error.message}`);
    }
  }

  // Revenue Analytics
  async updateRevenueMetrics(date: Date = new Date()): Promise<RevenueMetrics> {
    try {
      // Calculate MRR
      const mrrQuery = `
        SELECT 
          COALESCE(SUM(
            CASE 
              WHEN subscription_type = 'monthly' THEN monthly_price
              WHEN subscription_type = 'yearly' THEN monthly_price / 12
              ELSE 0
            END
          ), 0) as mrr
        FROM subscriptions 
        WHERE status = 'active'
      `;

      // Calculate ARR
      const arrQuery = `
        SELECT 
          COALESCE(SUM(
            CASE 
              WHEN subscription_type = 'monthly' THEN monthly_price * 12
              WHEN subscription_type = 'yearly' THEN monthly_price
              ELSE 0
            END
          ), 0) as arr
        FROM subscriptions 
        WHERE status = 'active'
      `;

      // Calculate new revenue
      const newRevenueQuery = `
        SELECT COALESCE(SUM(amount), 0) as new_revenue
        FROM transactions 
        WHERE transaction_type = 'new_subscription'
        AND DATE(created_at) = $1
      `;

      // Calculate customer metrics
      const customerMetricsQuery = `
        SELECT 
          COUNT(DISTINCT customer_id) as total_customers,
          COUNT(DISTINCT CASE WHEN created_at >= $1 THEN customer_id END) as new_customers
        FROM customers
      `;

      const [mrrResult, arrResult, newRevenueResult, customerMetricsResult] = await Promise.all([
        this.pool.query(mrrQuery),
        this.pool.query(arrQuery),
        this.pool.query(newRevenueQuery, [date]),
        this.pool.query(customerMetricsQuery, [date])
      ]);

      const mrr = parseFloat(mrrResult.rows[0].mrr) || 0;
      const arr = parseFloat(arrResult.rows[0].arr) || 0;
      const newRevenue = parseFloat(newRevenueResult.rows[0].new_revenue) || 0;
      const customerCount = parseInt(customerMetricsResult.rows[0].total_customers) || 0;
      const newCustomers = parseInt(customerMetricsResult.rows[0].new_customers) || 0;

      // Calculate derived metrics
      const expansionRevenue = 0; // Would need upgrade/downgrade tracking
      const contractionRevenue = 0; // Would need downgrade tracking
      const churnedRevenue = 0; // Would need churn tracking
      const netRevenue = newRevenue + expansionRevenue - contractionRevenue - churnedRevenue;
      const grossRevenue = newRevenue + expansionRevenue;
      const netDollarRetention = arr > 0 ? ((arr + expansionRevenue - churnedRevenue) / arr) * 100 : 100;
      const averageRevenuePerUser = customerCount > 0 ? mrr / customerCount : 0;
      const averageRevenuePerAccount = customerCount > 0 ? arr / customerCount : 0;

      // Store revenue metrics
      const storeQuery = `
        INSERT INTO revenue_metrics (
          date, mrr, arr, new_revenue, expansion_revenue, contraction_revenue,
          churned_revenue, net_revenue, gross_revenue, net_dollar_retention,
          customer_count, new_customers, average_revenue_per_user,
          average_revenue_per_account, calculated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *
      `;

      const values = [
        date, mrr, arr, newRevenue, expansionRevenue, contractionRevenue,
        churnedRevenue, netRevenue, grossRevenue, netDollarRetention,
        customerCount, newCustomers, averageRevenuePerUser,
        averageRevenuePerAccount, new Date()
      ];

      const result = await this.pool.query(storeQuery, values);

      this.eventEmitter.emit('revenueUpdated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update revenue metrics: ${error.message}`);
    }
  }

  async getRevenueAnalytics(
    startDate: Date,
    endDate: Date,
    granularity: 'daily' | 'weekly' | 'monthly' = 'daily'
  ): Promise<{
    revenue_evolution: Array<{
      date: Date;
      mrr: number;
      arr: number;
      new_revenue: number;
      net_revenue: number;
    }>;
    growth_rates: {
      mrr_growth_rate: number;
      arr_growth_rate: number;
      new_customer_growth_rate: number;
      net_revenue_growth_rate: number;
    };
    projections: Array<{
      period: string;
      projected_mrr: number;
      projected_arr: number;
      confidence_interval: { lower: number; upper: number };
    }>;
  }> {
    try {
      const groupByClause = granularity === 'monthly' 
        ? "DATE_TRUNC('month', date)" 
        : granularity === 'weekly' 
        ? "DATE_TRUNC('week', date)" 
        : "DATE(date)";

      const query = `
        SELECT 
          ${groupByClause} as period,
          AVG(mrr) as avg_mrr,
          AVG(arr) as avg_arr,
          SUM(new_revenue) as total_new_revenue,
          SUM(net_revenue) as total_net_revenue,
          SUM(new_customers) as total_new_customers
        FROM revenue_metrics 
        WHERE date >= $1 AND date <= $2
        GROUP BY ${groupByClause}
        ORDER BY period
      `;

      const result = await this.pool.query(query, [startDate, endDate]);
      
      // Calculate growth rates
      const revenue_evolution = result.rows.map(row => ({
        date: new Date(row.period),
        mrr: parseFloat(row.avg_mrr) || 0,
        arr: parseFloat(row.avg_arr) || 0,
        new_revenue: parseFloat(row.total_new_revenue) || 0,
        net_revenue: parseFloat(row.total_net_revenue) || 0
      }));

      // Simple growth rate calculation (comparing first and last periods)
      const firstPeriod = revenue_evolution[0];
      const lastPeriod = revenue_evolution[revenue_evolution.length - 1];
      
      const mrrGrowthRate = firstPeriod && lastPeriod && firstPeriod.mrr > 0 
        ? ((lastPeriod.mrr - firstPeriod.mrr) / firstPeriod.mrr) * 100 
        : 0;
      
      const arrGrowthRate = firstPeriod && lastPeriod && firstPeriod.arr > 0 
        ? ((lastPeriod.arr - firstPeriod.arr) / firstPeriod.arr) * 100 
        : 0;

      const newCustomerGrowthRate = 0; // Would need historical data
      const netRevenueGrowthRate = firstPeriod && lastPeriod && firstPeriod.net_revenue > 0 
        ? ((lastPeriod.net_revenue - firstPeriod.net_revenue) / firstPeriod.net_revenue) * 100 
        : 0;

      // Generate projections (simplified linear trend)
      const projections = this.generateRevenueProjections(revenue_evolution, 12); // Next 12 periods

      return {
        revenue_evolution,
        growth_rates: {
          mrr_growth_rate: mrrGrowthRate,
          arr_growth_rate: arrGrowthRate,
          new_customer_growth_rate: newCustomerGrowthRate,
          net_revenue_growth_rate: netRevenueGrowthRate
        },
        projections
      };
    } catch (error) {
      throw new Error(`Failed to get revenue analytics: ${error.message}`);
    }
  }

  // User Analytics
  async updateUserAnalytics(date: Date = new Date()): Promise<UserAnalytics> {
    try {
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));

      // Get user counts
      const totalUsersQuery = 'SELECT COUNT(*) as count FROM users WHERE created_at <= $1';
      const activeUsersQuery = `
        SELECT COUNT(DISTINCT user_id) as count 
        FROM user_activity_logs 
        WHERE timestamp >= $1 AND timestamp <= $2
      `;
      const newUsersQuery = `
        SELECT COUNT(*) as count 
        FROM users 
        WHERE created_at >= $1 AND created_at <= $2
      `;
      const returningUsersQuery = `
        SELECT COUNT(DISTINCT user_id) as count
        FROM users u
        JOIN user_activity_logs ual ON u.id = ual.user_id
        WHERE u.created_at < $1
        AND ual.timestamp >= $2 AND ual.timestamp <= $3
      `;
      const churnedUsersQuery = `
        SELECT COUNT(*) as count
        FROM users
        WHERE last_active < $1
        AND last_active >= $2
      `;

      const [totalUsersResult, activeUsersResult, newUsersResult, returningUsersResult, churnedUsersResult] = await Promise.all([
        this.pool.query(totalUsersQuery, [dayEnd]),
        this.pool.query(activeUsersQuery, [dayStart, dayEnd]),
        this.pool.query(newUsersQuery, [dayStart, dayEnd]),
        this.pool.query(returningUsersQuery, [dayStart, dayStart, dayEnd]),
        this.pool.query(churnedUsersQuery, [dayStart, new Date(dayStart.getTime() - 30 * 24 * 60 * 60 * 1000)])
      ]);

      const totalUsers = parseInt(totalUsersResult.rows[0].count) || 0;
      const activeUsers = parseInt(activeUsersResult.rows[0].count) || 0;
      const newUsers = parseInt(newUsersResult.rows[0].count) || 0;
      const returningUsers = parseInt(returningUsersResult.rows[0].count) || 0;
      const churnedUsers = parseInt(churnedUsersResult.rows[0].count) || 0;

      // Calculate rates
      const activationRate = newUsers > 0 ? (activeUsers / newUsers) * 100 : 0;
      const retentionRate = totalUsers > 0 ? ((totalUsers - churnedUsers) / totalUsers) * 100 : 0;

      // Get engagement metrics
      const engagementQuery = `
        SELECT 
          AVG(session_duration_minutes) as avg_session_duration,
          AVG(pages_per_session) as avg_pages_per_session,
          COUNT(DISTINCT feature_used) as unique_features_used
        FROM user_activity_logs
        WHERE timestamp >= $1 AND timestamp <= $2
      `;

      const engagementResult = await this.pool.query(engagementQuery, [dayStart, dayEnd]);
      const avgSessionDuration = parseFloat(engagementResult.rows[0].avg_session_duration) || 0;
      const avgPagesPerSession = parseFloat(engagementResult.rows[0].avg_pages_per_session) || 0;
      const engagementScore = Math.min(100, (avgSessionDuration * 0.3 + avgPagesPerSession * 0.7) * 10);

      // Calculate CLV (simplified)
      const clvQuery = `
        SELECT 
          AVG(total_revenue) as avg_customer_lifetime_value,
          AVG(months_active) as avg_lifetime_months
        FROM (
          SELECT 
            customer_id,
            SUM(amount) as total_revenue,
            EXTRACT(MONTH FROM (MAX(created_at) - MIN(created_at))) as months_active
          FROM transactions
          GROUP BY customer_id
        ) customer_metrics
      `;

      const clvResult = await this.pool.query(clvQuery);
      const lifetimeValue = parseFloat(clvResult.rows[0].avg_customer_lifetime_value) || 0;

      // Store user analytics
      const storeQuery = `
        INSERT INTO user_analytics (
          date, total_users, active_users, new_users, returning_users, churned_users,
          activation_rate, retention_rate, user_acquisition_cost, lifetime_value,
          engagement_score, feature_adoption_rate, usage_frequency, calculated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const values = [
        date, totalUsers, activeUsers, newUsers, returningUsers, churnedUsers,
        activationRate, retentionRate, 0, lifetimeValue, engagementScore,
        JSON.stringify({}), JSON.stringify({}), new Date()
      ];

      const result = await this.pool.query(storeQuery, values);

      this.eventEmitter.emit('userAnalyticsUpdated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update user analytics: ${error.message}`);
    }
  }

  // Cohort Analysis
  async generateCohortAnalysis(startDate: Date, endDate: Date): Promise<{
    cohorts: CustomerCohort[];
    retention_matrix: Array<{
      cohort_month: string;
      cohort_size: number;
      periods: Array<{
        period: number;
        retained: number;
        retention_rate: number;
        revenue: number;
      }>;
    }>;
  }> {
    try {
      // Get cohort data
      const cohortQuery = `
        WITH cohorts AS (
          SELECT 
            customer_id,
            DATE_TRUNC('month', MIN(created_at)) as cohort_date,
            COUNT(*) as transactions,
            SUM(amount) as total_revenue
          FROM transactions
          WHERE created_at >= $1 AND created_at <= $2
          GROUP BY customer_id, DATE_TRUNC('month', MIN(created_at))
        ),
        retention AS (
          SELECT 
            c.cohort_date,
            c.customer_id,
            c.cohort_date as cohort_month,
            DATE_TRUNC('month', t.created_at) as activity_month,
            EXTRACT(MONTH FROM age(DATE_TRUNC('month', t.created_at), c.cohort_date)) as period_number,
            SUM(t.amount) as revenue
          FROM cohorts c
          JOIN transactions t ON c.customer_id = t.customer_id
          GROUP BY c.cohort_date, c.customer_id, DATE_TRUNC('month', t.created_at)
        )
        SELECT 
          cohort_date,
          COUNT(DISTINCT customer_id) as cohort_size,
          period_number,
          COUNT(DISTINCT customer_id) as retained_users,
          SUM(revenue) as revenue_generated,
          AVG(CASE WHEN period_number = 0 THEN 1 ELSE 0 END) as period_0_rate
        FROM retention
        GROUP BY cohort_date, period_number
        ORDER BY cohort_date, period_number
      `;

      const result = await this.pool.query(cohortQuery, [startDate, endDate]);

      // Process cohort data
      const cohorts = result.rows.map(row => ({
        cohort_date: new Date(row.cohort_date),
        cohort_size: parseInt(row.cohort_size) || 0,
        period_number: parseInt(row.period_number) || 0,
        retained_users: parseInt(row.retained_users) || 0,
        retention_rate: row.period_0_rate > 0 ? (parseInt(row.retained_users) || 0) / (parseInt(row.cohort_size) || 1) * 100 : 0,
        revenue_generated: parseFloat(row.revenue_generated) || 0,
        lifetime_value: 0,
        churn_rate: 0,
        calculated_at: new Date()
      }));

      // Build retention matrix
      const cohortMap = new Map();
      result.rows.forEach(row => {
        const cohortMonth = new Date(row.cohort_date).toISOString().slice(0, 7);
        if (!cohortMap.has(cohortMonth)) {
          cohortMap.set(cohortMonth, {
            cohort_month: cohortMonth,
            cohort_size: parseInt(row.cohort_size) || 0,
            periods: []
          });
        }
        cohortMap.get(cohortMonth).periods.push({
          period: parseInt(row.period_number) || 0,
          retained: parseInt(row.retained_users) || 0,
          retention_rate: row.period_0_rate > 0 ? (parseInt(row.retained_users) || 0) / (parseInt(row.cohort_size) || 1) * 100 : 0,
          revenue: parseFloat(row.revenue_generated) || 0
        });
      });

      return {
        cohorts,
        retention_matrix: Array.from(cohortMap.values())
      };
    } catch (error) {
      throw new Error(`Failed to generate cohort analysis: ${error.message}`);
    }
  }

  // Trend Analysis and Forecasting
  async analyzeTrends(
    metricName: string,
    timeRange: '7d' | '30d' | '90d' | '1y' = '30d'
  ): Promise<TrendAnalysis> {
    try {
      const now = new Date();
      const startDate = new Date();
      
      switch (timeRange) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      // Get historical data
      const dataQuery = `
        SELECT 
          date_trunc('day', calculated_at) as period,
          AVG(current_value) as value
        FROM business_metrics 
        WHERE metric_name = $1 
        AND calculated_at >= $2
        GROUP BY date_trunc('day', calculated_at)
        ORDER BY period
      `;

      const result = await this.pool.query(dataQuery, [metricName, startDate]);
      const data = result.rows.map(row => ({
        period: new Date(row.period),
        value: parseFloat(row.value) || 0
      }));

      if (data.length < 2) {
        throw new Error('Insufficient data for trend analysis');
      }

      // Calculate trend
      const trend = this.calculateTrend(data);
      const seasonality = this.detectSeasonality(data);
      const anomalies = this.detectAnomalies(data);
      const forecast = this.generateForecast(data, 30); // 30 days ahead

      // Store trend analysis
      const storeQuery = `
        INSERT INTO trend_analysis (
          metric_name, current_trend, trend_strength, seasonality_detected,
          seasonal_pattern, forecast_period, forecast_values, anomalies_detected, calculated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const values = [
        metricName,
        trend.direction,
        trend.strength,
        seasonality.detected,
        seasonality.pattern ? JSON.stringify(seasonality.pattern) : null,
        30,
        JSON.stringify(forecast),
        JSON.stringify(anomalies),
        new Date()
      ];

      const storeResult = await this.pool.query(storeQuery, values);
      return storeResult.rows[0];
    } catch (error) {
      throw new Error(`Failed to analyze trends: ${error.message}`);
    }
  }

  // AI-Powered Insights
  async generateInsights(
    timeframe: '1d' | '7d' | '30d' = '7d'
  ): Promise<InsightGeneration[]> {
    const insights: InsightGeneration[] = [];

    try {
      const insightsToGenerate = [
        () => this.generateRevenueInsights(),
        () => this.generateUserInsights(),
        () => this.generateKPIInsights(),
        () => this.generateAnomalyInsights()
      ];

      for (const generateInsight of insightsToGenerate) {
        try {
          const newInsights = await generateInsight();
          insights.push(...newInsights);
        } catch (error) {
          console.error('Error generating insight:', error);
        }
      }

      // Store insights
      for (const insight of insights) {
        await this.storeInsight(insight);
      }

      // Emit event for real-time updates
      this.eventEmitter.emit('insightsGenerated', insights);

      return insights;
    } catch (error) {
      throw new Error(`Failed to generate insights: ${error.message}`);
    }
  }

  private async generateRevenueInsights(): Promise<InsightGeneration[]> {
    const insights: InsightGeneration[] = [];

    try {
      // Get recent revenue data
      const query = `
        SELECT date, mrr, new_revenue, net_revenue
        FROM revenue_metrics 
        WHERE date >= CURRENT_DATE - INTERVAL '30 days'
        ORDER BY date
      `;

      const result = await this.pool.query(query);
      const data = result.rows;

      if (data.length < 7) return insights;

      // Detect MRR decline
      const recentMRR = data.slice(-7);
      const mrrDecline = this.calculateDecline(recentMRR.map(d => d.mrr));

      if (mrrDecline.decline_rate > 10) {
        insights.push({
          insight_type: 'alert',
          title: 'MRR Decline Detected',
          description: `Monthly Recurring Revenue has declined by ${mrrDecline.decline_rate.toFixed(1)}% over the past week`,
          severity: 'high',
          impact_score: 85,
          confidence_level: 90,
          actionable_steps: [
            'Investigate recent customer churn',
            'Review support ticket volume',
            'Check for billing issues',
            'Analyze customer feedback'
          ],
          related_metrics: ['MRR', 'Churn Rate', 'Customer Support Tickets'],
          data_sources: ['revenue_metrics'],
          generated_at: new Date(),
          is_acknowledged: false,
          is_dismissed: false
        });
      }

      // Revenue growth opportunity
      const netRevenueGrowth = this.calculateGrowth(data.map(d => d.net_revenue));
      if (netRevenueGrowth.growth_rate < 5 && netRevenueGrowth.consistency > 0.8) {
        insights.push({
          insight_type: 'recommendation',
          title: 'Revenue Growth Opportunity',
          description: 'Consistent but slow revenue growth detected. Consider upselling strategies.',
          severity: 'medium',
          impact_score: 60,
          confidence_level: 75,
          actionable_steps: [
            'Implement tiered pricing strategy',
            'Launch referral program',
            'Introduce premium features',
            'Expand to new markets'
          ],
          related_metrics: ['Net Revenue', 'ARPU', 'Customer Acquisition'],
          data_sources: ['revenue_metrics'],
          generated_at: new Date(),
          is_acknowledged: false,
          is_dismissed: false
        });
      }
    } catch (error) {
      console.error('Error generating revenue insights:', error);
    }

    return insights;
  }

  private async generateUserInsights(): Promise<InsightGeneration[]> {
    const insights: InsightGeneration[] = [];

    try {
      const query = `
        SELECT date, active_users, retention_rate, new_users, churned_users
        FROM user_analytics 
        WHERE date >= CURRENT_DATE - INTERVAL '30 days'
        ORDER BY date
      `;

      const result = await this.pool.query(query);
      const data = result.rows;

      if (data.length < 7) return insights;

      // Detect retention decline
      const recentRetention = data.slice(-7);
      const retentionDecline = this.calculateDecline(recentRetention.map(d => d.retention_rate));

      if (retentionDecline.decline_rate > 5) {
        insights.push({
          insight_type: 'anomaly',
          title: 'User Retention Decline',
          description: `User retention has dropped by ${retentionDecline.decline_rate.toFixed(1)}% over the past week`,
          severity: 'high',
          impact_score: 80,
          confidence_level: 85,
          actionable_steps: [
            'Analyze user onboarding process',
            'Review product usage patterns',
            'Improve customer support response times',
            'Enhance user engagement features'
          ],
          related_metrics: ['User Retention', 'Churn Rate', 'User Engagement'],
          data_sources: ['user_analytics'],
          generated_at: new Date(),
          is_acknowledged: false,
          is_dismissed: false
        });
      }

      // Activation rate opportunity
      const avgActivationRate = data.reduce((sum, d) => sum + d.activation_rate, 0) / data.length;
      if (avgActivationRate < 60) {
        insights.push({
          insight_type: 'recommendation',
          title: 'Low User Activation Rate',
          description: `Average activation rate of ${avgActivationRate.toFixed(1)}% is below optimal range`,
          severity: 'medium',
          impact_score: 65,
          confidence_level: 80,
          actionable_steps: [
            'Improve onboarding flow',
            'Add interactive tutorials',
            'Implement progressive disclosure',
            'Personalize first-time user experience'
          ],
          related_metrics: ['Activation Rate', 'User Onboarding', 'Feature Adoption'],
          data_sources: ['user_analytics'],
          generated_at: new Date(),
          is_acknowledged: false,
          is_dismissed: false
        });
      }
    } catch (error) {
      console.error('Error generating user insights:', error);
    }

    return insights;
  }

  private async generateKPIInsights(): Promise<InsightGeneration[]> {
    const insights: InsightGeneration[] = [];

    try {
      const query = `
        SELECT 
          metric_name,
          current_value,
          target_value,
          previous_value,
          (current_value / target_value * 100) as target_achievement
        FROM business_metrics 
        WHERE calculated_at >= CURRENT_DATE - INTERVAL '7 days'
        AND target_value IS NOT NULL
        ORDER BY calculated_at DESC
        LIMIT 20
      `;

      const result = await this.pool.query(query);
      const data = result.rows;

      for (const kpi of data) {
        const achievement = kpi.target_achievement || 0;
        
        if (achievement > 120) {
          insights.push({
            insight_type: 'trend',
            title: `KPI Exceeds Target: ${kpi.metric_name}`,
            description: `${kpi.metric_name} has exceeded its target by ${(achievement - 100).toFixed(1)}%`,
            severity: 'low',
            impact_score: 40,
            confidence_level: 95,
            actionable_steps: [
              'Document successful strategies',
              'Set higher targets',
              'Share best practices with team',
              'Consider resource reallocation'
            ],
            related_metrics: [kpi.metric_name],
            data_sources: ['business_metrics'],
            generated_at: new Date(),
            is_acknowledged: false,
            is_dismissed: false
          });
        } else if (achievement < 80) {
          insights.push({
            insight_type: 'alert',
            title: `KPI Below Target: ${kpi.metric_name}`,
            description: `${kpi.metric_name} is ${(100 - achievement).toFixed(1)}% below target`,
            severity: 'medium',
            impact_score: 70,
            confidence_level: 90,
            actionable_steps: [
              'Analyze root causes',
              'Review KPI targets for realism',
              'Implement corrective actions',
              'Increase monitoring frequency'
            ],
            related_metrics: [kpi.metric_name],
            data_sources: ['business_metrics'],
            generated_at: new Date(),
            is_acknowledged: false,
            is_dismissed: false
          });
        }
      }
    } catch (error) {
      console.error('Error generating KPI insights:', error);
    }

    return insights;
  }

  private async generateAnomalyInsights(): Promise<InsightGeneration[]> {
    // This would integrate with anomaly detection algorithms
    // For now, return empty array
    return [];
  }

  private async storeInsight(insight: InsightGeneration): Promise<void> {
    const query = `
      INSERT INTO insight_generation (
        insight_type, title, description, severity, impact_score, confidence_level,
        actionable_steps, related_metrics, data_sources, generated_at,
        expires_at, is_acknowledged, is_dismissed
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    `;

    const values = [
      insight.insight_type,
      insight.title,
      insight.description,
      insight.severity,
      insight.impact_score,
      insight.confidence_level,
      JSON.stringify(insight.actionable_steps),
      JSON.stringify(insight.related_metrics),
      JSON.stringify(insight.data_sources),
      insight.generated_at,
      insight.expires_at || null,
      insight.is_acknowledged,
      insight.is_dismissed
    ];

    await this.pool.query(query, values);
  }

  // Customer Segmentation
  async performCustomerSegmentation(): Promise<CustomerSegmentation[]> {
    try {
      // RFM Analysis (Recency, Frequency, Monetary)
      const rfmQuery = `
        WITH customer_rfm AS (
          SELECT 
            customer_id,
            EXTRACT(DAY FROM (CURRENT_DATE - MAX(created_at))) as recency,
            COUNT(*) as frequency,
            SUM(amount) as monetary
          FROM transactions
          GROUP BY customer_id
        ),
        segments AS (
          SELECT 
            customer_id,
            recency,
            frequency,
            monetary,
            CASE 
              WHEN recency <= 30 AND frequency >= 5 AND monetary >= 1000 THEN 'Champions'
              WHEN recency <= 60 AND frequency >= 3 AND monetary >= 500 THEN 'Loyal'
              WHEN recency <= 90 AND frequency >= 2 AND monetary >= 200 THEN 'Potential'
              WHEN recency <= 180 THEN 'At Risk'
              ELSE 'Lost'
            END as segment_name,
            (recency * -1 + frequency * 2 + monetary / 100) as segment_score
          FROM customer_rfm
        )
        SELECT * FROM segments
        ORDER BY segment_score DESC
      `;

      const result = await this.pool.query(rfmQuery);
      
      // Store segments
      const segments: CustomerSegmentation[] = [];
      for (const row of result.rows) {
        const segmentQuery = `
          INSERT INTO customer_segmentation (
            customer_id, segment_name, segment_criteria, segment_score, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT (customer_id) 
          DO UPDATE SET 
            segment_name = EXCLUDED.segment_name,
            segment_criteria = EXCLUDED.segment_criteria,
            segment_score = EXCLUDED.segment_score,
            updated_at = EXCLUDED.updated_at
          RETURNING *
        `;

        const values = [
          row.customer_id,
          row.segment_name,
          JSON.stringify({
            recency: parseInt(row.recency),
            frequency: parseInt(row.frequency),
            monetary: parseFloat(row.monetary)
          }),
          parseFloat(row.segment_score) || 0,
          new Date(),
          new Date()
        ];

        const segmentResult = await this.pool.query(segmentQuery, values);
        segments.push(segmentResult.rows[0]);
      }

      this.eventEmitter.emit('customerSegmentationUpdated', segments);
      return segments;
    } catch (error) {
      throw new Error(`Failed to perform customer segmentation: ${error.message}`);
    }
  }

  // Goal Tracking
  async createGoal(goal: GoalTracking): Promise<GoalTracking> {
    const query = `
      INSERT INTO goal_tracking (
        goal_name, goal_type, target_value, current_value, target_date,
        progress_percentage, status, milestones, created_by, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const values = [
      goal.goal_name,
      goal.goal_type,
      goal.target_value,
      goal.current_value || 0,
      goal.target_date,
      goal.progress_percentage || 0,
      goal.status,
      JSON.stringify(goal.milestones || []),
      goal.created_by,
      new Date(),
      new Date()
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create goal: ${error.message}`);
    }
  }

  async updateGoalProgress(goalId: number, currentValue: number): Promise<GoalTracking> {
    try {
      const goalQuery = 'SELECT * FROM goal_tracking WHERE id = $1';
      const goalResult = await this.pool.query(goalQuery, [goalId]);
      
      if (goalResult.rows.length === 0) {
        throw new Error('Goal not found');
      }

      const goal = goalResult.rows[0];
      const progressPercentage = (currentValue / goal.target_value) * 100;
      
      let status: 'on_track' | 'at_risk' | 'behind' | 'achieved' | 'missed' = 'on_track';
      if (progressPercentage >= 100) {
        status = 'achieved';
      } else if (progressPercentage >= 90) {
        status = 'on_track';
      } else if (progressPercentage >= 70) {
        status = 'at_risk';
      } else {
        status = 'behind';
      }

      const updateQuery = `
        UPDATE goal_tracking 
        SET current_value = $1, progress_percentage = $2, status = $3, updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *
      `;

      const result = await this.pool.query(updateQuery, [currentValue, progressPercentage, status, goalId]);
      this.eventEmitter.emit('goalUpdated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update goal progress: ${error.message}`);
    }
  }

  async getGoals(userId?: number): Promise<GoalTracking[]> {
    let query = 'SELECT * FROM goal_tracking WHERE 1=1';
    const values: any[] = [];

    if (userId) {
      query += ` AND created_by = $1`;
      values.push(userId);
    }

    query += ' ORDER BY created_at DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch goals: ${error.message}`);
    }
  }

  // Real-time Dashboard Data
  async getRealTimeDashboardData(): Promise<{
    kpis: BusinessMetrics[];
    revenue_metrics: RevenueMetrics;
    user_analytics: UserAnalytics;
    recent_insights: InsightGeneration[];
    alerts: InsightGeneration[];
    trends: TrendAnalysis[];
  }> {
    try {
      // Get recent KPIs
      const kpisQuery = `
        SELECT DISTINCT ON (metric_name) *
        FROM business_metrics 
        ORDER BY metric_name, calculated_at DESC
        LIMIT 10
      `;

      const kpisResult = await this.pool.query(kpisQuery);

      // Get latest revenue metrics
      const revenueQuery = `
        SELECT * FROM revenue_metrics 
        ORDER BY date DESC 
        LIMIT 1
      `;
      const revenueResult = await this.pool.query(revenueQuery);

      // Get latest user analytics
      const userQuery = `
        SELECT * FROM user_analytics 
        ORDER BY date DESC 
        LIMIT 1
      `;
      const userResult = await this.pool.query(userQuery);

      // Get recent insights
      const insightsQuery = `
        SELECT * FROM insight_generation 
        WHERE is_acknowledged = false AND is_dismissed = false
        ORDER BY generated_at DESC 
        LIMIT 10
      `;
      const insightsResult = await this.pool.query(insightsQuery);

      // Get alerts (high severity insights)
      const alertsQuery = `
        SELECT * FROM insight_generation 
        WHERE severity IN ('high', 'critical') 
        AND is_acknowledged = false AND is_dismissed = false
        ORDER BY impact_score DESC, generated_at DESC
        LIMIT 5
      `;
      const alertsResult = await this.pool.query(alertsQuery);

      // Get recent trends
      const trendsQuery = `
        SELECT * FROM trend_analysis 
        ORDER BY calculated_at DESC 
        LIMIT 5
      `;
      const trendsResult = await this.pool.query(trendsQuery);

      return {
        kpis: kpisResult.rows,
        revenue_metrics: revenueResult.rows[0] || null,
        user_analytics: userResult.rows[0] || null,
        recent_insights: insightsResult.rows,
        alerts: alertsResult.rows,
        trends: trendsResult.rows
      };
    } catch (error) {
      throw new Error(`Failed to get real-time dashboard data: ${error.message}`);
    }
  }

  // Background Processing
  private startBackgroundProcessing(): void {
    // Process KPIs every hour
    setInterval(async () => {
      try {
        const kpis = await this.getKPIs(undefined, true);
        for (const kpi of kpis) {
          if (kpi.refresh_frequency === 'hourly') {
            await this.calculateKPI(kpi.id!);
          }
        }
      } catch (error) {
        console.error('Error processing KPIs:', error);
      }
    }, 60 * 60 * 1000); // Every hour

    // Update daily metrics at midnight
    setInterval(async () => {
      try {
        const now = new Date();
        if (now.getHours() === 0 && now.getMinutes() === 0) {
          await this.updateRevenueMetrics();
          await this.updateUserAnalytics();
        }
      } catch (error) {
        console.error('Error updating daily metrics:', error);
      }
    }, 60 * 1000); // Check every minute

    // Generate insights every 6 hours
    setInterval(async () => {
      try {
        await this.generateInsights('7d');
      } catch (error) {
        console.error('Error generating insights:', error);
      }
    }, 6 * 60 * 60 * 1000); // Every 6 hours

    // Cache cleanup every hour
    setInterval(() => {
      const now = Date.now();
      for (const [key, value] of this.cache.entries()) {
        if (now - value.timestamp > value.ttl) {
          this.cache.delete(key);
        }
      }
    }, 60 * 60 * 1000);
  }

  // Utility Methods
  private mapKPITypeToMetric(category: string): string {
    const mapping: Record<string, string> = {
      financial: 'revenue',
      operational: 'operational',
      customer: 'user',
      growth: 'user'
    };
    return mapping[category] || 'kpi';
  }

  private determineUnit(category: string): string {
    const mapping: Record<string, string> = {
      financial: 'USD',
      operational: 'count',
      customer: 'count',
      growth: 'percentage'
    };
    return mapping[category] || 'count';
  }

  private determineFormat(category: string): string {
    const mapping: Record<string, string> = {
      financial: 'currency',
      operational: 'number',
      customer: 'number',
      growth: 'percentage'
    };
    return mapping[category] || 'number';
  }

  private calculateTrend(data: Array<{ period: Date; value: number }>): {
    direction: 'increasing' | 'decreasing' | 'stable';
    strength: number;
  } {
    if (data.length < 2) {
      return { direction: 'stable', strength: 0 };
    }

    // Simple linear regression
    const n = data.length;
    const sumX = data.reduce((sum, _, i) => sum + i, 0);
    const sumY = data.reduce((sum, d) => sum + d.value, 0);
    const sumXY = data.reduce((sum, d, i) => sum + i * d.value, 0);
    const sumX2 = data.reduce((sum, _, i) => sum + i * i, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const strength = Math.abs(slope) / (sumY / n); // Relative strength

    let direction: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (slope > 0.1) direction = 'increasing';
    else if (slope < -0.1) direction = 'decreasing';

    return { direction, strength: Math.min(strength, 1) };
  }

  private detectSeasonality(data: Array<{ period: Date; value: number }>): {
    detected: boolean;
    pattern?: Record<string, number>;
  } {
    // Simple seasonality detection - look for weekly patterns
    if (data.length < 14) return { detected: false };

    const weeklySum = new Array(7).fill(0);
    const weeklyCount = new Array(7).fill(0);

    data.forEach(d => {
      const dayOfWeek = d.period.getDay();
      weeklySum[dayOfWeek] += d.value;
      weeklyCount[dayOfWeek]++;
    });

    const weeklyAverage = weeklySum.map((sum, i) => sum / weeklyCount[i]);
    const overallAverage = weeklyAverage.reduce((a, b) => a + b, 0) / 7;
    
    const variance = weeklyAverage.reduce((sum, avg) => sum + Math.pow(avg - overallAverage, 2), 0) / 7;
    const detected = variance / overallAverage > 0.1; // 10% variance threshold

    const pattern: Record<string, number> = {};
    if (detected) {
      ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].forEach((day, i) => {
        pattern[day] = weeklyAverage[i];
      });
    }

    return { detected, pattern };
  }

  private detectAnomalies(data: Array<{ period: Date; value: number }>): Array<{
    period: Date;
    actual_value: number;
    expected_value: number;
    deviation_percentage: number;
  }> {
    if (data.length < 3) return [];

    // Simple anomaly detection using standard deviation
    const values = data.map(d => d.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    const anomalies = [];
    const threshold = 2; // 2 standard deviations

    for (const d of data) {
      const deviation = Math.abs(d.value - mean);
      if (deviation > threshold * stdDev) {
        anomalies.push({
          period: d.period,
          actual_value: d.value,
          expected_value: mean,
          deviation_percentage: (deviation / mean) * 100
        });
      }
    }

    return anomalies;
  }

  private generateForecast(data: Array<{ period: Date; value: number }>, periods: number): Array<{
    period: Date;
    predicted_value: number;
    confidence_interval: { lower: number; upper: number };
  }> {
    if (data.length < 2) return [];

    const lastPeriod = data[data.length - 1].period;
    const forecast = [];

    // Simple linear trend forecast
    const trend = this.calculateTrend(data);
    const lastValue = data[data.length - 1].value;

    for (let i = 1; i <= periods; i++) {
      const forecastDate = new Date(lastPeriod);
      forecastDate.setDate(forecastDate.getDate() + i);

      let predictedValue = lastValue;
      if (trend.direction === 'increasing') {
        predictedValue += trend.strength * 10;
      } else if (trend.direction === 'decreasing') {
        predictedValue -= trend.strength * 10;
      }

      // Add confidence interval (simplified)
      const values = data.map(d => d.value);
      const variance = values.reduce((sum, val) => sum + Math.pow(val - (values.reduce((a, b) => a + b, 0) / values.length), 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);

      forecast.push({
        period: forecastDate,
        predicted_value: Math.max(0, predictedValue),
        confidence_interval: {
          lower: Math.max(0, predictedValue - 1.96 * stdDev),
          upper: predictedValue + 1.96 * stdDev
        }
      });
    }

    return forecast;
  }

  private calculateDecline(values: number[]): { decline_rate: number } {
    if (values.length < 2) return { decline_rate: 0 };

    const firstValue = values[0];
    const lastValue = values[values.length - 1];
    const declineRate = firstValue > 0 ? ((firstValue - lastValue) / firstValue) * 100 : 0;

    return { decline_rate: Math.abs(declineRate) };
  }

  private calculateGrowth(values: number[]): { growth_rate: number; consistency: number } {
    if (values.length < 2) return { growth_rate: 0, consistency: 0 };

    const firstValue = values[0];
    const lastValue = values[values.length - 1];
    const growthRate = firstValue > 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

    // Calculate consistency (how steady the growth is)
    let consistentGrowth = 0;
    for (let i = 1; i < values.length; i++) {
      if (values[i] >= values[i - 1]) {
        consistentGrowth++;
      }
    }

    return { growth_rate: growthRate, consistency: consistentGrowth / (values.length - 1) };
  }

  private generateRevenueProjections(data: any[], periods: number): Array<{
    period: string;
    projected_mrr: number;
    projected_arr: number;
    confidence_interval: { lower: number; upper: number };
  }> {
    if (data.length < 2) return [];

    const projections = [];
    const lastData = data[data.length - 1];
    const trend = this.calculateTrend(data.map(d => ({ period: d.date, value: d.mrr })));

    for (let i = 1; i <= periods; i++) {
      let projectedMRR = lastData.mrr;
      if (trend.direction === 'increasing') {
        projectedMRR += trend.strength * 1000;
      } else if (trend.direction === 'decreasing') {
        projectedMRR -= trend.strength * 1000;
      }

      const projectedARR = projectedMRR * 12;
      const variance = 0.1; // 10% confidence interval
      const lower = projectedMRR * (1 - variance);
      const upper = projectedMRR * (1 + variance);

      projections.push({
        period: `${i} month${i > 1 ? 's' : ''} ahead`,
        projected_mrr: Math.max(0, projectedMRR),
        projected_arr: Math.max(0, projectedARR),
        confidence_interval: {
          lower: Math.max(0, lower),
          upper: upper
        }
      });
    }

    return projections;
  }

  // Cache management
  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    return null;
  }

  private setCachedData<T>(key: string, data: T, ttlMs: number = 300000): void { // 5 minutes default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs
    });
  }

  // Event handling
  onKPIUpdated(callback: (kpi: BusinessMetrics) => void) {
    this.eventEmitter.on('kpiUpdated', callback);
  }

  onRevenueUpdated(callback: (revenue: RevenueMetrics) => void) {
    this.eventEmitter.on('revenueUpdated', callback);
  }

  onUserAnalyticsUpdated(callback: (analytics: UserAnalytics) => void) {
    this.eventEmitter.on('userAnalyticsUpdated', callback);
  }

  onInsightsGenerated(callback: (insights: InsightGeneration[]) => void) {
    this.eventEmitter.on('insightsGenerated', callback);
  }

  onCustomerSegmentationUpdated(callback: (segments: CustomerSegmentation[]) => void) {
    this.eventEmitter.on('customerSegmentationUpdated', callback);
  }

  onGoalUpdated(callback: (goal: GoalTracking) => void) {
    this.eventEmitter.on('goalUpdated', callback);
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: Date; uptime: number; cache_size: number }> {
    try {
      const result = await this.pool.query('SELECT NOW() as current_time, pg_postmaster_start_time() as start_time');
      const currentTime = new Date(result.rows[0].current_time);
      const startTime = new Date(result.rows[0].start_time);
      
      return {
        status: 'healthy',
        timestamp: currentTime,
        uptime: currentTime.getTime() - startTime.getTime(),
        cache_size: this.cache.size
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        uptime: 0,
        cache_size: this.cache.size
      };
    }
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
    this.cache.clear();
  }
}