-- Enterprise No-Code AI Platform Database Schema
-- PostgreSQL migration for initial setup

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create roles table for RBAC
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    avatar_url TEXT,
    role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE
);

-- Create teams table
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    slug VARCHAR(255) NOT NULL UNIQUE,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    plan VARCHAR(100) DEFAULT 'free',
    max_projects INTEGER DEFAULT 3,
    max_team_members INTEGER DEFAULT 1,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team members junction table
CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(100) DEFAULT 'member',
    permissions JSONB DEFAULT '{}'::jsonb,
    invited_by UUID REFERENCES users(id),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, user_id)
);

-- Create projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    slug VARCHAR(255) NOT NULL,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    version INTEGER DEFAULT 1,
    is_published BOOLEAN DEFAULT false,
    published_url TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(team_id, slug)
);

-- Create components table
CREATE TABLE components (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    position_x DECIMAL DEFAULT 0,
    position_y DECIMAL DEFAULT 0,
    width DECIMAL DEFAULT 200,
    height DECIMAL DEFAULT 100,
    properties JSONB DEFAULT '{}'::jsonb,
    styles JSONB DEFAULT '{}'::jsonb,
    data JSONB DEFAULT '{}'::jsonb,
    ai_model_config JSONB DEFAULT '{}'::jsonb,
    parent_component_id UUID REFERENCES components(id),
    z_index INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create component versions for undo/redo
CREATE TABLE component_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    component_id UUID REFERENCES components(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    data JSONB NOT NULL,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create AI models table
CREATE TABLE ai_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    provider VARCHAR(100) NOT NULL,
    model_type VARCHAR(100) NOT NULL,
    api_endpoint TEXT NOT NULL,
    description TEXT,
    capabilities JSONB DEFAULT '[]'::jsonb,
    pricing JSONB DEFAULT '{}'::jsonb,
    config_schema JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create AI usage tracking table
CREATE TABLE ai_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    component_id UUID REFERENCES components(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id),
    provider VARCHAR(100) NOT NULL,
    model_name VARCHAR(255) NOT NULL,
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    cost DECIMAL(10, 6),
    duration_ms INTEGER,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create deployments table
CREATE TABLE deployments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    version VARCHAR(100) NOT NULL,
    environment VARCHAR(100) NOT NULL, -- staging, production
    status VARCHAR(50) DEFAULT 'pending',
    url TEXT,
    deployment_config JSONB DEFAULT '{}'::jsonb,
    logs JSONB DEFAULT '[]'::jsonb,
    deployed_by UUID REFERENCES users(id),
    deployed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create analytics events table
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    project_id UUID REFERENCES projects(id),
    event_type VARCHAR(100) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    properties JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create audit logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_projects_team_id ON projects(team_id);
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_components_project_id ON components(project_id);
CREATE INDEX idx_components_parent_id ON components(parent_component_id);
CREATE INDEX idx_ai_usage_team_id ON ai_usage(team_id);
CREATE INDEX idx_analytics_events_team_id ON analytics_events(team_id);
CREATE INDEX idx_audit_logs_team_id ON audit_logs(team_id);
CREATE INDEX idx_deployments_project_id ON deployments(project_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_components_updated_at BEFORE UPDATE ON components FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_models_updated_at BEFORE UPDATE ON ai_models FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default roles
INSERT INTO roles (name, description, permissions) VALUES
('owner', 'Team owner with full access', '["*"]'::jsonb),
('admin', 'Team administrator', '["projects:read", "projects:write", "teams:manage", "billing:read"]'::jsonb),
('developer', 'Developer with project access', '["projects:read", "projects:write", "deploy:write"]'::jsonb),
('viewer', 'Read-only access', '["projects:read"]'::jsonb);

-- ================================================
-- AI MODEL MARKETPLACE TABLES
-- ================================================

-- Create comprehensive AI models marketplace table
CREATE TABLE ai_model_marketplace_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    provider VARCHAR(100) NOT NULL,
    model_type VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT,
    capabilities JSONB DEFAULT '[]'::jsonb,
    input_format JSONB DEFAULT '{}'::jsonb,
    output_format JSONB DEFAULT '{}'::jsonb,
    model_size VARCHAR(100),
    context_window INTEGER,
    max_tokens INTEGER,
    languages JSONB DEFAULT '[]'::jsonb,
    license VARCHAR(100) NOT NULL,
    release_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    is_verified BOOLEAN DEFAULT false,
    provider_verified BOOLEAN DEFAULT false,
    open_source BOOLEAN DEFAULT false,
    custom_tuning BOOLEAN DEFAULT false,
    api_endpoint TEXT NOT NULL,
    base_url TEXT,
    auth_type VARCHAR(50) DEFAULT 'api-key',
    rate_limits JSONB DEFAULT '{}'::jsonb,
    environment VARCHAR(100) DEFAULT 'production',
    tags JSONB DEFAULT '[]'::jsonb,
    use_cases JSONB DEFAULT '[]'::jsonb,
    compatibility JSONB DEFAULT '[]'::jsonb,
    hardware JSONB DEFAULT '[]'::jsonb,
    deployment JSONB DEFAULT '[]'::jsonb,
    documentation TEXT,
    examples JSONB DEFAULT '[]'::jsonb,
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'active',
    priority INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT false,
    trending_score DECIMAL(10, 2) DEFAULT 0.0,
    monthly_downloads INTEGER DEFAULT 0,
    total_downloads INTEGER DEFAULT 0,
    revenue DECIMAL(15, 2) DEFAULT 0.0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model pricing table
CREATE TABLE ai_model_marketplace_pricing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    pricing_type VARCHAR(50) NOT NULL, -- 'free', 'freemium', 'paid'
    currency VARCHAR(10) DEFAULT 'USD',
    input_cost DECIMAL(10, 6) DEFAULT 0.0,
    output_cost DECIMAL(10, 6) DEFAULT 0.0,
    cost DECIMAL(10, 6) DEFAULT 0.0,
    cost_unit VARCHAR(50) NOT NULL, -- 'per_request', 'per_token', 'per_minute', 'per_month'
    subscription_tiers JSONB DEFAULT '[]'::jsonb,
    discount_info JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    effective_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    effective_to TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model performance metrics table
CREATE TABLE ai_model_marketplace_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    accuracy DECIMAL(5, 4),
    precision DECIMAL(5, 4),
    recall DECIMAL(5, 4),
    f1_score DECIMAL(5, 4),
    response_time INTEGER, -- in milliseconds
    throughput DECIMAL(10, 2), -- requests per second
    latency DECIMAL(10, 2), -- in milliseconds
    success_rate DECIMAL(5, 4),
    availability DECIMAL(5, 4),
    benchmarks JSONB DEFAULT '[]'::jsonb,
    custom_metrics JSONB DEFAULT '{}'::jsonb,
    test_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tested_by VARCHAR(255),
    environment VARCHAR(100) DEFAULT 'production',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model reviews table
CREATE TABLE ai_model_marketplace_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    content TEXT NOT NULL,
    pros JSONB DEFAULT '[]'::jsonb,
    cons JSONB DEFAULT '[]'::jsonb,
    verified BOOLEAN DEFAULT false,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    helpful INTEGER DEFAULT 0,
    not_helpful INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tags JSONB DEFAULT '[]'::jsonb,
    response TEXT,
    response_by UUID REFERENCES users(id),
    response_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(model_id, user_id)
);

-- Create model usage tracking table
CREATE TABLE ai_model_marketplace_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    request_id VARCHAR(255),
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    cost DECIMAL(10, 6) DEFAULT 0.0,
    duration INTEGER, -- in milliseconds
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model recommendations table
CREATE TABLE ai_model_marketplace_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    score DECIMAL(5, 4) NOT NULL,
    reason TEXT,
    category VARCHAR(100),
    confidence DECIMAL(5, 4),
    feedback VARCHAR(255),
    clicked BOOLEAN DEFAULT false,
    used BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model versions table
CREATE TABLE ai_model_marketplace_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    release_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    changelog TEXT,
    performance JSONB DEFAULT '{}'::jsonb,
    is_latest BOOLEAN DEFAULT false,
    deprecated BOOLEAN DEFAULT false,
    supported_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user favorites table
CREATE TABLE ai_model_marketplace_favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, model_id)
);

