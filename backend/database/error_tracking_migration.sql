-- Error Tracking and Debugging Database Schema
-- PostgreSQL migration for comprehensive error tracking functionality

-- Core errors table
CREATE TABLE errors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    component_id UUID REFERENCES components(id) ON DELETE SET NULL,
    
    -- Error details
    error_type VARCHAR(100) NOT NULL,
    error_message TEXT NOT NULL,
    error_code VARCHAR(50),
    error_category VARCHAR(50) NOT NULL CHECK (error_category IN ('frontend', 'backend', 'database', 'api', 'performance', 'security', 'network', 'auth')),
    error_priority VARCHAR(20) DEFAULT 'medium' CHECK (error_priority IN ('low', 'medium', 'high', 'critical')),
    error_severity VARCHAR(20) DEFAULT 'medium' CHECK (error_severity IN ('low', 'medium', 'high', 'critical', 'fatal')),
    
    -- Error context
    url VARCHAR(1000),
    user_agent TEXT,
    browser_info JSONB DEFAULT '{}'::jsonb,
    device_info JSONB DEFAULT '{}'::jsonb,
    user_session_id VARCHAR(255),
    request_id VARCHAR(255),
    correlation_id VARCHAR(255),
    
    -- Error environment
    environment VARCHAR(50) DEFAULT 'development' CHECK (environment IN ('development', 'staging', 'production', 'test')),
    version VARCHAR(50),
    build_info JSONB DEFAULT '{}'::jsonb,
    
    -- Status tracking
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'investigating', 'resolved', 'closed')),
    resolution_suggestion TEXT,
    auto_resolved BOOLEAN DEFAULT false,
    resolution_time_ms INTEGER,
    
    -- Impact tracking
    user_impact_count INTEGER DEFAULT 0,
    business_impact_level VARCHAR(20) DEFAULT 'low' CHECK (business_impact_level IN ('none', 'low', 'medium', 'high', 'severe')),
    affected_users TEXT[],
    
    -- Debugging
    debugging_session_id UUID REFERENCES debugging_sessions(id),
    tags TEXT[] DEFAULT '{}',
    custom_metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    first_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID REFERENCES users(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stack traces table
CREATE TABLE stack_traces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    error_id UUID REFERENCES errors(id) ON DELETE CASCADE,
    
    -- Stack trace data
    stack_trace TEXT NOT NULL,
    source_map_data JSONB DEFAULT '{}'::jsonb,
    raw_stack_trace TEXT,
    
    -- Parsed stack trace
    function_name VARCHAR(255),
    file_name VARCHAR(500),
    line_number INTEGER,
    column_number INTEGER,
    source_file VARCHAR(500),
    minified BOOLEAN DEFAULT false,
    
    -- Source mapping
    original_file VARCHAR(500),
    original_line INTEGER,
    original_column INTEGER,
    source_map_url VARCHAR(500),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Debugging sessions table
CREATE TABLE debugging_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    error_id UUID REFERENCES errors(id) ON DELETE CASCADE,
    
    -- Session details
    session_name VARCHAR(255) NOT NULL,
    description TEXT,
    debugger_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Session state
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
    session_type VARCHAR(50) DEFAULT 'manual' CHECK (session_type IN ('manual', 'automated', 'guided')),
    
    -- Collaboration
    collaborators UUID[] DEFAULT '{}',
    comments JSONB DEFAULT '[]'::jsonb,
    
    -- Debugging tools
    breakpoints JSONB DEFAULT '[]'::jsonb,
    watches JSONB DEFAULT '[]'::jsonb,
    console_logs JSONB DEFAULT '[]'::jsonb,
    
    -- Remote inspection
    session_token VARCHAR(255),
    target_url VARCHAR(1000),
    target_session_id VARCHAR(255),
    
    -- Performance profiling
    profiling_data JSONB DEFAULT '{}'::jsonb,
    cpu_profiling JSONB DEFAULT '{}'::jsonb,
    memory_profiling JSONB DEFAULT '{}'::jsonb,
    timeline_profiling JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamps
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance profiles table
CREATE TABLE performance_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES debugging_sessions(id) ON DELETE CASCADE,
    
    -- Profile type
    profile_type VARCHAR(50) NOT NULL CHECK (profile_type IN ('cpu', 'memory', 'timeline', 'network', 'dom')),
    
    -- Profile data
    profile_data JSONB NOT NULL,
    profile_duration_ms INTEGER,
    
    -- Metrics
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    total_samples INTEGER DEFAULT 0,
    
    -- Analysis
    summary JSONB DEFAULT '{}'::jsonb,
    hotspots JSONB DEFAULT '[]'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Error patterns table (for trend analysis)
CREATE TABLE error_patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    
    -- Pattern identification
    pattern_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA-256 hash of normalized error
    pattern_signature TEXT NOT NULL, -- Normalized error message
    
    -- Pattern details
    error_category VARCHAR(50),
    typical_message TEXT,
    root_cause_hypothesis TEXT,
    
    -- Occurrence tracking
    occurrence_count INTEGER DEFAULT 0,
    first_occurrence TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_occurrence TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Pattern analysis
    frequency_score DECIMAL(5, 4), -- 0-1 score of how often this pattern occurs
    impact_score DECIMAL(5, 4), -- 0-1 score of typical business impact
    resolved_percentage DECIMAL(5, 2) DEFAULT 0, -- Percentage of instances resolved
    
    -- Trend data
    hourly_distribution JSONB DEFAULT '{}'::jsonb, -- Hour of day -> count
    daily_trend JSONB DEFAULT '[]'::jsonb, -- Last 30 days trend
    seasonal_pattern BOOLEAN DEFAULT false,
    
    -- AI/ML insights
    predicted_resolution_time_minutes INTEGER,
    auto_resolution_feasible BOOLEAN DEFAULT false,
    suggested_solutions JSONB DEFAULT '[]'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Error incidents table (for incident management workflow)
CREATE TABLE error_incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    
    -- Incident details
    incident_id VARCHAR(50) NOT NULL UNIQUE, -- Human-readable ID like INC-2025-001
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Incident classification
    incident_type VARCHAR(50) DEFAULT 'error' CHECK (incident_type IN ('error', 'performance', 'security', 'availability', 'data')),
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical', 'p1', 'p2', 'p3')),
    priority VARCHAR(20) NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    
    -- Timeline
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE,
    
    -- Team assignment
    assignee UUID REFERENCES users(id) ON DELETE SET NULL,
    escalation_level INTEGER DEFAULT 1,
    on_call_engineer UUID REFERENCES users(id) ON DELETE SET NULL,
    
    -- Incident data
    affected_services TEXT[] DEFAULT '{}',
    affected_features TEXT[] DEFAULT '{}',
    error_ids UUID[] DEFAULT '{}', -- Array of related error IDs
    user_impact_count INTEGER DEFAULT 0,
    revenue_impact DECIMAL(10, 2) DEFAULT 0,
    
    -- Communication
    status_updates JSONB DEFAULT '[]'::jsonb,
    notification_sent BOOLEAN DEFAULT false,
    customer_notification_required BOOLEAN DEFAULT false,
    
    -- Resolution
    resolution_notes TEXT,
    root_cause TEXT,
    prevention_measures TEXT,
    auto_resolved BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Error notifications table
CREATE TABLE error_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID REFERENCES error_incidents(id) ON DELETE CASCADE,
    
    -- Notification details
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('email', 'slack', 'sms', 'webhook', 'in_app')),
    recipients JSONB NOT NULL,
    
    -- Content
    subject VARCHAR(255),
    message TEXT,
    notification_data JSONB DEFAULT '{}'::jsonb,
    
    -- Delivery tracking
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Remote debugging connections table
CREATE TABLE remote_debugging_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES debugging_sessions(id) ON DELETE CASCADE,
    
    -- Connection details
    connection_token VARCHAR(255) NOT NULL UNIQUE,
    target_url VARCHAR(1000),
    origin VARCHAR(255),
    user_agent TEXT,
    
    -- Connection state
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'terminated')),
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    disconnected_at TIMESTAMP WITH TIME ZONE,
    
    -- Permissions
    read_only BOOLEAN DEFAULT false,
    allowed_commands TEXT[] DEFAULT '{}',
    
    -- Network info
    ip_address INET,
    network_info JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance optimization
