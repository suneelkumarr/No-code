-- Mobile App Store Integration Database Schema
-- PostgreSQL migration for app store listings and distributions

-- Create app stores enum
CREATE TYPE app_store_type AS ENUM ('apple_app_store', 'google_play_store', 'amazon_appstore', 'microsoft_store');

-- Create app distribution status enum
CREATE TYPE distribution_status AS ENUM ('draft', 'pending_review', 'under_review', 'approved', 'rejected', 'live', 'suspended', 'removed');

-- Create beta testing status enum
CREATE TYPE beta_status AS ENUM ('not_started', 'internal_testing', 'closed_beta', 'open_beta', 'completed');

-- Create approval workflow status enum
CREATE TYPE approval_status AS ENUM ('pending', 'in_review', 'approved', 'rejected', 'appealed');

-- Create apps table
CREATE TABLE apps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    bundle_id VARCHAR(255) NOT NULL,
    package_name VARCHAR(255),
    description TEXT,
    category VARCHAR(100),
    icon_url TEXT,
    version VARCHAR(50) NOT NULL,
    build_number INTEGER NOT NULL,
    minimum_os_version VARCHAR(50),
    target_os_version VARCHAR(50),
    developer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    privacy_policy_url TEXT,
    support_url TEXT,
    terms_of_service_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create app store listings table
CREATE TABLE app_store_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    store_app_id VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    description TEXT,
    keywords JSONB DEFAULT '[]'::jsonb,
    category_id VARCHAR(100),
    content_rating VARCHAR(50),
    price DECIMAL(10, 2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    age_rating TEXT,
    screenshots JSONB DEFAULT '[]'::jsonb,
    preview_videos JSONB DEFAULT '[]'::jsonb,
    changelog TEXT,
    whats_new TEXT,
    support_url TEXT,
    marketing_url TEXT,
    privacy_policy_url TEXT,
    terms_url TEXT,
    app_store_connect_url TEXT,
    google_play_url TEXT,
    localized_metadata JSONB DEFAULT '{}'::jsonb,
    status distribution_status DEFAULT 'draft',
    submitted_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    rejected_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    last_updated_in_store TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(app_id, store_type)
);

-- Create app distributions table
CREATE TABLE app_distributions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    version VARCHAR(50) NOT NULL,
    build_number INTEGER NOT NULL,
    status distribution_status DEFAULT 'draft',
    build_url TEXT,
    dsym_url TEXT,
    symbols_url TEXT,
    release_notes TEXT,
    store_url TEXT,
    app_size BIGINT,
    install_size BIGINT,
    download_size BIGINT,
    phased_release_percentage INTEGER DEFAULT 0,
    phased_release_start_date TIMESTAMP WITH TIME ZONE,
    staged_rollout_config JSONB DEFAULT '{}'::jsonb,
    geo_restrictions JSONB DEFAULT '[]'::jsonb,
    device_restrictions JSONB DEFAULT '[]'::jsonb,
    submission_date TIMESTAMP WITH TIME ZONE,
    review_date TIMESTAMP WITH TIME ZONE,
    approval_date TIMESTAMP WITH TIME ZONE,
    release_date TIMESTAMP WITH TIME ZONE,
    auto_update_enabled BOOLEAN DEFAULT false,
    background_app_refresh BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create app store credentials table
CREATE TABLE app_store_credentials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    credentials JSONB NOT NULL,
    credentials_encrypted BOOLEAN DEFAULT true,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(app_id, store_type)
);

-- Create beta testing table
CREATE TABLE beta_testing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    beta_name VARCHAR(255) NOT NULL,
    description TEXT,
    status beta_status DEFAULT 'not_started',
    is_internal BOOLEAN DEFAULT true,
    max_testers INTEGER DEFAULT 10000,
    current_testers INTEGER DEFAULT 0,
    build_id VARCHAR(255),
    test_flight_url TEXT,
    testing_url TEXT,
    invite_code VARCHAR(100),
    feedback_email VARCHAR(255),
    beta_details_url TEXT,
    tester_groups JSONB DEFAULT '[]'::jsonb,
    compliance_checks JSONB DEFAULT '{}'::jsonb,
    build_info JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create beta testers table
CREATE TABLE beta_testers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    beta_testing_id UUID REFERENCES beta_testing(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    device_info JSONB DEFAULT '{}'::jsonb,
    os_version VARCHAR(100),
    app_version VARCHAR(50),
    status VARCHAR(50) DEFAULT 'invited',
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    joined_at TIMESTAMP WITH TIME ZONE,
    last_active_at TIMESTAMP WITH TIME ZONE,
    feedback_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create approval workflows table
CREATE TABLE approval_workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    workflow_name VARCHAR(255) NOT NULL,
    description TEXT,
    status approval_status DEFAULT 'pending',
    priority INTEGER DEFAULT 0,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    approvers JSONB DEFAULT '[]'::jsonb,
    approval_requirements JSONB DEFAULT '{}'::jsonb,
    compliance_checks JSONB DEFAULT '{}'::jsonb,
    security_review JSONB DEFAULT '{}'::jsonb,
    content_review JSONB DEFAULT '{}'::jsonb,
    technical_review JSONB DEFAULT '{}'::jsonb,
    legal_review JSONB DEFAULT '{}'::jsonb',
    review_notes TEXT,
    rejection_reason TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create app reviews and ratings table
CREATE TABLE app_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    store_review_id VARCHAR(255),
    reviewer_name VARCHAR(255),
    reviewer_url TEXT,
    rating INTEGER NOT NULL,
    title VARCHAR(255),
    review_text TEXT,
    app_version VARCHAR(50),
    ios_version VARCHAR(100),
    device_type VARCHAR(100),
    helpful_count INTEGER DEFAULT 0,
    unhelpful_count INTEGER DEFAULT 0,
    developer_response TEXT,
    developer_response_date TIMESTAMP WITH TIME ZONE,
    is_featured BOOLEAN DEFAULT false,
    flagged_as_inappropriate BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create app analytics table
CREATE TABLE app_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    metric_date DATE NOT NULL,
    metric_type VARCHAR(100) NOT NULL,
    metric_value BIGINT NOT NULL,
    metric_metadata JSONB DEFAULT '{}'::jsonb,
    source VARCHAR(100) DEFAULT 'api',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(app_id, store_type, metric_date, metric_type)
);

