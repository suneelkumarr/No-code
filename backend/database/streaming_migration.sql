-- Real-time Data Streaming Infrastructure Migration
-- This migration creates tables for streaming configurations, message queues,
-- stream processors, analytics windows, and subscription management

-- Streaming configurations
CREATE TABLE streaming_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    protocol_type VARCHAR(50) NOT NULL CHECK (protocol_type IN ('websocket', 'sse', 'http-stream', 'mqtt')),
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('database', 'api', 'file', 'redis', 'kafka', 'iot-device')),
    source_config JSONB NOT NULL,
    destination_type VARCHAR(50) NOT NULL CHECK (destination_type IN ('web', 'mobile', 'api', 'webhook')),
    destination_config JSONB NOT NULL,
    filters JSONB DEFAULT '[]',
    transformations JSONB DEFAULT '[]',
    data_validation JSONB DEFAULT '{}',
    rate_limits JSONB DEFAULT '{}',
    backpressure_config JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Message queues
CREATE TABLE message_queues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    config JSONB NOT NULL,
    processing_priority INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    retry_delay INTERVAL DEFAULT '1 minute',
    dead_letter_queue VARCHAR(255),
    message_ttl INTERVAL DEFAULT '1 hour',
    rate_limit JSONB DEFAULT '{}',
    quality_checks JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stream processors
CREATE TABLE stream_processors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    queue_id UUID REFERENCES message_queues(id) ON DELETE CASCADE,
    processor_type VARCHAR(50) NOT NULL CHECK (processor_type IN ('filter', 'transform', 'aggregate', 'validate', 'enrich')),
    processor_config JSONB NOT NULL,
    pipeline_order INTEGER NOT NULL DEFAULT 0,
    error_handling JSONB DEFAULT '{}',
    metrics_config JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Streaming analytics windows
CREATE TABLE analytics_windows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    window_type VARCHAR(50) NOT NULL CHECK (window_type IN ('tumbling', 'sliding', 'session')),
    window_size INTERVAL NOT NULL,
    slide_interval INTERVAL,
    session_timeout INTERVAL,
    aggregation_functions JSONB DEFAULT '[]',
    metrics_config JSONB DEFAULT '{}',
    retention_period INTERVAL DEFAULT '7 days',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription management
CREATE TABLE streaming_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_name VARCHAR(255) NOT NULL,
    stream_config_id UUID REFERENCES streaming_configs(id) ON DELETE CASCADE,
    consumer_id VARCHAR(255) NOT NULL,
    consumer_type VARCHAR(50) NOT NULL CHECK (consumer_type IN ('web', 'mobile', 'api', 'iot-device')),
    connection_details JSONB,
    subscription_filters JSONB DEFAULT '[]',
    delivery_guarantee VARCHAR(20) DEFAULT 'at-least-once' CHECK (delivery_guarantee IN ('at-most-once', 'at-least-once', 'exactly-once')),
    rate_limiting JSONB DEFAULT '{}',
    quality_requirements JSONB DEFAULT '{}',
    subscription_metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Real-time data validation rules
CREATE TABLE data_validation_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(255) NOT NULL,
    stream_config_id UUID REFERENCES streaming_configs(id) ON DELETE CASCADE,
    validation_type VARCHAR(50) NOT NULL CHECK (validation_type IN ('schema', 'range', 'pattern', 'custom')),
    validation_config JSONB NOT NULL,
    error_handling VARCHAR(50) DEFAULT 'reject' CHECK (error_handling IN ('reject', 'log', 'transform', 'quarantine')),
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stream metrics and monitoring
CREATE TABLE stream_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID REFERENCES streaming_subscriptions(id) ON DELETE CASCADE,
    processor_id UUID REFERENCES stream_processors(id) ON DELETE CASCADE,
    window_id UUID REFERENCES analytics_windows(id) ON DELETE CASCADE,
    metric_name VARCHAR(255) NOT NULL,
    metric_value NUMERIC,
    metric_metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Message processing audit trail