CREATE INDEX idx_errors_team_id ON errors(team_id);
CREATE INDEX idx_errors_user_id ON errors(user_id);
CREATE INDEX idx_errors_project_id ON errors(project_id);
CREATE INDEX idx_errors_component_id ON errors(component_id);
CREATE INDEX idx_errors_occurred_at ON errors(occurred_at DESC);
CREATE INDEX idx_errors_status ON errors(status);
CREATE INDEX idx_errors_priority ON errors(error_priority);
CREATE INDEX idx_errors_severity ON errors(error_severity);
CREATE INDEX idx_errors_category ON errors(error_category);
CREATE INDEX idx_errors_environment ON errors(environment);
CREATE INDEX idx_errors_user_session_id ON errors(user_session_id);
CREATE INDEX idx_errors_first_seen ON errors(first_seen_at);
CREATE INDEX idx_errors_tags ON errors USING GIN(tags);
CREATE INDEX idx_errors_custom_metadata ON errors USING GIN(custom_metadata);

CREATE INDEX idx_stack_traces_error_id ON stack_traces(error_id);
CREATE INDEX idx_stack_traces_function ON stack_traces(function_name);
CREATE INDEX idx_stack_traces_file ON stack_traces(file_name);
CREATE INDEX idx_stack_traces_line ON stack_traces(line_number);

