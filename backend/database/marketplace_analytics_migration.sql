-- Comprehensive Marketplace Analytics Database Schema
-- This migration creates tables for marketplace analytics, insights, and business intelligence

-- Seller analytics tables
CREATE TABLE IF NOT EXISTS seller_analytics (
    id SERIAL PRIMARY KEY,
    seller_id INTEGER NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_revenue DECIMAL(15,2) DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    average_order_value DECIMAL(10,2) DEFAULT 0,
    conversion_rate DECIMAL(5,2) DEFAULT 0,
    return_rate DECIMAL(5,2) DEFAULT 0,
    customer_satisfaction_score DECIMAL(3,2) DEFAULT 0,
    listing_views INTEGER DEFAULT 0,
    click_through_rate DECIMAL(5,2) DEFAULT 0,
    cart_abandonment_rate DECIMAL(5,2) DEFAULT 0,
    repeat_customer_rate DECIMAL(5,2) DEFAULT 0,
    product_performance JSONB DEFAULT '{}',
    competitor_analysis JSONB DEFAULT '{}',
    revenue_breakdown JSONB DEFAULT '{}',
    traffic_sources JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(seller_id, period_start, period_end)
);

-- Buyer behavior tracking
CREATE TABLE IF NOT EXISTS buyer_behavior_analytics (
    id SERIAL PRIMARY KEY,
    buyer_id INTEGER,
    session_id VARCHAR(255) NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'view', 'click', 'cart', 'purchase', 'search', 'browse'
    event_data JSONB NOT NULL,
    product_id INTEGER,
    seller_id INTEGER,
    category_id INTEGER,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    referrer_url TEXT,
    landing_page TEXT,
    session_duration INTEGER, -- seconds
    page_views INTEGER DEFAULT 1,
    bounce_flag BOOLEAN DEFAULT false,
    geographic_data JSONB DEFAULT '{}'
);

