-- ================================================
-- DATA QUALITY MONITORING SYSTEM
-- ================================================
-- Comprehensive data quality monitoring with rules, validations, anomaly detection, and lineage tracking

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- DATA QUALITY RULES AND VALIDATIONS
-- ================================================

-- Create data sources table to track what data sources are being monitored
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'database', 'api', 'file', 'stream'
    connection_config JSONB DEFAULT '{}'::jsonb, -- Connection details (encrypted)
    description TEXT,
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    metadata JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    last_connection_test TIMESTAMP WITH TIME ZONE,
    connection_status VARCHAR(50) DEFAULT 'unknown',
    schema_info JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data quality rules table
CREATE TABLE data_quality_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    rule_type VARCHAR(100) NOT NULL, -- 'completeness', 'uniqueness', 'format', 'range', 'consistency', 'accuracy', 'timeliness', 'validity'
    target_table VARCHAR(255) NOT NULL,
    target_column VARCHAR(255),
    condition_config JSONB NOT NULL DEFAULT '{}'::jsonb, -- Rule configuration parameters
    severity VARCHAR(50) DEFAULT 'medium', -- 'critical', 'high', 'medium', 'low'
    enabled BOOLEAN DEFAULT true,
    schedule_config JSONB DEFAULT '{}'::jsonb, -- CRON schedule or frequency
    notification_config JSONB DEFAULT '{}'::jsonb, -- Alert settings
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    last_run_at TIMESTAMP WITH TIME ZONE,
    last_run_status VARCHAR(50) DEFAULT 'never',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create validation results table
CREATE TABLE validation_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id UUID REFERENCES data_quality_rules(id) ON DELETE CASCADE,
    run_id VARCHAR(255) NOT NULL, -- Unique identifier for this validation run
    execution_start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    execution_end_time TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) NOT NULL, -- 'running', 'passed', 'failed', 'warning', 'error'
    total_records INTEGER DEFAULT 0,
    passed_records INTEGER DEFAULT 0,
    failed_records INTEGER DEFAULT 0,
    error_records INTEGER DEFAULT 0,
    pass_rate DECIMAL(5, 4), -- Percentage of records that passed
    error_rate DECIMAL(5, 4), -- Percentage of records with errors
    validation_details JSONB DEFAULT '{}'::jsonb, -- Detailed results
    sample_failures JSONB DEFAULT '[]'::jsonb, -- Sample failing records
    execution_metrics JSONB DEFAULT '{}'::jsonb, -- Performance metrics
    executed_by UUID REFERENCES users(id),
    executed_by_system BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data profiling table
CREATE TABLE data_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    profile_name VARCHAR(255) NOT NULL,
    table_name VARCHAR(255) NOT NULL,
    column_name VARCHAR(255),
    profile_type VARCHAR(100) NOT NULL, -- 'summary', 'column', 'statistical', 'pattern'
    profile_data JSONB NOT NULL DEFAULT '{}'::jsonb, -- Profile results
    statistics JSONB DEFAULT '{}'::jsonb, -- Statistical measures
    patterns JSONB DEFAULT '{}'::jsonb, -- Detected patterns
    anomalies JSONB DEFAULT '{}'::jsonb, -- Detected anomalies
    completeness_stats JSONB DEFAULT '{}'::jsonb,
    uniqueness_stats JSONB DEFAULT '{}'::jsonb,
    format_stats JSONB DEFAULT '{}'::jsonb,
    run_id VARCHAR(255),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- ANOMALY DETECTION SYSTEM
-- ================================================

-- Create anomaly detection models table
CREATE TABLE anomaly_detection_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'statistical', 'ml_based', 'rule_based'
    algorithm VARCHAR(100) NOT NULL, -- 'z_score', 'isolation_forest', 'lstm_autoencoder', 'one_class_svm'
    configuration JSONB NOT NULL DEFAULT '{}'::jsonb, -- Model parameters
    training_data_config JSONB DEFAULT '{}'::jsonb, -- Data source and parameters for training
    model_parameters JSONB DEFAULT '{}'::jsonb, -- Trained model parameters
    performance_metrics JSONB DEFAULT '{}'::jsonb, -- Model performance on validation data
    is_trained BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    training_status VARCHAR(50) DEFAULT 'untrained',
    last_trained_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create anomaly detection results table
