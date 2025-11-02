import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';

// Types for marketplace analytics system
export interface SellerAnalytics {
  id?: number;
  seller_id: number;
  period_start: Date;
  period_end: Date;
  total_revenue: number;
  total_orders: number;
  average_order_value: number;
  conversion_rate: number;
  return_rate: number;
  customer_satisfaction_score: number;
  listing_views: number;
  click_through_rate: number;
  cart_abandonment_rate: number;
  repeat_customer_rate: number;
  product_performance: Record<string, any>;
  competitor_analysis: Record<string, any>;
  revenue_breakdown: Record<string, any>;
  traffic_sources: Record<string, any>;
  created_at?: Date;
  updated_at?: Date;
}

export interface BuyerBehaviorEvent {
  id?: number;
  buyer_id?: number;
  session_id: string;
  event_type: 'view' | 'click' | 'cart' | 'purchase' | 'search' | 'browse';
  event_data: Record<string, any>;
  product_id?: number;
  seller_id?: number;
  category_id?: number;
  timestamp?: Date;
  ip_address?: string;
  user_agent?: string;
  device_type?: string;
  referrer_url?: string;
  landing_page?: string;
  session_duration?: number;
  page_views?: number;
  bounce_flag?: boolean;
  geographic_data?: Record<string, any>;
}

export interface MarketTrend {
  id?: number;
  category_id?: number;
  trend_name: string;
  period_type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  period_start: Date;
  period_end: Date;
  total_sales_volume: number;
  total_sales_value: number;
  average_price: number;
  sales_growth_rate: number;
  demand_index: number;
  supply_index: number;
  price_trend: 'increasing' | 'decreasing' | 'stable';
  demand_forecast: Record<string, any>;
  seasonal_factors: Record<string, any>;
  geographic_breakdown: Record<string, any>;
  demographic_breakdown: Record<string, any>;
  created_at?: Date;
}

export interface PricingOptimization {
  id?: number;
  product_id: number;
  seller_id: number;
  current_price: number;
  recommended_price: number;
  price_range_min?: number;
  price_range_max?: number;
  price_elasticity?: number;
  competitor_price_avg?: number;
  competitor_price_min?: number;
  competitor_price_max?: number;
  demand_sensitivity_score?: number;
  profitability_impact?: number;
  recommendation_confidence?: number;
  recommendation_reason?: string;
  price_optimization_data?: Record<string, any>;
  projected_revenue_change?: number;
  projected_volume_change?: number;
  created_at?: Date;
  expires_at?: Date;
}

export interface DemandForecast {
  id?: number;
  product_id?: number;
  category_id?: number;
  seller_id?: number;
  forecast_date: Date;
  forecast_period: '1day' | '1week' | '1month' | '3months' | '6months' | '1year';
  forecasted_demand: number;
  forecasted_revenue: number;
  confidence_interval_lower?: number;
  confidence_interval_upper?: number;
  forecast_accuracy?: number;
  seasonal_adjustment?: number;
  trend_factor?: number;
  external_factors?: Record<string, any>;
  model_used?: string;
  forecast_variables?: Record<string, any>;
  created_at?: Date;
  actual_demand?: number;
  accuracy_calculated_at?: Date;
}

export interface InventoryAnalytics {
  id?: number;
  product_id: number;
  seller_id: number;
  analysis_date: Date;
  current_stock_level: number;
  reorder_point: number;
  optimal_stock_level: number;
  stock_turnover_rate?: number;
  days_of_inventory?: number;
  stockout_risk_score?: number;
  overstock_risk_score?: number;
  restock_recommendation?: Record<string, any>;
  storage_cost_per_unit?: number;
  holding_cost_rate?: number;
  shortage_cost?: number;
  excess_cost?: number;
  inventory_optimization_data?: Record<string, any>;
  created_at?: Date;
}

