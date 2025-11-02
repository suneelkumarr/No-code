-- Developer Tools and API Access System Database Schema
-- Created: 2025-11-01

-- Developer Accounts Table
CREATE TABLE IF NOT EXISTS developer_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    website_url VARCHAR(500),
    description TEXT,
    logo_url VARCHAR(500),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'suspended', 'rejected')),
    tier VARCHAR(50) DEFAULT 'free' CHECK (tier IN ('free', 'basic', 'professional', 'enterprise')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID REFERENCES auth.users(id),
    metadata JSONB DEFAULT '{}'
);

-- API Keys Table
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) NOT NULL UNIQUE,
    key_prefix VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'revoked')),
    permissions JSONB DEFAULT '[]',
    rate_limit_hourly INTEGER DEFAULT 1000,
    rate_limit_daily INTEGER DEFAULT 10000,
    rate_limit_monthly INTEGER DEFAULT 100000,
    expires_at TIMESTAMP WITH TIME ZONE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- API Endpoints Documentation
CREATE TABLE IF NOT EXISTS api_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL CHECK (method IN ('GET', 'POST', 'PUT', 'DELETE', 'PATCH')),
    path VARCHAR(500) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    required_permissions JSONB DEFAULT '[]',
    rate_limit_per_minute INTEGER DEFAULT 60,
    rate_limit_per_hour INTEGER DEFAULT 1000,
    is_public BOOLEAN DEFAULT false,
    is_deprecated BOOLEAN DEFAULT false,
    deprecation_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    documentation JSONB DEFAULT '{}',
    example_requests JSONB DEFAULT '{}',
    example_responses JSONB DEFAULT '{}',
    UNIQUE(path, method)
);

-- API Access Logs Table
CREATE TABLE IF NOT EXISTS api_access_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
    developer_account_id UUID REFERENCES developer_accounts(id) ON DELETE CASCADE,
    endpoint_id UUID REFERENCES api_endpoints(id),
    method VARCHAR(10) NOT NULL,
    path VARCHAR(500) NOT NULL,
    status_code INTEGER NOT NULL,
    response_time_ms INTEGER,
    request_size_bytes INTEGER,
    response_size_bytes INTEGER,
    user_agent TEXT,
    ip_address INET,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    request_headers JSONB DEFAULT '{}',
    response_headers JSONB DEFAULT '{}',
    error_message TEXT,
    correlation_id VARCHAR(100),
    metadata JSONB DEFAULT '{}'
);

-- Webhooks Table
CREATE TABLE IF NOT EXISTS webhooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    secret_hash VARCHAR(255),
    events JSONB DEFAULT '[]',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'failed')),
    retry_attempts INTEGER DEFAULT 0,
    last_triggered_at TIMESTAMP WITH TIME ZONE,
    last_success_at TIMESTAMP WITH TIME ZONE,
    last_failure_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Webhook Deliveries Table
CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'failed')),
    response_status_code INTEGER,
    response_body TEXT,
    attempt_count INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    delivered_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_scheduled_at TIMESTAMP WITH TIME ZONE
);

-- SDK Generation Jobs Table
CREATE TABLE IF NOT EXISTS sdk_generation_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    language VARCHAR(50) NOT NULL,
    version VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    download_url VARCHAR(500),
    generated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    metadata JSONB DEFAULT '{}'
);

-- API Analytics Table
CREATE TABLE IF NOT EXISTS api_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    average_response_time_ms DECIMAL,
    unique_endpoints_accessed INTEGER DEFAULT 0,
    bandwidth_used_mb DECIMAL DEFAULT 0,
    rate_limit_violations INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(developer_account_id, date)
);

-- Developer Certification Programs Table
CREATE TABLE IF NOT EXISTS developer_certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    program_name VARCHAR(255) NOT NULL,
    program_version VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'in_progress', 'completed', 'expired')),
    score DECIMAL(5,2),
    completed_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    certificate_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- API Testing Tools Table
CREATE TABLE IF NOT EXISTS api_test_suites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    developer_account_id UUID NOT NULL REFERENCES developer_accounts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    tests JSONB NOT NULL DEFAULT '[]',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    last_run_at TIMESTAMP WITH TIME ZONE,
    last_run_result JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rate Limiting Buckets Table
CREATE TABLE IF NOT EXISTS rate_limit_buckets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
    window_start TIMESTAMP WITH TIME ZONE NOT NULL,
    window_duration INTEGER NOT NULL, -- in seconds
    request_count INTEGER DEFAULT 0,
    reset_at TIMESTAMP WITH TIME ZONE NOT NULL,
    violations INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_developer_accounts_user_id ON developer_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_developer_accounts_status ON developer_accounts(status);
