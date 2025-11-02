-- External Analytics Integration Migration
-- Creates tables for external analytics platforms integration and data synchronization

-- External analytics platform configurations
CREATE TABLE IF NOT EXISTS external_analytics_platforms (
    id SERIAL PRIMARY KEY,
    platform_name VARCHAR(100) NOT NULL, -- 'google_analytics', 'mixpanel', 'amplitude', 'segment', 'facebook_pixel', 'twitter_analytics', 'linkedin_analytics'
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    configuration_schema JSONB NOT NULL, -- Schema for platform-specific configuration
    is_enabled BOOLEAN DEFAULT false,
    supports_real_time BOOLEAN DEFAULT false,
    supports_ecommerce BOOLEAN DEFAULT false,
    supports_user_behavior BOOLEAN DEFAULT false,
    supports_customer_data BOOLEAN DEFAULT false,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Platform-specific credentials and configurations
CREATE TABLE IF NOT EXISTS external_analytics_credentials (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id) ON DELETE CASCADE,
    environment VARCHAR(50) NOT NULL, -- 'production', 'development', 'testing'
    credentials JSONB NOT NULL, -- Encrypted platform-specific credentials
    configuration JSONB NOT NULL DEFAULT '{}', -- Platform-specific configuration
    is_active BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_status VARCHAR(20) DEFAULT 'never', -- 'never', 'success', 'failed', 'partial'
    sync_error_message TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data synchronization jobs
CREATE TABLE IF NOT EXISTS external_analytics_sync_jobs (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id) ON DELETE CASCADE,
    credential_id INTEGER REFERENCES external_analytics_credentials(id),
    job_type VARCHAR(50) NOT NULL, -- 'full_sync', 'incremental_sync', 'real_time', 'batch_export'
    data_type VARCHAR(50) NOT NULL, -- 'users', 'events', 'conversions', 'ecommerce', 'social_metrics'
    sync_config JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed', 'cancelled'
    records_processed INTEGER DEFAULT 0,
    records_total INTEGER DEFAULT 0,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    next_retry_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Synchronized data storage
CREATE TABLE IF NOT EXISTS external_analytics_data (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id) ON DELETE CASCADE,
    data_type VARCHAR(50) NOT NULL, -- 'user', 'event', 'conversion', 'ecommerce_item', 'social_metric'
    external_id VARCHAR(255) NOT NULL, -- ID from the external platform
    local_id INTEGER, -- Reference to local entity (user_id, model_id, etc.)
    platform_data JSONB NOT NULL, -- Raw data from external platform
    processed_data JSONB, -- Processed and enriched data
    sync_status VARCHAR(20) DEFAULT 'synced', -- 'pending', 'synced', 'failed', 'outdated'
    first_seen_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(platform_id, external_id)
);

-- Custom event tracking definitions
CREATE TABLE IF NOT EXISTS external_analytics_events (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id) ON DELETE CASCADE,
    event_name VARCHAR(255) NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'page_view', 'user_action', 'ecommerce', 'conversion', 'custom'
    event_schema JSONB NOT NULL, -- Schema for event properties
    trigger_config JSONB NOT NULL DEFAULT '{}', -- Conditions for triggering the event
    is_active BOOLEAN DEFAULT true,
    fire_frequency VARCHAR(20) DEFAULT 'always', -- 'always', 'once_per_session', 'once_per_user', 'daily'
    platform_mapping JSONB NOT NULL, -- How to map this event to different platforms
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Consent management for data privacy
CREATE TABLE IF NOT EXISTS external_analytics_consents (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    platform_id INTEGER REFERENCES external_analytics_platforms(id),
    consent_type VARCHAR(50) NOT NULL, -- 'tracking', 'analytics', 'marketing', 'personalization'
    consent_given BOOLEAN NOT NULL,
    consent_scope JSONB NOT NULL DEFAULT '{}', -- Specific data types user consented to
    consent_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    consent_source VARCHAR(100), -- How consent was given
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, platform_id, consent_type)
);

-- Webhook configurations for real-time data export
CREATE TABLE IF NOT EXISTS external_analytics_webhooks (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id),
    webhook_name VARCHAR(255) NOT NULL,
    endpoint_url TEXT NOT NULL,
    events JSONB NOT NULL DEFAULT '[]', -- Array of event types to trigger webhook
    secret_key VARCHAR(255), -- For webhook signature verification
    is_active BOOLEAN DEFAULT true,
    retry_config JSONB NOT NULL DEFAULT '{
        "max_retries": 3,
        "retry_delay": 60,
        "backoff_multiplier": 2
    }',
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    last_triggered_at TIMESTAMP WITH TIME ZONE,
    last_success_at TIMESTAMP WITH TIME ZONE,
    last_failure_at TIMESTAMP WITH TIME ZONE,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Webhook delivery logs
