-- A/B Testing Framework Database Schema
-- PostgreSQL migration for comprehensive A/B testing functionality

-- Create experiments table for managing A/B tests
CREATE TABLE experiments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    hypothesis TEXT,
    experiment_type VARCHAR(50) DEFAULT 'ab_test', -- ab_test, multi_variant, bandit
    status VARCHAR(50) DEFAULT 'draft', -- draft, running, paused, completed, stopped
    allocation_strategy JSONB DEFAULT '{"type": "equal", "config": {}}'::jsonb,
    
    -- Traffic allocation settings
    total_traffic_percentage DECIMAL(5,2) DEFAULT 100.00,
    traffic_distribution JSONB NOT NULL DEFAULT '[]'::jsonb,
    
    -- Statistical settings
    significance_level DECIMAL(4,3) DEFAULT 0.05,
    minimum_sample_size INTEGER DEFAULT 100,
    statistical_power DECIMAL(3,2) DEFAULT 0.80,
    
    -- Experiment constraints
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    max_duration_days INTEGER DEFAULT 30,
    
    -- Multi-armed bandit settings
    bandit_config JSONB DEFAULT '{}'::jsonb,
    
    -- Targeting and filters
    targeting_rules JSONB DEFAULT '{}'::jsonb,
    exclusion_rules JSONB DEFAULT '[]'::jsonb,
    
    -- Meta data
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create variants table for experiment variants
CREATE TABLE variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    variant_type VARCHAR(50) DEFAULT 'treatment', -- control, treatment, winner, loser
    
    -- Model/Feature configuration
    model_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    model_id UUID REFERENCES ai_models(id),
    feature_flags JSONB DEFAULT '{}'::jsonb,
    
    -- Allocation
    traffic_allocation DECIMAL(5,2) DEFAULT 0.00, -- Percentage of traffic
    
    -- Status and metadata
    is_active BOOLEAN DEFAULT true,
    is_control BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create experiment sessions table for tracking user sessions
CREATE TABLE experiment_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    session_id VARCHAR(255) NOT NULL,
    device_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    
    -- Assignment details
    variant_id UUID REFERENCES variants(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Session metadata
    properties JSONB DEFAULT '{}'::jsonb,
    
    UNIQUE(experiment_id, session_id),
    INDEX idx_experiment_sessions_experiment_id (experiment_id),
    INDEX idx_experiment_sessions_user_id (user_id)
);

-- Create metrics table for tracking experiment metrics
CREATE TABLE experiment_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES variants(id),
    session_id UUID REFERENCES experiment_sessions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    
    -- Metric details
    metric_name VARCHAR(255) NOT NULL,
    metric_type VARCHAR(50) NOT NULL, -- conversion, revenue, engagement, performance
    
    -- Values
    value DECIMAL(15,6) NOT NULL,
    normalized_value DECIMAL(15,6),
    
    -- Context
    properties JSONB DEFAULT '{}'::jsonb,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Derived fields for quick aggregation
    day_partition DATE GENERATED ALWAYS AS (DATE(recorded_at)) STORED
);

-- Create statistical analysis results table
CREATE TABLE statistical_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    
    -- Analysis details
    metric_name VARCHAR(255) NOT NULL,
    control_variant_id UUID REFERENCES variants(id),
    treatment_variant_id UUID REFERENCES variants(id),
    
    -- Statistical results
    test_type VARCHAR(50) NOT NULL, -- t_test, chi_square, mann_whitney, z_test
    p_value DECIMAL(10,8),
    z_score DECIMAL(10,6),
    t_statistic DECIMAL(10,6),
    effect_size DECIMAL(10,6),
    confidence_interval JSONB,
    
    -- Sample sizes
    control_sample_size INTEGER,
    treatment_sample_size INTEGER,
    
    -- Significance
    is_significant BOOLEAN,
    confidence_level DECIMAL(4,3),
    
    -- Analysis metadata
    analysis_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    computed_by VARCHAR(100) DEFAULT 'system'
);

-- Create alerts table for experiment monitoring
CREATE TABLE experiment_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    alert_type VARCHAR(100) NOT NULL, -- significance_reached, sample_size_achieved, performance_degradation
    severity VARCHAR(20) DEFAULT 'info', -- info, warning, critical
    
    -- Alert details
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    metric_name VARCHAR(255),
    
    -- Context data
    alert_data JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    is_resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create experiment events for real-time tracking
CREATE TABLE experiment_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES variants(id),
    session_id UUID REFERENCES experiment_sessions(id) ON DELETE CASCADE,
    
    -- Event details
    event_type VARCHAR(100) NOT NULL, -- assignment, metric_event, session_start, session_end
    event_name VARCHAR(255),
    
    -- Event data
    properties JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Partitioning for performance
    hour_partition TIMESTAMP WITH TIME ZONE GENERATED ALWAYS AS (DATE_TRUNC('hour', created_at)) STORED
);

-- Create experiment insights and recommendations
CREATE TABLE experiment_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    insight_type VARCHAR(100) NOT NULL, -- performance, statistical, operational
    
    -- Insight content
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority INTEGER DEFAULT 1, -- 1=high, 2=medium, 3=low
    
    -- Recommendation
    recommendation TEXT,
    action_required BOOLEAN DEFAULT false,
    
    -- Supporting data
    supporting_data JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    is_acted_upon BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint between variants and experiment