-- Create ASO tracking table
CREATE TABLE aso_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    keyword VARCHAR(255) NOT NULL,
    rank_position INTEGER,
    search_volume INTEGER,
    difficulty_score DECIMAL(5, 2),
    cpc DECIMAL(10, 2),
    competition_level VARCHAR(50),
    trend_direction VARCHAR(20),
    tracking_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(app_id, store_type, keyword, tracking_date)
);

-- Create app updates table
CREATE TABLE app_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    from_version VARCHAR(50) NOT NULL,
    to_version VARCHAR(50) NOT NULL,
    update_type VARCHAR(50) NOT NULL, -- 'major', 'minor', 'patch', 'hotfix'
    is_mandatory BOOLEAN DEFAULT false,
    rollback_version VARCHAR(50),
    update_notes TEXT,
    rollout_percentage INTEGER DEFAULT 100,
    rollout_schedule JSONB DEFAULT '{}'::jsonb,
    rollback_criteria JSONB DEFAULT '{}'::jsonb,
    compatibility_checks JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'scheduled',
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    rollback_at TIMESTAMP WITH TIME ZONE,
    rollback_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create automated builds table
CREATE TABLE automated_builds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    build_type VARCHAR(50) NOT NULL, -- 'development', 'staging', 'production'
    branch_name VARCHAR(255) NOT NULL,
    commit_hash VARCHAR(100),
    version VARCHAR(50) NOT NULL,
    build_number INTEGER NOT NULL,
    build_config JSONB DEFAULT '{}'::jsonb,
    environment_variables JSONB DEFAULT '{}'::jsonb,
    build_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'building', 'success', 'failed'
    build_logs TEXT,
    artifacts JSONB DEFAULT '{}'::jsonb,
    build_time_seconds INTEGER,
    triggered_by UUID REFERENCES users(id) ON DELETE SET NULL,
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create compliance checks table
CREATE TABLE compliance_checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    store_type app_store_type NOT NULL,
    check_type VARCHAR(100) NOT NULL,
    check_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'pending', 'passed', 'failed', 'warning'
    severity VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'critical'
    description TEXT,
    remediation_suggestions TEXT,
    check_details JSONB DEFAULT '{}'::jsonb,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT
);

-- Create indexes for better performance
CREATE INDEX idx_apps_developer_id ON apps(developer_id);
CREATE INDEX idx_apps_team_id ON apps(team_id);
CREATE INDEX idx_app_store_listings_app_id ON app_store_listings(app_id);
CREATE INDEX idx_app_store_listings_store_type ON app_store_listings(store_type);
CREATE INDEX idx_app_distributions_app_id ON app_distributions(app_id);
CREATE INDEX idx_app_distributions_status ON app_distributions(status);
CREATE INDEX idx_beta_testing_app_id ON beta_testing(app_id);
CREATE INDEX idx_beta_testers_beta_testing_id ON beta_testers(beta_testing_id);
CREATE INDEX idx_approval_workflows_app_id ON approval_workflows(app_id);
CREATE INDEX idx_approval_workflows_status ON approval_workflows(status);
CREATE INDEX idx_app_reviews_app_id ON app_reviews(app_id);
CREATE INDEX idx_app_reviews_rating ON app_reviews(rating);
CREATE INDEX idx_app_analytics_app_id ON app_analytics(app_id);
CREATE INDEX idx_app_analytics_date ON app_analytics(metric_date);
CREATE INDEX idx_aso_tracking_app_id ON aso_tracking(app_id);
CREATE INDEX idx_aso_tracking_keyword ON aso_tracking(keyword);
CREATE INDEX idx_app_updates_app_id ON app_updates(app_id);
CREATE INDEX idx_automated_builds_app_id ON automated_builds(app_id);
CREATE INDEX idx_compliance_checks_app_id ON compliance_checks(app_id);

-- Insert default roles and permissions for app store management
INSERT INTO roles (name, description, permissions) VALUES 
('app_developer', 'Mobile app developer with store listing management', '["view_apps", "create_apps", "edit_apps", "submit_apps", "manage_builds", "view_analytics"]'),
('app_manager', 'App store manager with approval workflows', '["view_apps", "approve_apps", "manage_reviews", "view_analytics", "manage_beta_testing", "compliance_checks"]'),
('store_admin', 'Store administrator with full access', '["full_access", "user_management", "compliance_management", "analytics_access", "emergency_controls"]')
ON CONFLICT (name) DO NOTHING;