-- Create model comparisons table
CREATE TABLE ai_model_marketplace_comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    model_ids JSONB NOT NULL, -- Array of model IDs
    criteria JSONB DEFAULT '{}'::jsonb,
    results JSONB DEFAULT '{}'::jsonb,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create usage analytics table
CREATE TABLE ai_model_marketplace_usage_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_requests INTEGER DEFAULT 0,
    successful_requests INTEGER DEFAULT 0,
    failed_requests INTEGER DEFAULT 0,
    total_tokens_used INTEGER DEFAULT 0,
    total_cost DECIMAL(15, 2) DEFAULT 0.0,
    average_response_time DECIMAL(10, 2),
    unique_users INTEGER DEFAULT 0,
    unique_teams INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(model_id, date)
);

-- Create billing records table
CREATE TABLE ai_model_marketplace_billing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_model_marketplace_models(id) ON DELETE CASCADE,
    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,
    total_usage_cost DECIMAL(15, 2) NOT NULL,
    total_requests INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    breakdown JSONB DEFAULT '{}'::jsonb,
    paid BOOLEAN DEFAULT false,
    payment_date TIMESTAMP WITH TIME ZONE,
    invoice_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model categories table
CREATE TABLE ai_model_marketplace_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    color VARCHAR(7), -- hex color
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_ai_model_marketplace_models_provider ON ai_model_marketplace_models(provider);
CREATE INDEX idx_ai_model_marketplace_models_category ON ai_model_marketplace_models(category);
CREATE INDEX idx_ai_model_marketplace_models_type ON ai_model_marketplace_models(model_type);
CREATE INDEX idx_ai_model_marketplace_models_featured ON ai_model_marketplace_models(featured);
CREATE INDEX idx_ai_model_marketplace_models_active ON ai_model_marketplace_models(is_active);
CREATE INDEX idx_ai_model_marketplace_models_verified ON ai_model_marketplace_models(is_verified, provider_verified);
CREATE INDEX idx_ai_model_marketplace_models_tags ON ai_model_marketplace_models USING GIN(tags);
CREATE INDEX idx_ai_model_marketplace_models_capabilities ON ai_model_marketplace_models USING GIN(capabilities);
CREATE INDEX idx_ai_model_marketplace_models_language ON ai_model_marketplace_models USING GIN(languages);

