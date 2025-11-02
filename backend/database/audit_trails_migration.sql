-- ================================================
-- COMPREHENSIVE ACTIVITY LOGS AND AUDIT TRAILS
-- ================================================

-- Activity logs table for tracking user actions
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    action_type VARCHAR(100) NOT NULL, -- 'create', 'read', 'update', 'delete', 'login', 'logout'
    resource_type VARCHAR(100) NOT NULL, -- 'project', 'component', 'user', 'team', 'model', 'deployment'
    resource_id UUID,
    resource_name VARCHAR(255),
    category VARCHAR(100) NOT NULL, -- 'authentication', 'project', 'ai_model', 'collaboration', 'billing'
    sub_category VARCHAR(100), -- 'login', 'registration', 'password_change', etc.
    severity VARCHAR(50) DEFAULT 'info', -- 'debug', 'info', 'warning', 'error', 'critical'
    status VARCHAR(50) DEFAULT 'success', -- 'success', 'failure', 'pending', 'blocked'
    
    -- Request details
    method VARCHAR(10), -- HTTP method for API calls
    endpoint TEXT,
    query_params JSONB,
    request_headers JSONB,
    
    -- Response details
    response_status INTEGER,
    response_time_ms INTEGER,
    
    -- Context data
    context JSONB DEFAULT '{}'::jsonb,
    old_values JSONB, -- Previous state for updates
    new_values JSONB, -- New state for creates/updates
    
    -- Location and device info
    ip_address INET,
    user_agent TEXT,
    country VARCHAR(100),
    region VARCHAR(100),
    city VARCHAR(100),
    device_type VARCHAR(50),
    browser_name VARCHAR(100),
    browser_version VARCHAR(50),
    os_name VARCHAR(100),
    os_version VARCHAR(100),
    
    -- Business context
    project_id UUID REFERENCES projects(id),
    team_id_hash VARCHAR(255), -- For cross-team queries
    cost_impact DECIMAL(15, 6), -- Cost in credits/currency
    resource_usage JSONB, -- CPU, memory, storage usage
    
    -- Security and compliance
    risk_score INTEGER DEFAULT 0, -- 0-100
    compliance_flags JSONB DEFAULT '[]'::jsonb,
    data_classification VARCHAR(50), -- 'public', 'internal', 'confidential', 'restricted'
    pii_involved BOOLEAN DEFAULT false,
    
    -- Correlation and traceability
    correlation_id UUID, -- For tracking related activities
    parent_activity_id UUID REFERENCES activity_logs(id),
    chain_hash VARCHAR(255), -- For immutable audit chain
    
    -- Metadata
    tags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE -- For retention policies
);

-- Audit trails table for immutable logging
CREATE TABLE audit_trails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    activity_log_id UUID REFERENCES activity_logs(id) ON DELETE CASCADE,
    trail_type VARCHAR(100) NOT NULL, -- 'change_tracking', 'access_log', 'security_event', 'compliance'
    hash_signature VARCHAR(255) NOT NULL, -- Cryptographic hash for integrity
    previous_hash VARCHAR(255), -- For blockchain-style chaining
    digital_signature TEXT, -- Digital signature for authenticity
    
    -- Trail data
    trail_data JSONB NOT NULL,
    verification_data JSONB, -- Data for verification purposes
    
    -- Immutable metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    verified_at TIMESTAMP WITH TIME ZONE,
    verification_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'verified', 'failed'
    
    -- Storage details
    storage_location TEXT, -- Where the trail is stored
    backup_status VARCHAR(50) DEFAULT 'pending',
    retention_classification VARCHAR(100), -- How long to retain
    
    CONSTRAINT unique_activity_trail UNIQUE(activity_log_id, trail_type)
);

