-- Comprehensive Performance Monitoring Database Schema
-- PostgreSQL migration for system and application performance monitoring

-- System performance metrics table
CREATE TABLE system_performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    host_name VARCHAR(255) NOT NULL,
    cpu_usage DECIMAL(5, 2) CHECK (cpu_usage >= 0 AND cpu_usage <= 100),
    memory_usage DECIMAL(5, 2) CHECK (memory_usage >= 0 AND memory_usage <= 100),
    disk_usage DECIMAL(5, 2) CHECK (disk_usage >= 0 AND disk_usage <= 100),
    network_in_mbps DECIMAL(10, 3),
    network_out_mbps DECIMAL(10, 3),
    load_average JSONB DEFAULT '{}'::jsonb,
    process_count INTEGER,
    uptime_seconds INTEGER,
    custom_metrics JSONB DEFAULT '{}'::jsonb,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Application performance metrics table
CREATE TABLE application_performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    service_name VARCHAR(255) NOT NULL,
    endpoint VARCHAR(500),
    method VARCHAR(10),
    response_time_ms INTEGER,
    status_code INTEGER,
    error_message TEXT,
    request_size_bytes INTEGER,
    response_size_bytes INTEGER,
    user_agent TEXT,
    ip_address INET,
    session_id VARCHAR(255),
    user_id UUID REFERENCES users(id),
    database_query_time_ms INTEGER,
    external_api_call_time_ms INTEGER,
    cache_hit BOOLEAN DEFAULT false,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User behavior analytics table
CREATE TABLE user_behavior_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    session_id VARCHAR(255) NOT NULL,
    page_url VARCHAR(1000),
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB DEFAULT '{}'::jsonb,
    device_type VARCHAR(50),
    browser VARCHAR(100),
    operating_system VARCHAR(100),
    screen_resolution VARCHAR(20),
    time_on_page_ms INTEGER,
    scroll_depth DECIMAL(5, 2),
    click_count INTEGER DEFAULT 0,
    input_interactions JSONB DEFAULT '[]'::jsonb,
    geographic_location JSONB DEFAULT '{}'::jsonb,
    network_speed_mbps DECIMAL(8, 2),
    device_performance_score DECIMAL(3, 2),
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Session recordings table
CREATE TABLE session_recordings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id VARCHAR(255) NOT NULL,
    user_id UUID REFERENCES users(id),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    total_events INTEGER DEFAULT 0,
    duration_seconds INTEGER,
    page_views INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    mouse_movements INTEGER DEFAULT 0,
    scroll_events INTEGER DEFAULT 0,
    key_presses INTEGER DEFAULT 0,
    form_interactions INTEGER DEFAULT 0,
    errors_encountered INTEGER DEFAULT 0,
    device_compatibility_score DECIMAL(3, 2),
    user_satisfaction_score INTEGER CHECK (user_satisfaction_score >= 1 AND user_satisfaction_score <= 5),
    video_data TEXT, -- Base64 encoded video or reference to external storage
    recording_url VARCHAR(1000),
    is_processed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Custom metrics and KPIs table
CREATE TABLE custom_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(255) NOT NULL,
    metric_type VARCHAR(50) NOT NULL CHECK (metric_type IN ('counter', 'gauge', 'histogram', 'timer', 'percentage')),
    metric_category VARCHAR(100),
    description TEXT,
    calculation_method TEXT,
    target_value DECIMAL(15, 6),
    unit_of_measurement VARCHAR(50),
    aggregation_interval VARCHAR(20) DEFAULT '1 minute' CHECK (aggregation_interval IN ('1 second', '1 minute', '5 minutes', '15 minutes', '1 hour', '1 day')),
    tags JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Custom metric values table
CREATE TABLE custom_metric_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_id UUID REFERENCES custom_metrics(id) ON DELETE CASCADE,
    value DECIMAL(15, 6) NOT NULL,
    tags JSONB DEFAULT '{}'::jsonb,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance alerts table
CREATE TABLE performance_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('info', 'warning', 'critical', 'emergency')),
    title VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    metric_name VARCHAR(255),
    threshold_value DECIMAL(15, 6),
    current_value DECIMAL(15, 6),
    condition VARCHAR(50), -- 'above', 'below', 'equals', 'contains'
    service_affected VARCHAR(255),
    host_affected VARCHAR(255),
    alert_data JSONB DEFAULT '{}'::jsonb,
    resolution_suggestion TEXT,
    is_acknowledged BOOLEAN DEFAULT false,
    acknowledged_by UUID REFERENCES users(id),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    is_resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notification channels table