CREATE INDEX idx_ai_model_marketplace_pricing_model_id ON ai_model_marketplace_pricing(model_id);
CREATE INDEX idx_ai_model_marketplace_pricing_active ON ai_model_marketplace_pricing(is_active);

CREATE INDEX idx_ai_model_marketplace_performance_model_id ON ai_model_marketplace_performance(model_id);

CREATE INDEX idx_ai_model_marketplace_reviews_model_id ON ai_model_marketplace_reviews(model_id);
CREATE INDEX idx_ai_model_marketplace_reviews_user_id ON ai_model_marketplace_reviews(user_id);
CREATE INDEX idx_ai_model_marketplace_reviews_rating ON ai_model_marketplace_reviews(rating);
CREATE INDEX idx_ai_model_marketplace_reviews_verified ON ai_model_marketplace_reviews(verified);

CREATE INDEX idx_ai_model_marketplace_usage_model_id ON ai_model_marketplace_usage(model_id);
CREATE INDEX idx_ai_model_marketplace_usage_user_id ON ai_model_marketplace_usage(user_id);
CREATE INDEX idx_ai_model_marketplace_usage_team_id ON ai_model_marketplace_usage(team_id);
CREATE INDEX idx_ai_model_marketplace_usage_created_at ON ai_model_marketplace_usage(created_at);
CREATE INDEX idx_ai_model_marketplace_usage_success ON ai_model_marketplace_usage(success);

CREATE INDEX idx_ai_model_marketplace_recommendations_user_id ON ai_model_marketplace_recommendations(user_id);
CREATE INDEX idx_ai_model_marketplace_recommendations_model_id ON ai_model_marketplace_recommendations(model_id);
CREATE INDEX idx_ai_model_marketplace_recommendations_score ON ai_model_marketplace_recommendations(score);

CREATE INDEX idx_ai_model_marketplace_favorites_user_id ON ai_model_marketplace_favorites(user_id);
CREATE INDEX idx_ai_model_marketplace_favorites_model_id ON ai_model_marketplace_favorites(model_id);

CREATE INDEX idx_ai_model_marketplace_usage_analytics_model_id ON ai_model_marketplace_usage_analytics(model_id);
CREATE INDEX idx_ai_model_marketplace_usage_analytics_date ON ai_model_marketplace_usage_analytics(date);

CREATE INDEX idx_ai_model_marketplace_billing_user_id ON ai_model_marketplace_billing(user_id);
CREATE INDEX idx_ai_model_marketplace_billing_team_id ON ai_model_marketplace_billing(team_id);
CREATE INDEX idx_ai_model_marketplace_billing_period ON ai_model_marketplace_billing(billing_period_start, billing_period_end);

CREATE INDEX idx_ai_model_marketplace_categories_active ON ai_model_marketplace_categories(is_active);
CREATE INDEX idx_ai_model_marketplace_categories_sort ON ai_model_marketplace_categories(sort_order);

-- Add triggers for updated_at
CREATE TRIGGER update_ai_model_marketplace_models_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_models 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_model_marketplace_pricing_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_pricing 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_model_marketplace_performance_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_performance 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_model_marketplace_reviews_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_reviews 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_model_marketplace_comparisons_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_comparisons 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_model_marketplace_categories_updated_at 
    BEFORE UPDATE ON ai_model_marketplace_categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert model categories