CREATE TABLE anomaly_detection_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES anomaly_detection_models(id) ON DELETE CASCADE,
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    detection_type VARCHAR(100) NOT NULL, -- 'data_quality', 'distribution_shift', 'pattern_change'
    severity VARCHAR(50) DEFAULT 'medium', -- 'critical', 'high', 'medium', 'low'
    anomaly_score DECIMAL(10, 6), -- Confidence score (0-1)
    anomaly_details JSONB NOT NULL DEFAULT '{}'::jsonb, -- What was detected as anomalous
    affected_columns JSONB DEFAULT '[]'::jsonb,
    affected_records INTEGER,
    baseline_stats JSONB DEFAULT '{}'::jsonb, -- Expected/baseline statistics
    actual_stats JSONB DEFAULT '{}'::jsonb, -- Actual statistics
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_confirmed BOOLEAN DEFAULT null, -- null = unconfirmed, true/false
    confirmed_by UUID REFERENCES users(id),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    resolved BOOLEAN DEFAULT false,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- DATA LINEAGE TRACKING
-- ================================================

-- Create data lineage nodes table
CREATE TABLE data_lineage_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    node_type VARCHAR(100) NOT NULL, -- 'source', 'transformation', 'aggregation', 'output'
    name VARCHAR(255) NOT NULL,
    description TEXT,
    node_config JSONB DEFAULT '{}'::jsonb, -- Node configuration
    owner_id UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data lineage edges table (relationships between nodes)
CREATE TABLE data_lineage_edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_node_id UUID REFERENCES data_lineage_nodes(id) ON DELETE CASCADE,
    target_node_id UUID REFERENCES data_lineage_nodes(id) ON DELETE CASCADE,
    relationship_type VARCHAR(100) NOT NULL, -- 'uses', 'produces', 'derived_from'
    transformation_config JSONB DEFAULT '{}'::jsonb, -- How data is transformed
    conditions JSONB DEFAULT '{}'::jsonb, -- Conditions for the relationship
    impact_analysis JSONB DEFAULT '{}'::jsonb, -- Impact if this edge fails
    confidence DECIMAL(5, 4) DEFAULT 1.0, -- Confidence in this lineage
    last_validated_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(source_node_id, target_node_id, relationship_type)
);

-- Create impact analysis table
CREATE TABLE data_lineage_impact_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    affected_node_id UUID REFERENCES data_lineage_nodes(id) ON DELETE CASCADE,
    impact_type VARCHAR(100) NOT NULL, -- 'quality_degradation', 'data_loss', 'schema_change'
    severity VARCHAR(50) DEFAULT 'medium',
    impacted_nodes JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of node IDs that would be affected
    impact_details JSONB DEFAULT '{}'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    risk_score DECIMAL(5, 4),
    analysis_performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    analyst_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- DATA QUALITY SCORING AND TRENDING
-- ================================================

-- Create data quality scores table
CREATE TABLE data_quality_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    table_name VARCHAR(255) NOT NULL,
    score_type VARCHAR(100) NOT NULL, -- 'overall', 'completeness', 'accuracy', 'consistency', 'timeliness'
    score_value DECIMAL(5, 4) NOT NULL, -- Score from 0 to 1
    total_issues INTEGER DEFAULT 0,
    critical_issues INTEGER DEFAULT 0,
    high_issues INTEGER DEFAULT 0,
    medium_issues INTEGER DEFAULT 0,
    low_issues INTEGER DEFAULT 0,
    calculation_details JSONB DEFAULT '{}'::jsonb,
    score_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(source_id, table_name, score_type, score_date)
);

-- Create quality trends table
CREATE TABLE data_quality_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL, -- 'overall_score', 'anomaly_count', 'rule_failures'
    metric_values JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of values over time
    time_periods JSONB NOT NULL DEFAULT '[]'::jsonb, -- Corresponding time periods
    trend_direction VARCHAR(50), -- 'improving', 'declining', 'stable'
    trend_strength DECIMAL(5, 4), -- R-squared or correlation coefficient
    analysis_period VARCHAR(100), -- 'daily', 'weekly', 'monthly'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- ALERTS AND NOTIFICATIONS