-- Security events table for monitoring threats
CREATE TABLE security_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Event classification
    event_type VARCHAR(100) NOT NULL, -- 'login_failure', 'suspicious_activity', 'data_breach', 'privilege_escalation'
    severity_level INTEGER NOT NULL CHECK (severity_level >= 1 AND severity_level <= 5), -- 1=low, 5=critical
    event_category VARCHAR(100) NOT NULL, -- 'authentication', 'authorization', 'data_access', 'system'
    
    -- Event details
    source_ip INET,
    target_ip INET,
    user_agent TEXT,
    request_details JSONB,
    response_details JSONB,
    
    -- Location and context
    country VARCHAR(100),
    region VARCHAR(100),
    city VARCHAR(100),
    geo_coordinates POINT, -- For geospatial analysis
    
    -- Investigation data
    investigation_status VARCHAR(50) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'false_positive'
    assigned_to UUID REFERENCES users(id),
    resolution_notes TEXT,
    
    -- Risk assessment
    risk_score INTEGER DEFAULT 0,
    threat_indicators JSONB DEFAULT '[]'::jsonb,
    mitigation_actions JSONB DEFAULT '[]'::jsonb,
    
    -- Compliance
    regulatory_impact JSONB DEFAULT '[]'::jsonb,
    notification_sent BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Event streams table for real-time notifications
CREATE TABLE event_streams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Stream configuration
    stream_name VARCHAR(255) NOT NULL,
    stream_type VARCHAR(100) NOT NULL, -- 'activity', 'security', 'system', 'audit'
    is_active BOOLEAN DEFAULT true,
    
    -- Event filtering
    event_types JSONB DEFAULT '[]'::jsonb,
    severity_filter JSONB DEFAULT '[]'::jsonb,
    resource_filters JSONB DEFAULT '{}'::jsonb,
    custom_filters JSONB DEFAULT '{}'::jsonb,
    
    -- Delivery configuration
    delivery_methods JSONB DEFAULT '[]'::jsonb, -- ['webhook', 'email', 'sms', 'slack']
    webhook_url TEXT,
    email_recipients JSONB DEFAULT '[]'::jsonb,
    notification_settings JSONB DEFAULT '{}'::jsonb,
    
    -- Performance and limits
    rate_limit_per_hour INTEGER DEFAULT 1000,
    max_batch_size INTEGER DEFAULT 100,
    
    -- Status and monitoring
    last_event_sent TIMESTAMP WITH TIME ZONE,
    total_events_sent INTEGER DEFAULT 0,
    failed_deliveries INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity analytics table for reporting and insights
CREATE TABLE activity_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    
    -- Time period
    date DATE NOT NULL,
    hour_of_day INTEGER,
    day_of_week INTEGER,
    week_of_year INTEGER,
    month INTEGER,
    year INTEGER,
    
    -- Aggregated metrics
    total_activities INTEGER DEFAULT 0,
    unique_users INTEGER DEFAULT 0,
    unique_sessions INTEGER DEFAULT 0,
    unique_resources INTEGER DEFAULT 0,
    
    -- Activity breakdown
    activity_by_type JSONB DEFAULT '{}'::jsonb, -- Count by action_type
    activity_by_category JSONB DEFAULT '{}'::jsonb, -- Count by category
    activity_by_resource JSONB DEFAULT '{}'::jsonb, -- Count by resource_type
    
    -- Performance metrics
    average_response_time DECIMAL(10, 2),
    total_response_time_ms INTEGER DEFAULT 0,
    
    -- Usage metrics
    cost_impact_total DECIMAL(15, 6) DEFAULT 0,
    storage_usage_gb DECIMAL(10, 2) DEFAULT 0,
    compute_usage_hours DECIMAL(10, 2) DEFAULT 0,
    
    -- Security metrics
    security_events_count INTEGER DEFAULT 0,
    failed_login_attempts INTEGER DEFAULT 0,
    suspicious_activity_count INTEGER DEFAULT 0,
    
    -- Geographic distribution
    countries JSONB DEFAULT '{}'::jsonb,
    regions JSONB DEFAULT '{}'::jsonb,
    
    -- Device and platform distribution
    devices JSONB DEFAULT '{}'::jsonb,
    browsers JSONB DEFAULT '{}'::jsonb,
    operating_systems JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(team_id, date, hour_of_day)
);

-- Compliance reports table
CREATE TABLE compliance_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    generated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Report details
    report_name VARCHAR(255) NOT NULL,
    report_type VARCHAR(100) NOT NULL, -- 'gdpr', 'hipaa', 'sox', 'custom'
    reporting_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    reporting_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Compliance framework
    compliance_framework VARCHAR(100) NOT NULL,
    regulatory_requirements JSONB DEFAULT '[]'::jsonb,
    
    -- Report data
    findings JSONB DEFAULT '[]'::jsonb,
    violations JSONB DEFAULT '[]'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    
    -- Risk assessment
    overall_risk_level VARCHAR(50), -- 'low', 'medium', 'high', 'critical'
    risk_score INTEGER,
    
    -- Status and workflow
    report_status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'review', 'approved', 'archived'
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    approved_at TIMESTAMP WITH TIME ZONE,
    
    -- Export and storage
    file_path TEXT,
    file_format VARCHAR(20) DEFAULT 'pdf', -- 'pdf', 'excel', 'json'
    file_size_bytes INTEGER,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity archives table for long-term storage