INSERT INTO ai_model_marketplace_categories (name, description, icon, color, sort_order) VALUES
('NLP', 'Natural Language Processing models for text analysis', 'text', '#3B82F6', 1),
('Computer Vision', 'Models for image and video processing', 'eye', '#10B981', 2),
('Audio', 'Speech and audio processing models', 'volume', '#8B5CF6', 3),
('Generative', 'AI models for content generation', 'sparkles', '#F59E0B', 4),
('Analytics', 'Data analysis and prediction models', 'chart', '#EF4444', 5),
('Automation', 'Automation and workflow models', 'cog', '#6366F1', 6),
('Development', 'Coding and development assistance models', 'code', '#EC4899', 7),
('Multimodal', 'Models that handle multiple data types', 'layers', '#14B8A6', 8);

-- Insert comprehensive AI models into marketplace
-- GPT Models
INSERT INTO ai_model_marketplace_models (
    name, provider, model_type, category, description, long_description, capabilities,
    model_size, context_window, max_tokens, languages, license, open_source, custom_tuning,
    api_endpoint, base_url, auth_type, tags, use_cases, hardware, deployment,
    documentation, featured, trending_score, monthly_downloads
) VALUES
('GPT-4', 'openai', 'text-generation', 'NLP', 'Advanced language model for text generation, coding, and reasoning', 
 'GPT-4 is OpenAI''s most advanced large language model, capable of generating human-like text, solving complex problems, and understanding context across a wide range of topics. It excels at coding tasks, creative writing, analysis, and reasoning.',
 '["text-generation", "coding", "reasoning", "analysis", "creative-writing"]',
 '176B parameters', 8192, 4096, 
 '["English", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch", "Russian"]',
 'Proprietary', false, true, 'https://api.openai.com/v1/chat/completions', 'https://api.openai.com/v1', 'api-key',
 '["llm", "text-generation", "coding", "reasoning"]',
 '["Content Creation", "Code Generation", "Data Analysis", "Creative Writing"]',
 '["GPU"]', '["cloud"]',
 'https://platform.openai.com/docs', true, 95.5, 125000),

('GPT-3.5-turbo', 'openai', 'text-generation', 'NLP', 'Fast and efficient language model for chat and text generation',
 'GPT-3.5-turbo is optimized for conversational interfaces and offers a great balance of performance and cost. It''s perfect for chatbots, content generation, and everyday NLP tasks.',
 '["text-generation", "chat", "summarization"]',
 '175B parameters', 4096, 4096,
 '["English", "Spanish", "French", "German", "Italian"]',
 'Proprietary', false, true, 'https://api.openai.com/v1/chat/completions', 'https://api.openai.com/v1', 'api-key',
 '["llm", "text-generation", "chat", "fast"]',
 '["Chatbots", "Content Generation", "Summarization", "Translation"]',
 '["GPU"]', '["cloud"]',
 'https://platform.openai.com/docs', false, 88.2, 89000),

-- Claude Models
('Claude-3 Opus', 'anthropic', 'text-generation', 'NLP', 'Most intelligent Claude model for complex reasoning and analysis',
 'Claude-3 Opus is Anthropic''s most capable model, designed for complex reasoning tasks, analysis, and creative content generation. It has exceptional performance on benchmarks and excels at nuanced understanding.',
 '["analysis", "reasoning", "creative-writing", "coding"]',
 '175B parameters', 200000, 4096,
 '["English", "Spanish", "French", "German", "Italian", "Portuguese"]',
 'Proprietary', false, false, 'https://api.anthropic.com/v1/messages', 'https://api.anthropic.com/v1', 'api-key',
 '["llm", "analysis", "reasoning", "large-context"]',
 '["Data Analysis", "Research", "Complex Reasoning", "Document Analysis"]',
 '["GPU"]', '["cloud"]',
 'https://docs.anthropic.com', true, 92.1, 67000),

('Claude-3 Sonnet', 'anthropic', 'text-generation', 'NLP', 'Balanced Claude model for everyday tasks with strong performance',
 'Claude-3 Sonnet offers the best balance of intelligence, speed, and cost for most use cases. It provides excellent performance while being more cost-effective than Opus.',
 '["text-generation", "analysis", "coding", "creative-writing"]',
 '70B parameters', 200000, 4096,
 '["English", "Spanish", "French", "German", "Italian"]',
 'Proprietary', false, false, 'https://api.anthropic.com/v1/messages', 'https://api.anthropic.com/v1', 'api-key',
 '["llm", "balanced", "versatile"]',
 '["Content Creation", "Customer Support", "General AI Tasks"]',
 '["GPU"]', '["cloud"]',
 'https://docs.anthropic.com', false, 85.7, 45000),