CREATE INDEX IF NOT EXISTS idx_api_keys_developer_account ON api_keys(developer_account_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_status ON api_keys(status);
CREATE INDEX IF NOT EXISTS idx_api_access_logs_api_key ON api_access_logs(api_key_id);
CREATE INDEX IF NOT EXISTS idx_api_access_logs_timestamp ON api_access_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_api_access_logs_developer ON api_access_logs(developer_account_id);
CREATE INDEX IF NOT EXISTS idx_api_access_logs_endpoint ON api_access_logs(endpoint_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_developer_account ON webhooks(developer_account_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_status ON webhooks(status);
CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_webhook ON webhook_deliveries(webhook_id);
CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_status ON webhook_deliveries(status);
CREATE INDEX IF NOT EXISTS idx_api_analytics_developer_date ON api_analytics(developer_account_id, date);
CREATE INDEX IF NOT EXISTS idx_rate_limit_buckets_api_key ON rate_limit_buckets(api_key_id);
CREATE INDEX IF NOT EXISTS idx_rate_limit_buckets_reset_at ON rate_limit_buckets(reset_at);

-- Create Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_developer_accounts_updated_at BEFORE UPDATE ON developer_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_keys_updated_at BEFORE UPDATE ON api_keys
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_endpoints_updated_at BEFORE UPDATE ON api_endpoints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webhooks_updated_at BEFORE UPDATE ON webhooks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sdk_generation_jobs_updated_at BEFORE UPDATE ON sdk_generation_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_api_test_suites_updated_at BEFORE UPDATE ON api_test_suites
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rate_limit_buckets_updated_at BEFORE UPDATE ON rate_limit_buckets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default API endpoints documentation
INSERT INTO api_endpoints (name, method, path, description, category, required_permissions, is_public, documentation) VALUES
('Get Model List', 'GET', '/api/v1/models', 'Retrieve a list of available AI models', 'models', '["models:read"]', true, 
 '{"parameters": {"limit": {"type": "integer", "description": "Number of results to return"}, "offset": {"type": "integer", "description": "Number of results to skip"}, "category": {"type": "string", "description": "Filter by model category"}}, "responses": {"200": {"description": "List of models"}}}'),
('Get Model Details', 'GET', '/api/v1/models/{id}', 'Get detailed information about a specific model', 'models', '["models:read"]', true,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}}, "responses": {"200": {"description": "Model details"}, "404": {"description": "Model not found"}}}'),
('Create Model', 'POST', '/api/v1/models', 'Create a new AI model', 'models', '["models:write"]', false,
 '{"parameters": {"name": {"type": "string", "description": "Model name"}, "description": {"type": "string", "description": "Model description"}, "category": {"type": "string", "description": "Model category"}}, "responses": {"201": {"description": "Model created"}, "400": {"description": "Invalid input"}}}'),
('Update Model', 'PUT', '/api/v1/models/{id}', 'Update an existing model', 'models', '["models:write"]', false,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}}, "responses": {"200": {"description": "Model updated"}, "404": {"description": "Model not found"}}}'),
('Delete Model', 'DELETE', '/api/v1/models/{id}', 'Delete a model', 'models', '["models:delete"]', false,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}}, "responses": {"204": {"description": "Model deleted"}, "404": {"description": "Model not found"}}}'),
('Deploy Model', 'POST', '/api/v1/models/{id}/deploy', 'Deploy a model for inference', 'deployment', '["deployment:write"]', false,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}, "config": {"type": "object", "description": "Deployment configuration"}}, "responses": {"200": {"description": "Model deployed"}, "404": {"description": "Model not found"}}}'),
('Get Model Metrics', 'GET', '/api/v1/models/{id}/metrics', 'Get performance metrics for a model', 'analytics', '["analytics:read"]', false,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}, "timeframe": {"type": "string", "description": "Metrics timeframe"}}, "responses": {"200": {"description": "Model metrics"}}}'),
('Create Dataset', 'POST', '/api/v1/datasets', 'Create a new dataset', 'datasets', '["datasets:write"]', false,
 '{"parameters": {"name": {"type": "string", "description": "Dataset name"}, "source": {"type": "string", "description": "Data source"}}, "responses": {"201": {"description": "Dataset created"}}}'),
('Get Datasets', 'GET', '/api/v1/datasets', 'Retrieve list of datasets', 'datasets', '["datasets:read"]', false,
 '{"parameters": {"limit": {"type": "integer"}, "offset": {"type": "integer"}}, "responses": {"200": {"description": "List of datasets"}}}'),
('Run Inference', 'POST', '/api/v1/models/{id}/predict', 'Run inference on a deployed model', 'inference', '["inference:execute"]', true,
 '{"parameters": {"id": {"type": "string", "description": "Model ID"}}, "responses": {"200": {"description": "Inference result"}, "400": {"description": "Invalid input"}}}');

-- Create default developer certification programs
INSERT INTO developer_certifications (developer_account_id, program_name, program_version, status) VALUES
('00000000-0000-0000-0000-000000000000', 'API Fundamentals', '1.0', 'completed'),
('00000000-0000-0000-0000-000000000000', 'Model Deployment', '1.0', 'completed'),
('00000000-0000-0000-0000-000000000000', 'Security Best Practices', '1.0', 'completed');