-- ================================================

-- Create alerts table
CREATE TABLE data_quality_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_type VARCHAR(100) NOT NULL, -- 'rule_failure', 'anomaly_detected', 'quality_threshold_breach'
    severity VARCHAR(50) NOT NULL, -- 'critical', 'high', 'medium', 'low'
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    rule_id UUID REFERENCES data_quality_rules(id) ON DELETE SET NULL,
    anomaly_id UUID REFERENCES anomaly_detection_results(id) ON DELETE SET NULL,
    alert_data JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'acknowledged', 'resolved', 'dismissed'
    assigned_to UUID REFERENCES users(id),
    acknowledged_by UUID REFERENCES users(id),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notification channels table
CREATE TABLE notification_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'email', 'slack', 'webhook', 'sms'
    configuration JSONB NOT NULL DEFAULT '{}'::jsonb, -- Channel-specific config
    is_active BOOLEAN DEFAULT true,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notification subscriptions table
CREATE TABLE notification_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID REFERENCES notification_channels(id) ON DELETE CASCADE,
    alert_type VARCHAR(100) NOT NULL,
    severity_filter JSONB DEFAULT '[]'::jsonb, -- Array of severities to include
    source_filter JSONB DEFAULT '[]'::jsonb, -- Array of source IDs
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- DATA CLEANSING AND REPAIR
-- ================================================

-- Create cleansing rules table
CREATE TABLE data_cleansing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    rule_type VARCHAR(100) NOT NULL, -- 'standardization', 'normalization', 'deduplication', 'format_correction'
    target_table VARCHAR(255) NOT NULL,
    target_column VARCHAR(255),
    cleansing_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    auto_execute BOOLEAN DEFAULT false,
    requires_approval BOOLEAN DEFAULT true,
    test_results JSONB DEFAULT '{}'::jsonb,
    execution_count INTEGER DEFAULT 0,
    last_executed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cleansing execution log table
CREATE TABLE data_cleansing_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_id UUID REFERENCES data_cleansing_rules(id) ON DELETE CASCADE,
    execution_type VARCHAR(100) NOT NULL, -- 'dry_run', 'execution', 'rollback'
    status VARCHAR(50) NOT NULL, -- 'pending', 'running', 'completed', 'failed', 'cancelled'
    records_processed INTEGER DEFAULT 0,
    records_cleaned INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    changes_made JSONB DEFAULT '[]'::jsonb,
    execution_details JSONB DEFAULT '{}'::jsonb,
    rollback_data JSONB DEFAULT '{}'::jsonb,
    executed_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cleansing suggestions table
CREATE TABLE data_cleansing_suggestions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    table_name VARCHAR(255) NOT NULL,
    column_name VARCHAR(255),
    issue_type VARCHAR(100) NOT NULL, -- 'missing_values', 'inconsistent_format', 'duplicate_records'
    issue_description TEXT NOT NULL,
    suggestion_data JSONB DEFAULT '{}'::jsonb,
    confidence_score DECIMAL(5, 4), -- Confidence in the suggestion
    impact_analysis JSONB DEFAULT '{}'::jsonb,
    estimated_effort VARCHAR(50), -- 'low', 'medium', 'high'
    manual_review_required BOOLEAN DEFAULT false,
    suggested_rule_id UUID REFERENCES data_cleansing_rules(id),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'implemented'
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Data sources indexes
CREATE INDEX idx_data_sources_team_id ON data_sources(team_id);
CREATE INDEX idx_data_sources_owner_id ON data_sources(owner_id);
CREATE INDEX idx_data_sources_active ON data_sources(is_active);
CREATE INDEX idx_data_sources_connection_status ON data_sources(connection_status);

-- Data quality rules indexes
CREATE INDEX idx_data_quality_rules_team_id ON data_quality_rules(team_id);
CREATE INDEX idx_data_quality_rules_enabled ON data_quality_rules(enabled);
CREATE INDEX idx_data_quality_rules_type ON data_quality_rules(rule_type);
CREATE INDEX idx_data_quality_rules_severity ON data_quality_rules(severity);
CREATE INDEX idx_data_quality_rules_last_run ON data_quality_rules(last_run_at);

