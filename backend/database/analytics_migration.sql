-- Advanced Analytics Dashboard Migration
-- Creates tables for analytics configurations, report definitions, and custom reporting

-- Analytics configurations
CREATE TABLE IF NOT EXISTS analytics_configurations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    config_data JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report definitions
CREATE TABLE IF NOT EXISTS report_definitions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    query_sql TEXT NOT NULL,
    report_type VARCHAR(50) NOT NULL, -- 'dashboard', 'custom', 'template'
    config_data JSONB NOT NULL DEFAULT '{}',
    parameters JSONB DEFAULT '{}',
    is_scheduled BOOLEAN DEFAULT false,
    schedule_config JSONB DEFAULT '{}',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Dashboard templates
CREATE TABLE IF NOT EXISTS dashboard_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    template_data JSONB NOT NULL,
    preview_image_url TEXT,
    is_public BOOLEAN DEFAULT false,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Custom calculation fields
CREATE TABLE IF NOT EXISTS calculation_fields (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    formula TEXT NOT NULL,
    field_type VARCHAR(50) NOT NULL, -- 'numeric', 'percentage', 'currency', 'date', 'text'
    input_fields JSONB NOT NULL DEFAULT '[]',
    output_format JSONB DEFAULT '{}',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Report executions and results
CREATE TABLE IF NOT EXISTS report_executions (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES report_definitions(id),
    execution_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed'
    execution_params JSONB DEFAULT '{}',
    result_data JSONB,
    error_message TEXT,
    execution_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Report schedules
CREATE TABLE IF NOT EXISTS report_schedules (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES report_definitions(id),
    schedule_name VARCHAR(255) NOT NULL,
    cron_expression VARCHAR(100) NOT NULL,
    recipients JSONB NOT NULL DEFAULT '[]', -- Array of email addresses
    format VARCHAR(20) DEFAULT 'pdf', -- 'pdf', 'excel', 'csv', 'email'
    is_active BOOLEAN DEFAULT true,
    last_run_at TIMESTAMP WITH TIME ZONE,
    next_run_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by INTEGER REFERENCES users(id)
);

-- Data sources
CREATE TABLE IF NOT EXISTS data_sources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL, -- 'database', 'api', 'file', 'stream'
    connection_config JSONB NOT NULL,
    schema_info JSONB,
    is_active BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Dashboard layouts and widgets
CREATE TABLE IF NOT EXISTS dashboard_layouts (
    id SERIAL PRIMARY KEY,
    dashboard_id INTEGER, -- Can reference report_id or be standalone
    layout_data JSONB NOT NULL DEFAULT '{}',
    widget_config JSONB NOT NULL DEFAULT '{}',
    filters_config JSONB DEFAULT '{}',
    theme_config JSONB DEFAULT '{}',
    is_template BOOLEAN DEFAULT false,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Real-time subscriptions
CREATE TABLE IF NOT EXISTS realtime_subscriptions (
    id SERIAL PRIMARY KEY,
    dashboard_id INTEGER,
    report_id INTEGER,
    subscription_type VARCHAR(50) NOT NULL, -- 'dashboard', 'report', 'data'
    refresh_interval INTEGER DEFAULT 30, -- seconds
    is_active BOOLEAN DEFAULT true,
    connection_config JSONB DEFAULT '{}',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Export configurations
CREATE TABLE IF NOT EXISTS export_configs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    export_format VARCHAR(20) NOT NULL, -- 'pdf', 'excel', 'csv', 'image'
    template_config JSONB NOT NULL DEFAULT '{}',
    branding_config JSONB DEFAULT '{}',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_analytics_configurations_created_by ON analytics_configurations(created_by);
CREATE INDEX IF NOT EXISTS idx_analytics_configurations_is_active ON analytics_configurations(is_active);
CREATE INDEX IF NOT EXISTS idx_report_definitions_created_by ON report_definitions(created_by);
CREATE INDEX IF NOT EXISTS idx_report_definitions_report_type ON report_definitions(report_type);
CREATE INDEX IF NOT EXISTS idx_report_definitions_is_scheduled ON report_definitions(is_scheduled);
CREATE INDEX IF NOT EXISTS idx_report_executions_report_id ON report_executions(report_id);
CREATE INDEX IF NOT EXISTS idx_report_executions_status ON report_executions(execution_status);
CREATE INDEX IF NOT EXISTS idx_report_schedules_is_active ON report_schedules(is_active);
CREATE INDEX IF NOT EXISTS idx_data_sources_is_active ON data_sources(is_active);
CREATE INDEX IF NOT EXISTS idx_realtime_subscriptions_is_active ON realtime_subscriptions(is_active);

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_analytics_configurations_updated_at BEFORE UPDATE ON analytics_configurations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_report_definitions_updated_at BEFORE UPDATE ON report_definitions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_dashboard_templates_updated_at BEFORE UPDATE ON dashboard_templates FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_data_sources_updated_at BEFORE UPDATE ON data_sources FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_dashboard_layouts_updated_at BEFORE UPDATE ON dashboard_layouts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Insert default dashboard templates
INSERT INTO dashboard_templates (name, description, category, template_data, is_public) VALUES
('Sales Performance Dashboard', 'Comprehensive sales analytics with KPIs, trends, and forecasts', 'Business Intelligence', '{
    "widgets": [
        {
            "id": "total_sales",
            "type": "kpi",
            "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            "config": {
                "title": "Total Sales",
                "query": "SELECT SUM(amount) as total_sales FROM sales WHERE date >= CURRENT_DATE - INTERVAL ''30 days''",
                "format": "currency"
            }
        },
        {
            "id": "sales_trend",
            "type": "line_chart",
            "position": {"x": 0, "y": 2, "w": 6, "h": 4},
            "config": {
                "title": "Sales Trend",
                "query": "SELECT date, SUM(amount) as daily_sales FROM sales GROUP BY date ORDER BY date",
                "x_axis": "date",
                "y_axis": "daily_sales"
            }
        },
        {
            "id": "top_products",
            "type": "bar_chart",
            "position": {"x": 6, "y": 2, "w": 6, "h": 4},
            "config": {
                "title": "Top Products",
                "query": "SELECT product_name, SUM(quantity) as total_sold FROM sales GROUP BY product_name ORDER BY total_sold DESC LIMIT 10",
                "x_axis": "product_name",
                "y_axis": "total_sold"
            }
        }
    ],
    "filters": [
        {
            "field": "date_range",
            "type": "date_range",
            "default": "last_30_days"
        }
    ]
}', true),
('Marketing Analytics Dashboard', 'Digital marketing performance and ROI tracking', 'Marketing', '{
    "widgets": [
        {
            "id": "total_impressions",
            "type": "kpi",
            "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            "config": {
                "title": "Total Impressions",
                "query": "SELECT SUM(impressions) as total_impressions FROM campaigns WHERE date >= CURRENT_DATE - INTERVAL ''30 days''",
                "format": "number"
            }
        },
        {
            "id": "conversion_rate",
            "type": "gauge",
            "position": {"x": 3, "y": 0, "w": 3, "h": 2},
            "config": {
                "title": "Conversion Rate",
                "query": "SELECT (SUM(conversions) * 100.0 / SUM(clicks)) as conversion_rate FROM campaigns WHERE clicks > 0",
                "format": "percentage"
            }
        }
    ],
    "filters": [
        {
            "field": "campaign_type",
            "type": "select",
            "options": ["All", "PPC", "Social", "Email", "Display"]
        }
    ]
}', true),
('Financial Dashboard', 'Revenue, expenses, and financial KPIs', 'Finance', '{
    "widgets": [
        {
            "id": "revenue_chart",
            "type": "area_chart",
            "position": {"x": 0, "y": 0, "w": 12, "h": 4},
            "config": {
                "title": "Monthly Revenue",
                "query": "SELECT date_trunc(''month'', date) as month, SUM(amount) as revenue FROM revenue GROUP BY date_trunc(''month'', date) ORDER BY month",
                "x_axis": "month",
                "y_axis": "revenue"
            }
        }
    ]
}', true);

-- Insert sample data sources
INSERT INTO data_sources (name, source_type, connection_config, schema_info) VALUES
('Primary Database', 'database', '{
    "host": "localhost",
    "port": 5432,
    "database": "analytics_db",
    "username": "${DB_USERNAME}",
    "ssl": false
}', '{
    "tables": [
        {"name": "sales", "columns": ["id", "date", "amount", "product_name", "customer_id"]},
        {"name": "customers", "columns": ["id", "name", "email", "signup_date", "status"]},
        {"name": "campaigns", "columns": ["id", "name", "type", "impressions", "clicks", "conversions", "date"]},
        {"name": "revenue", "columns": ["id", "date", "amount", "source", "category"]}
    ]
}'),
('API Data Source', 'api', '{
    "base_url": "https://api.example.com/v1",
    "auth_type": "bearer",
    "token": "${API_TOKEN}",
    "rate_limit": 1000
}', null);