-- LLaMA Models
('Llama 2 70B', 'meta', 'text-generation', 'NLP', 'Open-source language model by Meta for research and commercial use',
 'Llama 2 is an open-source large language model trained on a mixture of publicly available data. It can be used for research and commercial purposes under the Llama 2 Community License.',
 '["text-generation", "reasoning", "coding"]',
 '70B parameters', 4096, 4096,
 '["English", "Spanish", "French", "German", "Italian", "Portuguese"]',
 'Llama 2 Community License', true, true, 'https://api.together.xyz/v1/chat/completions', 'https://api.together.xyz/v1', 'api-key',
 '["llm", "open-source", "research", "commercial-use"]',
 '["Research", "Content Generation", "Chatbots", "Fine-tuning"]',
 '["GPU"]', '["cloud", "on-premises"]',
 'https://llama.meta.com', true, 89.3, 78000),

-- DALL-E Models
('DALL-E 3', 'openai', 'image-generation', 'Generative', 'Advanced AI image generation model with improved prompt adherence',
 'DALL-E 3 represents a significant advancement in AI image generation, offering dramatically improved prompt following, image quality, and text rendering capabilities.',
 '["image-generation", "image-editing", "style-transfer"]',
 '5.5B parameters', 0, 1000,
 '["English"]',
 'Proprietary', false, false, 'https://api.openai.com/v1/images/generations', 'https://api.openai.com/v1', 'api-key',
 '["image-generation", "art", "creative", "text-to-image"]',
 '["Digital Art", "Marketing Images", "Product Design", "Creative Projects"]',
 '["GPU"]', '["cloud"]',
 'https://platform.openai.com/docs/guides/images', true, 91.8, 56000),

-- Stable Diffusion Models
('Stable Diffusion XL', 'huggingface', 'image-generation', 'Generative', 'Open-source high-resolution image generation model',
 'Stable Diffusion XL is an open-source image generation model that produces high-quality images from text descriptions. It''s widely used for artistic creation and commercial applications.',
 '["image-generation", "style-transfer", "image-to-image"]',
 '3.5B parameters', 0, 75,
 '["English"]',
 'CreativeML Open RAIL-M', true, true, 'https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0', 'https://api-inference.huggingface.co', 'api-key',
 '["image-generation", "open-source", "high-resolution"]',
 '["Art Creation", "Design", "Prototyping", "Educational"]',
 '["GPU"]', '["cloud", "on-premises"]',
 'https://github.com/CompVis/stable-diffusion', false, 82.4, 67000),

-- ResNet Models
('ResNet-50', 'huggingface', 'image-recognition', 'Computer Vision', 'Deep residual network for image classification with 50 layers',
 'ResNet-50 is a 50-layer deep convolutional neural network that introduced skip connections to enable training of very deep networks. It''s widely used for image classification tasks.',
 '["image-classification", "feature-extraction"]',
 '25M parameters', 0, 0,
 '["English"]',
 'Apache 2.0', true, true, 'https://api-inference.huggingface.co/models/microsoft/resnet-50', 'https://api-inference.huggingface.co', 'api-key',
 '["image-classification", "computer-vision", "object-recognition"]',
 '["Image Classification", "Object Recognition", "Medical Imaging", "Quality Control"]',
 '["GPU", "CPU"]', '["cloud", "edge"]',
 'https://huggingface.co/microsoft/resnet-50', false, 75.6, 34000),

-- YOLO Models
('YOLOv8', 'huggingface', 'object-detection', 'Computer Vision', 'State-of-the-art object detection model with real-time performance',
 'YOLOv8 is the latest version of the YOLO (You Only Look Once) object detection model family, featuring improved accuracy and speed for real-time object detection tasks.',
 '["object-detection", "instance-segmentation", "pose-estimation"]',
 '6.2M - 80.4M parameters', 0, 0,
 '["English"]',
 'AGPL-3.0', true, true, 'https://api-inference.huggingface.co/models/ultralytics/ultralytics', 'https://api-inference.huggingface.co', 'api-key',
 '["object-detection", "real-time", "computer-vision"]',
 '["Security Systems", "Autonomous Vehicles", "Retail Analytics", "Industrial Inspection"]',
 '["GPU", "CPU"]', '["cloud", "edge"]',
 'https://github.com/ultralytics/ultralytics', true, 87.9, 45000),

-- BERT Models
('BERT-base-uncased', 'huggingface', 'text-generation', 'NLP', 'Bidirectional encoder representations from transformers for NLP tasks',
 'BERT is a transformer-based model designed to pre-train deep bidirectional representations from unlabeled text by jointly conditioning on both left and right context.',
 '["text-classification", "named-entity-recognition", "sentiment-analysis"]',
 '110M parameters', 512, 512,
 '["English"]',
 'Apache 2.0', true, true, 'https://api-inference.huggingface.co/models/bert-base-uncased', 'https://api-inference.huggingface.co', 'api-key',
 '["nlp", "text-classification", "sentiment-analysis"]',
 '["Sentiment Analysis", "Text Classification", "Named Entity Recognition", "Question Answering"]',
 '["GPU", "CPU"]', '["cloud", "edge"]',
 'https://github.com/google-research/bert', false, 68.3, 28000),