export interface ABTest {
  id?: number;
  test_name: string;
  test_description?: string;
  feature_type: 'search_algorithm' | 'recommendations' | 'pricing' | 'ui_layout' | 'promotions';
  test_config: Record<string, any>;
  control_config: Record<string, any>;
  variant_config: Record<string, any>;
  target_audience?: Record<string, any>;
  start_date: Date;
  end_date?: Date;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  success_metrics: Record<string, any>;
  traffic_allocation?: Record<string, number>;
  sample_size_needed?: number;
  current_sample_size?: number;
  statistical_significance?: number;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ABTestResult {
  id?: number;
  test_id: number;
  variant_name: string;
  metric_name: string;
  metric_value: number;
  sample_size: number;
  confidence_level?: number;
  p_value?: number;
  statistical_significance?: boolean;
  calculated_at?: Date;
}

export interface CompetitiveAnalysis {
  id?: number;
  analysis_date: Date;
  product_category?: string;
  competitor_name: string;
  competitor_id?: number;
  market_share_percentage?: number;
  total_products?: number;
  average_price?: number;
  price_range_min?: number;
  price_range_max?: number;
  sales_volume?: number;
  sales_value?: number;
  customer_rating_average?: number;
  review_count?: number;
  fulfillment_speed_score?: number;
  product_quality_score?: number;
  customer_service_score?: number;
  competitive_advantages?: Record<string, any>;
  competitive_disadvantages?: Record<string, any>;
  market_positioning?: Record<string, any>;
  benchmark_metrics?: Record<string, any>;
  created_at?: Date;
}

export interface SeasonalTrend {
  id?: number;
  category_id?: number;
  product_id?: number;
  season_type: 'spring' | 'summer' | 'fall' | 'winter' | 'holiday' | 'back_to_school';
  year: number;
  month?: number;
  demand_multiplier?: number;
  sales_multiplier?: number;
  price_adjustment_factor?: number;
  inventory_impact?: number;
  marketing_impact?: number;
  trend_strength?: number;
  historical_data?: Record<string, any>;
  forecast_data?: Record<string, any>;
  planning_recommendations?: Record<string, any>;
  created_at?: Date;
}

export interface MarketplaceKPI {
  id?: number;
  kpi_name: string;
  kpi_category: 'revenue' | 'user_engagement' | 'operational' | 'financial';
  period_type: string;
  period_start: Date;
  period_end: Date;
  target_value?: number;
  actual_value?: number;
  variance_percentage?: number;
  trend_direction?: 'improving' | 'declining' | 'stable';
  benchmark_value?: number;
  industry_average?: number;
  data_source?: string;
  calculation_method?: string;
  metadata?: Record<string, any>;
  created_at?: Date;
}

export interface MarketplaceReport {
  id?: number;
  report_name: string;
  report_type: 'seller_performance' | 'buyer_insights' | 'market_trends' | 'competitive' | 'custom';
  description?: string;
  report_config: Record<string, any>;
  query_definitions: Record<string, any>;
  visualization_configs?: Record<string, any>;
  scheduled_config?: Record<string, any>;
  access_permissions?: Record<string, any>;
  tags?: string[];
  is_public?: boolean;
  is_template?: boolean;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
}

export class MarketplaceAnalyticsService {
  private pool: Pool;
  private eventEmitter: EventEmitter;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'marketplace_db',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production'
    });
    this.eventEmitter = new EventEmitter();
  }

  // Seller Analytics
  async createSellerAnalytics(analytics: SellerAnalytics): Promise<SellerAnalytics> {
    const query = `
      INSERT INTO seller_analytics (
        seller_id, period_start, period_end, total_revenue, total_orders, 
        average_order_value, conversion_rate, return_rate, customer_satisfaction_score,
        listing_views, click_through_rate, cart_abandonment_rate, repeat_customer_rate,
        product_performance, competitor_analysis, revenue_breakdown, traffic_sources
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      RETURNING *
    `;

    const values = [
      analytics.seller_id,
      analytics.period_start,
      analytics.period_end,
      analytics.total_revenue,
      analytics.total_orders,
      analytics.average_order_value,
      analytics.conversion_rate,
      analytics.return_rate,
      analytics.customer_satisfaction_score,
      analytics.listing_views,
      analytics.click_through_rate,
      analytics.cart_abandonment_rate,
      analytics.repeat_customer_rate,
      analytics.product_performance,
      analytics.competitor_analysis,
      analytics.revenue_breakdown,
      analytics.traffic_sources
    ];

    try {
      const result = await this.pool.query(query, values);
      this.eventEmitter.emit('sellerAnalyticsCreated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create seller analytics: ${error.message}`);
    }
  }

  async getSellerAnalytics(sellerId: number, startDate?: Date, endDate?: Date): Promise<SellerAnalytics[]> {
    let query = 'SELECT * FROM seller_analytics WHERE seller_id = $1';
    const values = [sellerId];

    if (startDate) {
      query += ` AND period_start >= $${values.length + 1}`;
      values.push(startDate);
    }
    if (endDate) {
      query += ` AND period_end <= $${values.length + 1}`;
      values.push(endDate);
    }

    query += ' ORDER BY period_start DESC';

    try {
      const result = await this.pool.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch seller analytics: ${error.message}`);
    }
  }

  async calculateSellerPerformance(sellerId: number, period: 'week' | 'month' | 'quarter' | 'year'): Promise<any> {
    const intervalMap = {
      'week': '7 days',
      'month': '30 days',
      'quarter': '90 days',
      'year': '365 days'
    };

    const query = `
      WITH seller_metrics AS (
        SELECT 
          sa.*,
          ROW_NUMBER() OVER (ORDER BY sa.period_start DESC) as period_rank,
          COUNT(*) OVER (ORDER BY sa.period_start DESC) as total_periods
        FROM seller_analytics sa
        WHERE sa.seller_id = $1 
          AND sa.period_start >= CURRENT_DATE - INTERVAL '${intervalMap[period]}'
      ),
      performance_trends AS (
        SELECT 
          seller_metrics.*,
          LAG(total_revenue) OVER (ORDER BY period_start) as prev_revenue,
          LAG(total_orders) OVER (ORDER BY period_start) as prev_orders,
          LAG(conversion_rate) OVER (ORDER BY period_start) as prev_conversion
        FROM seller_metrics
      )
      SELECT 
        seller_id,
        period_type,
        COUNT(*) as periods_analyzed,
        SUM(total_revenue) as total_revenue,
        AVG(total_revenue) as avg_revenue,
        SUM(total_orders) as total_orders,
        AVG(average_order_value) as avg_order_value,
        AVG(conversion_rate) as avg_conversion_rate,
        AVG(customer_satisfaction_score) as avg_satisfaction,
        -- Growth calculations
        CASE 
          WHEN prev_revenue IS NOT NULL THEN 
            ((total_revenue - prev_revenue) / prev_revenue * 100)
          ELSE NULL 
        END as revenue_growth_rate,
        CASE 
          WHEN prev_orders IS NOT NULL THEN 
            ((total_orders - prev_orders) / prev_orders * 100)
          ELSE NULL 
        END as order_growth_rate,
        -- Percentile rankings
        PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY total_revenue) OVER () as median_revenue,
        PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY conversion_rate) OVER () as top10_conversion_rate
      FROM performance_trends
      GROUP BY seller_id, period_type
      ORDER BY total_revenue DESC
      LIMIT 1
    `;

    try {
      const result = await this.pool.query(query, [sellerId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to calculate seller performance: ${error.message}`);
    }
  }

  // Buyer Behavior Tracking
  async trackBuyerEvent(event: BuyerBehaviorEvent): Promise<BuyerBehaviorEvent> {
    const query = `
      INSERT INTO buyer_behavior_analytics (
        buyer_id, session_id, event_type, event_data, product_id, seller_id, category_id,
        ip_address, user_agent, device_type, referrer_url, landing_page, session_duration,
        page_views, bounce_flag, geographic_data
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `;

    const values = [
      event.buyer_id,
      event.session_id,
      event.event_type,
      event.event_data,
      event.product_id,
      event.seller_id,
      event.category_id,
      event.ip_address,
      event.user_agent,
      event.device_type,
      event.referrer_url,
      event.landing_page,
      event.session_duration,
      event.page_views || 1,
      event.bounce_flag || false,
      event.geographic_data || {}
    ];

    try {
      const result = await this.pool.query(query, values);
      this.eventEmitter.emit('buyerEventTracked', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to track buyer event: ${error.message}`);
    }
  }

  async getBuyerSegmentation(criteria: {
    rfm_segments?: string[];
    purchase_frequency?: { min?: number; max?: number };
    average_order_value?: { min?: number; max?: number };
    recency_days?: { min?: number; max?: number };
  }): Promise<any[]> {
    const query = `
      WITH buyer_segments AS (
        SELECT 
          buyer_id,
          COUNT(*) as total_events,
          COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) as purchase_count,
          COUNT(CASE WHEN event_type = 'cart' THEN 1 END) as cart_additions,
          COUNT(CASE WHEN event_type = 'view' THEN 1 END) as product_views,
          AVG(CASE WHEN event_type = 'purchase' THEN (event_data->>'order_value')::numeric END) as avg_order_value,
          MAX(CASE WHEN event_type = 'purchase' THEN timestamp END) as last_purchase_date,
          MIN(timestamp) as first_activity_date,
          -- RFM Analysis
          CASE 
            WHEN MAX(timestamp) >= CURRENT_DATE - INTERVAL '30 days' THEN 'Recent'
            WHEN MAX(timestamp) >= CURRENT_DATE - INTERVAL '90 days' THEN 'Active'
            ELSE 'Lapsed'
          END as recency_segment,
          CASE 
            WHEN COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) >= 10 THEN 'Frequent'
            WHEN COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) >= 3 THEN 'Regular'
            WHEN COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) >= 1 THEN 'Occasional'
            ELSE 'New'
          END as frequency_segment,
          CASE 
            WHEN AVG(CASE WHEN event_type = 'purchase' THEN (event_data->>'order_value')::numeric END) >= 200 THEN 'High Value'
            WHEN AVG(CASE WHEN event_type = 'purchase' THEN (event_data->>'order_value')::numeric END) >= 100 THEN 'Medium Value'
            WHEN AVG(CASE WHEN event_type = 'purchase' THEN (event_data->>'order_value')::numeric END) > 0 THEN 'Low Value'
            ELSE 'No Purchases'
          END as monetary_segment
        FROM buyer_behavior_analytics
        WHERE timestamp >= CURRENT_DATE - INTERVAL '1 year'
        GROUP BY buyer_id
      )
      SELECT 
        *,
        recency_segment || '-' || frequency_segment || '-' || monetary_segment as rfm_segment,
        -- Engagement metrics
        (product_views::float / NULLIF(purchase_count, 0)) as browse_to_buy_ratio,
        (cart_additions::float / NULLIF(purchase_count, 0)) as cart_conversion_rate
      FROM buyer_segments
      WHERE 1=1
    `;

    const conditions = [];
    const values = [];

    if (criteria.rfm_segments && criteria.rfm_segments.length > 0) {
      conditions.push(`(recency_segment || '-' || frequency_segment || '-' || monetary_segment) = ANY($${values.length + 1})`);
      values.push(criteria.rfm_segments);
    }

    if (criteria.purchase_frequency) {
      if (criteria.purchase_frequency.min !== undefined) {
        conditions.push(`purchase_count >= $${values.length + 1}`);
        values.push(criteria.purchase_frequency.min);
      }
      if (criteria.purchase_frequency.max !== undefined) {
        conditions.push(`purchase_count <= $${values.length + 1}`);
        values.push(criteria.purchase_frequency.max);
      }
    }

    if (criteria.average_order_value) {
      if (criteria.average_order_value.min !== undefined) {
        conditions.push(`avg_order_value >= $${values.length + 1}`);
        values.push(criteria.average_order_value.min);
      }
      if (criteria.average_order_value.max !== undefined) {
        conditions.push(`avg_order_value <= $${values.length + 1}`);
        values.push(criteria.average_order_value.max);
      }
    }

    if (criteria.recency_days) {
      if (criteria.recency_days.min !== undefined) {
        conditions.push(`(CURRENT_DATE - last_purchase_date::date) <= $${values.length + 1}`);
        values.push(criteria.recency_days.min);
      }
      if (criteria.recency_days.max !== undefined) {
        conditions.push(`(CURRENT_DATE - last_purchase_date::date) >= $${values.length + 1}`);
        values.push(criteria.recency_days.max);
      }
    }

    const finalQuery = conditions.length > 0 
      ? query.replace('WHERE 1=1', `WHERE ${conditions.join(' AND ')}`)
      : query;

    try {
      const result = await this.pool.query(finalQuery, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get buyer segmentation: ${error.message}`);
    }
  }

  // Market Trends Analysis
  async generateMarketTrend(categoryId?: number, period: 'daily' | 'weekly' | 'monthly' = 'monthly'): Promise<MarketTrend> {
    const dateTrunc = {
      'daily': 'day',
      'weekly': 'week',
      'monthly': 'month'
    }[period];

    const query = `
      WITH sales_data AS (
        SELECT 
          DATE_TRUNC('${dateTrunc}', bba.timestamp) as period,
          bba.category_id,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as sales_volume,
          SUM(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'order_value')::numeric ELSE 0 END) as sales_value,
          AVG(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'order_value')::numeric END) as avg_price,
          COUNT(DISTINCT bba.buyer_id) as unique_buyers,
          COUNT(DISTINCT bba.seller_id) as active_sellers
        FROM buyer_behavior_analytics bba
        WHERE bba.event_type IN ('purchase', 'view', 'cart')
          ${categoryId ? 'AND bba.category_id = $1' : ''}
          AND bba.timestamp >= CURRENT_DATE - INTERVAL '1 year'
        GROUP BY DATE_TRUNC('${dateTrunc}', bba.timestamp), bba.category_id
      ),
      trend_calculation AS (
        SELECT 
          period,
          category_id,
          sales_volume,
          sales_value,
          avg_price,
          -- Calculate growth rates
          (sales_volume - LAG(sales_volume) OVER (PARTITION BY category_id ORDER BY period)) / 
          NULLIF(LAG(sales_volume) OVER (PARTITION BY category_id ORDER BY period), 0) * 100 as volume_growth,
          (sales_value - LAG(sales_value) OVER (PARTITION BY category_id ORDER BY period)) / 
          NULLIF(LAG(sales_value) OVER (PARTITION BY category_id ORDER BY period), 0) * 100 as value_growth,
          -- Demand and Supply Index (0-100 scale)
          LEAST(100, GREATEST(0, 
            (sales_volume - AVG(sales_volume) OVER (PARTITION BY category_id)) / 
            NULLIF(STDDEV(sales_volume) OVER (PARTITION BY category_id), 0) * 10 + 50
          )) as demand_index,
          LEAST(100, GREATEST(0, 
            (active_sellers - AVG(active_sellers) OVER (PARTITION BY category_id)) / 
            NULLIF(STDDEV(active_sellers) OVER (PARTITION BY category_id), 0) * 10 + 50
          )) as supply_index,
          unique_buyers,
          active_sellers
        FROM sales_data
      )
      INSERT INTO market_trends (
        category_id, trend_name, period_type, period_start, period_end,
        total_sales_volume, total_sales_value, average_price, sales_growth_rate,
        demand_index, supply_index, price_trend
      )
      SELECT 
        category_id,
        'Market Trend Analysis',
        '${period}',
        period,
        period + INTERVAL '1 ${period.slice(0, -2)}',
        sales_volume,
        sales_value,
        avg_price,
        COALESCE(value_growth, 0),
        demand_index,
        supply_index,
        CASE 
          WHEN avg_price > LAG(avg_price) OVER (PARTITION BY category_id ORDER BY period) THEN 'increasing'
          WHEN avg_price < LAG(avg_price) OVER (PARTITION BY category_id ORDER BY period) THEN 'decreasing'
          ELSE 'stable'
        END as price_trend
      FROM trend_calculation
      WHERE period >= CURRENT_DATE - INTERVAL '30 days'
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, categoryId ? [categoryId] : []);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to generate market trend: ${error.message}`);
    }
  }

  // Pricing Optimization
  async generatePricingOptimization(productId: number, sellerId: number): Promise<PricingOptimization> {
    const query = `
      WITH product_data AS (
        SELECT 
          p.id as product_id,
          p.seller_id,
          p.price as current_price,
          p.category_id,
          -- Sales performance
          COUNT(bba.event_id) as total_views,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as total_sales,
          COALESCE(SUM(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'order_value')::numeric END), 0) as total_revenue,
          -- Competitor analysis
          (
            SELECT AVG(p2.price) 
            FROM products p2 
            WHERE p2.category_id = p.category_id 
              AND p2.id != p.id
              AND p2.is_active = true
          ) as avg_competitor_price,
          (
            SELECT MIN(p2.price) 
            FROM products p2 
            WHERE p2.category_id = p.category_id 
              AND p2.id != p.id
              AND p2.is_active = true
          ) as min_competitor_price,
          (
            SELECT MAX(p2.price) 
            FROM products p2 
            WHERE p2.category_id = p.category_id 
              AND p2.id != p.id
              AND p2.is_active = true
          ) as max_competitor_price
        FROM products p
        LEFT JOIN buyer_behavior_analytics bba ON p.id = bba.product_id
        WHERE p.id = $1 AND p.seller_id = $2
        GROUP BY p.id, p.seller_id, p.price, p.category_id
      ),
      demand_analysis AS (
        SELECT 
          product_data.*,
          -- Price elasticity calculation
          CASE 
            WHEN total_views > 0 THEN (total_sales::float / total_views) * 100
            ELSE 0 
          END as conversion_rate,
          -- Revenue optimization
          CASE 
            WHEN avg_competitor_price IS NOT NULL THEN
              CASE 
                WHEN current_price < avg_competitor_price * 0.9 THEN current_price * 1.1
                WHEN current_price > avg_competitor_price * 1.1 THEN current_price * 0.95
                ELSE current_price * 1.05
              END
            ELSE current_price * 1.03
          END as recommended_price,
          -- Confidence scoring
          LEAST(100, GREATEST(0,
            CASE 
              WHEN total_views >= 100 THEN 90
              WHEN total_views >= 50 THEN 70
              WHEN total_views >= 10 THEN 50
              ELSE 30
            END +
            CASE 
              WHEN total_sales >= 10 THEN 10
              WHEN total_sales >= 5 THEN 7
              WHEN total_sales >= 1 THEN 5
              ELSE 0
            END
          )) as confidence_score
      FROM product_data
      )
      INSERT INTO pricing_optimization (
        product_id, seller_id, current_price, recommended_price, price_range_min, price_range_max,
        competitor_price_avg, competitor_price_min, competitor_price_max,
        demand_sensitivity_score, recommendation_confidence, recommendation_reason,
        projected_revenue_change
      )
      SELECT 
        product_id,
        seller_id,
        current_price,
        recommended_price,
        current_price * 0.95,
        current_price * 1.15,
        avg_competitor_price,
        min_competitor_price,
        max_competitor_price,
        conversion_rate,
        confidence_score,
        CASE 
          WHEN current_price < (avg_competitor_price * 0.9) THEN 'Price significantly below market - increase recommended'
          WHEN current_price > (avg_competitor_price * 1.1) THEN 'Price significantly above market - decrease recommended'
          ELSE 'Price within market range - moderate increase recommended'
        END as recommendation_reason,
        ((recommended_price - current_price) / current_price * 100) as projected_revenue_change
      FROM demand_analysis
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, [productId, sellerId]);
      if (result.rows.length === 0) {
        throw new Error('Product not found or no sales data available');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to generate pricing optimization: ${error.message}`);
    }
  }

  // Demand Forecasting
  async generateDemandForecast(
    productId?: number, 
    categoryId?: number, 
    forecastPeriod: '1day' | '1week' | '1month' | '3months' | '6months' | '1year' = '1month'
  ): Promise<DemandForecast> {
    const query = `
      WITH historical_data AS (
        SELECT 
          DATE_TRUNC('day', timestamp) as day,
          ${productId ? 'product_id' : 'category_id'} as target_id,
          COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) as daily_sales,
          SUM(CASE WHEN event_type = 'purchase' THEN (event_data->>'order_value')::numeric ELSE 0 END) as daily_revenue,
          COUNT(DISTINCT buyer_id) as unique_buyers
        FROM buyer_behavior_analytics
        WHERE timestamp >= CURRENT_DATE - INTERVAL '1 year'
          ${productId ? 'AND product_id = $1' : 'AND category_id = $2'}
          AND event_type IN ('purchase', 'view', 'cart')
        GROUP BY DATE_TRUNC('day', timestamp), ${productId ? 'product_id' : 'category_id'}
      ),
      trend_analysis AS (
        SELECT 
          target_id,
          day,
          daily_sales,
          daily_revenue,
          -- Moving averages
          AVG(daily_sales) OVER (PARTITION BY target_id ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) as sales_7day_ma,
          AVG(daily_sales) OVER (PARTITION BY target_id ORDER BY day ROWS BETWEEN 29 PRECEDING AND CURRENT ROW) as sales_30day_ma,
          -- Seasonal factors
          EXTRACT(week FROM day) as week_number,
          EXTRACT(month FROM day) as month_number,
          EXTRACT(isodow FROM day) as day_of_week
        FROM historical_data
      ),
      forecasting AS (
        SELECT 
          target_id,
          -- Base forecast using moving average
          COALESCE(sales_30day_ma, sales_7day_ma, AVG(daily_sales) OVER (PARTITION BY target_id)) as base_demand,
          -- Seasonal adjustment
          CASE 
            WHEN EXTRACT(month FROM CURRENT_DATE) = 11 THEN 1.3 -- November boost
            WHEN EXTRACT(month FROM CURRENT_DATE) = 12 THEN 1.5 -- December peak
            WHEN EXTRACT(month FROM CURRENT_DATE) = 1 THEN 0.7 -- January dip
            WHEN EXTRACT(month FROM CURRENT_DATE) = 6 THEN 1.1 -- Summer boost
            ELSE 1.0
          END as seasonal_factor,
          -- Trend adjustment
          CASE 
            WHEN day >= CURRENT_DATE - INTERVAL '30 days' THEN 1.05
            WHEN day >= CURRENT_DATE - INTERVAL '90 days' THEN 1.0
            ELSE 0.95
          END as trend_factor
        FROM trend_analysis
        WHERE day >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY target_id, sales_30day_ma, sales_7day_ma
      ),
      forecast_calculation AS (
        SELECT 
          target_id,
          base_demand,
          seasonal_factor,
          trend_factor,
          -- Apply forecast period multiplier
          CASE 
            WHEN $3 = '1day' THEN base_demand
            WHEN $3 = '1week' THEN base_demand * 7
            WHEN $3 = '1month' THEN base_demand * 30
            WHEN $3 = '3months' THEN base_demand * 90
            WHEN $3 = '6months' THEN base_demand * 180
            WHEN $3 = '1year' THEN base_demand * 365
          END as forecasted_demand,
          forecasted_demand * 50 as forecasted_revenue, -- Assume $50 average order value
          -- Confidence intervals (assume ±20% variance)
          forecasted_demand * 0.8 as confidence_lower,
          forecasted_demand * 1.2 as confidence_upper
        FROM forecasting
      )
      INSERT INTO demand_forecasting (
        ${productId ? 'product_id' : 'category_id'}, forecast_date, forecast_period,
        forecasted_demand, forecasted_revenue, confidence_interval_lower, confidence_interval_upper,
        seasonal_adjustment, trend_factor, model_used
      )
      SELECT 
        target_id,
        CURRENT_DATE + CASE 
          WHEN $3 = '1day' THEN INTERVAL '1 day'
          WHEN $3 = '1week' THEN INTERVAL '1 week'
          WHEN $3 = '1month' THEN INTERVAL '1 month'
          WHEN $3 = '3months' THEN INTERVAL '3 months'
          WHEN $3 = '6months' THEN INTERVAL '6 months'
          WHEN $3 = '1year' THEN INTERVAL '1 year'
        END,
        $3,
        forecasted_demand,
        forecasted_revenue,
        confidence_lower,
        confidence_upper,
        seasonal_factor,
        trend_factor,
        'Moving Average with Seasonal Adjustment'
      FROM forecast_calculation
      RETURNING *
    `;

    const params = productId ? [productId, categoryId, forecastPeriod] : [productId, categoryId, forecastPeriod];

    try {
      const result = await this.pool.query(query, params);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to generate demand forecast: ${error.message}`);
    }
  }

  // A/B Testing Framework
  async createABTest(test: ABTest): Promise<ABTest> {
    const query = `
      INSERT INTO marketplace_ab_tests (
        test_name, test_description, feature_type, test_config, control_config, variant_config,
        target_audience, start_date, status, success_metrics, traffic_allocation, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      test.test_name,
      test.test_description,
      test.feature_type,
      test.test_config,
      test.control_config,
      test.variant_config,
      test.target_audience || {},
      test.start_date,
      test.status,
      test.success_metrics,
      test.traffic_allocation || { control: 50, variant_a: 50 },
      test.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      this.eventEmitter.emit('abTestCreated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create A/B test: ${error.message}`);
    }
  }

  async getABTestResults(testId: number): Promise<ABTestResult[]> {
    const query = `
      SELECT 
        atr.*,
        mt.test_name,
        mt.variant_name as test_variant
      FROM marketplace_ab_test_results atr
      JOIN marketplace_ab_tests mt ON atr.test_id = mt.id
      WHERE atr.test_id = $1
      ORDER BY atr.calculated_at DESC
    `;

    try {
      const result = await this.pool.query(query, [testId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get A/B test results: ${error.message}`);
    }
  }

  async calculateTestSignificance(testId: number): Promise<any> {
    const query = `
      WITH test_metrics AS (
        SELECT 
          variant_name,
          COUNT(*) as sample_size,
          AVG(metric_value) as mean,
          STDDEV(metric_value) as stddev
        FROM marketplace_ab_test_results
        WHERE test_id = $1
        GROUP BY variant_name
      ),
      significance_calculation AS (
        SELECT 
          t1.variant_name as variant1,
          t2.variant_name as variant2,
          t1.mean as mean1,
          t2.mean as mean2,
          t1.sample_size as n1,
          t2.sample_size as n2,
          t1.stddev as stddev1,
          t2.stddev as stddev2,
          -- T-test calculation
          (ABS(t1.mean - t2.mean)) / SQRT((POWER(t1.stddev, 2) / t1.sample_size) + (POWER(t2.stddev, 2) / t2.sample_size)) as t_statistic,
          -- Effect size (Cohen's d)
          (ABS(t1.mean - t2.mean)) / SQRT(((t1.sample_size - 1) * POWER(t1.stddev, 2) + (t2.sample_size - 1) * POWER(t2.stddev, 2)) / (t1.sample_size + t2.sample_size - 2)) as effect_size,
          -- Sample size for 95% confidence
          CASE 
            WHEN ABS(t1.mean - t2.mean) > 0 THEN 
              POWER(1.96 * SQRT((POWER(t1.stddev, 2) / t1.sample_size) + (POWER(t2.stddev, 2) / t2.sample_size)) / ABS(t1.mean - t2.mean), 2)
            ELSE NULL 
          END as required_sample_size
        FROM test_metrics t1
        CROSS JOIN test_metrics t2
        WHERE t1.variant_name != t2.variant_name
      )
      SELECT 
        variant1,
        variant2,
        mean1,
        mean2,
        n1,
        n2,
        t_statistic,
        effect_size,
        required_sample_size,
        -- Statistical significance at 95% confidence (|t| > 1.96)
        CASE WHEN ABS(t_statistic) > 1.96 THEN true ELSE false END as is_significant,
        -- Practical significance (effect size > 0.2 is small, > 0.5 is medium, > 0.8 is large)
        CASE 
          WHEN effect_size >= 0.8 THEN 'Large'
          WHEN effect_size >= 0.5 THEN 'Medium'
          WHEN effect_size >= 0.2 THEN 'Small'
          ELSE 'Negligible'
        END as practical_significance
      FROM significance_calculation
    `;

    try {
      const result = await this.pool.query(query, [testId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to calculate test significance: ${error.message}`);
    }
  }

  // Competitive Analysis
  async analyzeCompetition(productCategory?: string): Promise<CompetitiveAnalysis[]> {
    const query = `
      WITH competitor_metrics AS (
        SELECT 
          CURRENT_DATE as analysis_date,
          p.category_id,
          p.seller_id,
          s.business_name as competitor_name,
          COUNT(DISTINCT p.id) as total_products,
          AVG(p.price) as average_price,
          MIN(p.price) as price_range_min,
          MAX(p.price) as price_range_max,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as sales_volume,
          SUM(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'order_value')::numeric ELSE 0 END) as sales_value,
          -- Calculate market share (simplified)
          (COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END)::float / 
           SUM(COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END)) OVER (PARTITION BY p.category_id)) * 100 as market_share_percentage,
          -- Customer satisfaction proxy
          AVG(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'rating')::numeric END) as customer_rating_average,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as review_count
        FROM products p
        JOIN sellers s ON p.seller_id = s.id
        LEFT JOIN buyer_behavior_analytics bba ON p.id = bba.product_id
        WHERE p.is_active = true
          ${productCategory ? 'AND p.category_id = $1' : ''}
          AND bba.timestamp >= CURRENT_DATE - INTERVAL '90 days'
        GROUP BY p.category_id, p.seller_id, s.business_name
      ),
      competitive_scoring AS (
        SELECT 
          analysis_date,
          category_id,
          competitor_name,
          market_share_percentage,
          total_products,
          average_price,
          price_range_min,
          price_range_max,
          sales_volume,
          sales_value,
          customer_rating_average,
          review_count,
          -- Calculate competitive scores (0-100)
          LEAST(100, GREATEST(0, 
            (market_share_percentage * 10) + 
            (COALESCE(customer_rating_average, 0) * 10) +
            (CASE WHEN sales_volume > 100 THEN 20 WHEN sales_volume > 50 THEN 15 ELSE 10 END)
          )) as fulfillment_speed_score,
          LEAST(100, GREATEST(0, COALESCE(customer_rating_average, 0) * 20)) as product_quality_score,
          LEAST(100, GREATEST(0, (review_count / 10) + (COALESCE(customer_rating_average, 0) * 10))) as customer_service_score
        FROM competitor_metrics
      )
      INSERT INTO competitive_analysis (
        analysis_date, product_category, competitor_name, market_share_percentage, total_products,
        average_price, price_range_min, price_range_max, sales_volume, sales_value,
        customer_rating_average, review_count, fulfillment_speed_score, product_quality_score,
        customer_service_score
      )
      SELECT 
        analysis_date,
        category_id::text,
        competitor_name,
        market_share_percentage,
        total_products,
        average_price,
        price_range_min,
        price_range_max,
        sales_volume,
        sales_value,
        customer_rating_average,
        review_count,
        fulfillment_speed_score,
        product_quality_score,
        customer_service_score
      FROM competitive_scoring
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, productCategory ? [productCategory] : []);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to analyze competition: ${error.message}`);
    }
  }

  // Seasonal Trend Analysis
  async analyzeSeasonalTrends(categoryId?: number): Promise<SeasonalTrend[]> {
    const query = `
      WITH seasonal_data AS (
        SELECT 
          p.category_id,
          p.id as product_id,
          EXTRACT(year FROM bba.timestamp) as year,
          EXTRACT(month FROM bba.timestamp) as month,
          CASE 
            WHEN EXTRACT(month FROM bba.timestamp) IN (3, 4, 5) THEN 'spring'
            WHEN EXTRACT(month FROM bba.timestamp) IN (6, 7, 8) THEN 'summer'
            WHEN EXTRACT(month FROM bba.timestamp) IN (9, 10, 11) THEN 'fall'
            WHEN EXTRACT(month FROM bba.timestamp) IN (12, 1, 2) THEN 'winter'
          END as season_type,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as sales_count,
          SUM(CASE WHEN bba.event_type = 'purchase' THEN (bba.event_data->>'order_value')::numeric ELSE 0 END) as sales_value,
          COUNT(DISTINCT bba.buyer_id) as unique_customers
        FROM products p
        JOIN buyer_behavior_analytics bba ON p.id = bba.product_id
        WHERE bba.timestamp >= CURRENT_DATE - INTERVAL '2 years'
          ${categoryId ? 'AND p.category_id = $1' : ''}
          AND bba.event_type IN ('purchase', 'view', 'cart')
        GROUP BY p.category_id, p.id, EXTRACT(year FROM bba.timestamp), EXTRACT(month FROM bba.timestamp)
      ),
      seasonal_analysis AS (
        SELECT 
          category_id,
          product_id,
          year,
          season_type,
          month,
          -- Calculate multipliers relative to annual average
          sales_count::float / AVG(sales_count) OVER (PARTITION BY category_id, product_id) as demand_multiplier,
          sales_value::float / AVG(sales_value) OVER (PARTITION BY category_id, product_id) as sales_multiplier,
          -- Estimate price adjustment factor (assume price correlation with demand)
          LEAST(1.5, GREATEST(0.5, sales_count::float / AVG(sales_count) OVER (PARTITION BY category_id, product_id))) as price_adjustment_factor,
          -- Calculate trend strength (coefficient of variation)
          100 - (STDDEV(sales_count) OVER (PARTITION BY category_id, product_id) / NULLIF(AVG(sales_count) OVER (PARTITION BY category_id, product_id), 0) * 100) as trend_strength
        FROM seasonal_data
      ),
      planning_recommendations AS (
        SELECT 
          *,
          -- Inventory impact scoring
          CASE 
            WHEN demand_multiplier >= 1.3 THEN 'High'
            WHEN demand_multiplier >= 1.1 THEN 'Medium'
            ELSE 'Low'
          END as inventory_impact_category,
          -- Marketing impact scoring
          CASE 
            WHEN sales_multiplier >= 1.3 THEN 'High'
            WHEN sales_multiplier >= 1.1 THEN 'Medium'
            ELSE 'Low'
          END as marketing_impact_category,
          -- Generate recommendations
          jsonb_build_object(
            'inventory', CASE 
              WHEN demand_multiplier >= 1.3 THEN 'Increase inventory by 50% for this season'
              WHEN demand_multiplier >= 1.1 THEN 'Increase inventory by 20% for this season'
              ELSE 'Maintain normal inventory levels'
            END,
            'pricing', CASE 
              WHEN price_adjustment_factor > 1.2 THEN 'Consider price increase due to high demand'
              WHEN price_adjustment_factor < 0.8 THEN 'Consider promotional pricing to boost demand'
              ELSE 'Maintain current pricing strategy'
            END,
            'marketing', CASE 
              WHEN marketing_impact_category = 'High' THEN 'Increase marketing spend for this season'
              WHEN marketing_impact_category = 'Medium' THEN 'Maintain current marketing spend'
              ELSE 'Consider targeted promotions to boost seasonal sales'
            END
          ) as recommendations
        FROM seasonal_analysis
      )
      INSERT INTO seasonal_trends (
        category_id, product_id, season_type, year, month,
        demand_multiplier, sales_multiplier, price_adjustment_factor,
        inventory_impact, marketing_impact, trend_strength,
        historical_data, planning_recommendations
      )
      SELECT 
        category_id,
        product_id,
        season_type,
        year,
        month,
        demand_multiplier,
        sales_multiplier,
        price_adjustment_factor,
        trend_strength * 10 as inventory_impact, -- Convert to percentage
        trend_strength * 8 as marketing_impact,  -- Convert to percentage
        trend_strength,
        jsonb_build_object('demand_multiplier', demand_multiplier, 'sales_multiplier', sales_multiplier),
        recommendations
      FROM planning_recommendations
      WHERE year >= EXTRACT(year FROM CURRENT_DATE) - 1 -- Include current and previous year
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, categoryId ? [categoryId] : []);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to analyze seasonal trends: ${error.message}`);
    }
  }

  // Marketplace Reports
  async createMarketplaceReport(report: MarketplaceReport): Promise<MarketplaceReport> {
    const query = `
      INSERT INTO marketplace_reports (
        report_name, report_type, description, report_config, query_definitions,
        visualization_configs, scheduled_config, access_permissions, tags,
        is_public, is_template, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      report.report_name,
      report.report_type,
      report.description,
      report.report_config,
      report.query_definitions,
      report.visualization_configs || {},
      report.scheduled_config || {},
      report.access_permissions || {},
      report.tags || [],
      report.is_public || false,
      report.is_template || false,
      report.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create marketplace report: ${error.message}`);
    }
  }

  async executeMarketplaceReport(reportId: number, params: Record<string, any> = {}): Promise<any> {
    // Get report definition
    const reportQuery = 'SELECT * FROM marketplace_reports WHERE id = $1';
    const reportResult = await this.pool.query(reportQuery, [reportId]);
    
    if (reportResult.rows.length === 0) {
      throw new Error('Report not found');
    }

    const report = reportResult.rows[0];
    const executionResults: Record<string, any> = {};

    // Execute each query in the report
    for (const [key, query] of Object.entries(report.query_definitions)) {
      try {
        let queryText = query as string;
        
        // Replace parameters in query
        Object.entries(params).forEach(([paramKey, paramValue]) => {
          const regex = new RegExp(`:${paramKey}`, 'g');
          queryText = queryText.replace(regex, typeof paramValue === 'string' ? `'${paramValue}'` : paramValue.toString());
        });

        const queryResult = await this.pool.query(queryText);
        executionResults[key] = queryResult.rows;
      } catch (error) {
        executionResults[key] = { error: error.message };
      }
    }

    // Store execution record
    const executionQuery = `
      INSERT INTO marketplace_report_executions (report_id, execution_status, execution_params, result_data)
      VALUES ($1, 'completed', $2, $3)
      RETURNING *
    `;

    await this.pool.query(executionQuery, [reportId, params, executionResults]);

    return {
      report_id: reportId,
      report_name: report.report_name,
      execution_results: executionResults,
      executed_at: new Date()
    };
  }

  // Dashboard Creation
  async createDashboard(config: {
    name: string;
    type: 'seller' | 'buyer' | 'market' | 'competitive' | 'custom';
    widgets: any[];
    filters: any[];
    layout: any;
    created_by: number;
  }): Promise<any> {
    const query = `
      INSERT INTO marketplace_reports (
        report_name, report_type, description, report_config, created_by, is_public
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const reportConfig = {
      dashboard_config: {
        widgets: config.widgets,
        filters: config.filters,
        layout: config.layout
      },
      dashboard_type: config.type
    };

    try {
      const result = await this.pool.query(query, [
        config.name,
        'custom',
        `${config.type} dashboard`,
        reportConfig,
        config.created_by,
        false
      ]);

      this.eventEmitter.emit('dashboardCreated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create dashboard: ${error.message}`);
    }
  }

  // Real-time Analytics
  async getRealtimeMetrics(): Promise<any> {
    const query = `
      WITH current_metrics AS (
        SELECT 
          -- Current day metrics
          COUNT(DISTINCT CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'view' THEN session_id END) as daily_unique_visitors,
          COUNT(CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'purchase' THEN 1 END) as daily_orders,
          SUM(CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'purchase' THEN (event_data->>'order_value')::numeric ELSE 0 END) as daily_revenue,
          COUNT(DISTINCT CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'purchase' THEN buyer_id END) as daily_unique_buyers,
          -- Conversion rate
          CASE 
            WHEN COUNT(DISTINCT CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'view' THEN session_id END) > 0 THEN
              (COUNT(DISTINCT CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'purchase' THEN session_id END)::float / 
               COUNT(DISTINCT CASE WHEN DATE(timestamp) = CURRENT_DATE AND event_type = 'view' THEN session_id END)) * 100
            ELSE 0
          END as conversion_rate,
          -- Hourly activity for charts
          EXTRACT(hour FROM timestamp) as hour,
          COUNT(*) as event_count
        FROM buyer_behavior_analytics
        WHERE timestamp >= CURRENT_DATE - INTERVAL '1 day'
        GROUP BY EXTRACT(hour FROM timestamp)
      ),
      top_products AS (
        SELECT 
          bba.product_id,
          p.name,
          COUNT(*) as views,
          COUNT(CASE WHEN bba.event_type = 'purchase' THEN 1 END) as purchases
        FROM buyer_behavior_analytics bba
        JOIN products p ON bba.product_id = p.id
        WHERE DATE(bba.timestamp) = CURRENT_DATE
        GROUP BY bba.product_id, p.name
        ORDER BY views DESC
        LIMIT 10
      ),
      geographic_breakdown AS (
        SELECT 
          (geographic_data->>'country') as country,
          COUNT(*) as visitor_count,
          COUNT(CASE WHEN event_type = 'purchase' THEN 1 END) as orders
        FROM buyer_behavior_analytics
        WHERE DATE(timestamp) = CURRENT_DATE
          AND geographic_data ? 'country'
        GROUP BY country
        ORDER BY visitor_count DESC
        LIMIT 10
      )
      SELECT 
        (SELECT json_agg(current_metrics) FROM current_metrics) as hourly_metrics,
        (SELECT SUM(daily_unique_visitors) FROM current_metrics) as daily_unique_visitors,
        (SELECT SUM(daily_orders) FROM current_metrics) as daily_orders,
        (SELECT SUM(daily_revenue) FROM current_metrics) as daily_revenue,
        (SELECT SUM(daily_unique_buyers) FROM current_metrics) as daily_unique_buyers,
        (SELECT AVG(conversion_rate) FROM current_metrics) as conversion_rate,
        (SELECT json_agg(top_products) FROM top_products) as top_products,
        (SELECT json_agg(geographic_breakdown) FROM geographic_breakdown) as geographic_data
    `;

    try {
      const result = await this.pool.query(query);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to get realtime metrics: ${error.message}`);
    }
  }

  // Health check and monitoring
  async healthCheck(): Promise<{ status: string; timestamp: Date; database: string; analytics_health: any }> {
    try {
      const dbResult = await this.pool.query('SELECT NOW() as current_time, pg_postmaster_start_time() as start_time');
      const analyticsQuery = `
        SELECT 
          (SELECT COUNT(*) FROM seller_analytics WHERE created_at >= CURRENT_DATE - INTERVAL '1 day') as daily_seller_analytics,
          (SELECT COUNT(*) FROM buyer_behavior_analytics WHERE timestamp >= CURRENT_DATE - INTERVAL '1 day') as daily_events,
          (SELECT COUNT(*) FROM market_trends WHERE created_at >= CURRENT_DATE - INTERVAL '1 week') as weekly_trends,
          (SELECT COUNT(*) FROM pricing_optimization WHERE created_at >= CURRENT_DATE - INTERVAL '1 day') as daily_pricing_updates
      `;
      const analyticsResult = await this.pool.query(analyticsQuery);

      return {
        status: 'healthy',
        timestamp: new Date(),
        database: 'connected',
        analytics_health: analyticsResult.rows[0]
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date(),
        database: 'error',
        analytics_health: { error: error.message }
      };
    }
  }

  // Event handling
  onSellerAnalyticsCreated(callback: (analytics: SellerAnalytics) => void) {
    this.eventEmitter.on('sellerAnalyticsCreated', callback);
  }

  onBuyerEventTracked(callback: (event: BuyerBehaviorEvent) => void) {
    this.eventEmitter.on('buyerEventTracked', callback);
  }

  onDashboardCreated(callback: (dashboard: any) => void) {
    this.eventEmitter.on('dashboardCreated', callback);
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
  }
}