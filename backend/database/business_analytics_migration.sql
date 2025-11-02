-- Business Analytics Dashboard Migration
-- Creates tables for KPIs, revenue metrics, user analytics, cohorts, trends, and insights

-- KPI Definitions
CREATE TABLE IF NOT EXISTS kpi_definitions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL, -- 'financial', 'operational', 'customer', 'growth'
    calculation_method TEXT NOT NULL,
    data_source VARCHAR(255) NOT NULL,
    refresh_frequency VARCHAR(20) NOT NULL DEFAULT 'daily', -- 'real_time', 'hourly', 'daily', 'weekly', 'monthly'
    targets JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Business Metrics (calculated values)
CREATE TABLE IF NOT EXISTS business_metrics (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(255) NOT NULL,
    metric_type VARCHAR(50) NOT NULL, -- 'kpi', 'revenue', 'user', 'product', 'operational'
    current_value DECIMAL(15,4) NOT NULL,
    previous_value DECIMAL(15,4) DEFAULT 0,
    target_value DECIMAL(15,4),
    unit VARCHAR(50),
    format VARCHAR(20) DEFAULT 'number', -- 'number', 'currency', 'percentage', 'duration'
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

-- Revenue Metrics
CREATE TABLE IF NOT EXISTS revenue_metrics (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    mrr DECIMAL(15,4) NOT NULL DEFAULT 0, -- Monthly Recurring Revenue
    arr DECIMAL(15,4) NOT NULL DEFAULT 0, -- Annual Recurring Revenue
    new_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    expansion_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    contraction_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    churned_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    net_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    gross_revenue DECIMAL(15,4) NOT NULL DEFAULT 0,
    net_dollar_retention DECIMAL(5,2) NOT NULL DEFAULT 0,
    customer_count INTEGER NOT NULL DEFAULT 0,
    new_customers INTEGER NOT NULL DEFAULT 0,
    churned_customers INTEGER NOT NULL DEFAULT 0,
    average_revenue_per_user DECIMAL(10,4) NOT NULL DEFAULT 0,
    average_revenue_per_account DECIMAL(10,4) NOT NULL DEFAULT 0,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date)
);

-- User Analytics
CREATE TABLE IF NOT EXISTS user_analytics (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    total_users INTEGER NOT NULL DEFAULT 0,
    active_users INTEGER NOT NULL DEFAULT 0,
    new_users INTEGER NOT NULL DEFAULT 0,
    returning_users INTEGER NOT NULL DEFAULT 0,
    churned_users INTEGER NOT NULL DEFAULT 0,
    activation_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    retention_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    user_acquisition_cost DECIMAL(10,4) NOT NULL DEFAULT 0,
    lifetime_value DECIMAL(10,4) NOT NULL DEFAULT 0,
    engagement_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    feature_adoption_rate JSONB DEFAULT '{}',
    usage_frequency JSONB DEFAULT '{}',
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date)
);

-- Customer Cohorts
CREATE TABLE IF NOT EXISTS customer_cohorts (
    id SERIAL PRIMARY KEY,
    cohort_date DATE NOT NULL,
    cohort_size INTEGER NOT NULL,
    period_number INTEGER NOT NULL, -- 0 = signup month, 1 = month after, etc.
    retained_users INTEGER NOT NULL DEFAULT 0,
    retention_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    revenue_generated DECIMAL(15,4) NOT NULL DEFAULT 0,
    lifetime_value DECIMAL(10,4) NOT NULL DEFAULT 0,
    churn_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(cohort_date, period_number)
);

-- Trend Analysis
CREATE TABLE IF NOT EXISTS trend_analysis (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(255) NOT NULL,
    current_trend VARCHAR(20) NOT NULL, -- 'increasing', 'decreasing', 'stable'
    trend_strength DECIMAL(3,2) NOT NULL DEFAULT 0, -- 0-1 scale
    seasonality_detected BOOLEAN DEFAULT false,
    seasonal_pattern JSONB,
    forecast_period INTEGER NOT NULL DEFAULT 30, -- days ahead
    forecast_values JSONB NOT NULL,
    anomalies_detected JSONB DEFAULT '[]',
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI-Generated Insights
CREATE TABLE IF NOT EXISTS insight_generation (
    id SERIAL PRIMARY KEY,
    insight_type VARCHAR(50) NOT NULL, -- 'trend', 'anomaly', 'correlation', 'recommendation', 'alert'
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    impact_score INTEGER NOT NULL DEFAULT 0, -- 0-100
    confidence_level INTEGER NOT NULL DEFAULT 0, -- 0-100
    actionable_steps JSONB DEFAULT '[]',
    related_metrics JSONB DEFAULT '[]',
    data_sources JSONB DEFAULT '[]',
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_acknowledged BOOLEAN DEFAULT false,
    is_dismissed BOOLEAN DEFAULT false
);

-- Customer Segmentation
CREATE TABLE IF NOT EXISTS customer_segmentation (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(255) NOT NULL,
    segment_name VARCHAR(100) NOT NULL,
    segment_criteria JSONB NOT NULL,
    segment_score DECIMAL(10,4) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id)
);