-- Whisper Models
('Whisper large-v2', 'openai', 'speech-recognition', 'Audio', 'Multilingual speech recognition model with robust performance',
 'Whisper is an automatic speech recognition (ASR) system trained on 680,000 hours of multilingual data. It''s robust to accents, background noise, and technical language.',
 '["speech-to-text", "transcription", "translation"]',
 '1.55B parameters', 0, 0,
 '["English", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch", "Russian", "Japanese", "Korean", "Chinese"]',
 'Proprietary', false, false, 'https://api.openai.com/v1/audio/transcriptions', 'https://api.openai.com/v1', 'api-key',
 '["speech-recognition", "transcription", "multilingual"]',
 '["Transcription Services", "Voice Assistants", "Meeting Minutes", "Content Accessibility"]',
 '["GPU"]', '["cloud"]',
 'https://platform.openai.com/docs/guides/speech-to-text', true, 84.7, 39000),

-- Code Models
('CodeLlama 34B', 'meta', 'code-generation', 'Development', 'Code-specialized language model for programming tasks',
 'Code Llama is a code-specialized version of Llama 2, fine-tuned for programming tasks. It can generate and discuss code across multiple programming languages.',
 '["code-generation", "code-completion", "code-explanation", "debugging"]',
 '34B parameters', 16384, 16384,
 '["Python", "JavaScript", "Java", "C++", "Go", "Rust", "TypeScript"]',
 'Llama 2 Community License', true, true, 'https://api.together.xyz/v1/chat/completions', 'https://api.together.xyz/v1', 'api-key',
 '["code-generation", "programming", "development"]',
 '["Code Generation", "Code Review", "Documentation", "Educational Coding"]',
 '["GPU"]', '["cloud"]',
 'https://github.com/facebookresearch/codellama', true, 79.8, 31000),

-- Embedding Models
('text-embedding-ada-002', 'openai', 'embedding', 'Analytics', 'High-quality text embeddings for semantic search and similarity',
 'text-embedding-ada-002 is designed for semantic search, recommendation systems, and clustering. It generates high-quality embeddings that capture semantic meaning.',
 '["text-embedding", "semantic-search", "similarity"]',
 '350M parameters', 8191, 8191,
 '["English", "Multilingual"]',
 'Proprietary', false, false, 'https://api.openai.com/v1/embeddings', 'https://api.openai.com/v1', 'api-key',
 '["embeddings", "semantic-search", "similarity"]',
 '["Semantic Search", "Recommendation Systems", "Content Matching", "Clustering"]',
 '["GPU", "CPU"]', '["cloud", "edge"]',
 'https://platform.openai.com/docs/guides/embeddings', false, 71.2, 22000),

-- Translation Models
('mBART-large-50', 'facebook', 'translation', 'NLP', 'Multilingual sequence-to-sequence model for 50 languages',
 'mBART is a multilingual encoder-decoder (seq2seq) model pre-trained on 50 languages using the multilingual C4 dataset. It''s effective for translation and summarization tasks.',
 '["machine-translation", "text-summarization", "dialogue-generation"]',
 '418M parameters', 1024, 1024,
 '["50+ languages including English, Spanish, French, German, Chinese, Japanese"]',
 'Apache 2.0', true, true, 'https://api-inference.huggingface.co/models/facebook/mbart-large-50-many-to-many-mmt', 'https://api-inference.huggingface.co', 'api-key',
 '["translation", "multilingual", "sequence-to-sequence"]',
 '["Document Translation", "Real-time Translation", "Localization", "Cross-lingual Search"]',
 '["GPU", "CPU"]', '["cloud", "edge"]',
 'https://huggingface.co/facebook/mbart-large-50-many-to-many-mmt', false, 63.9, 18000);

