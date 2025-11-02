-- Custom Reporting and Business Intelligence Database Schema
-- PostgreSQL migration for reporting system

-- Create data sources table
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('postgresql', 'mysql', 'mongodb', 'api', 'csv', 'json', 'warehouse')),
    connection_config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_sync TIMESTAMP WITH TIME ZONE,
    schema TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'standard' CHECK (type IN ('standard', 'dashboard', 'executive', 'scheduled')),
    data_source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    parameters JSONB DEFAULT '{}'::jsonb,
    visualizations JSONB DEFAULT '[]'::jsonb,
    filters JSONB DEFAULT '[]'::jsonb,
    schedule JSONB,
    permissions JSONB DEFAULT '{}'::jsonb,
    tags TEXT[] DEFAULT '{}',
    category VARCHAR(100),
    refresh_rate INTEGER DEFAULT 300, -- seconds
    cache_enabled BOOLEAN DEFAULT true,
    thumbnail TEXT,
    version INTEGER DEFAULT 1,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create dashboards table
CREATE TABLE dashboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    layout JSONB DEFAULT '[]'::jsonb,
    filters JSONB DEFAULT '[]'::jsonb,
    data_source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    permissions JSONB DEFAULT '{}'::jsonb,
    is_public BOOLEAN DEFAULT false,
    refresh_interval INTEGER DEFAULT 60, -- seconds
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create report shares table for permission management
CREATE TABLE report_shares (
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    shared_with_users UUID[] DEFAULT '{}',
    shared_with_teams UUID[] DEFAULT '{}',
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (report_id)
);

-- Create report versions table for change tracking
CREATE TABLE report_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    version INTEGER NOT NULL,
    config JSONB NOT NULL,
    changes TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create query performance log table
CREATE TABLE query_performance_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    query_id VARCHAR(255) NOT NULL,
    execution_time INTEGER NOT NULL, -- milliseconds
    row_count INTEGER NOT NULL,
    cached BOOLEAN DEFAULT false,
    has_errors BOOLEAN DEFAULT false,
    query_text TEXT,
    error_message TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create report executions table for tracking usage
CREATE TABLE report_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    dashboard_id UUID REFERENCES dashboards(id) ON DELETE CASCADE,
    visualization_type VARCHAR(100),
    executed_by UUID REFERENCES users(id),
    execution_time INTEGER, -- milliseconds
    row_count INTEGER,
    cached BOOLEAN DEFAULT false,
    parameters_used JSONB DEFAULT '{}'::jsonb,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create executive metrics table for high-level KPIs
CREATE TABLE executive_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(255) NOT NULL,
    metric_value NUMERIC(15,2) NOT NULL,
    metric_type VARCHAR(50) NOT NULL CHECK (metric_type IN ('revenue', 'conversion', 'growth', 'performance')),
    trend_direction VARCHAR(20) NOT NULL CHECK (trend_direction IN ('up', 'down', 'stable')),
    target_value NUMERIC(15,2),
    threshold_warning NUMERIC(15,2),
    threshold_critical NUMERIC(15,2),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create metric trends table for historical data
CREATE TABLE metric_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(255) NOT NULL,
    value NUMERIC(15,2) NOT NULL,
    metric_type VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create executive alerts table
CREATE TABLE executive_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    metric_name VARCHAR(255),
    is_resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Create chart templates table for reusable visualizations
CREATE TABLE chart_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    chart_type VARCHAR(100) NOT NULL,
    configuration JSONB NOT NULL,
    category VARCHAR(100),
    is_public BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create report templates table for quick report creation
CREATE TABLE report_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    configuration JSONB NOT NULL,
    data_source_requirements JSONB DEFAULT '{}'::jsonb,
    is_public BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    usage_count INTEGER DEFAULT 0,
    rating NUMERIC(3,2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create visualization cache table
CREATE TABLE visualization_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    visualization_id VARCHAR(255) NOT NULL,
    parameters_hash VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(report_id, visualization_id, parameters_hash)
);

-- Create data source health monitoring table
CREATE TABLE data_source_health (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data_source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('healthy', 'warning', 'critical', 'offline')),
    response_time INTEGER, -- milliseconds
    last_check TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    error_message TEXT,
    uptime_percentage NUMERIC(5,2) DEFAULT 100.00,
    check_interval INTEGER DEFAULT 300 -- seconds
);