CREATE INDEX idx_debugging_sessions_team_id ON debugging_sessions(team_id);
CREATE INDEX idx_debugging_sessions_error_id ON debugging_sessions(error_id);
CREATE INDEX idx_debugging_sessions_status ON debugging_sessions(status);
CREATE INDEX idx_debugging_sessions_debugger ON debugging_sessions(debugger_user_id);
CREATE INDEX idx_debugging_sessions_started ON debugging_sessions(started_at DESC);

CREATE INDEX idx_performance_profiles_session_id ON performance_profiles(session_id);
CREATE INDEX idx_performance_profiles_type ON performance_profiles(profile_type);
CREATE INDEX idx_performance_profiles_start_time ON performance_profiles(start_time DESC);

CREATE INDEX idx_error_patterns_team_id ON error_patterns(team_id);
CREATE INDEX idx_error_patterns_hash ON error_patterns(pattern_hash);
CREATE INDEX idx_error_patterns_category ON error_patterns(error_category);
CREATE INDEX idx_error_patterns_frequency ON error_patterns(frequency_score DESC);

CREATE INDEX idx_error_incidents_team_id ON error_incidents(team_id);
CREATE INDEX idx_error_incidents_incident_id ON error_incidents(incident_id);
CREATE INDEX idx_error_incidents_severity ON error_incidents(severity);
CREATE INDEX idx_error_incidents_status ON error_incidents(status);
CREATE INDEX idx_error_incidents_detected ON error_incidents(detected_at DESC);
CREATE INDEX idx_error_incidents_assignee ON error_incidents(assignee);

CREATE INDEX idx_error_notifications_incident_id ON error_notifications(incident_id);
CREATE INDEX idx_error_notifications_type ON error_notifications(notification_type);
CREATE INDEX idx_error_notifications_status ON error_notifications(status);

CREATE INDEX idx_remote_debugging_connections_session_id ON remote_debugging_connections(session_id);
CREATE INDEX idx_remote_debugging_connections_token ON remote_debugging_connections(connection_token);
CREATE INDEX idx_remote_debugging_connections_status ON remote_debugging_connections(status);

-- Add foreign key constraints
ALTER TABLE errors ADD CONSTRAINT fk_errors_debugging_session 
    FOREIGN KEY (debugging_session_id) REFERENCES debugging_sessions(id);
    
ALTER TABLE errors ADD CONSTRAINT fk_errors_acknowledged_by 
    FOREIGN KEY (acknowledged_by) REFERENCES users(id);

-- Create updated_at triggers
CREATE TRIGGER update_errors_updated_at 
    BEFORE UPDATE ON errors 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_debugging_sessions_updated_at 
    BEFORE UPDATE ON debugging_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_error_patterns_updated_at 
    BEFORE UPDATE ON error_patterns 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_error_incidents_updated_at 
    BEFORE UPDATE ON error_incidents 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to normalize error messages for pattern matching