-- Insert pricing information for models
INSERT INTO ai_model_marketplace_pricing (model_id, pricing_type, currency, input_cost, output_cost, cost, cost_unit, subscription_tiers, effective_from) 
SELECT 
    m.id,
    CASE 
        WHEN m.license = 'Proprietary' AND m.open_source = false THEN 'paid'
        WHEN m.open_source = true THEN 'freemium'
        ELSE 'freemium'
    END,
    'USD',
    CASE 
        WHEN m.provider = 'openai' AND m.name = 'GPT-4' THEN 0.03
        WHEN m.provider = 'openai' AND m.name = 'GPT-3.5-turbo' THEN 0.0015
        WHEN m.provider = 'anthropic' AND m.name = 'Claude-3 Opus' THEN 0.015
        WHEN m.provider = 'anthropic' AND m.name = 'Claude-3 Sonnet' THEN 0.003
        WHEN m.provider = 'openai' AND m.name = 'DALL-E 3' THEN 0
        WHEN m.provider = 'openai' AND m.name = 'Whisper large-v2' THEN 0
        WHEN m.provider = 'openai' AND m.name = 'text-embedding-ada-002' THEN 0
        ELSE 0
    END,
    CASE 
        WHEN m.provider = 'openai' AND m.name = 'GPT-4' THEN 0.06
        WHEN m.provider = 'openai' AND m.name = 'GPT-3.5-turbo' THEN 0.002
        WHEN m.provider = 'anthropic' AND m.name = 'Claude-3 Opus' THEN 0.075
        WHEN m.provider = 'anthropic' AND m.name = 'Claude-3 Sonnet' THEN 0.015
        ELSE 0
    END,
    CASE 
        WHEN m.provider = 'openai' AND m.name = 'DALL-E 3' THEN 0.040
        WHEN m.provider = 'openai' AND m.name = 'Whisper large-v2' THEN 0.006
        WHEN m.provider = 'openai' AND m.name = 'text-embedding-ada-002' THEN 0.0001
        ELSE 0
    END,
    CASE 
        WHEN m.name = 'DALL-E 3' THEN 'per_request'
        WHEN m.name = 'Whisper large-v2' THEN 'per_minute'
        WHEN m.name = 'text-embedding-ada-002' THEN 'per_token'
        ELSE 'per_token'
    END,
    CASE 
        WHEN m.open_source = true THEN 
            '[{"name": "Free Tier", "price": 0, "interval": "month", "features": ["Limited requests", "Community support"], "limits": {"monthlyRequests": 1000}}]'::jsonb
        ELSE '[]'::jsonb
    END,
    NOW()
FROM ai_model_marketplace_models m;