-- Validation results indexes
CREATE INDEX idx_validation_results_rule_id ON validation_results(rule_id);
CREATE INDEX idx_validation_results_run_id ON validation_results(run_id);
CREATE INDEX idx_validation_results_status ON validation_results(status);
CREATE INDEX idx_validation_results_created_at ON validation_results(created_at);
CREATE INDEX idx_validation_results_executed_by ON validation_results(executed_by);

-- Data profiles indexes
CREATE INDEX idx_data_profiles_source_id ON data_profiles(source_id);
CREATE INDEX idx_data_profiles_table ON data_profiles(table_name);
CREATE INDEX idx_data_profiles_column ON data_profiles(column_name);
CREATE INDEX idx_data_profiles_type ON data_profiles(profile_type);
CREATE INDEX idx_data_profiles_run_id ON data_profiles(run_id);

-- Anomaly detection models indexes
CREATE INDEX idx_anomaly_detection_models_team_id ON anomaly_detection_models(team_id);
CREATE INDEX idx_anomaly_detection_models_type ON anomaly_detection_models(type);
CREATE INDEX idx_anomaly_detection_models_active ON anomaly_detection_models(is_active);
CREATE INDEX idx_anomaly_detection_models_trained ON anomaly_detection_models(is_trained);

-- Anomaly detection results indexes
CREATE INDEX idx_anomaly_detection_results_model_id ON anomaly_detection_results(model_id);
CREATE INDEX idx_anomaly_detection_results_source_id ON anomaly_detection_results(source_id);
CREATE INDEX idx_anomaly_detection_results_type ON anomaly_detection_results(detection_type);
CREATE INDEX idx_anomaly_detection_results_severity ON anomaly_detection_results(severity);
CREATE INDEX idx_anomaly_detection_results_detected_at ON anomaly_detection_results(detected_at);
CREATE INDEX idx_anomaly_detection_results_confirmed ON anomaly_detection_results(is_confirmed);
CREATE INDEX idx_anomaly_detection_results_resolved ON anomaly_detection_results(resolved);

-- Data lineage indexes
CREATE INDEX idx_data_lineage_nodes_type ON data_lineage_nodes(node_type);
CREATE INDEX idx_data_lineage_nodes_team_id ON data_lineage_nodes(team_id);
CREATE INDEX idx_data_lineage_edges_source ON data_lineage_edges(source_node_id);
CREATE INDEX idx_data_lineage_edges_target ON data_lineage_edges(target_node_id);
CREATE INDEX idx_data_lineage_impact_analysis_node ON data_lineage_impact_analysis(affected_node_id);

-- Quality scores indexes
CREATE INDEX idx_data_quality_scores_source_id ON data_quality_scores(source_id);
CREATE INDEX idx_data_quality_scores_table ON data_quality_scores(table_name);
CREATE INDEX idx_data_quality_scores_type ON data_quality_scores(score_type);
CREATE INDEX idx_data_quality_scores_date ON data_quality_scores(score_date);

-- Quality trends indexes
CREATE INDEX idx_data_quality_trends_source_id ON data_quality_trends(source_id);
CREATE INDEX idx_data_quality_trends_metric ON data_quality_trends(metric_type);
CREATE INDEX idx_data_quality_trends_period ON data_quality_trends(analysis_period);

-- Alerts indexes
CREATE INDEX idx_data_quality_alerts_type ON data_quality_alerts(alert_type);
CREATE INDEX idx_data_quality_alerts_severity ON data_quality_alerts(severity);
CREATE INDEX idx_data_quality_alerts_status ON data_quality_alerts(status);
CREATE INDEX idx_data_quality_alerts_source_id ON data_quality_alerts(source_id);
CREATE INDEX idx_data_quality_alerts_assigned_to ON data_quality_alerts(assigned_to);
CREATE INDEX idx_data_quality_alerts_created_at ON data_quality_alerts(created_at);

