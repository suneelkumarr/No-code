-- User Behavior Analytics Database Schema
-- Migration for comprehensive user behavior tracking

-- User Sessions Table
CREATE TABLE IF NOT EXISTS user_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    user_id VARCHAR(255),
    tenant_id INTEGER,
    device_id VARCHAR(255),
    browser_info JSONB,
    device_info JSONB,
    location_info JSONB,
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    landing_page TEXT,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    page_views_count INTEGER DEFAULT 0,
    events_count INTEGER DEFAULT 0,
    is_bounce BOOLEAN DEFAULT FALSE,
    is_qualified BOOLEAN DEFAULT FALSE,
    conversion_value DECIMAL(10,2),
    tags TEXT[],
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Events Table
CREATE TABLE IF NOT EXISTS user_events (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    event_id VARCHAR(255) UNIQUE NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    element_selector TEXT,
    element_text TEXT,
    element_attributes JSONB,
    page_url TEXT NOT NULL,
    page_title VARCHAR(500),
    position_x INTEGER,
    position_y INTEGER,
    screen_width INTEGER,
    screen_height INTEGER,
    window_width INTEGER,
    window_height INTEGER,
    scroll_depth DECIMAL(5,2),
    time_on_page_seconds INTEGER,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    properties JSONB DEFAULT '{}',
    value DECIMAL(10,2),
    currency VARCHAR(3),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Heatmap Data Table
CREATE TABLE IF NOT EXISTS user_heatmaps (
    id SERIAL PRIMARY KEY,
    page_url TEXT NOT NULL,
    element_selector TEXT,
    element_id VARCHAR(255),
    element_class VARCHAR(255),
    click_count INTEGER DEFAULT 0,
    hover_count INTEGER DEFAULT 0,
    total_interactions INTEGER DEFAULT 0,
    heat_score DECIMAL(10,2) DEFAULT 0,
    x_position INTEGER,
    y_position INTEGER,
    width INTEGER,
    height INTEGER,
    device_type VARCHAR(50),
    browser_type VARCHAR(50),
    date_bucket DATE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(page_url, element_selector, date_bucket)
);

-- Conversion Funnels Table
CREATE TABLE IF NOT EXISTS conversion_funnels (
    id SERIAL PRIMARY KEY,
    funnel_name VARCHAR(255) NOT NULL,
    description TEXT,
    funnel_steps JSONB NOT NULL, -- Array of step configurations
    is_active BOOLEAN DEFAULT TRUE,
    conversion_goal TEXT,
    conversion_value DECIMAL(10,2),
    time_window_hours INTEGER DEFAULT 24,
    created_by INTEGER,
    tenant_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Funnel Steps Tracking Table
CREATE TABLE IF NOT EXISTS user_funnel_steps (
    id SERIAL PRIMARY KEY,
    funnel_id INTEGER REFERENCES conversion_funnels(id) ON DELETE CASCADE,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    step_name VARCHAR(255) NOT NULL,
    step_completed BOOLEAN DEFAULT FALSE,
    step_timestamp TIMESTAMP WITH TIME ZONE,
    time_to_complete_seconds INTEGER,
    drop_off_point BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Journey Paths Table
CREATE TABLE IF NOT EXISTS user_journey_paths (
    id SERIAL PRIMARY KEY,
    path_sequence TEXT[] NOT NULL, -- Array of page URLs
    path_names TEXT[], -- Array of page names/titles
    path_events TEXT[], -- Array of event types
    session_count INTEGER DEFAULT 1,
    unique_users INTEGER DEFAULT 1,
    total_duration_seconds INTEGER DEFAULT 0,
    average_duration_seconds INTEGER,
    completion_rate DECIMAL(5,2),
    bounce_rate DECIMAL(5,2),
    conversion_count INTEGER DEFAULT 0,
    device_type VARCHAR(50),
    source_channel VARCHAR(100),
    date_bucket DATE,
    path_fingerprint VARCHAR(255), -- Hash of the path for deduplication
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(path_sequence, device_type, source_channel, date_bucket)
);

-- A/B Tests Table
CREATE TABLE IF NOT EXISTS behavior_ab_tests (
    id SERIAL PRIMARY KEY,
    test_name VARCHAR(255) NOT NULL,
    test_description TEXT,
    test_type VARCHAR(50) NOT NULL, -- 'page_variant', 'feature_toggle', 'ui_change'
    target_audience JSONB, -- Criteria for targeting users
    variants JSONB NOT NULL, -- Array of variant configurations
    traffic_split JSONB NOT NULL, -- Traffic distribution percentages
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'running', 'paused', 'completed'
    success_metric VARCHAR(255),
    success_criteria JSONB,
    winner_variant VARCHAR(255),
    confidence_level DECIMAL(5,2),
    created_by INTEGER,
    tenant_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- A/B Test Assignments Table
CREATE TABLE IF NOT EXISTS behavior_test_assignments (
    id SERIAL PRIMARY KEY,
    test_id INTEGER REFERENCES behavior_ab_tests(id) ON DELETE CASCADE,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    user_id VARCHAR(255),
    variant_assigned VARCHAR(255) NOT NULL,
    assignment_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    conversion_achieved BOOLEAN DEFAULT FALSE,
    conversion_value DECIMAL(10,2),
    metrics JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Segments Table
CREATE TABLE IF NOT EXISTS user_behavior_segments (
    id SERIAL PRIMARY KEY,
    segment_name VARCHAR(255) NOT NULL,
    segment_description TEXT,
    segment_type VARCHAR(100) NOT NULL, -- 'behavioral', 'demographic', 'transactional'
    criteria JSONB NOT NULL, -- Segment definition criteria
    dynamic_query TEXT, -- SQL query for dynamic segments
    is_dynamic BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    user_count INTEGER DEFAULT 0,
    created_by INTEGER,
    tenant_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Segment Membership Table
CREATE TABLE IF NOT EXISTS user_segment_membership (
    id SERIAL PRIMARY KEY,
    segment_id INTEGER REFERENCES user_behavior_segments(id) ON DELETE CASCADE,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    user_id VARCHAR(255),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(segment_id, session_id)
);

-- User Feedback Table
CREATE TABLE IF NOT EXISTS user_feedback (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    user_id VARCHAR(255),
    feedback_type VARCHAR(100) NOT NULL, -- 'survey', 'nps', 'rating', 'comment'
    nps_score INTEGER CHECK (nps_score >= 0 AND nps_score <= 10),
    rating_value INTEGER CHECK (rating_value >= 1 AND rating_value <= 5),
    feedback_text TEXT,
    sentiment_score DECIMAL(3,2), -- -1 to 1 sentiment analysis
    categories TEXT[], -- Array of feedback categories
    is_actionable BOOLEAN DEFAULT FALSE,
    response_time_seconds INTEGER,
    page_url TEXT,
    feature_context JSONB,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Real-time Alerts Table
CREATE TABLE IF NOT EXISTS behavior_alerts (
    id SERIAL PRIMARY KEY,
    alert_name VARCHAR(255) NOT NULL,
    alert_description TEXT,
    alert_type VARCHAR(100) NOT NULL, -- 'metric_threshold', 'anomaly_detection', 'user_behavior'
    metric_name VARCHAR(255),
    threshold_value DECIMAL(10,2),
    comparison_operator VARCHAR(10), -- '>', '<', '=', '>=', '<='
    time_window_minutes INTEGER DEFAULT 60,
    severity VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    is_active BOOLEAN DEFAULT TRUE,
    notification_channels JSONB, -- Email, Slack, webhook configs
    alert_frequency_minutes INTEGER DEFAULT 60,
    last_triggered TIMESTAMP WITH TIME ZONE,
    trigger_count INTEGER DEFAULT 0,
    created_by INTEGER,
    tenant_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Alert Triggers Table
CREATE TABLE IF NOT EXISTS behavior_alert_triggers (
    id SERIAL PRIMARY KEY,
    alert_id INTEGER REFERENCES behavior_alerts(id) ON DELETE CASCADE,
    trigger_value DECIMAL(10,2),
    trigger_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    threshold_value DECIMAL(10,2),
    time_window_start TIMESTAMP WITH TIME ZONE,
    time_window_end TIMESTAMP WITH TIME ZONE,
    context_data JSONB,
    notifications_sent JSONB,
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by INTEGER,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Page Performance Table
CREATE TABLE IF NOT EXISTS page_performance_metrics (
    id SERIAL PRIMARY KEY,
    page_url TEXT NOT NULL,
    session_id VARCHAR(255) REFERENCES user_sessions(session_id) ON DELETE CASCADE,
    load_time_ms INTEGER,
    dom_content_loaded_ms INTEGER,
    first_contentful_paint_ms INTEGER,
    largest_contentful_paint_ms INTEGER,
    cumulative_layout_shift DECIMAL(5,4),
    first_input_delay_ms INTEGER,
    speed_index INTEGER,
    time_to_interactive_ms INTEGER,
    device_type VARCHAR(50),
    browser_type VARCHAR(50),
    connection_type VARCHAR(50),
    viewport_width INTEGER,
    viewport_height INTEGER,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_sessions_session_id ON user_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_tenant_id ON user_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_start_time ON user_sessions(start_time);
CREATE INDEX IF NOT EXISTS idx_user_sessions_end_time ON user_sessions(end_time);

CREATE INDEX IF NOT EXISTS idx_user_events_session_id ON user_events(session_id);
CREATE INDEX IF NOT EXISTS idx_user_events_event_type ON user_events(event_type);
CREATE INDEX IF NOT EXISTS idx_user_events_event_name ON user_events(event_name);
CREATE INDEX IF NOT EXISTS idx_user_events_timestamp ON user_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_user_events_page_url ON user_events(page_url);

CREATE INDEX IF NOT EXISTS idx_user_heatmaps_page_url ON user_heatmaps(page_url);
CREATE INDEX IF NOT EXISTS idx_user_heatmaps_date_bucket ON user_heatmaps(date_bucket);
CREATE INDEX IF NOT EXISTS idx_user_heatmaps_heat_score ON user_heatmaps(heat_score DESC);

CREATE INDEX IF NOT EXISTS idx_user_funnel_steps_funnel_id ON user_funnel_steps(funnel_id);
CREATE INDEX IF NOT EXISTS idx_user_funnel_steps_session_id ON user_funnel_steps(session_id);
CREATE INDEX IF NOT EXISTS idx_user_funnel_steps_step_number ON user_funnel_steps(step_number);

CREATE INDEX IF NOT EXISTS idx_user_journey_paths_path_sequence ON user_journey_paths(path_sequence);
CREATE INDEX IF NOT EXISTS idx_user_journey_paths_date_bucket ON user_journey_paths(date_bucket);
CREATE INDEX IF NOT EXISTS idx_user_journey_paths_path_fingerprint ON user_journey_paths(path_fingerprint);

CREATE INDEX IF NOT EXISTS idx_behavior_test_assignments_test_id ON behavior_test_assignments(test_id);
CREATE INDEX IF NOT EXISTS idx_behavior_test_assignments_session_id ON behavior_test_assignments(session_id);
CREATE INDEX IF NOT EXISTS idx_behavior_test_assignments_variant ON behavior_test_assignments(variant_assigned);

CREATE INDEX IF NOT EXISTS idx_user_segment_membership_segment_id ON user_segment_membership(segment_id);
CREATE INDEX IF NOT EXISTS idx_user_segment_membership_session_id ON user_segment_membership(session_id);
CREATE INDEX IF NOT EXISTS idx_user_segment_membership_user_id ON user_segment_membership(user_id);

CREATE INDEX IF NOT EXISTS idx_user_feedback_session_id ON user_feedback(session_id);
CREATE INDEX IF NOT EXISTS idx_user_feedback_feedback_type ON user_feedback(feedback_type);
CREATE INDEX IF NOT EXISTS idx_user_feedback_nps_score ON user_feedback(nps_score);
CREATE INDEX IF NOT EXISTS idx_user_feedback_timestamp ON user_feedback(created_at);

CREATE INDEX IF NOT EXISTS idx_behavior_alerts_is_active ON behavior_alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_behavior_alert_triggers_alert_id ON behavior_alert_triggers(alert_id);
CREATE INDEX IF NOT EXISTS idx_behavior_alert_triggers_timestamp ON behavior_alert_triggers(trigger_timestamp);

CREATE INDEX IF NOT EXISTS idx_page_performance_page_url ON page_performance_metrics(page_url);
CREATE INDEX IF NOT EXISTS idx_page_performance_timestamp ON page_performance_metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_page_performance_session_id ON page_performance_metrics(session_id);

-- Create composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_user_events_type_timestamp ON user_events(event_type, timestamp);
CREATE INDEX IF NOT EXISTS idx_user_sessions_tenant_date ON user_sessions(tenant_id, start_time);
CREATE INDEX IF NOT EXISTS idx_user_heatmaps_page_date ON user_heatmaps(page_url, date_bucket);
CREATE INDEX IF NOT EXISTS idx_user_funnel_steps_funnel_session ON user_funnel_steps(funnel_id, session_id);