-- Insert performance metrics for models
INSERT INTO ai_model_marketplace_performance (model_id, accuracy, precision, recall, f1_score, response_time, throughput, success_rate, availability, benchmarks, tested_by, environment)
SELECT 
    m.id,
    CASE 
        WHEN m.name = 'GPT-4' THEN 0.876
        WHEN m.name = 'GPT-3.5-turbo' THEN 0.745
        WHEN m.name = 'Claude-3 Opus' THEN 0.892
        WHEN m.name = 'Claude-3 Sonnet' THEN 0.834
        WHEN m.name = 'Llama 2 70B' THEN 0.789
        WHEN m.name = 'DALL-E 3' THEN 0.912
        WHEN m.name = 'Stable Diffusion XL' THEN 0.867
        WHEN m.name = 'ResNet-50' THEN 0.943
        WHEN m.name = 'YOLOv8' THEN 0.897
        WHEN m.name = 'BERT-base-uncased' THEN 0.784
        WHEN m.name = 'Whisper large-v2' THEN 0.923
        WHEN m.name = 'CodeLlama 34B' THEN 0.756
        WHEN m.name = 'text-embedding-ada-002' THEN 0.834
        WHEN m.name = 'mBART-large-50' THEN 0.823
        ELSE 0.750
    END,
    CASE 
        WHEN m.name = 'GPT-4' THEN 0.865
        WHEN m.name = 'GPT-3.5-turbo' THEN 0.723
        WHEN m.name = 'Claude-3 Opus' THEN 0.887
        WHEN m.name = 'Claude-3 Sonnet' THEN 0.821
        WHEN m.name = 'Llama 2 70B' THEN 0.767
        WHEN m.name = 'DALL-E 3' THEN 0.901
        WHEN m.name = 'Stable Diffusion XL' THEN 0.854
        WHEN m.name = 'ResNet-50' THEN 0.931
        WHEN m.name = 'YOLOv8' THEN 0.884
        WHEN m.name = 'BERT-base-uncased' THEN 0.756
        WHEN m.name = 'Whisper large-v2' THEN 0.908
        WHEN m.name = 'CodeLlama 34B' THEN 0.743
        WHEN m.name = 'text-embedding-ada-002' THEN 0.812
        WHEN m.name = 'mBART-large-50' THEN 0.801
        ELSE 0.720
    END,
    CASE 
        WHEN m.name = 'GPT-4' THEN 0.889
        WHEN m.name = 'GPT-3.5-turbo' THEN 0.768
        WHEN m.name = 'Claude-3 Opus' THEN 0.897
        WHEN m.name = 'Claude-3 Sonnet' THEN 0.847
        WHEN m.name = 'Llama 2 70B' THEN 0.812
        WHEN m.name = 'DALL-E 3' THEN 0.923
        WHEN m.name = 'Stable Diffusion XL' THEN 0.879
        WHEN m.name = 'ResNet-50' THEN 0.956
        WHEN m.name = 'YOLOv8' THEN 0.911
        WHEN m.name = 'BERT-base-uncased' THEN 0.812
        WHEN m.name = 'Whisper large-v2' THEN 0.938
        WHEN m.name = 'CodeLlama 34B' THEN 0.769
        WHEN m.name = 'text-embedding-ada-002' THEN 0.856
        WHEN m.name = 'mBART-large-50' THEN 0.845
        ELSE 0.780
    END,
    CASE 
        WHEN m.name = 'GPT-4' THEN 0.877
        WHEN m.name = 'GPT-3.5-turbo' THEN 0.745
        WHEN m.name = 'Claude-3 Opus' THEN 0.892
        WHEN m.name = 'Claude-3 Sonnet' THEN 0.834
        WHEN m.name = 'Llama 2 70B' THEN 0.789
        WHEN m.name = 'DALL-E 3' THEN 0.912
        WHEN m.name = 'Stable Diffusion XL' THEN 0.866
        WHEN m.name = 'ResNet-50' THEN 0.943
        WHEN m.name = 'YOLOv8' THEN 0.897
        WHEN m.name = 'BERT-base-uncased' THEN 0.783
        WHEN m.name = 'Whisper large-v2' THEN 0.923
        WHEN m.name = 'CodeLlama 34B' THEN 0.756
        WHEN m.name = 'text-embedding-ada-002' THEN 0.834
        WHEN m.name = 'mBART-large-50' THEN 0.823
        ELSE 0.750
    END,
    CASE 
        WHEN m.model_type = 'text-generation' THEN 850
        WHEN m.model_type = 'image-generation' THEN 2100
        WHEN m.model_type = 'object-detection' THEN 120
        WHEN m.model_type = 'image-recognition' THEN 180
        WHEN m.model_type = 'speech-recognition' THEN 450
        WHEN m.model_type = 'code-generation' THEN 920
        WHEN m.model_type = 'embedding' THEN 320
        WHEN m.model_type = 'translation' THEN 380
        ELSE 600
    END,
    CASE 
        WHEN m.model_type = 'text-generation' THEN 15.2
        WHEN m.model_type = 'image-generation' THEN 2.1
        WHEN m.model_type = 'object-detection' THEN 45.6
        WHEN m.model_type = 'image-recognition' THEN 32.4
        WHEN m.model_type = 'speech-recognition' THEN 8.7
        WHEN m.model_type = 'code-generation' THEN 12.9
        WHEN m.model_type = 'embedding' THEN 28.3
        WHEN m.model_type = 'translation' THEN 18.9
        ELSE 12.0
    END,
    CASE 
        WHEN m.provider = 'openai' THEN 0.987
        WHEN m.provider = 'anthropic' THEN 0.982
        WHEN m.provider = 'huggingface' THEN 0.956
        WHEN m.provider = 'meta' THEN 0.967
        WHEN m.provider = 'facebook' THEN 0.943
        ELSE 0.950
    END,
    0.995,
    CASE 
        WHEN m.name = 'GPT-4' THEN '[{"name": "MMLU", "score": 86.4, "category": "Language Understanding"}, {"name": "HumanEval", "score": 67.0, "category": "Code Generation"}, {"name": "HellaSwag", "score": 95.3, "category": "Common Sense"}]'::jsonb
        WHEN m.name = 'GPT-3.5-turbo' THEN '[{"name": "MMLU", "score": 70.5, "category": "Language Understanding"}, {"name": "HumanEval", "score": 48.1, "category": "Code Generation"}]'::jsonb
        WHEN m.name = 'Claude-3 Opus' THEN '[{"name": "MMLU", "score": 88.7, "category": "Language Understanding"}, {"name": "HumanEval", "score": 73.0, "category": "Code Generation"}]'::jsonb
        WHEN m.name = 'YOLOv8' THEN '[{"name": "COCO", "score": 53.9, "category": "Object Detection"}]'::jsonb
        WHEN m.name = 'ResNet-50' THEN '[{"name": "ImageNet", "score": 76.2, "category": "Image Classification"}]'::jsonb
        WHEN m.name = 'Whisper large-v2' THEN '[{"name": "Common Voice", "score": 92.8, "category": "Speech Recognition"}]'::jsonb
        ELSE '[]'::jsonb
    END,
    'AI Model Marketplace Testing Team',
    'production'
FROM ai_model_marketplace_models m;

COMMIT;