ALTER TABLE variants 
ADD CONSTRAINT fk_variants_experiment_id 
FOREIGN KEY (experiment_id) REFERENCES experiments(id) ON DELETE CASCADE;

-- Create comprehensive indexes for performance
CREATE INDEX idx_experiments_team_id ON experiments(team_id);
CREATE INDEX idx_experiments_project_id ON experiments(project_id);
CREATE INDEX idx_experiments_status ON experiments(status);
CREATE INDEX idx_experiments_dates ON experiments(start_date, end_date);
CREATE INDEX idx_experiments_created_by ON experiments(created_by);

CREATE INDEX idx_variants_experiment_id ON variants(experiment_id);
CREATE INDEX idx_variants_active ON variants(is_active);
CREATE INDEX idx_variants_type ON variants(variant_type);

CREATE INDEX idx_experiment_metrics_experiment_id ON experiment_metrics(experiment_id);
CREATE INDEX idx_experiment_metrics_variant_id ON experiment_metrics(variant_id);
CREATE INDEX idx_experiment_metrics_metric_name ON experiment_metrics(metric_name);
CREATE INDEX idx_experiment_metrics_day ON experiment_metrics(day_partition);
CREATE INDEX idx_experiment_metrics_session_id ON experiment_metrics(session_id);

CREATE INDEX idx_statistical_analysis_experiment_id ON statistical_analysis(experiment_id);
CREATE INDEX idx_statistical_analysis_metric ON statistical_analysis(metric_name);
CREATE INDEX idx_statistical_analysis_significant ON statistical_analysis(is_significant);

CREATE INDEX idx_experiment_alerts_experiment_id ON experiment_alerts(experiment_id);
CREATE INDEX idx_experiment_alerts_type ON experiment_alerts(alert_type);
CREATE INDEX idx_experiment_alerts_resolved ON experiment_alerts(is_resolved);

CREATE INDEX idx_experiment_events_experiment_id ON experiment_events(experiment_id);
CREATE INDEX idx_experiment_events_type ON experiment_events(event_type);
CREATE INDEX idx_experiment_events_hour ON experiment_events(hour_partition);
CREATE INDEX idx_experiment_events_variant_id ON experiment_events(variant_id);

CREATE INDEX idx_experiment_insights_experiment_id ON experiment_insights(experiment_id);
CREATE INDEX idx_experiment_insights_type ON experiment_insights(insight_type);
CREATE INDEX idx_experiment_insights_priority ON experiment_insights(priority);

-- Create materialized views for performance optimization
CREATE MATERIALIZED VIEW experiment_summary AS
SELECT 
    e.id as experiment_id,
    e.name as experiment_name,
    e.status,
    e.experiment_type,
    v.id as variant_id,
    v.name as variant_name,
    v.variant_type,
    COUNT(DISTINCT s.session_id) as session_count,
    COUNT(DISTINCT s.user_id) as user_count,
    COUNT(DISTINCT m.id) as metric_events,
    AVG(m.value) as avg_metric_value,
    SUM(m.value) as total_metric_value,
    e.start_date,
    e.end_date,
    e.created_at
FROM experiments e
LEFT JOIN variants v ON e.id = v.experiment_id
LEFT JOIN experiment_sessions s ON e.id = s.experiment_id AND v.id = s.variant_id
LEFT JOIN experiment_metrics m ON s.id = m.session_id
GROUP BY e.id, e.name, e.status, e.experiment_type, v.id, v.name, v.variant_type, e.start_date, e.end_date, e.created_at;

CREATE INDEX idx_experiment_summary_experiment_id ON experiment_summary(experiment_id);
CREATE INDEX idx_experiment_summary_variant_id ON experiment_summary(variant_id);

-- Create refresh function for materialized view
CREATE OR REPLACE FUNCTION refresh_experiment_summary()
RETURNS VOID AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY experiment_summary;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_experiments_updated_at BEFORE UPDATE ON experiments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_variants_updated_at BEFORE UPDATE ON variants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to check for experiment completion
CREATE OR REPLACE FUNCTION check_experiment_completion(experiment_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    sample_size_check BOOLEAN := false;
    significance_check BOOLEAN := false;
    duration_check BOOLEAN := false;
BEGIN
    -- Check if minimum sample size is reached
    SELECT COUNT(*) >= e.minimum_sample_size INTO sample_size_check
    FROM experiments e
    LEFT JOIN experiment_sessions s ON e.id = s.experiment_id
    WHERE e.id = experiment_uuid
    GROUP BY e.minimum_sample_size
    LIMIT 1;
    
    -- Check if statistical significance is achieved
    SELECT EXISTS(
        SELECT 1 FROM statistical_analysis 
        WHERE experiment_id = experiment_uuid 
        AND is_significant = true 
        AND confidence_level >= experiments.significance_level
    ) INTO significance_check
    FROM experiments WHERE id = experiment_uuid;
    
    -- Check if maximum duration is reached
    SELECT (NOW() - start_date) > INTERVAL '1 day' * max_duration_days INTO duration_check
    FROM experiments WHERE id = experiment_uuid;
    
    result := json_build_object(
        'sample_size_achieved', COALESCE(sample_size_check, false),
        'significance_achieved', COALESCE(significance_check, false),
        'duration_reached', COALESCE(duration_check, false),
        'ready_for_completion', (COALESCE(sample_size_check, false) AND COALESCE(significance_check, false)) OR COALESCE(duration_check, false)
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

COMMIT;