-- Market trends analysis
CREATE TABLE IF NOT EXISTS market_trends (
    id SERIAL PRIMARY KEY,
    category_id INTEGER,
    trend_name VARCHAR(255) NOT NULL,
    period_type VARCHAR(20) NOT NULL, -- 'daily', 'weekly', 'monthly', 'quarterly', 'yearly'
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_sales_volume DECIMAL(15,2) DEFAULT 0,
    total_sales_value DECIMAL(15,2) DEFAULT 0,
    average_price DECIMAL(10,2) DEFAULT 0,
    sales_growth_rate DECIMAL(5,2) DEFAULT 0,
    demand_index DECIMAL(8,2) DEFAULT 0, -- 0-100 scale
    supply_index DECIMAL(8,2) DEFAULT 0, -- 0-100 scale
    price_trend VARCHAR(20), -- 'increasing', 'decreasing', 'stable'
    demand_forecast JSONB DEFAULT '{}',
    seasonal_factors JSONB DEFAULT '{}',
    geographic_breakdown JSONB DEFAULT '{}',
    demographic_breakdown JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pricing optimization
CREATE TABLE IF NOT EXISTS pricing_optimization (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL,
    seller_id INTEGER NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    recommended_price DECIMAL(10,2) NOT NULL,
    price_range_min DECIMAL(10,2),
    price_range_max DECIMAL(10,2),
    price_elasticity DECIMAL(6,2),
    competitor_price_avg DECIMAL(10,2),
    competitor_price_min DECIMAL(10,2),
    competitor_price_max DECIMAL(10,2),
    demand_sensitivity_score DECIMAL(5,2),
    profitability_impact DECIMAL(5,2),
    recommendation_confidence DECIMAL(5,2), -- 0-100
    recommendation_reason TEXT,
    price_optimization_data JSONB DEFAULT '{}',
    projected_revenue_change DECIMAL(10,2),
    projected_volume_change INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Demand forecasting
CREATE TABLE IF NOT EXISTS demand_forecasting (
    id SERIAL PRIMARY KEY,
    product_id INTEGER,
    category_id INTEGER,
    seller_id INTEGER,
    forecast_date DATE NOT NULL,
    forecast_period VARCHAR(20) NOT NULL, -- '1day', '1week', '1month', '3months', '6months', '1year'
    forecasted_demand DECIMAL(12,2) NOT NULL,
    forecasted_revenue DECIMAL(15,2) NOT NULL,
    confidence_interval_lower DECIMAL(12,2),
    confidence_interval_upper DECIMAL(12,2),
    forecast_accuracy DECIMAL(5,2), -- historical accuracy percentage
    seasonal_adjustment DECIMAL(5,2),
    trend_factor DECIMAL(5,2),
    external_factors JSONB DEFAULT '{}',
    model_used VARCHAR(100),
    forecast_variables JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    actual_demand DECIMAL(12,2), -- filled in later for accuracy calculation
    accuracy_calculated_at TIMESTAMP WITH TIME ZONE
);

-- Inventory management analytics
CREATE TABLE IF NOT EXISTS inventory_analytics (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL,
    seller_id INTEGER NOT NULL,
    analysis_date DATE NOT NULL,
    current_stock_level INTEGER DEFAULT 0,
    reorder_point INTEGER DEFAULT 0,
    optimal_stock_level INTEGER DEFAULT 0,
    stock_turnover_rate DECIMAL(5,2),
    days_of_inventory DECIMAL(5,2),
    stockout_risk_score DECIMAL(5,2), -- 0-100
    overstock_risk_score DECIMAL(5,2), -- 0-100
    restock_recommendation JSONB DEFAULT '{}',
    storage_cost_per_unit DECIMAL(8,4),
    holding_cost_rate DECIMAL(5,2),
    shortage_cost DECIMAL(8,2),
    excess_cost DECIMAL(8,2),
    inventory_optimization_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- A/B Testing for marketplace features
CREATE TABLE IF NOT EXISTS marketplace_ab_tests (
    id SERIAL PRIMARY KEY,
    test_name VARCHAR(255) NOT NULL,
    test_description TEXT,
    feature_type VARCHAR(50) NOT NULL, -- 'search_algorithm', 'recommendations', 'pricing', 'ui_layout', 'promotions'
    test_config JSONB NOT NULL DEFAULT '{}',
    control_config JSONB NOT NULL DEFAULT '{}',
    variant_config JSONB NOT NULL DEFAULT '{}',
    target_audience JSONB DEFAULT '{}',
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'running', 'paused', 'completed', 'cancelled'
    success_metrics JSONB NOT NULL DEFAULT '{}',
    traffic_allocation JSONB NOT NULL DEFAULT '{}', -- {'control': 50, 'variant_a': 25, 'variant_b': 25}
    sample_size_needed INTEGER,
    current_sample_size INTEGER DEFAULT 0,
    statistical_significance DECIMAL(5,2) DEFAULT 0,
    created_by INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- A/B Test results
CREATE TABLE IF NOT EXISTS marketplace_ab_test_results (
    id SERIAL PRIMARY KEY,
    test_id INTEGER REFERENCES marketplace_ab_tests(id) ON DELETE CASCADE,
    variant_name VARCHAR(50) NOT NULL, -- 'control', 'variant_a', 'variant_b', etc.
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4) NOT NULL,
    sample_size INTEGER NOT NULL,
    confidence_level DECIMAL(5,2),
    p_value DECIMAL(10,8),
    statistical_significance BOOLEAN DEFAULT false,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Competitive analysis
CREATE TABLE IF NOT EXISTS competitive_analysis (
    id SERIAL PRIMARY KEY,
    analysis_date DATE NOT NULL,
    product_category VARCHAR(100),
    competitor_name VARCHAR(255) NOT NULL,
    competitor_id INTEGER,
    market_share_percentage DECIMAL(5,2),
    total_products INTEGER DEFAULT 0,
    average_price DECIMAL(10,2),
    price_range_min DECIMAL(10,2),
    price_range_max DECIMAL(10,2),
    sales_volume DECIMAL(12,2),
    sales_value DECIMAL(15,2),
    customer_rating_average DECIMAL(3,2),
    review_count INTEGER DEFAULT 0,
    fulfillment_speed_score DECIMAL(5,2),
    product_quality_score DECIMAL(5,2),
    customer_service_score DECIMAL(5,2),
    competitive_advantages JSONB DEFAULT '{}',
    competitive_disadvantages JSONB DEFAULT '{}',
    market_positioning JSONB DEFAULT '{}',
    benchmark_metrics JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seasonal trend analysis
CREATE TABLE IF NOT EXISTS seasonal_trends (
    id SERIAL PRIMARY KEY,
    category_id INTEGER,
    product_id INTEGER,
    season_type VARCHAR(20) NOT NULL, -- 'spring', 'summer', 'fall', 'winter', 'holiday', 'back_to_school'
    year INTEGER NOT NULL,
    month INTEGER, -- for monthly patterns
    demand_multiplier DECIMAL(5,3), -- e.g., 1.5 for 50% increase
    sales_multiplier DECIMAL(5,3),
    price_adjustment_factor DECIMAL(5,3),
    inventory_impact DECIMAL(5,2),
    marketing_impact DECIMAL(5,2),
    trend_strength DECIMAL(5,2), -- 0-100 confidence
    historical_data JSONB DEFAULT '{}',
    forecast_data JSONB DEFAULT '{}',
    planning_recommendations JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Marketplace KPI tracking
CREATE TABLE IF NOT EXISTS marketplace_kpis (
    id SERIAL PRIMARY KEY,
    kpi_name VARCHAR(100) NOT NULL,
    kpi_category VARCHAR(50) NOT NULL, -- 'revenue', 'user_engagement', 'operational', 'financial'
    period_type VARCHAR(20) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    target_value DECIMAL(15,4),
    actual_value DECIMAL(15,4),
    variance_percentage DECIMAL(5,2),
    trend_direction VARCHAR(20), -- 'improving', 'declining', 'stable'
    benchmark_value DECIMAL(15,4),
    industry_average DECIMAL(15,4),
    data_source VARCHAR(100),
    calculation_method TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Custom reports and dashboards
CREATE TABLE IF NOT EXISTS marketplace_reports (
    id SERIAL PRIMARY KEY,
    report_name VARCHAR(255) NOT NULL,
    report_type VARCHAR(50) NOT NULL, -- 'seller_performance', 'buyer_insights', 'market_trends', 'competitive', 'custom'
    description TEXT,
    report_config JSONB NOT NULL DEFAULT '{}',
    query_definitions JSONB NOT NULL DEFAULT '{}',
    visualization_configs JSONB DEFAULT '{}',
    scheduled_config JSONB DEFAULT '{}',
    access_permissions JSONB DEFAULT '{}',
    tags JSONB DEFAULT '[]',
    is_public BOOLEAN DEFAULT false,
    is_template BOOLEAN DEFAULT false,
    created_by INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report executions tracking
CREATE TABLE IF NOT EXISTS marketplace_report_executions (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES marketplace_reports(id) ON DELETE CASCADE,
    execution_status VARCHAR(20) DEFAULT 'pending',
    execution_params JSONB DEFAULT '{}',
    result_data JSONB,
    execution_time_ms INTEGER,
    error_message TEXT,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    executed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_seller_analytics_seller_id ON seller_analytics(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_analytics_period ON seller_analytics(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_buyer_behavior_timestamp ON buyer_behavior_analytics(timestamp);
CREATE INDEX IF NOT EXISTS idx_buyer_behavior_buyer_id ON buyer_behavior_analytics(buyer_id);
CREATE INDEX IF NOT EXISTS idx_buyer_behavior_event_type ON buyer_behavior_analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_buyer_behavior_product_id ON buyer_behavior_analytics(product_id);
CREATE INDEX IF NOT EXISTS idx_market_trends_category ON market_trends(category_id);
CREATE INDEX IF NOT EXISTS idx_market_trends_period ON market_trends(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_pricing_optimization_product ON pricing_optimization(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_optimization_seller ON pricing_optimization(seller_id);
CREATE INDEX IF NOT EXISTS idx_demand_forecasting_product ON demand_forecasting(product_id);
CREATE INDEX IF NOT EXISTS idx_demand_forecasting_period ON demand_forecasting(forecast_date, forecast_period);
CREATE INDEX IF NOT EXISTS idx_inventory_analytics_product ON inventory_analytics(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_analytics_seller ON inventory_analytics(seller_id);
CREATE INDEX IF NOT EXISTS idx_ab_tests_status ON marketplace_ab_tests(status);
CREATE INDEX IF NOT EXISTS idx_ab_tests_dates ON marketplace_ab_tests(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_competitive_analysis_date ON competitive_analysis(analysis_date);
CREATE INDEX IF NOT EXISTS idx_seasonal_trends_category ON seasonal_trends(category_id);
CREATE INDEX IF NOT EXISTS idx_seasonal_trends_year ON seasonal_trends(year, season_type);
CREATE INDEX IF NOT EXISTS idx_marketplace_kpis_category ON marketplace_kpis(kpi_category);
CREATE INDEX IF NOT EXISTS idx_marketplace_kpis_period ON marketplace_kpis(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_marketplace_reports_type ON marketplace_reports(report_type);
CREATE INDEX IF NOT EXISTS idx_marketplace_report_executions_report ON marketplace_report_executions(report_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_report_executions_status ON marketplace_report_executions(execution_status);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_seller_analytics_period_seller ON seller_analytics(period_start, period_end, seller_id);
CREATE INDEX IF NOT EXISTS idx_buyer_behavior_composite ON buyer_behavior_analytics(timestamp, event_type, product_id);
CREATE INDEX IF NOT EXISTS idx_market_trends_composite ON market_trends(category_id, period_type, period_start);

-- Functions for updating timestamps
CREATE OR REPLACE FUNCTION update_marketplace_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_seller_analytics_updated_at BEFORE UPDATE ON seller_analytics FOR EACH ROW EXECUTE PROCEDURE update_marketplace_updated_at_column();
CREATE TRIGGER update_marketplace_ab_tests_updated_at BEFORE UPDATE ON marketplace_ab_tests FOR EACH ROW EXECUTE PROCEDURE update_marketplace_updated_at_column();
CREATE TRIGGER update_marketplace_reports_updated_at BEFORE UPDATE ON marketplace_reports FOR EACH ROW EXECUTE PROCEDURE update_marketplace_updated_at_column();

-- Views for common analytics queries
CREATE OR REPLACE VIEW seller_performance_summary AS
SELECT 
    sa.seller_id,
    sa.period_start,
    sa.period_end,
    sa.total_revenue,
    sa.total_orders,
    sa.average_order_value,
    sa.conversion_rate,
    sa.customer_satisfaction_score,
    sa.listing_views,
    sa.click_through_rate,
    -- Calculate rank within period
    ROW_NUMBER() OVER (PARTITION BY sa.period_start, sa.period_end ORDER BY sa.total_revenue DESC) as revenue_rank,
    COUNT(*) OVER (PARTITION BY sa.period_start, sa.period_end) as total_sellers_in_period
FROM seller_analytics sa
WHERE sa.period_start >= CURRENT_DATE - INTERVAL '1 year'
ORDER BY sa.period_start DESC, sa.total_revenue DESC;

-- View for market trends summary
CREATE OR REPLACE VIEW market_trends_summary AS
SELECT 
    mt.category_id,
    mt.period_type,
    DATE_TRUNC(mt.period_type, mt.period_start) as period,
    SUM(mt.total_sales_volume) as total_volume,
    SUM(mt.total_sales_value) as total_value,
    AVG(mt.average_price) as avg_price,
    AVG(mt.demand_index) as avg_demand_index,
    AVG(mt.supply_index) as avg_supply_index,
    -- Calculate growth rate
    (SUM(mt.total_sales_value) - LAG(SUM(mt.total_sales_value)) OVER (PARTITION BY mt.category_id ORDER BY DATE_TRUNC(mt.period_type, mt.period_start))) / 
    NULLIF(LAG(SUM(mt.total_sales_value)) OVER (PARTITION BY mt.category_id ORDER BY DATE_TRUNC(mt.period_type, mt.period_start)), 0) * 100 as growth_rate
FROM market_trends mt
WHERE mt.period_start >= CURRENT_DATE - INTERVAL '2 years'
GROUP BY mt.category_id, mt.period_type, DATE_TRUNC(mt.period_type, mt.period_start)
ORDER BY mt.category_id, period;

-- View for competitive benchmarking
CREATE OR REPLACE VIEW competitive_benchmarking AS
SELECT 
    ca.analysis_date,
    ca.competitor_name,
    ca.product_category,
    ca.market_share_percentage,
    ca.average_price,
    ca.sales_volume,
    ca.sales_value,
    ca.customer_rating_average,
    -- Calculate percentiles within category and date
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ca.market_share_percentage) OVER (PARTITION BY ca.analysis_date, ca.product_category) as median_market_share,
    PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY ca.average_price) OVER (PARTITION BY ca.analysis_date, ca.product_category) as price_75th_percentile
FROM competitive_analysis ca
WHERE ca.analysis_date >= CURRENT_DATE - INTERVAL '1 year'
ORDER BY ca.analysis_date DESC, ca.market_share_percentage DESC;

-- Insert sample data for testing
INSERT INTO marketplace_reports (report_name, report_type, description, report_config, query_definitions, created_by) VALUES
('Seller Performance Dashboard', 'seller_performance', 'Comprehensive seller performance analytics with KPIs and trends', 
 '{
    "widgets": [
        {"id": "total_revenue", "type": "kpi", "title": "Total Revenue"},
        {"id": "order_volume", "type": "kpi", "title": "Order Volume"},
        {"id": "conversion_rate", "type": "gauge", "title": "Conversion Rate"},
        {"id": "revenue_trend", "type": "line_chart", "title": "Revenue Trend"},
        {"id": "top_products", "type": "bar_chart", "title": "Top Products"}
    ],
    "filters": [
        {"field": "date_range", "type": "daterange", "default": "last_30_days"},
        {"field": "seller_id", "type": "multiselect", "required": false}
    ]
 }',
 '{
    "total_revenue": "SELECT SUM(total_revenue) as value FROM seller_analytics WHERE period_start >= :start_date AND period_end <= :end_date",
    "order_volume": "SELECT SUM(total_orders) as value FROM seller_analytics WHERE period_start >= :start_date AND period_end <= :end_date",
    "conversion_rate": "SELECT AVG(conversion_rate) as value FROM seller_analytics WHERE period_start >= :start_date AND period_end <= :end_date",
    "revenue_trend": "SELECT period_start as date, SUM(total_revenue) as revenue FROM seller_analytics GROUP BY period_start ORDER BY period_start",
    "top_products": "SELECT jsonb_array_elements_text(product_performance->''top_products'') as product, SUM(total_revenue) as revenue FROM seller_analytics GROUP BY product ORDER BY revenue DESC LIMIT 10"
 }',
 1),
('Market Trends Analysis', 'market_trends', 'Market trends and demand forecasting analytics',
 '{
    "widgets": [
        {"id": "demand_index", "type": "heatmap", "title": "Demand Index by Category"},
        {"id": "sales_growth", "type": "line_chart", "title": "Sales Growth Rate"},
        {"id": "price_trends", "type": "area_chart", "title": "Price Trends"},
        {"id": "forecast", "type": "prediction_chart", "title": "Demand Forecast"}
    ]
 }',
 '{
    "demand_index": "SELECT category_id, AVG(demand_index) as demand FROM market_trends GROUP BY category_id",
    "sales_growth": "SELECT period_start, AVG(sales_growth_rate) as growth FROM market_trends GROUP BY period_start ORDER BY period_start",
    "price_trends": "SELECT period_start, AVG(average_price) as price FROM market_trends GROUP BY period_start ORDER BY period_start",
    "forecast": "SELECT forecast_date, forecasted_demand FROM demand_forecasting WHERE forecast_date >= CURRENT_DATE ORDER BY forecast_date"
 }',
 1),
('Competitive Intelligence', 'competitive', 'Competitive analysis and benchmarking',
 '{
    "widgets": [
        {"id": "market_share", "type": "pie_chart", "title": "Market Share Distribution"},
        {"id": "price_comparison", "type": "bar_chart", "title": "Price Comparison"},
        {"id": "quality_scores", "type": "radar_chart", "title": "Quality Scores Comparison"}
    ]
 }',
 '{
    "market_share": "SELECT competitor_name, market_share_percentage FROM competitive_analysis WHERE analysis_date = (SELECT MAX(analysis_date) FROM competitive_analysis)",
    "price_comparison": "SELECT competitor_name, average_price FROM competitive_analysis WHERE analysis_date = (SELECT MAX(analysis_date) FROM competitive_analysis)",
    "quality_scores": "SELECT competitor_name, customer_rating_average, review_count FROM competitive_analysis WHERE analysis_date = (SELECT MAX(analysis_date) FROM competitive_analysis)"
 }',
 1);