CREATE TABLE notification_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_name VARCHAR(255) NOT NULL,
    channel_type VARCHAR(50) NOT NULL CHECK (channel_type IN ('email', 'slack', 'webhook', 'sms', 'discord', 'teams', 'pagerduty')),
    configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    rate_limit_per_hour INTEGER,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alert notification subscriptions table
CREATE TABLE alert_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_id UUID REFERENCES performance_alerts(id) ON DELETE CASCADE,
    channel_id UUID REFERENCES notification_channels(id) ON DELETE CASCADE,
    notification_sent_at TIMESTAMP WITH TIME ZONE,
    delivery_status VARCHAR(50) DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed', 'retry')),
    retry_count INTEGER DEFAULT 0,
    last_error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance optimization recommendations table
CREATE TABLE performance_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recommendation_type VARCHAR(100) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    impact_score DECIMAL(3, 2) CHECK (impact_score >= 0 AND impact_score <= 10),
    effort_score DECIMAL(3, 2) CHECK (effort_score >= 0 AND effort_score <= 10),
    estimated_improvement DECIMAL(10, 2),
    implementation_steps JSONB DEFAULT '[]'::jsonb,
    prerequisites JSONB DEFAULT '[]'::jsonb,
    resources_required JSONB DEFAULT '[]'::jsonb,
    roi_estimate DECIMAL(10, 2),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected', 'planned')),
    applied_by UUID REFERENCES users(id),
    applied_at TIMESTAMP WITH TIME ZONE,
    results JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Capacity planning and forecasting table
CREATE TABLE capacity_forecasts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(255) NOT NULL,
    forecast_period VARCHAR(20) NOT NULL, -- '1 day', '1 week', '1 month', '3 months', '6 months', '1 year'
    current_value DECIMAL(15, 6),
    predicted_value DECIMAL(15, 6),
    confidence_level DECIMAL(5, 2),
    growth_rate DECIMAL(10, 6),
    seasonal_factors JSONB DEFAULT '{}'::jsonb,
    trend_analysis JSONB DEFAULT '{}'::jsonb,
    resource_requirements JSONB DEFAULT '{}'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    forecast_model VARCHAR(100),
    model_accuracy DECIMAL(5, 2),
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance benchmarking table
CREATE TABLE performance_benchmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    benchmark_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    test_scenario JSONB NOT NULL,
    target_metrics JSONB NOT NULL,
    baseline_results JSONB NOT NULL,
    current_results JSONB NOT NULL,
    improvement_percentage DECIMAL(5, 2),
    last_comparison_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    comparison_period VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Benchmark comparison results table
CREATE TABLE benchmark_comparison_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    benchmark_id UUID REFERENCES performance_benchmarks(id) ON DELETE CASCADE,
    comparison_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metric_name VARCHAR(255) NOT NULL,
    previous_value DECIMAL(15, 6),
    current_value DECIMAL(15, 6),
    change_percentage DECIMAL(8, 4),
    change_absolute DECIMAL(15, 6),
    performance_rating VARCHAR(50) CHECK (performance_rating IN ('excellent', 'good', 'average', 'poor', 'critical')),
    comparison_data JSONB DEFAULT '{}'::jsonb
);

-- Performance dashboards table
CREATE TABLE performance_dashboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dashboard_name VARCHAR(255) NOT NULL,
    dashboard_type VARCHAR(50) NOT NULL CHECK (dashboard_type IN ('executive', 'technical', 'user_behavior', 'capacity', 'custom')),
    description TEXT,
    layout_config JSONB DEFAULT '{}'::jsonb,
    widget_config JSONB DEFAULT '[]'::jsonb,
    filters JSONB DEFAULT '{}'::jsonb,
    refresh_interval_seconds INTEGER DEFAULT 60,
    time_range_default VARCHAR(50) DEFAULT '24 hours',
    is_public BOOLEAN DEFAULT false,
    is_template BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dashboard access permissions table