CREATE TABLE IF NOT EXISTS external_analytics_webhook_logs (
    id SER PRIMARY KEY,
    webhook_id INTEGER REFERENCES external_analytics_webhooks(id),
    trigger_event_id INTEGER,
    payload JSONB NOT NULL,
    response_status INTEGER,
    response_body TEXT,
    error_message TEXT,
    delivery_attempts INTEGER DEFAULT 1,
    delivered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Platform-specific metrics and analytics
CREATE TABLE IF NOT EXISTS external_analytics_metrics (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id),
    metric_type VARCHAR(50) NOT NULL, -- 'conversion', 'engagement', 'revenue', 'social_reach', 'traffic'
    metric_name VARCHAR(255) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_data JSONB NOT NULL DEFAULT '{}',
    date_recorded DATE NOT NULL,
    dimensions JSONB DEFAULT '{}', -- Additional dimensions like country, device, etc.
    sync_job_id INTEGER REFERENCES external_analytics_sync_jobs(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(platform_id, metric_type, metric_name, date_recorded)
);

-- Cross-platform data attribution and analysis
CREATE TABLE IF NOT EXISTS external_analytics_attribution (
    id SERIAL PRIMARY KEY,
    conversion_event_id INTEGER REFERENCES external_analytics_events(id),
    touchpoint_platform_id INTEGER REFERENCES external_analytics_platforms(id),
    touchpoint_data JSONB NOT NULL, -- Data about the touchpoint
    attribution_weight DECIMAL(5,4) DEFAULT 1.0, -- Weight in attribution model
    attribution_model VARCHAR(50) NOT NULL, -- 'first_touch', 'last_touch', 'linear', 'time_decay', 'position_based'
    attribution_value DECIMAL(15,4), -- Attributed revenue or value
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Real-time data streaming configuration
CREATE TABLE IF NOT EXISTS external_analytics_streams (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id),
    stream_name VARCHAR(255) NOT NULL,
    stream_config JSONB NOT NULL,
    stream_type VARCHAR(50) NOT NULL, -- 'event_stream', 'user_stream', 'data_stream'
    is_active BOOLEAN DEFAULT true,
    buffer_size INTEGER DEFAULT 100,
    flush_interval INTEGER DEFAULT 30, -- seconds
    retry_config JSONB DEFAULT '{
        "max_retries": 3,
        "retry_delay": 5
    }',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data quality and validation rules
CREATE TABLE IF NOT EXISTS external_analytics_validation_rules (
    id SERIAL PRIMARY KEY,
    platform_id INTEGER REFERENCES external_analytics_platforms(id),
    rule_name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(50) NOT NULL, -- 'data_completeness', 'data_consistency', 'format_validation', 'business_logic'
    rule_config JSONB NOT NULL,
    severity VARCHAR(20) DEFAULT 'warning', -- 'info', 'warning', 'error', 'critical'
    is_active BOOLEAN DEFAULT true,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_external_analytics_platforms_name ON external_analytics_platforms(platform_name);
CREATE INDEX IF NOT EXISTS idx_external_analytics_platforms_enabled ON external_analytics_platforms(is_enabled);
CREATE INDEX IF NOT EXISTS idx_external_analytics_credentials_platform_id ON external_analytics_credentials(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_credentials_active ON external_analytics_credentials(is_active);
CREATE INDEX IF NOT EXISTS idx_external_analytics_sync_jobs_platform_id ON external_analytics_sync_jobs(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_sync_jobs_status ON external_analytics_sync_jobs(status);
CREATE INDEX IF NOT EXISTS idx_external_analytics_sync_jobs_type ON external_analytics_sync_jobs(job_type);
CREATE INDEX IF NOT EXISTS idx_external_analytics_data_platform_id ON external_analytics_data(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_data_type ON external_analytics_data(data_type);
CREATE INDEX IF NOT EXISTS idx_external_analytics_data_sync_status ON external_analytics_data(sync_status);
CREATE INDEX IF NOT EXISTS idx_external_analytics_events_platform_id ON external_analytics_events(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_events_active ON external_analytics_events(is_active);
CREATE INDEX IF NOT EXISTS idx_external_analytics_consents_user_id ON external_analytics_consents(user_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_consents_platform_id ON external_analytics_consents(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_webhooks_platform_id ON external_analytics_webhooks(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_webhooks_active ON external_analytics_webhooks(is_active);
CREATE INDEX IF NOT EXISTS idx_external_analytics_metrics_platform_id ON external_analytics_metrics(platform_id);
CREATE INDEX IF NOT EXISTS idx_external_analytics_metrics_date ON external_analytics_metrics(date_recorded);
CREATE INDEX IF NOT EXISTS idx_external_analytics_attribution_conversion ON external_analytics_attribution(conversion_event_id);

-- Create functions for updating timestamps
CREATE TRIGGER update_external_analytics_platforms_updated_at BEFORE UPDATE ON external_analytics_platforms FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_external_analytics_credentials_updated_at BEFORE UPDATE ON external_analytics_credentials FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_external_analytics_events_updated_at BEFORE UPDATE ON external_analytics_events FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_external_analytics_webhooks_updated_at BEFORE UPDATE ON external_analytics_webhooks FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_external_analytics_streams_updated_at BEFORE UPDATE ON external_analytics_streams FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Insert default external analytics platforms
INSERT INTO external_analytics_platforms (platform_name, display_name, description, configuration_schema, is_enabled, supports_real_time, supports_ecommerce, supports_user_behavior, supports_customer_data) VALUES
('google_analytics', 'Google Analytics 4', 'Advanced web analytics with ecommerce and user behavior tracking', '{
    "required_fields": ["measurement_id", "api_secret"],
    "optional_fields": ["firebase_config", "enhanced_ecommerce_enabled"],
    "fields": {
        "measurement_id": {"type": "string", "label": "Measurement ID", "required": true},
        "api_secret": {"type": "password", "label": "API Secret", "required": true},
        "firebase_config": {"type": "json", "label": "Firebase Configuration", "required": false},
        "enhanced_ecommerce_enabled": {"type": "boolean", "label": "Enable Enhanced Ecommerce", "required": false, "default": false}
    }
}', false, true, true, true, true),
('mixpanel', 'Mixpanel', 'Event tracking and user behavior analytics platform', '{
    "required_fields": ["project_token", "api_secret"],
    "optional_fields": ["data_region", "service_account"],
    "fields": {
        "project_token": {"type": "string", "label": "Project Token", "required": true},
        "api_secret": {"type": "password", "label": "API Secret", "required": true},
        "data_region": {"type": "select", "label": "Data Region", "options": ["US", "EU"], "required": false, "default": "US"},
        "service_account": {"type": "json", "label": "Service Account JSON", "required": false}
    }
}', false, true, true, true, true),
('amplitude', 'Amplitude Analytics', 'Product analytics and user behavior tracking', '{
    "required_fields": ["api_key", "secret_key"],
    "optional_fields": ["server_zone"],
    "fields": {
        "api_key": {"type": "string", "label": "API Key", "required": true},
        "secret_key": {"type": "password", "label": "Secret Key", "required": true},
        "server_zone": {"type": "select", "label": "Server Zone", "options": ["US", "EU"], "required": false, "default": "US"}
    }
}', false, true, true, true, false),
('segment', 'Segment Customer Data Platform', 'Unified customer data platform for analytics, marketing, and more', '{
    "required_fields": ["write_key"],
    "optional_fields": ["regional_host"],
    "fields": {
        "write_key": {"type": "string", "label": "Write Key", "required": true},
        "regional_host": {"type": "select", "label": "Regional Host", "options": ["api.segment.io", "api.segment.com"], "required": false}
    }
}', false, true, true, false, true),
('facebook_pixel', 'Facebook Pixel', 'Facebook advertising and conversion tracking', '{
    "required_fields": ["pixel_id", "access_token"],
    "optional_fields": ["test_event_code"],
    "fields": {
        "pixel_id": {"type": "string", "label": "Pixel ID", "required": true},
        "access_token": {"type": "password", "label": "Access Token", "required": true},
        "test_event_code": {"type": "string", "label": "Test Event Code", "required": false}
    }
}', false, true, true, false, true),
('twitter_analytics', 'Twitter Analytics', 'Social media analytics and engagement tracking', '{
    "required_fields": ["api_key", "api_secret", "access_token", "access_token_secret"],
    "optional_fields": ["bearer_token"],
    "fields": {
        "api_key": {"type": "string", "label": "API Key", "required": true},
        "api_secret": {"type": "password", "label": "API Secret", "required": true},
        "access_token": {"type": "string", "label": "Access Token", "required": true},
        "access_token_secret": {"type": "password", "label": "Access Token Secret", "required": true},
        "bearer_token": {"type": "password", "label": "Bearer Token", "required": false}
    }
}', false, false, false, true, false),
('linkedin_analytics', 'LinkedIn Analytics', 'B2B marketing analytics and lead tracking', '{
    "required_fields": ["client_id", "client_secret"],
    "optional_fields": ["organization_id"],
    "fields": {
        "client_id": {"type": "string", "label": "Client ID", "required": true},
        "client_secret": {"type": "password", "label": "Client Secret", "required": true},
        "organization_id": {"type": "string", "label": "Organization ID", "required": false},
        "refresh_token": {"type": "password", "label": "Refresh Token", "required": false}
    }
}', false, false, false, false, true);

-- Create analytics sync summary view
CREATE OR REPLACE VIEW external_analytics_sync_summary AS
SELECT 
    p.platform_name,
    p.display_name,
    COUNT(c.id) as total_credentials,
    COUNT(CASE WHEN c.is_active THEN 1 END) as active_credentials,
    COUNT(sj.id) as total_sync_jobs,
    COUNT(CASE WHEN sj.status = 'completed' THEN 1 END) as completed_jobs,
    COUNT(CASE WHEN sj.status = 'failed' THEN 1 END) as failed_jobs,
    SUM(CASE WHEN sj.status = 'completed' THEN sj.records_processed ELSE 0 END) as total_records_synced,
    MAX(sj.start_time) as last_sync_attempt,
    MAX(CASE WHEN sj.status = 'completed' THEN sj.end_time END) as last_successful_sync
FROM external_analytics_platforms p
LEFT JOIN external_analytics_credentials c ON p.id = c.platform_id
LEFT JOIN external_analytics_sync_jobs sj ON p.id = sj.platform_id
GROUP BY p.id, p.platform_name, p.display_name;