CREATE TABLE activity_archives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    
    -- Archive metadata
    archive_name VARCHAR(255) NOT NULL,
    archive_type VARCHAR(100) NOT NULL, -- 'cold_storage', 'backup', 'compliance_archive'
    
    -- Time range archived
    archive_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    archive_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Archive statistics
    total_activities INTEGER DEFAULT 0,
    total_size_bytes INTEGER DEFAULT 0,
    compression_ratio DECIMAL(5, 2),
    
    -- Storage details
    storage_location TEXT,
    storage_provider VARCHAR(100), -- 'aws_s3', 'azure_blob', 'gcp_storage'
    storage_tier VARCHAR(50), -- 'hot', 'warm', 'cold'
    
    -- Access and retrieval
    access_level VARCHAR(50) DEFAULT 'restricted', -- 'public', 'internal', 'restricted'
    retrieval_cost DECIMAL(10, 2) DEFAULT 0,
    estimated_retrieval_time_hours INTEGER DEFAULT 24,
    
    -- Verification
    checksum VARCHAR(255),
    verification_status VARCHAR(50) DEFAULT 'pending',
    last_verified_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    archived_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User behavior analytics table
CREATE TABLE user_behavior_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Analysis period
    analysis_date DATE NOT NULL,
    time_window VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'monthly'
    
    -- Behavioral metrics
    session_count INTEGER DEFAULT 0,
    total_duration_minutes INTEGER DEFAULT 0,
    average_session_duration_minutes INTEGER,
    total_activities INTEGER DEFAULT 0,
    
    -- Feature usage
    feature_usage JSONB DEFAULT '{}'::jsonb,
    resource_access_pattern JSONB DEFAULT '{}'::jsonb,
    
    -- Performance patterns
    peak_usage_hours JSONB DEFAULT '[]'::jsonb,
    most_active_days JSONB DEFAULT '[]'::jsonb,
    
    -- Security patterns
    login_locations JSONB DEFAULT '[]'::jsonb,
    unusual_patterns_detected JSONB DEFAULT '[]'::jsonb,
    
    -- Collaboration patterns
    team_interactions INTEGER DEFAULT 0,
    projects_contributed_to INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(team_id, user_id, analysis_date, time_window)
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Activity logs indexes
CREATE INDEX idx_activity_logs_team_id ON activity_logs(team_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX idx_activity_logs_action_type ON activity_logs(action_type);
CREATE INDEX idx_activity_logs_resource_type ON activity_logs(resource_type);
CREATE INDEX idx_activity_logs_category ON activity_logs(category);
CREATE INDEX idx_activity_logs_severity ON activity_logs(severity);
CREATE INDEX idx_activity_logs_status ON activity_logs(status);
CREATE INDEX idx_activity_logs_project_id ON activity_logs(project_id);
CREATE INDEX idx_activity_logs_correlation_id ON activity_logs(correlation_id);
CREATE INDEX idx_activity_logs_expires_at ON activity_logs(expires_at);
CREATE INDEX idx_activity_logs_ip_address ON activity_logs USING GIST(ip_address);
CREATE INDEX idx_activity_logs_context ON activity_logs USING GIN(context);
CREATE INDEX idx_activity_logs_metadata ON activity_logs USING GIN(metadata);
CREATE INDEX idx_activity_logs_tags ON activity_logs USING GIN(tags);

-- Audit trails indexes
CREATE INDEX idx_audit_trails_activity_log_id ON audit_trails(activity_log_id);
CREATE INDEX idx_audit_trails_trail_type ON audit_trails(trail_type);
CREATE INDEX idx_audit_trails_created_at ON audit_trails(created_at);
CREATE INDEX idx_audit_trails_verification_status ON audit_trails(verification_status);

-- Security events indexes
CREATE INDEX idx_security_events_team_id ON security_events(team_id);
CREATE INDEX idx_security_events_user_id ON security_events(user_id);
CREATE INDEX idx_security_events_created_at ON security_events(created_at);
CREATE INDEX idx_security_events_event_type ON security_events(event_type);
CREATE INDEX idx_security_events_severity_level ON security_events(severity_level);
CREATE INDEX idx_security_events_investigation_status ON security_events(investigation_status);
CREATE INDEX idx_security_events_source_ip ON security_events USING GIST(source_ip);

-- Event streams indexes
CREATE INDEX idx_event_streams_team_id ON event_streams(team_id);
CREATE INDEX idx_event_streams_user_id ON event_streams(user_id);
CREATE INDEX idx_event_streams_stream_name ON event_streams(stream_name);
CREATE INDEX idx_event_streams_stream_type ON event_streams(stream_type);
CREATE INDEX idx_event_streams_active ON event_streams(is_active);

-- Activity analytics indexes
CREATE INDEX idx_activity_analytics_team_id ON activity_analytics(team_id);
CREATE INDEX idx_activity_analytics_date ON activity_analytics(date);
CREATE INDEX idx_activity_analytics_year_month ON activity_analytics(year, month);

-- Compliance reports indexes
CREATE INDEX idx_compliance_reports_team_id ON compliance_reports(team_id);
CREATE INDEX idx_compliance_reports_type ON compliance_reports(report_type);
CREATE INDEX idx_compliance_reports_period ON compliance_reports(reporting_period_start, reporting_period_end);
CREATE INDEX idx_compliance_reports_status ON compliance_reports(report_status);
CREATE INDEX idx_compliance_reports_framework ON compliance_reports(compliance_framework);

-- Activity archives indexes
CREATE INDEX idx_activity_archives_team_id ON activity_archives(team_id);
CREATE INDEX idx_activity_archives_type ON activity_archives(archive_type);
CREATE INDEX idx_activity_archives_period ON activity_archives(archive_period_start, archive_period_end);
CREATE INDEX idx_activity_archives_created_at ON activity_archives(created_at);

-- User behavior analytics indexes
CREATE INDEX idx_user_behavior_analytics_team_id ON user_behavior_analytics(team_id);
CREATE INDEX idx_user_behavior_analytics_user_id ON user_behavior_analytics(user_id);
CREATE INDEX idx_user_behavior_analytics_date ON user_behavior_analytics(analysis_date);

-- ================================================
-- FUNCTIONS FOR AUTOMATION
-- ================================================

-- Function to calculate activity correlation
CREATE OR REPLACE FUNCTION calculate_correlation_id()
RETURNS UUID AS $$
BEGIN
    RETURN uuid_generate_v4();
END;
$$ LANGUAGE plpgsql;

-- Function to create audit trail hash
CREATE OR REPLACE FUNCTION create_audit_hash(trail_data JSONB, previous_hash VARCHAR(255))
RETURNS VARCHAR(255) AS $$
BEGIN
    -- Simple hash function - in production, use proper cryptographic hashing
    RETURN encode(digest(trail_data::text || COALESCE(previous_hash, ''), 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to clean up expired activity logs
CREATE OR REPLACE FUNCTION cleanup_expired_activities()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM activity_logs 
    WHERE expires_at IS NOT NULL AND expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Function to archive old activities
CREATE OR REPLACE FUNCTION archive_old_activities(archive_before_date TIMESTAMP WITH TIME ZONE, p_team_id UUID)
RETURNS INTEGER AS $$
DECLARE
    archived_count INTEGER;
    total_size INTEGER;
BEGIN
    -- Count activities to archive
    SELECT COUNT(*), COALESCE(SUM(length(activity_logs::text)), 0)
    INTO archived_count, total_size
    FROM activity_logs
    WHERE team_id = p_team_id 
    AND created_at < archive_before_date
    AND expires_at IS NULL; -- Don't archive already expired records
    
    -- Create archive record
    INSERT INTO activity_archives (
        team_id,
        archive_name,
        archive_type,
        archive_period_start,
        archive_period_end,
        total_activities,
        total_size_bytes,
        storage_location
    ) VALUES (
        p_team_id,
        'Archive_' || archive_before_date::date,
        'cold_storage',
        (SELECT MIN(created_at) FROM activity_logs WHERE team_id = p_team_id AND created_at < archive_before_date),
        archive_before_date,
        archived_count,
        total_size,
        'cold_storage_' || p_team_id
    );
    
    -- Mark activities as expired (don't delete for compliance)
    UPDATE activity_logs
    SET expires_at = NOW()
    WHERE team_id = p_team_id 
    AND created_at < archive_before_date
    AND expires_at IS NULL;
    
    RETURN archived_count;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- TRIGGERS FOR AUTOMATIC PROCESSING
-- ================================================

-- Trigger to auto-expire activity logs based on retention policy
CREATE OR REPLACE FUNCTION auto_expire_activities()
RETURNS TRIGGER AS $$
DECLARE
    retention_days INTEGER;
BEGIN
    -- Set expiration based on data classification and compliance requirements
    CASE 
        WHEN NEW.data_classification = 'restricted' THEN retention_days := 2555 -- 7 years
        WHEN NEW.data_classification = 'confidential' THEN retention_days := 1825 -- 5 years
        WHEN NEW.data_classification = 'internal' THEN retention_days := 1095 -- 3 years
        ELSE retention_days := 365 -- 1 year for public data
    END;
    
    NEW.expires_at := NEW.created_at + (retention_days || ' days')::INTERVAL;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER auto_expire_activities_trigger
    BEFORE INSERT ON activity_logs
    FOR EACH ROW
    EXECUTE FUNCTION auto_expire_activities();

-- Trigger to create audit trail hash
CREATE OR REPLACE FUNCTION create_audit_trail()
RETURNS TRIGGER AS $$
DECLARE
    prev_hash VARCHAR(255);
    new_hash VARCHAR(255);
BEGIN
    -- Get previous hash if exists
    SELECT trail_data->>'hash_signature'
    INTO prev_hash
    FROM audit_trails
    WHERE activity_log_id = NEW.id
    ORDER BY created_at DESC
    LIMIT 1;
    
    -- Create new hash
    SELECT create_audit_hash(NEW.*::jsonb, prev_hash)
    INTO new_hash;
    
    -- Insert audit trail
    INSERT INTO audit_trails (
        activity_log_id,
        trail_type,
        hash_signature,
        previous_hash,
        trail_data
    ) VALUES (
        NEW.id,
        'change_tracking',
        new_hash,
        prev_hash,
        NEW.*::jsonb
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_audit_trail_trigger
    AFTER INSERT ON activity_logs
    FOR EACH ROW
    EXECUTE FUNCTION create_audit_trail();

-- Trigger to update analytics in real-time
CREATE OR REPLACE FUNCTION update_activity_analytics()
RETURNS TRIGGER AS $$
DECLARE
    hour_key INTEGER;
    date_key DATE;
BEGIN
    -- Extract time components
    hour_key := EXTRACT(hour FROM NEW.created_at);
    date_key := NEW.created_at::DATE;
    
    -- Update or insert analytics record
    INSERT INTO activity_analytics (
        team_id,
        date,
        hour_of_day,
        year,
        month,
        day_of_week,
        total_activities,
        unique_users,
        average_response_time,
        total_response_time_ms
    ) VALUES (
        NEW.team_id,
        date_key,
        hour_key,
        EXTRACT(year FROM NEW.created_at),
        EXTRACT(month FROM NEW.created_at),
        EXTRACT(dow FROM NEW.created_at),
        1,
        CASE WHEN NEW.user_id IS NOT NULL THEN 1 ELSE 0 END,
        NEW.response_time_ms,
        COALESCE(NEW.response_time_ms, 0)
    )
    ON CONFLICT (team_id, date, hour_of_day) 
    DO UPDATE SET
        total_activities = activity_analytics.total_activities + 1,
        unique_users = CASE 
            WHEN NEW.user_id IS NOT NULL AND NEW.user_id NOT IN (
                SELECT user_id FROM activity_logs 
                WHERE team_id = NEW.team_id 
                AND created_at::DATE = date_key
                AND EXTRACT(hour FROM created_at) = hour_key
                AND id != NEW.id
            ) THEN activity_analytics.unique_users + 1
            ELSE activity_analytics.unique_users
        END,
        total_response_time_ms = activity_analytics.total_response_time_ms + COALESCE(NEW.response_time_ms, 0),
        average_response_time = (activity_analytics.total_response_time_ms + COALESCE(NEW.response_time_ms, 0)) / (activity_analytics.total_activities + 1);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_activity_analytics_trigger
    AFTER INSERT ON activity_logs
    FOR EACH ROW
    EXECUTE FUNCTION update_activity_analytics();

-- ================================================
-- RLS POLICIES FOR SECURITY
-- ================================================

-- Enable RLS on all tables
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_trails ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_archives ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_behavior_analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY activity_logs_team_policy ON activity_logs
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY audit_trails_team_policy ON audit_trails
    FOR ALL TO authenticated
    USING (activity_log_id IN (
        SELECT id FROM activity_logs
        WHERE team_id IN (
            SELECT team_id FROM team_members 
            WHERE user_id = auth.uid()
        )
    ));

CREATE POLICY security_events_team_policy ON security_events
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY event_streams_team_policy ON event_streams
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY activity_analytics_team_policy ON activity_analytics
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY compliance_reports_team_policy ON compliance_reports
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY activity_archives_team_policy ON activity_archives
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

CREATE POLICY user_behavior_analytics_team_policy ON user_behavior_analytics
    FOR ALL TO authenticated
    USING (team_id IN (
        SELECT team_id FROM team_members 
        WHERE user_id = auth.uid()
    ));

-- ================================================
-- VIEWS FOR EASY QUERYING
-- ================================================

-- Recent activity view
CREATE OR REPLACE VIEW recent_activities AS
SELECT 
    al.*,
    u.email,
    u.username,
    u.first_name,
    u.last_name,
    t.name as team_name
FROM activity_logs al
LEFT JOIN users u ON al.user_id = u.id
LEFT JOIN teams t ON al.team_id = t.id
WHERE al.expires_at IS NULL OR al.expires_at > NOW()
ORDER BY al.created_at DESC;

-- Security events summary view
CREATE OR REPLACE VIEW security_events_summary AS
SELECT 
    se.*,
    u.email,
    u.username,
    t.name as team_name,
    assignee.email as assigned_to_email
FROM security_events se
LEFT JOIN users u ON se.user_id = u.id
LEFT JOIN teams t ON se.team_id = t.id
LEFT JOIN users assignee ON se.assigned_to = assignee.id
ORDER BY se.created_at DESC;

-- Activity analytics dashboard view
CREATE OR REPLACE VIEW activity_dashboard AS
SELECT 
    aa.*,
    t.name as team_name,
    t.slug as team_slug
FROM activity_analytics aa
JOIN teams t ON aa.team_id = t.id
ORDER BY aa.date DESC, aa.hour_of_day DESC;

-- Compliance status view
CREATE OR REPLACE VIEW compliance_status AS
SELECT 
    cr.*,
    gen_user.email as generated_by_email,
    t.name as team_name
FROM compliance_reports cr
LEFT JOIN users gen_user ON cr.generated_by = gen_user.id
JOIN teams t ON cr.team_id = t.id
ORDER BY cr.created_at DESC;

-- ================================================
-- SAMPLE DATA FOR TESTING
-- ================================================

-- Sample activity logs
INSERT INTO activity_logs (
    team_id, user_id, action_type, resource_type, category, 
    severity, status, method, endpoint, response_status, 
    response_time_ms, ip_address, user_agent, context
) VALUES
((SELECT id FROM teams LIMIT 1), (SELECT id FROM users LIMIT 1), 'create', 'project', 'project', 'info', 'success', 'POST', '/api/projects', 201, 150, '192.168.1.1', 'Mozilla/5.0...', '{"project_name": "Test Project"}'),
((SELECT id FROM teams LIMIT 1), (SELECT id FROM users LIMIT 1), 'read', 'component', 'project', 'info', 'success', 'GET', '/api/components/123', 200, 50, '192.168.1.1', 'Mozilla/5.0...', '{"component_id": "123"}'),
((SELECT id FROM teams LIMIT 1), (SELECT id FROM users LIMIT 1), 'login', 'user', 'authentication', 'info', 'success', 'POST', '/api/auth/login', 200, 200, '192.168.1.1', 'Mozilla/5.0...', '{"login_method": "email"}');

-- Sample event streams
INSERT INTO event_streams (
    team_id, stream_name, stream_type, event_types, severity_filter, delivery_methods
) VALUES
((SELECT id FROM teams LIMIT 1), 'Security Alerts', 'security', '["login_failure", "suspicious_activity"]', '["error", "critical"]', '["email", "webhook"]'),
((SELECT id FROM teams LIMIT 1), 'User Activities', 'activity', '["create", "update", "delete"]', '["info", "warning"]', '["webhook"]');

COMMIT;