-- Create indexes for performance
CREATE INDEX idx_reports_created_by ON reports(created_by);
CREATE INDEX idx_reports_type ON reports(type);
CREATE INDEX idx_reports_category ON reports(category);
CREATE INDEX idx_dashboards_created_by ON dashboards(created_by);
CREATE INDEX idx_report_executions_report_id ON report_executions(report_id);
CREATE INDEX idx_report_executions_executed_at ON report_executions(executed_at);
CREATE INDEX idx_query_performance_log_query_id ON query_performance_log(query_id);
CREATE INDEX idx_query_performance_log_timestamp ON query_performance_log(timestamp);
CREATE INDEX idx_executive_metrics_metric_name ON executive_metrics(metric_name);
CREATE INDEX idx_metric_trends_metric_name ON metric_trends(metric_name);
CREATE INDEX idx_metric_trends_timestamp ON metric_trends(timestamp);
CREATE INDEX idx_visualization_cache_report_id ON visualization_cache(report_id);
CREATE INDEX idx_visualization_cache_expires_at ON visualization_cache(expires_at);
CREATE INDEX idx_data_source_health_data_source_id ON data_source_health(data_source_id);

-- Create update triggers for timestamp columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dashboards_updated_at BEFORE UPDATE ON dashboards
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_sources_updated_at BEFORE UPDATE ON data_sources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chart_templates_updated_at BEFORE UPDATE ON chart_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_report_templates_updated_at BEFORE UPDATE ON report_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically update report versions
CREATE OR REPLACE FUNCTION create_report_version()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.config IS DISTINCT FROM NEW.config THEN
        INSERT INTO report_versions (report_id, version, config, changes, created_by, created_at)
        VALUES (
            NEW.id,
            NEW.version,
            NEW.config,
            ARRAY['Configuration updated'],
            NEW.created_by,
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER report_version_trigger AFTER UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION create_report_version();

-- Insert sample chart templates
INSERT INTO chart_templates (id, name, description, chart_type, configuration, category, is_public) VALUES
(uuid_generate_v4(), 'Revenue Trend', 'Line chart showing revenue over time', 'line', 
 '{"xAxis": "date", "yAxis": "revenue", "aggregation": "sum", "colorScheme": "blue"}', 
 'finance', true),
(uuid_generate_v4(), 'Sales Funnel', 'Funnel chart for sales conversion', 'funnel', 
 '{"stages": ["leads", "qualified", "proposal", "closed"], "colorScheme": "green"}', 
 'sales', true),
(uuid_generate_v4(), 'Geographic Heatmap', 'Heatmap showing data by location', 'heatmap', 
 '{"latField": "latitude", "lngField": "longitude", "valueField": "metric", "colorScheme": "red"}', 
 'geography', true),
(uuid_generate_v4(), 'KPI Card', 'Key performance indicator display', 'kpi', 
 '{"showTrend": true, "showTarget": true, "showPercentage": true, "colorScheme": "blue"}', 
 'metrics', true),
(uuid_generate_v4(), 'Product Performance', 'Bar chart for product metrics', 'bar', 
 '{"xAxis": "product", "yAxis": "sales", "aggregation": "sum", "colorScheme": "orange"}', 
 'product', true);

-- Insert sample report templates
INSERT INTO report_templates (id, name, description, category, configuration, data_source_requirements, is_public, usage_count, rating) VALUES
(uuid_generate_v4(), 'Monthly Sales Report', 'Comprehensive monthly sales analysis', 'sales', 
 '{"type": "dashboard", "sections": ["revenue_trend", "top_products", "regional_performance"], "timeframe": "monthly"}', 
 '{"requiredFields": ["date", "revenue", "product", "region"], "dataTypes": ["numeric", "text"]}', 
 true, 45, 4.8),
(uuid_generate_v4(), 'Customer Analytics', 'Customer behavior and engagement metrics', 'analytics', 
 '{"type": "dashboard", "sections": ["user_activity", "retention", "acquisition"], "timeframe": "weekly"}', 
 '{"requiredFields": ["user_id", "activity_date", "engagement_score", "acquisition_channel"], "dataTypes": ["text", "date", "numeric"]}', 
 true, 32, 4.6),
(uuid_generate_v4(), 'Financial Dashboard', 'Executive financial overview', 'finance', 
 '{"type": "executive", "kpis": ["revenue", "profit_margin", "growth_rate", "cash_flow"], "timeframe": "daily"}', 
 '{"requiredFields": ["revenue", "costs", "profit", "cash_flow"], "dataTypes": ["numeric"]}', 
 true, 67, 4.9),
(uuid_generate_v4(), 'Marketing Campaign Report', 'Marketing performance and ROI analysis', 'marketing', 
 '{"type": "standard", "charts": ["campaign_performance", "roi_trend", "channel_breakdown"], "timeframe": "campaign_duration"}', 
 '{"requiredFields": ["campaign_name", "spend", "revenue", "roi", "channel"], "dataTypes": ["text", "numeric"]}', 
 true, 28, 4.4);

-- Insert sample executive metrics
INSERT INTO executive_metrics (id, metric_name, metric_value, metric_type, trend_direction, target_value, threshold_warning, threshold_critical, last_updated) VALUES
(uuid_generate_v4(), 'Monthly Revenue', 1250000.00, 'revenue', 'up', 1200000.00, 1100000.00, 900000.00, NOW()),
(uuid_generate_v4(), 'Conversion Rate', 3.45, 'conversion', 'up', 3.50, 2.80, 2.00, NOW()),
(uuid_generate_v4(), 'User Growth Rate', 15.2, 'growth', 'up', 15.0, 12.0, 8.0, NOW()),
(uuid_generate_v4(), 'System Performance Score', 92.5, 'performance', 'stable', 90.0, 80.0, 70.0, NOW()),
(uuid_generate_v4(), 'Customer Satisfaction', 4.6, 'performance', 'up', 4.5, 4.0, 3.5, NOW());

-- Create views for common reporting queries
CREATE VIEW report_summary AS
SELECT 
    r.id,
    r.name,
    r.type,
    r.category,
    r.created_by,
    u.username as creator,
    r.created_at,
    r.updated_at,
    COUNT(re.id) as execution_count,
    AVG(re.execution_time) as avg_execution_time,
    MAX(re.executed_at) as last_executed
FROM reports r
LEFT JOIN report_executions re ON r.id = re.report_id
LEFT JOIN users u ON r.created_by = u.id
GROUP BY r.id, r.name, r.type, r.category, r.created_by, u.username, r.created_at, r.updated_at;

CREATE VIEW dashboard_usage AS
SELECT 
    d.id,
    d.name,
    d.created_by,
    u.username as creator,
    d.created_at,
    COUNT(re.id) as view_count,
    COUNT(DISTINCT re.executed_by) as unique_viewers,
    MAX(re.executed_at) as last_viewed
FROM dashboards d
LEFT JOIN report_executions re ON d.id = re.dashboard_id
LEFT JOIN users u ON d.created_by = u.id
GROUP BY d.id, d.name, d.created_by, u.username, d.created_at;

CREATE VIEW data_source_status AS
SELECT 
    ds.id,
    ds.name,
    ds.type,
    ds.is_active,
    ds.last_sync,
    h.status,
    h.response_time,
    h.uptime_percentage,
    h.last_check,
    COUNT(r.id) as report_count
FROM data_sources ds
LEFT JOIN data_source_health h ON ds.id = h.data_source_id
LEFT JOIN reports r ON ds.id = r.data_source_id
GROUP BY ds.id, ds.name, ds.type, ds.is_active, ds.last_sync, h.status, h.response_time, h.uptime_percentage, h.last_check;

-- Create function to clean up expired cache
CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM visualization_cache WHERE expires_at < NOW();
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- Also clean up old performance logs (keep last 30 days)
    DELETE FROM query_performance_log WHERE timestamp < NOW() - INTERVAL '30 days';
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Schedule the cleanup function to run daily
SELECT cron.schedule('cleanup-reporting-cache', '0 2 * * *', 'SELECT cleanup_expired_cache();');