-- Notification indexes
CREATE INDEX idx_notification_channels_team_id ON notification_channels(team_id);
CREATE INDEX idx_notification_channels_active ON notification_channels(is_active);
CREATE INDEX idx_notification_subscriptions_channel ON notification_subscriptions(channel_id);
CREATE INDEX idx_notification_subscriptions_team ON notification_subscriptions(team_id);
CREATE INDEX idx_notification_subscriptions_user ON notification_subscriptions(user_id);

-- Cleansing rules indexes
CREATE INDEX idx_data_cleansing_rules_team_id ON data_cleansing_rules(team_id);
CREATE INDEX idx_data_cleansing_rules_table ON data_cleansing_rules(target_table);
CREATE INDEX idx_data_cleansing_rules_type ON data_cleansing_rules(rule_type);
CREATE INDEX idx_data_cleansing_rules_auto ON data_cleansing_rules(auto_execute);

-- Cleansing executions indexes
CREATE INDEX idx_data_cleansing_executions_rule_id ON data_cleansing_executions(rule_id);
CREATE INDEX idx_data_cleansing_executions_status ON data_cleansing_executions(status);
CREATE INDEX idx_data_cleansing_executions_executed_by ON data_cleansing_executions(executed_by);

-- Cleansing suggestions indexes
CREATE INDEX idx_data_cleansing_suggestions_source_id ON data_cleansing_suggestions(source_id);
CREATE INDEX idx_data_cleansing_suggestions_table ON data_cleansing_suggestions(table_name);
CREATE INDEX idx_data_cleansing_suggestions_column ON data_cleansing_suggestions(column_name);
CREATE INDEX idx_data_cleansing_suggestions_type ON data_cleansing_suggestions(issue_type);
CREATE INDEX idx_data_cleansing_suggestions_status ON data_cleansing_suggestions(status);

-- ================================================
-- TRIGGERS FOR UPDATED_AT
-- ================================================

CREATE TRIGGER update_data_sources_updated_at 
    BEFORE UPDATE ON data_sources 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_quality_rules_updated_at 
    BEFORE UPDATE ON data_quality_rules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_anomaly_detection_models_updated_at 
    BEFORE UPDATE ON anomaly_detection_models 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_lineage_nodes_updated_at 
    BEFORE UPDATE ON data_lineage_nodes 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_quality_alerts_updated_at 
    BEFORE UPDATE ON data_quality_alerts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_channels_updated_at 
    BEFORE UPDATE ON notification_channels 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_cleansing_rules_updated_at 
    BEFORE UPDATE ON data_cleansing_rules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- VIEWS FOR REPORTING
-- ================================================

-- View for overall data quality dashboard
CREATE VIEW data_quality_dashboard AS
SELECT 
    ds.name as source_name,
    ds.id as source_id,
    COUNT(DISTINCT dqr.id) as total_rules,
    COUNT(DISTINCT CASE WHEN dqr.enabled = true THEN dqr.id END) as enabled_rules,
    COALESCE(SUM(CASE WHEN vr.status = 'failed' THEN 1 ELSE 0 END), 0) as total_failures,
    COALESCE(AVG(CASE WHEN vr.pass_rate IS NOT NULL THEN vr.pass_rate * 100 ELSE NULL END), 0) as avg_pass_rate,
    COALESCE(COUNT(DISTINCT CASE WHEN adr.is_confirmed = true THEN adr.id END), 0) as confirmed_anomalies,
    COALESCE(AVG(CASE WHEN dqs.score_value IS NOT NULL THEN dqs.score_value * 100 ELSE NULL END), 0) as avg_quality_score,
    dqs.score_date
FROM data_sources ds
LEFT JOIN data_quality_rules dqr ON dqr.team_id = ds.team_id
LEFT JOIN validation_results vr ON vr.rule_id = dqr.id 
    AND vr.created_at >= CURRENT_DATE - INTERVAL '30 days'
LEFT JOIN anomaly_detection_results adr ON adr.source_id = ds.id 
    AND adr.detected_at >= CURRENT_DATE - INTERVAL '30 days'
LEFT JOIN data_quality_scores dqs ON dqs.source_id = ds.id 
    AND dqs.score_date >= CURRENT_DATE - INTERVAL '30 days'