CREATE TABLE dashboard_access_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dashboard_id UUID REFERENCES performance_dashboards(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permission_level VARCHAR(20) DEFAULT 'view' CHECK (permission_level IN ('view', 'edit', 'admin')),
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for optimal performance
CREATE INDEX idx_system_performance_host_time ON system_performance_metrics(host_name, recorded_at DESC);
CREATE INDEX idx_system_performance_recorded_at ON system_performance_metrics(recorded_at DESC);

CREATE INDEX idx_app_performance_service_time ON application_performance_metrics(service_name, recorded_at DESC);
CREATE INDEX idx_app_performance_endpoint_time ON application_performance_metrics(endpoint, recorded_at DESC);
CREATE INDEX idx_app_performance_status_code ON application_performance_metrics(status_code);
CREATE INDEX idx_app_performance_user_time ON application_performance_metrics(user_id, recorded_at DESC);

CREATE INDEX idx_user_behavior_session_time ON user_behavior_analytics(session_id, recorded_at DESC);
CREATE INDEX idx_user_behavior_user_time ON user_behavior_analytics(user_id, recorded_at DESC);
CREATE INDEX idx_user_behavior_event_type ON user_behavior_analytics(event_type);
CREATE INDEX idx_user_behavior_page_url ON user_behavior_analytics(page_url);
CREATE INDEX idx_user_behavior_recorded_at ON user_behavior_analytics(recorded_at DESC);

CREATE INDEX idx_session_recordings_session_id ON session_recordings(session_id);
CREATE INDEX idx_session_recordings_user_time ON session_recordings(user_id, created_at DESC);
CREATE INDEX idx_session_recordings_created_at ON session_recordings(created_at DESC);

CREATE INDEX idx_custom_metrics_name ON custom_metrics(metric_name);
CREATE INDEX idx_custom_metrics_type ON custom_metrics(metric_type);
CREATE INDEX idx_custom_metrics_active ON custom_metrics(is_active) WHERE is_active = true;

CREATE INDEX idx_custom_metric_values_metric_time ON custom_metric_values(metric_id, recorded_at DESC);
CREATE INDEX idx_custom_metric_values_recorded_at ON custom_metric_values(recorded_at DESC);

CREATE INDEX idx_performance_alerts_type ON performance_alerts(alert_type);
CREATE INDEX idx_performance_alerts_severity ON performance_alerts(severity);
CREATE INDEX idx_performance_alerts_service ON performance_alerts(service_affected);
CREATE INDEX idx_performance_alerts_host ON performance_alerts(host_affected);
CREATE INDEX idx_performance_alerts_created_time ON performance_alerts(created_at DESC);
CREATE INDEX idx_performance_alerts_resolved ON performance_alerts(is_resolved) WHERE is_resolved = false;

CREATE INDEX idx_notification_channels_type ON notification_channels(channel_type);
CREATE INDEX idx_notification_channels_active ON notification_channels(is_active) WHERE is_active = true;

CREATE INDEX idx_alert_subscriptions_alert ON alert_subscriptions(alert_id);
CREATE INDEX idx_alert_subscriptions_channel ON alert_subscriptions(channel_id);
CREATE INDEX idx_alert_subscriptions_status ON alert_subscriptions(delivery_status);

CREATE INDEX idx_performance_recommendations_type ON performance_recommendations(recommendation_type);
CREATE INDEX idx_performance_recommendations_priority ON performance_recommendations(priority);
CREATE INDEX idx_performance_recommendations_status ON performance_recommendations(status);
CREATE INDEX idx_performance_recommendations_impact ON performance_recommendations(impact_score DESC);

CREATE INDEX idx_capacity_forecasts_metric_time ON capacity_forecasts(metric_name, last_updated_at DESC);

CREATE INDEX idx_performance_benchmarks_category ON performance_benchmarks(category);
CREATE INDEX idx_performance_benchmarks_active ON performance_benchmarks(is_active) WHERE is_active = true;

CREATE INDEX idx_benchmark_comparison_benchmark_time ON benchmark_comparison_results(benchmark_id, comparison_timestamp DESC);
CREATE INDEX idx_benchmark_comparison_metric ON benchmark_comparison_results(metric_name);

CREATE INDEX idx_performance_dashboards_type ON performance_dashboards(dashboard_type);
CREATE INDEX idx_performance_dashboards_public ON performance_dashboards(is_public) WHERE is_public = true;

CREATE INDEX idx_dashboard_access_dashboard_user ON dashboard_access_permissions(dashboard_id, user_id);
CREATE INDEX idx_dashboard_access_user ON dashboard_access_permissions(user_id);

-- Create optimized views for common queries
CREATE VIEW system_performance_summary AS
SELECT 
    host_name,
    AVG(cpu_usage) as avg_cpu_usage,
    MAX(cpu_usage) as max_cpu_usage,
    AVG(memory_usage) as avg_memory_usage,
    MAX(memory_usage) as max_memory_usage,
    AVG(disk_usage) as avg_disk_usage,
    MAX(disk_usage) as max_disk_usage,
    AVG(network_in_mbps + network_out_mbps) as avg_total_network_mbps,
    COUNT(*) as measurement_count,
    MAX(recorded_at) as last_updated
FROM system_performance_metrics
WHERE recorded_at >= NOW() - INTERVAL '1 hour'
GROUP BY host_name;

CREATE VIEW application_performance_summary AS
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
WHERE recorded_at >= NOW() - INTERVAL '1 hour'
GROUP BY service_name, endpoint, method;

-- Insert sample data for demonstration
INSERT INTO custom_metrics (metric_name, metric_type, metric_category, description, target_value, unit_of_measurement) VALUES
('api_response_time', 'timer', 'performance', 'Average API response time in milliseconds', 200, 'milliseconds'),
('error_rate', 'percentage', 'reliability', 'Percentage of requests that result in errors', 5, 'percentage'),
('user_engagement_score', 'gauge', 'engagement', 'Overall user engagement score', 75, 'score'),
('cpu_utilization', 'gauge', 'system', 'CPU utilization percentage', 80, 'percentage'),
('memory_utilization', 'gauge', 'system', 'Memory utilization percentage', 85, 'percentage'),
('disk_utilization', 'gauge', 'system', 'Disk utilization percentage', 90, 'percentage'),
('database_query_time', 'timer', 'performance', 'Average database query execution time', 50, 'milliseconds'),
('active_users', 'gauge', 'usage', 'Number of active users in the last hour', 1000, 'users'),
('conversion_rate', 'percentage', 'business', 'User conversion rate', 10, 'percentage');

INSERT INTO system_performance_metrics (host_name, cpu_usage, memory_usage, disk_usage, network_in_mbps, network_out_mbps) VALUES
('server-01', 45.5, 67.2, 78.3, 125.5, 89.2),
('server-01', 52.1, 69.8, 78.5, 142.1, 95.6),
('server-01', 38.7, 65.4, 78.1, 118.3, 82.4),
('server-02', 71.2, 82.1, 65.7, 198.7, 156.3),
('server-02', 68.9, 83.4, 65.9, 185.2, 149.8),
('server-03', 25.4, 45.7, 45.2, 67.8, 52.3);

INSERT INTO application_performance_metrics (service_name, endpoint, method, response_time_ms, status_code, request_size_bytes, response_size_bytes) VALUES
('api-gateway', '/api/users', 'GET', 120, 200, 512, 2048),
('api-gateway', '/api/users', 'POST', 180, 201, 1024, 4096),
('api-gateway', '/api/auth', 'POST', 95, 200, 768, 1536),
('api-gateway', '/api/auth', 'POST', 110, 200, 768, 1536),
('user-service', '/users/profile', 'GET', 85, 200, 256, 3072),
('user-service', '/users/settings', 'PUT', 145, 200, 2048, 1024),
('payment-service', '/payments/process', 'POST', 320, 200, 4096, 2048),
('payment-service', '/payments/refund', 'POST', 450, 200, 2048, 1536),
('notification-service', '/notifications/send', 'POST', 75, 200, 1536, 512),
('notification-service', '/notifications/bulk', 'POST', 120, 200, 8192, 1024);

INSERT INTO performance_alerts (alert_type, severity, title, message, metric_name, threshold_value, current_value, condition, service_affected) VALUES
('high_response_time', 'critical', 'High API Response Time Detected', 'API response time is above acceptable threshold', 'api_response_time', 500, 650, 'above', 'api-gateway'),
('high_cpu_usage', 'warning', 'High CPU Usage Alert', 'CPU usage has exceeded 80% threshold', 'cpu_utilization', 80, 85.5, 'above', 'server-01'),
('error_rate_spike', 'critical', 'Error Rate Spike Detected', 'Error rate has increased significantly', 'error_rate', 5, 12.3, 'above', 'payment-service'),
('low_memory', 'warning', 'Low Memory Warning', 'Available memory is running low', 'memory_utilization', 80, 78.2, 'below', 'server-02'),
('database_slow', 'warning', 'Slow Database Queries', 'Database query time is above normal', 'database_query_time', 100, 145, 'above', 'user-service');

INSERT INTO performance_recommendations (recommendation_type, title, description, impact_score, effort_score, estimated_improvement, priority, status) VALUES
('caching', 'Implement Redis Caching Layer', 'Add Redis caching for frequently accessed data to reduce database load', 8.5, 6.2, 40.0, 'high', 'pending'),
('database_optimization', 'Optimize Database Queries', 'Review and optimize slow database queries with proper indexing', 7.8, 4.5, 25.0, 'high', 'pending'),
('load_balancing', 'Implement Load Balancing', 'Distribute traffic across multiple servers to improve performance', 9.0, 8.5, 60.0, 'critical', 'pending'),
('code_optimization', 'Optimize Application Code', 'Refactor inefficient code sections to improve response times', 6.5, 7.0, 20.0, 'medium', 'pending'),
('cdn_implementation', 'Add Content Delivery Network', 'Implement CDN for static assets to reduce latency', 7.2, 5.8, 35.0, 'medium', 'pending');

INSERT INTO performance_dashboards (dashboard_name, dashboard_type, description, layout_config, widget_config) VALUES
('Executive Overview', 'executive', 'High-level performance metrics for executive review', 
 '{"layout": "grid", "columns": 12}', 
 '[{"type": "kpi", "title": "Total Active Users", "metric": "active_users"}, {"type": "chart", "title": "Response Time Trends", "metric": "api_response_time"}, {"type": "gauge", "title": "System Health", "metric": "cpu_utilization"}]'),
('Technical Operations', 'technical', 'Detailed technical performance metrics', 
 '{"layout": "grid", "columns": 12}', 
 '[{"type": "chart", "title": "Response Time by Service", "metric": "application_performance"}, {"type": "alert_panel", "title": "Active Alerts", "metric": "performance_alerts"}, {"type": "chart", "title": "Error Rate Trends", "metric": "error_rate"}]'),
('User Behavior Analytics', 'user_behavior', 'User interaction and behavior patterns', 
 '{"layout": "grid", "columns": 12}', 
 '[{"type": "funnel", "title": "Conversion Funnel", "metric": "conversion_rate"}, {"type": "heatmap", "title": "User Interaction Heatmap", "metric": "user_interactions"}, {"type": "timeline", "title": "User Session Timeline", "metric": "session_recordings"}]');

-- Distributed tracing for microservices architecture
CREATE TABLE distributed_traces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trace_id VARCHAR(255) NOT NULL,
    span_id VARCHAR(255) NOT NULL,
    parent_span_id VARCHAR(255),
    service_name VARCHAR(255) NOT NULL,
    operation_name VARCHAR(255) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_ms INTEGER NOT NULL,
    tags JSONB DEFAULT '{}'::jsonb,
    logs JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) DEFAULT 'ok' CHECK (status IN ('ok', 'error', 'timeout')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add distributed tracing indexes
CREATE INDEX idx_distributed_traces_trace_id ON distributed_traces(trace_id);
CREATE INDEX idx_distributed_traces_span_id ON distributed_traces(span_id);
CREATE INDEX idx_distributed_traces_service_time ON distributed_traces(service_name, start_time DESC);
CREATE INDEX idx_distributed_traces_parent_span ON distributed_traces(parent_span_id);

-- Add sample distributed trace data
INSERT INTO distributed_traces (trace_id, span_id, parent_span_id, service_name, operation_name, start_time, end_time, duration_ms, status) VALUES
('trace-001', 'span-001', NULL, 'api-gateway', 'handle_request', NOW() - INTERVAL '2 seconds', NOW() - INTERVAL '1 second', 1000, 'ok'),
('trace-001', 'span-002', 'span-001', 'user-service', 'get_user_data', NOW() - INTERVAL '2 seconds', NOW() - INTERVAL '1.5 seconds', 500, 'ok'),
('trace-001', 'span-003', 'span-001', 'payment-service', 'process_payment', NOW() - INTERVAL '1.8 seconds', NOW() - INTERVAL '1.2 seconds', 600, 'ok'),
('trace-002', 'span-004', NULL, 'api-gateway', 'handle_request', NOW() - INTERVAL '1 minute', NOW() - INTERVAL '30 seconds', 30000, 'error'),
('trace-002', 'span-005', 'span-004', 'database', 'query_users', NOW() - INTERVAL '1 minute', NOW() - INTERVAL '58 seconds', 2000, 'timeout'),
('trace-003', 'span-006', NULL, 'notification-service', 'send_notification', NOW() - INTERVAL '30 seconds', NOW() - INTERVAL '25 seconds', 5000, 'ok');

COMMIT;