CREATE TABLE message_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID,
    queue_id UUID REFERENCES message_queues(id) ON DELETE CASCADE,
    processor_id UUID REFERENCES stream_processors(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES streaming_subscriptions(id) ON DELETE CASCADE,
    processing_status VARCHAR(50) NOT NULL CHECK (processing_status IN ('queued', 'processing', 'completed', 'failed', 'retry', 'dead-letter')),
    error_message TEXT,
    processing_time INTERVAL,
    retry_count INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for performance
CREATE INDEX idx_streaming_configs_active ON streaming_configs(is_active) WHERE is_active = true;
CREATE INDEX idx_streaming_configs_protocol ON streaming_configs(protocol_type);
CREATE INDEX idx_streaming_configs_source ON streaming_configs(source_type);
CREATE INDEX idx_message_queues_active ON message_queues(is_active) WHERE is_active = true;
CREATE INDEX idx_stream_processors_active ON stream_processors(is_active) WHERE is_active = true;
CREATE INDEX idx_stream_processors_queue ON stream_processors(queue_id);
CREATE INDEX idx_streaming_subscriptions_active ON streaming_subscriptions(is_active) WHERE is_active = true;
CREATE INDEX idx_streaming_subscriptions_consumer ON streaming_subscriptions(consumer_id);
CREATE INDEX idx_streaming_subscriptions_stream ON streaming_subscriptions(stream_config_id);
CREATE INDEX idx_data_validation_rules_active ON data_validation_rules(is_active) WHERE is_active = true;
CREATE INDEX idx_stream_metrics_timestamp ON stream_metrics(timestamp DESC);
CREATE INDEX idx_message_audit_timestamp ON message_audit(created_at DESC);
CREATE INDEX idx_message_audit_status ON message_audit(processing_status);

-- Create functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_streaming_configs_updated_at BEFORE UPDATE ON streaming_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_message_queues_updated_at BEFORE UPDATE ON message_queues FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stream_processors_updated_at BEFORE UPDATE ON stream_processors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_analytics_windows_updated_at BEFORE UPDATE ON analytics_windows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_streaming_subscriptions_updated_at BEFORE UPDATE ON streaming_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_data_validation_rules_updated_at BEFORE UPDATE ON data_validation_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample streaming configurations
INSERT INTO streaming_configs (name, description, protocol_type, source_type, source_config, destination_type, destination_config) VALUES
('Real-time Analytics Stream', 'Stream analytics data to dashboard clients', 'websocket', 'database', 
 '{"table": "analytics_data", "polling_interval": "1s", "incremental": true}', 'web',
 '{"channels": ["analytics", "metrics"], "compression": true}'),
('IoT Device Stream', 'Stream IoT sensor data for real-time processing', 'sse', 'iot-device',
 '{"device_ids": ["*"], "data_format": "json", "batch_size": 100}', 'web',
 '{"channels": ["sensors", "alerts"], "deduplication": true}'),
('Model Performance Stream', 'Stream ML model inference results', 'websocket', 'api',
 '{"endpoint": "/api/model/predictions", "rate_limit": "1000/minute", "auth_required": true}', 'web',
 '{"channels": ["predictions", "performance"], "anonymization": true}');

-- Insert sample message queues
INSERT INTO message_queues (name, config, processing_priority, max_retries, retry_delay, dead_letter_queue, message_ttl) VALUES
('high_priority_stream', '{"concurrent_workers": 10}', 100, 5, '30 seconds', 'high_priority_dlq', '2 hours'),
('standard_stream', '{"concurrent_workers": 5}', 50, 3, '1 minute', 'standard_dlq', '1 hour'),
('low_priority_stream', '{"concurrent_workers": 2}', 10, 2, '5 minutes', 'low_priority_dlq', '24 hours');

-- Insert sample analytics windows
INSERT INTO analytics_windows (name, window_type, window_size, slide_interval, aggregation_functions, metrics_config) VALUES
('1_minute_tumbling', 'tumbling', '1 minute', NULL, '["avg", "sum", "count"]', '{"retention": "24 hours"}'),
('5_minute_sliding', 'sliding', '5 minutes', '30 seconds', '["avg", "max", "min", "stddev"]', '{"retention": "7 days"}'),
('10_minute_session', 'session', NULL, NULL, '["count", "sum"]', '{"session_timeout": "3 minutes", "retention": "7 days"}');

COMMENT ON TABLE streaming_configs IS 'Configuration for different streaming protocols and data sources';
COMMENT ON TABLE message_queues IS 'Message queues for streaming data processing with BullMQ integration';
COMMENT ON TABLE stream_processors IS 'Data processing pipelines for streaming transformations';
COMMENT ON TABLE analytics_windows IS 'Windowed analytics for real-time aggregations';
COMMENT ON TABLE streaming_subscriptions IS 'Consumer subscriptions to streaming data feeds';
COMMENT ON TABLE data_validation_rules IS 'Real-time data validation and quality checks';
COMMENT ON TABLE stream_metrics IS 'Performance metrics for streaming components';
COMMENT ON TABLE message_audit IS 'Audit trail for message processing and troubleshooting';