WHERE ds.is_active = true
GROUP BY ds.id, ds.name, dqs.score_date;

-- View for rule performance summary
CREATE VIEW data_quality_rule_performance AS
SELECT 
    dqr.id,
    dqr.name,
    dqr.rule_type,
    dqr.severity,
    dqr.target_table,
    dqr.target_column,
    COUNT(vr.id) as total_executions,
    COUNT(CASE WHEN vr.status = 'passed' THEN 1 END) as passed_executions,
    COUNT(CASE WHEN vr.status = 'failed' THEN 1 END) as failed_executions,
    COUNT(CASE WHEN vr.status = 'error' THEN 1 END) as error_executions,
    COALESCE(AVG(CASE WHEN vr.pass_rate IS NOT NULL THEN vr.pass_rate * 100 ELSE NULL END), 0) as avg_pass_rate,
    COALESCE(AVG(CASE WHEN vr.execution_end_time IS NOT NULL AND vr.execution_start_time IS NOT NULL 
                      THEN EXTRACT(EPOCH FROM (vr.execution_end_time - vr.execution_start_time)) ELSE NULL END), 0) as avg_execution_time_seconds,
    MAX(vr.created_at) as last_execution_date,
    MAX(CASE WHEN vr.status = 'failed' THEN vr.created_at END) as last_failure_date
FROM data_quality_rules dqr
LEFT JOIN validation_results vr ON vr.rule_id = dqr.id
WHERE dqr.enabled = true
GROUP BY dqr.id, dqr.name, dqr.rule_type, dqr.severity, dqr.target_table, dqr.target_column;

-- View for anomaly trends
CREATE VIEW data_quality_anomaly_trends AS
SELECT 
    adr.source_id,
    ds.name as source_name,
    DATE_TRUNC('day', adr.detected_at) as detection_date,
    COUNT(*) as daily_anomalies,
    COUNT(CASE WHEN adr.severity = 'critical' THEN 1 END) as critical_count,
    COUNT(CASE WHEN adr.severity = 'high' THEN 1 END) as high_count,
    COUNT(CASE WHEN adr.severity = 'medium' THEN 1 END) as medium_count,
    COUNT(CASE WHEN adr.severity = 'low' THEN 1 END) as low_count,
    COUNT(CASE WHEN adr.is_confirmed = true THEN 1 END) as confirmed_count,
    COUNT(CASE WHEN adr.resolved = true THEN 1 END) as resolved_count,
    COALESCE(AVG(adr.anomaly_score), 0) as avg_anomaly_score
FROM anomaly_detection_results adr
JOIN data_sources ds ON ds.id = adr.source_id
WHERE adr.detected_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY adr.source_id, ds.name, DATE_TRUNC('day', adr.detected_at)
ORDER BY detection_date DESC;

-- ================================================
-- FUNCTIONS FOR QUALITY CALCULATIONS
-- ================================================

-- Function to calculate overall quality score
CREATE OR REPLACE FUNCTION calculate_overall_quality_score(
    p_source_id UUID,
    p_table_name VARCHAR(255)
) RETURNS DECIMAL(5,4) AS $$
DECLARE
    completeness_score DECIMAL(5,4) := 0;
    accuracy_score DECIMAL(5,4) := 0;
    consistency_score DECIMAL(5,4) := 0;
    timeliness_score DECIMAL(5,4) := 0;
    overall_score DECIMAL(5,4) := 0;
