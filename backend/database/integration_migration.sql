-- Integration Templates Database Schema
-- Created for comprehensive service integration management

-- Service Categories
CREATE TABLE service_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#3B82F6',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Integration Services
CREATE TABLE integration_services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category_id INTEGER REFERENCES service_categories(id),
    display_name VARCHAR(150) NOT NULL,
    description TEXT,
    logo_url VARCHAR(255),
    website_url VARCHAR(255),
    api_docs_url VARCHAR(255),
    auth_type VARCHAR(50) NOT NULL DEFAULT 'api_key', -- api_key, oauth2, basic_auth, bearer_token, none
    auth_config JSONB DEFAULT '{}',
    base_url VARCHAR(255),
    rate_limit_per_hour INTEGER DEFAULT 1000,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Integration Templates
CREATE TABLE integration_templates (
    id SERIAL PRIMARY KEY,
    service_id INTEGER REFERENCES integration_services(id),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL, -- workflow, data_sync, automation, notification, etc.
    template_data JSONB NOT NULL, -- Complete template configuration
    input_schema JSONB, -- Expected input data structure
    output_schema JSONB, -- Output data structure
    tags TEXT[] DEFAULT '{}',
    complexity_level VARCHAR(20) DEFAULT 'beginner', -- beginner, intermediate, advanced
    use_cases TEXT[] DEFAULT '{}',
    estimated_setup_time INTEGER DEFAULT 30, -- minutes
    popularity_score INTEGER DEFAULT 0,
    is_official BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_by UUID, -- Reference to user who created template
    version VARCHAR(20) DEFAULT '1.0.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Template Parameters
CREATE TABLE template_parameters (
    id SERIAL PRIMARY KEY,
    template_id INTEGER REFERENCES integration_templates(id),
    name VARCHAR(100) NOT NULL,
    display_name VARCHAR(150) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL, -- string, number, boolean, array, object, date, enum
    required BOOLEAN DEFAULT false,
    default_value TEXT,
    validation_rules JSONB,
    options JSONB, -- For enum types: {options: [{value: 'opt1', label: 'Option 1'}]}
    ui_config JSONB DEFAULT '{}', -- UI specific configuration
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Integration Connections
CREATE TABLE integration_connections (
    id SERIAL PRIMARY KEY,
    template_id INTEGER REFERENCES integration_templates(id),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    configuration JSONB NOT NULL, -- User-specific configuration
    credentials JSONB, -- Encrypted credentials
    environment VARCHAR(20) DEFAULT 'production', -- development, staging, production
    status VARCHAR(20) DEFAULT 'inactive', -- active, inactive, error, testing
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_frequency INTEGER, -- minutes
    error_count INTEGER DEFAULT 0,
    last_error TEXT,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Integration Executions
CREATE TABLE integration_executions (
    id SERIAL PRIMARY KEY,
    connection_id INTEGER REFERENCES integration_connections(id),
    template_id INTEGER REFERENCES integration_templates(id),
    status VARCHAR(20) DEFAULT 'pending', -- pending, running, completed, failed, cancelled
    trigger_type VARCHAR(50) NOT NULL, -- manual, webhook, schedule, event
    input_data JSONB,
    output_data JSONB,
    error_message TEXT,
    execution_time INTEGER, -- milliseconds
    retry_count INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID
);

-- Integration Webhooks
CREATE TABLE integration_webhooks (
    id SERIAL PRIMARY KEY,
    connection_id INTEGER REFERENCES integration_connections(id),
    name VARCHAR(100) NOT NULL,
    url VARCHAR(255) NOT NULL,
    secret VARCHAR(255),
    events TEXT[] NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    headers JSONB DEFAULT '{}',
    retry_policy JSONB DEFAULT '{"maxRetries": 3, "backoffMultiplier": 2}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Template Ratings and Reviews
CREATE TABLE template_reviews (
    id SERIAL PRIMARY KEY,
    template_id INTEGER REFERENCES integration_templates(id),
    user_id UUID,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    use_case TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Integration Analytics
CREATE TABLE integration_analytics (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    service_id INTEGER REFERENCES integration_services(id),
    template_id INTEGER REFERENCES integration_templates(id),
    executions_count INTEGER DEFAULT 0,
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    avg_execution_time INTEGER DEFAULT 0,
    total_data_processed BIGINT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Custom API Templates
CREATE TABLE custom_api_templates (
    id SERIAL PRIMARY KEY,
    template_id INTEGER REFERENCES integration_templates(id),
    base_url VARCHAR(255) NOT NULL,
    http_methods TEXT[] DEFAULT '{}', -- GET, POST, PUT, DELETE, PATCH
    request_schema JSONB,
    response_schema JSONB,
    authentication_config JSONB,
    rate_limit_config JSONB,
    retry_config JSONB DEFAULT '{"maxRetries": 3}',
    timeout_config INTEGER DEFAULT 30000,
    headers JSONB DEFAULT '{}',
    query_parameters JSONB DEFAULT '{}',
    path_parameters JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_integration_templates_service_id ON integration_templates(service_id);
CREATE INDEX idx_integration_templates_category ON integration_templates(category);
CREATE INDEX idx_integration_templates_popularity ON integration_templates(popularity_score DESC);
CREATE INDEX idx_integration_templates_featured ON integration_templates(is_featured) WHERE is_featured = true;
CREATE INDEX idx_integration_connections_template_id ON integration_connections(template_id);
CREATE INDEX idx_integration_connections_status ON integration_connections(status);
CREATE INDEX idx_integration_executions_connection_id ON integration_executions(connection_id);
CREATE INDEX idx_integration_executions_status ON integration_executions(status);
CREATE INDEX idx_integration_executions_started_at ON integration_executions(started_at);
CREATE INDEX idx_template_parameters_template_id ON template_parameters(template_id);
CREATE INDEX idx_integration_analytics_date_service ON integration_analytics(date, service_id);
CREATE INDEX idx_template_reviews_template_id ON template_reviews(template_id);
CREATE INDEX idx_custom_api_templates_template_id ON custom_api_templates(template_id);

-- Insert default service categories
INSERT INTO service_categories (name, description, icon, color, sort_order) VALUES
('CRM', 'Customer Relationship Management systems', 'users', '#3B82F6', 1),
('Productivity', 'Office and productivity applications', 'briefcase', '#10B981', 2),
('Communication', 'Messaging and communication platforms', 'message-circle', '#8B5CF6', 3),
('Cloud Storage', 'Cloud storage and file management', 'cloud', '#F59E0B', 4),
('Social Media', 'Social networking and media platforms', 'share-2', '#EF4444', 5),
('E-commerce', 'Online commerce and payment platforms', 'shopping-cart', '#06B6D4', 6),
('Marketing', 'Marketing automation and email services', 'mail', '#84CC16', 7),
('Analytics', 'Data analytics and business intelligence', 'bar-chart', '#F97316', 8),
('Development', 'Developer tools and platforms', 'code', '#6366F1', 9),
('Custom API', 'Custom API integrations', 'link', '#6B7280', 10);

-- Create functions for updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_service_categories_updated_at BEFORE UPDATE ON service_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integration_services_updated_at BEFORE UPDATE ON integration_services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integration_templates_updated_at BEFORE UPDATE ON integration_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integration_connections_updated_at BEFORE UPDATE ON integration_connections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_integration_webhooks_updated_at BEFORE UPDATE ON integration_webhooks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_template_reviews_updated_at BEFORE UPDATE ON template_reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_custom_api_templates_updated_at BEFORE UPDATE ON custom_api_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();