CREATE OR REPLACE FUNCTION normalize_error_message(message TEXT) RETURNS TEXT AS $$
BEGIN
    RETURN LOWER(
        REGEXP_REPLACE(
            REGEXP_REPLACE(
                REGEXP_REPLACE(message, '\[.*?\]', '', 'g'),
                '\d+\.\d+\.\d+', '{version}', 'g'
            ),
            '\b[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\b', '{uuid}', 'g'
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Function to calculate pattern hash
CREATE OR REPLACE FUNCTION calculate_pattern_hash(category TEXT, message TEXT) RETURNS TEXT AS $$
BEGIN
    RETURN encode(digest(category || ':' || normalize_error_message(message), 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to update error pattern statistics
CREATE OR REPLACE FUNCTION update_error_pattern_stats(error_category TEXT, error_message TEXT) RETURNS UUID AS $$
DECLARE
    pattern_id UUID;
    norm_message TEXT;
    pattern_hash_value TEXT;
BEGIN
    norm_message := normalize_error_message(error_message);
    pattern_hash_value := calculate_pattern_hash(error_category, norm_message);
    
    INSERT INTO error_patterns (
        pattern_hash, 
        pattern_signature, 
        error_category, 
        typical_message, 
        occurrence_count,
        first_occurrence,
        last_occurrence
    ) VALUES (
        pattern_hash_value,
        norm_message,
        error_category,
        error_message,
        1,
        NOW(),
        NOW()
    ) ON CONFLICT (pattern_hash) 
    DO UPDATE SET
        occurrence_count = error_patterns.occurrence_count + 1,
        last_occurrence = NOW(),
        updated_at = NOW()
    RETURNING id INTO pattern_id;
    
    RETURN pattern_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update pattern statistics
CREATE OR REPLACE FUNCTION handle_error_insert() RETURNS TRIGGER AS $$
DECLARE
    pattern_id UUID;
BEGIN
    -- Update first_seen_at and last_seen_at
    IF NEW.first_seen_at IS NULL THEN
        NEW.first_seen_at := NEW.occurred_at;
    END IF;
    
    -- Find existing pattern
    SELECT id INTO pattern_id 
    FROM error_patterns 
    WHERE error_patterns.pattern_hash = calculate_pattern_hash(NEW.error_category, NEW.error_message);
    
    -- Update pattern statistics
    IF pattern_id IS NOT NULL THEN
        UPDATE error_patterns SET
            occurrence_count = occurrence_count + 1,
            last_occurrence = NEW.occurred_at,
            updated_at = NOW()
        WHERE id = pattern_id;
    ELSE
        -- Create new pattern
        INSERT INTO error_patterns (
            pattern_hash,
            pattern_signature,
            error_category,
            typical_message,
            occurrence_count,
            first_occurrence,
            last_occurrence
        ) VALUES (
            calculate_pattern_hash(NEW.error_category, NEW.error_message),
            normalize_error_message(NEW.error_message),
            NEW.error_category,
            NEW.error_message,
            1,
            NEW.occurred_at,
            NEW.occurred_at
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_error_patterns
    AFTER INSERT ON errors
    FOR EACH ROW
    EXECUTE FUNCTION handle_error_insert();

-- Function to generate incident ID
CREATE OR REPLACE FUNCTION generate_incident_id() RETURNS TEXT AS $$
DECLARE
    year_part TEXT;
    sequence_part TEXT;
    total_count INTEGER;
BEGIN
    year_part := EXTRACT(YEAR FROM NOW())::TEXT;
    
    SELECT COALESCE(MAX(CAST(SUBSTRING(incident_id FROM 10) AS INTEGER)), 0) + 1
    INTO sequence_part
    FROM error_incidents
    WHERE SUBSTRING(incident_id FROM 1 FOR 9) = 'INC-' || year_part || '-';
    
    RETURN 'INC-' || year_part || '-' || LPAD(sequence_part::TEXT, 3, '0');
END;
$$ LANGUAGE plpgsql;

-- Insert sample data for demonstration
INSERT INTO debugging_sessions (team_id, session_name, description, session_type) 
SELECT 
    id,
    'Sample Debug Session',
    'Sample debugging session for demonstration',
    'manual'
FROM teams 
LIMIT 1;

INSERT INTO errors (
    team_id, 
    error_type, 
    error_message, 
    error_category, 
    error_priority, 
    error_severity,
    url,
    user_session_id,
    debugging_session_id
) 
SELECT 
    t.id,
    'TypeError',
    'Cannot read property ''map'' of undefined',
    'frontend',
    'high',
    'high',
    '/dashboard',
    'sess_' || generate_random_uuid()::TEXT,
    (SELECT id FROM debugging_sessions WHERE session_name = 'Sample Debug Session' LIMIT 1)
FROM teams t
LIMIT 1;

INSERT INTO stack_traces (error_id, stack_trace, function_name, file_name, line_number)
SELECT 
    e.id,
    'TypeError: Cannot read property ''map'' of undefined
    at Object.render (/static/js/main.js:15:10)
    at ReactCommonRender (/static/js/vendor.js:123:5)',
    'render',
    'main.js',
    15
FROM errors e
LIMIT 1;

INSERT INTO error_patterns (team_id, pattern_hash, pattern_signature, error_category, typical_message, occurrence_count)
SELECT 
    t.id,
    calculate_pattern_hash('frontend', 'Cannot read property ''map'' of undefined'),
    normalize_error_message('Cannot read property ''map'' of undefined'),
    'frontend',
    'Cannot read property ''map'' of undefined',
    1
FROM teams t
LIMIT 1;

COMMIT;