BEGIN
    -- Calculate completeness score (weight: 30%)
    SELECT COALESCE(AVG(score_value), 0) INTO completeness_score
    FROM data_quality_scores 
    WHERE source_id = p_source_id 
      AND table_name = p_table_name 
      AND score_type = 'completeness'
      AND score_date = CURRENT_DATE;
    
    -- Calculate accuracy score (weight: 40%)
    SELECT COALESCE(AVG(score_value), 0) INTO accuracy_score
    FROM data_quality_scores 
    WHERE source_id = p_source_id 
      AND table_name = p_table_name 
      AND score_type = 'accuracy'
      AND score_date = CURRENT_DATE;
    
    -- Calculate consistency score (weight: 20%)
    SELECT COALESCE(AVG(score_value), 0) INTO consistency_score
    FROM data_quality_scores 
    WHERE source_id = p_source_id 
      AND table_name = p_table_name 
      AND score_type = 'consistency'
      AND score_date = CURRENT_DATE;
    
    -- Calculate timeliness score (weight: 10%)
    SELECT COALESCE(AVG(score_value), 0) INTO timeliness_score
    FROM data_quality_scores 
    WHERE source_id = p_source_id 
      AND table_name = p_table_name 
      AND score_type = 'timeliness'
      AND score_date = CURRENT_DATE;
    
    -- Weighted average
    overall_score := (completeness_score * 0.3 + 
                     accuracy_score * 0.4 + 
                     consistency_score * 0.2 + 
                     timeliness_score * 0.1);
    
    RETURN LEAST(overall_score, 1.0); -- Cap at 1.0
END;
$$ LANGUAGE plpgsql;

-- Function to generate quality score for a table
CREATE OR REPLACE FUNCTION update_quality_scores_for_table(
    p_source_id UUID,
    p_table_name VARCHAR(255)
) RETURNS VOID AS $$
DECLARE
    overall_score DECIMAL(5,4);
    completeness_score DECIMAL(5,4);
    accuracy_score DECIMAL(5,4);
    consistency_score DECIMAL(5,4);
    timeliness_score DECIMAL(5,4);
BEGIN
    -- Calculate overall score
    overall_score := calculate_overall_quality_score(p_source_id, p_table_name);
    
    -- Calculate individual scores based on recent validation results
    -- Completeness: based on null/missing value checks
    SELECT COALESCE(1.0 - AVG(error_rate), 1.0) INTO completeness_score
    FROM validation_results vr
    JOIN data_quality_rules dqr ON vr.rule_id = dqr.id
    WHERE dqr.target_table = p_table_name
      AND dqr.rule_type = 'completeness'
      AND vr.created_at >= CURRENT_DATE - INTERVAL '24 hours';
    
    -- Accuracy: based on format and range validations
    SELECT COALESCE(AVG(pass_rate), 1.0) INTO accuracy_score
    FROM validation_results vr
    JOIN data_quality_rules dqr ON vr.rule_id = dqr.id
    WHERE dqr.target_table = p_table_name
      AND dqr.rule_type IN ('format', 'range', 'accuracy')
      AND vr.created_at >= CURRENT_DATE - INTERVAL '24 hours';
    
    -- Consistency: based on uniqueness and format checks
    SELECT COALESCE(AVG(pass_rate), 1.0) INTO consistency_score
    FROM validation_results vr
    JOIN data_quality_rules dqr ON vr.rule_id = dqr.id
    WHERE dqr.target_table = p_table_name
      AND dqr.rule_type IN ('uniqueness', 'consistency')
      AND vr.created_at >= CURRENT_DATE - INTERVAL '24 hours';
    
    -- Timeliness: based on staleness and freshness checks
    SELECT COALESCE(AVG(pass_rate), 1.0) INTO timeliness_score
    FROM validation_results vr
    JOIN data_quality_rules dqr ON vr.rule_id = dqr.id
    WHERE dqr.target_table = p_table_name
      AND dqr.rule_type = 'timeliness'
      AND vr.created_at >= CURRENT_DATE - INTERVAL '24 hours';
    
    -- Insert or update quality scores
    INSERT INTO data_quality_scores (source_id, table_name, score_type, score_value)
    VALUES 
    (p_source_id, p_table_name, 'overall', overall_score),
    (p_source_id, p_table_name, 'completeness', COALESCE(completeness_score, 1.0)),
    (p_source_id, p_table_name, 'accuracy', COALESCE(accuracy_score, 1.0)),
    (p_source_id, p_table_name, 'consistency', COALESCE(consistency_score, 1.0)),
    (p_source_id, p_table_name, 'timeliness', COALESCE(timeliness_score, 1.0))
    ON CONFLICT (source_id, table_name, score_type, score_date) 
    DO UPDATE SET 
        score_value = EXCLUDED.score_value,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

COMMIT;