-- Goal Tracking
CREATE TABLE IF NOT EXISTS goal_tracking (
    id SERIAL PRIMARY KEY,
    goal_name VARCHAR(255) NOT NULL,
    goal_type VARCHAR(50) NOT NULL, -- 'metric_target', 'growth_target', 'efficiency_target'
    target_value DECIMAL(15,4) NOT NULL,
    current_value DECIMAL(15,4) NOT NULL DEFAULT 0,
    target_date DATE NOT NULL,
    progress_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'on_track', -- 'on_track', 'at_risk', 'behind', 'achieved', 'missed'
    milestones JSONB DEFAULT '[]',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Activity Logs (for engagement tracking)
CREATE TABLE IF NOT EXISTS user_activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    session_id VARCHAR(255),
    feature_used VARCHAR(100),
    action_type VARCHAR(50), -- 'view', 'click', 'create', 'update', 'delete'
    page_path VARCHAR(255),
    session_duration_minutes INTEGER,
    pages_per_session INTEGER,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Subscriptions (for MRR/ARR calculation)
CREATE TABLE IF NOT EXISTS subscriptions (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(255) NOT NULL,
    subscription_type VARCHAR(20) NOT NULL, -- 'monthly', 'yearly'
    monthly_price DECIMAL(10,4) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active', -- 'active', 'cancelled', 'expired'
    start_date DATE NOT NULL,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transactions (for revenue tracking)
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    customer_id VARCHAR(255) NOT NULL,
    transaction_type VARCHAR(50) NOT NULL, -- 'new_subscription', 'upgrade', 'downgrade', 'renewal', 'refund'
    amount DECIMAL(15,4) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) NOT NULL DEFAULT 'completed', -- 'pending', 'completed', 'failed', 'refunded'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_kpi_definitions_category ON kpi_definitions(category);
CREATE INDEX IF NOT EXISTS idx_kpi_definitions_is_active ON kpi_definitions(is_active);
CREATE INDEX IF NOT EXISTS idx_business_metrics_metric_name ON business_metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_business_metrics_calculated_at ON business_metrics(calculated_at);
CREATE INDEX IF NOT EXISTS idx_revenue_metrics_date ON revenue_metrics(date);
CREATE INDEX IF NOT EXISTS idx_user_analytics_date ON user_analytics(date);
CREATE INDEX IF NOT EXISTS idx_customer_cohorts_cohort_date ON customer_cohorts(cohort_date);
CREATE INDEX IF NOT EXISTS idx_customer_cohorts_period_number ON customer_cohorts(period_number);
CREATE INDEX IF NOT EXISTS idx_trend_analysis_metric_name ON trend_analysis(metric_name);
CREATE INDEX IF NOT EXISTS idx_insight_generation_severity ON insight_generation(severity);
CREATE INDEX IF NOT EXISTS idx_insight_generation_is_acknowledged ON insight_generation(is_acknowledged);
CREATE INDEX IF NOT EXISTS idx_customer_segmentation_customer_id ON customer_segmentation(customer_id);
CREATE INDEX IF NOT EXISTS idx_goal_tracking_created_by ON goal_tracking(created_by);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_user_id ON user_activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_logs_timestamp ON user_activity_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_subscriptions_customer_id ON subscriptions(customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);

-- Create functions for updating timestamps
CREATE TRIGGER update_kpi_definitions_updated_at 
    BEFORE UPDATE ON kpi_definitions 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_customer_segmentation_updated_at 
    BEFORE UPDATE ON customer_segmentation 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_goal_tracking_updated_at 
    BEFORE UPDATE ON goal_tracking 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at 
    BEFORE UPDATE ON subscriptions 
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Insert sample KPI definitions
INSERT INTO kpi_definitions (name, description, category, calculation_method, data_source, refresh_frequency, targets) VALUES
('Monthly Recurring Revenue', 'Total monthly recurring revenue from active subscriptions', 'financial', 
 'SELECT COALESCE(SUM(monthly_price), 0) FROM subscriptions WHERE status = ''active''', 
 'subscriptions', 'daily', 
 '{"target": 100000, "min": 50000, "max": 200000, "comparison_period": "previous_month"}'),
('Customer Acquisition Cost', 'Average cost to acquire a new customer', 'financial',
 'SELECT COALESCE(AVG(marketing_spend / new_customers), 0) FROM daily_metrics WHERE date >= CURRENT_DATE - INTERVAL ''30 days''',
 'marketing_spend', 'daily',
 '{"target": 100, "min": 50, "max": 200, "comparison_period": "previous_quarter"}'),
('Customer Churn Rate', 'Percentage of customers who cancelled their subscription', 'customer',
 'SELECT COALESCE(SUM(CASE WHEN status = ''cancelled'' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 0) FROM subscriptions',
 'subscriptions', 'daily',
 '{"target": 5, "min": 2, "max": 10, "comparison_period": "previous_month"}'),
('User Activation Rate', 'Percentage of new users who complete onboarding', 'growth',
 'SELECT COALESCE(COUNT(DISTINCT CASE WHEN completed_onboarding = true THEN user_id END) * 100.0 / COUNT(DISTINCT user_id), 0) FROM user_registrations WHERE created_at >= CURRENT_DATE - INTERVAL ''30 days''',
 'user_registrations', 'daily',
 '{"target": 70, "min": 50, "max": 90, "comparison_period": "previous_month"}'),
('Feature Adoption Rate', 'Percentage of users using key features', 'operational',
 'SELECT COALESCE(COUNT(DISTINCT feature_users.user_id) * 100.0 / COUNT(DISTINCT all_users.user_id), 0) FROM (SELECT DISTINCT user_id FROM user_activity_logs WHERE created_at >= CURRENT_DATE - INTERVAL ''30 days'') feature_users CROSS JOIN (SELECT DISTINCT user_id FROM user_registrations WHERE created_at >= CURRENT_DATE - INTERVAL ''90 days'') all_users',
 'user_activity_logs', 'daily',
 '{"target": 80, "min": 60, "max": 95, "comparison_period": "previous_quarter"}'),
('Average Session Duration', 'Average time users spend in a session', 'operational',
 'SELECT COALESCE(AVG(session_duration_minutes), 0) FROM user_activity_logs WHERE created_at >= CURRENT_DATE - INTERVAL ''7 days''',
 'user_activity_logs', 'daily',
 '{"target": 15, "min": 10, "max": 25, "comparison_period": "previous_week"}'),
('Net Promoter Score', 'Customer satisfaction metric', 'customer',
 'SELECT COALESCE(AVG(nps_score), 0) FROM customer_surveys WHERE created_at >= CURRENT_DATE - INTERVAL ''30 days''',
 'customer_surveys', 'weekly',
 '{"target": 50, "min": 30, "max": 70, "comparison_period": "previous_quarter"}'),
('Revenue per Employee', 'Revenue generated per employee', 'financial',
 'SELECT COALESCE((SELECT SUM(amount) FROM transactions WHERE created_at >= date_trunc(''year'', CURRENT_DATE)) / COUNT(*), 0) FROM employees WHERE status = ''active''',
 'transactions', 'monthly',
 '{"target": 150000, "min": 100000, "max": 250000, "comparison_period": "previous_year"}');

-- Insert sample goal tracking examples
INSERT INTO goal_tracking (goal_name, goal_type, target_value, current_value, target_date, progress_percentage, status, milestones, created_by) VALUES
('Increase MRR to $150K', 'growth_target', 150000, 85000, '2025-12-31', 56.67, 'on_track',
 '[{"name": "Hit $100K MRR", "target_date": "2025-03-31", "target_value": 100000, "achieved": true, "achieved_at": "2025-03-15"}, {"name": "Hit $125K MRR", "target_date": "2025-06-30", "target_value": 125000, "achieved": false}, {"name": "Hit $150K MRR", "target_date": "2025-12-31", "target_value": 150000, "achieved": false}]',
 1),
('Reduce Churn Rate to 3%', 'efficiency_target', 3, 7.2, '2025-09-30', 41.67, 'at_risk',
 '[{"name": "Reduce to 5%", "target_date": "2025-06-30", "target_value": 5, "achieved": false}, {"name": "Reduce to 3%", "target_date": "2025-09-30", "target_value": 3, "achieved": false}]',
 1),
('Achieve 80% Feature Adoption', 'metric_target', 80, 62, '2025-08-15', 77.5, 'on_track',
 '[{"name": "Reach 70%", "target_date": "2025-05-15", "target_value": 70, "achieved": true, "achieved_at": "2025-04-20"}, {"name": "Reach 80%", "target_date": "2025-08-15", "target_value": 80, "achieved": false}]',
 1);

-- Create views for common queries
CREATE OR REPLACE VIEW kpi_dashboard AS
SELECT 
    kd.name as kpi_name,
    kd.category,
    kd.description,
    kd.refresh_frequency,
    kd.targets,
    bm.current_value,
    bm.previous_value,
    bm.target_value,
    bm.unit,
    bm.format,
    bm.calculated_at,
    CASE 
        WHEN bm.target_value IS NOT NULL AND bm.target_value > 0 
        THEN (bm.current_value / bm.target_value * 100) 
        ELSE NULL 
    END as target_achievement_percentage,
    CASE 
        WHEN bm.previous_value > 0 
        THEN ((bm.current_value - bm.previous_value) / bm.previous_value * 100) 
        ELSE NULL 
    END as growth_rate
FROM kpi_definitions kd
JOIN business_metrics bm ON kd.name = bm.metric_name
WHERE kd.is_active = true
AND bm.calculated_at = (
    SELECT MAX(calculated_at) 
    FROM business_metrics bm2 
    WHERE bm2.metric_name = kd.name
);

-- View for revenue trends
CREATE OR REPLACE VIEW revenue_trends AS
SELECT 
    date,
    mrr,
    arr,
    new_revenue,
    net_revenue,
    customer_count,
    new_customers,
    LAG(mrr, 1) OVER (ORDER BY date) as previous_mrr,
    CASE 
        WHEN LAG(mrr, 1) OVER (ORDER BY date) > 0 
        THEN ((mrr - LAG(mrr, 1) OVER (ORDER BY date)) / LAG(mrr, 1) OVER (ORDER BY date) * 100)
        ELSE 0 
    END as mrr_growth_rate,
    CASE 
        WHEN LAG(customer_count, 1) OVER (ORDER BY date) > 0 
        THEN ((customer_count - LAG(customer_count, 1) OVER (ORDER BY date)) / LAG(customer_count, 1) OVER (ORDER BY date) * 100)
        ELSE 0 
    END as customer_growth_rate
FROM revenue_metrics
ORDER BY date;

-- View for user engagement metrics
CREATE OR REPLACE VIEW user_engagement AS
SELECT 
    date,
    total_users,
    active_users,
    new_users,
    activation_rate,
    retention_rate,
    engagement_score,
    LAG(active_users, 7) OVER (ORDER BY date) as active_users_week_ago,
    CASE 
        WHEN LAG(active_users, 7) OVER (ORDER BY date) > 0 
        THEN ((active_users - LAG(active_users, 7) OVER (ORDER BY date)) / LAG(active_users, 7) OVER (ORDER BY date) * 100)
        ELSE 0 
    END as weekly_growth_rate
FROM user_analytics
ORDER BY date;

-- Comments for documentation
COMMENT ON TABLE kpi_definitions IS 'Defines KPIs to be tracked with calculation methods and targets';
COMMENT ON TABLE business_metrics IS 'Stores calculated values for all business metrics';
COMMENT ON TABLE revenue_metrics IS 'Daily revenue metrics including MRR, ARR, and growth rates';
COMMENT ON TABLE user_analytics IS 'Daily user engagement and retention metrics';
COMMENT ON TABLE customer_cohorts IS 'Customer retention analysis by signup cohort';
COMMENT ON TABLE trend_analysis IS 'Trend analysis and forecasting results';
COMMENT ON TABLE insight_generation IS 'AI-generated insights and recommendations';
COMMENT ON TABLE customer_segmentation IS 'Customer segmentation based on RFM analysis';
COMMENT ON TABLE goal_tracking IS 'Goal tracking with progress monitoring and milestones';
COMMENT ON TABLE user_activity_logs IS 'Individual user activity logs for engagement analysis';