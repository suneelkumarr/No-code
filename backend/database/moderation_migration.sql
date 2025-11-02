-- ================================================
-- QUALITY ASSURANCE AND CONTENT MODERATION SYSTEM
-- ================================================
-- Comprehensive content moderation with automated scanning, manual review workflows,
-- quality scoring, compliance checking, and fraud detection

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- CONTENT AND MODERATION CORE TABLES
-- ================================================

-- Create content types table to define different content types
CREATE TABLE content_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    moderation_required BOOLEAN DEFAULT true,
    auto_approval_threshold DECIMAL(5,4) DEFAULT 0.95, -- Quality score threshold for auto-approval
    max_file_size_mb INTEGER DEFAULT 50,
    allowed_file_types JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create content items table
CREATE TABLE content_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500),
    content_type_id UUID REFERENCES content_types(id) ON DELETE SET NULL,
    content_body TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'flagged', 'under_review', 'escalated'
    quality_score DECIMAL(5,4) DEFAULT 0, -- Overall quality score (0-1)
    moderation_priority VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    tags JSONB DEFAULT '[]'::jsonb,
    language VARCHAR(10) DEFAULT 'en',
    file_path VARCHAR(1000), -- For file uploads
    file_hash VARCHAR(255), -- For duplicate detection
    version INTEGER DEFAULT 1,
    parent_id UUID REFERENCES content_items(id) ON DELETE CASCADE, -- For versioning
    published_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    archived BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create content versions table for tracking changes
CREATE TABLE content_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    title VARCHAR(500),
    content_body TEXT,
    quality_score DECIMAL(5,4),
    moderation_status VARCHAR(50),
    change_description TEXT,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(content_id, version_number)
);

-- ================================================
-- AUTOMATED CONTENT SCANNING
-- ================================================

-- Create content scanning rules table
CREATE TABLE content_scanning_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    rule_type VARCHAR(100) NOT NULL, -- 'profanity', 'spam', 'harassment', 'hate_speech', 'violence', 'adult_content', 'misinformation'
    content_type_filter JSONB DEFAULT '[]'::jsonb, -- Apply only to specific content types
    severity_mapping JSONB DEFAULT '{}'::jsonb, -- Map detection confidence to severity
    action_config JSONB NOT NULL DEFAULT '{}'::jsonb, -- Actions to take when triggered
    confidence_threshold DECIMAL(5,4) DEFAULT 0.7,
    enabled BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    last_run_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create content scan results table
CREATE TABLE content_scan_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    rule_id UUID REFERENCES content_scanning_rules(id) ON DELETE CASCADE,
    scan_type VARCHAR(100) NOT NULL, -- 'automated', 'manual', 'batch'
    confidence_score DECIMAL(5,4) NOT NULL,
    detected_issues JSONB DEFAULT '[]'::jsonb,
    issue_count INTEGER DEFAULT 0,
    severity VARCHAR(50) DEFAULT 'none', -- 'critical', 'high', 'medium', 'low', 'none'
    flagged_content JSONB DEFAULT '{}'::jsonb, -- Specific flagged content
    auto_action_taken VARCHAR(100), -- 'approved', 'flagged', 'rejected', 'escalated'
    scan_engine VARCHAR(100), -- 'builtin', 'custom', 'external_api'
    scan_metadata JSONB DEFAULT '{}'::jsonb,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create content analysis table for deeper analysis
CREATE TABLE content_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    analysis_type VARCHAR(100) NOT NULL, -- 'sentiment', 'readability', 'toxicity', 'bias', 'fact_check'
    analysis_result JSONB NOT NULL DEFAULT '{}'::jsonb,
    confidence_score DECIMAL(5,4),
    processing_time_ms INTEGER,
    model_version VARCHAR(100),
    analysis_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- MANUAL REVIEW WORKFLOW
-- ================================================

-- Create moderators table
CREATE TABLE moderators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    role VARCHAR(100) DEFAULT 'reviewer', -- 'admin', 'senior_reviewer', 'reviewer', 'intern'
    specializations JSONB DEFAULT '[]'::jsonb, -- Content types or rule types they specialize in
    is_active BOOLEAN DEFAULT true,
    max_daily_reviews INTEGER DEFAULT 100,
    current_daily_reviews INTEGER DEFAULT 0,
    performance_metrics JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create moderation queue table
CREATE TABLE moderation_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    queue_type VARCHAR(100) NOT NULL, -- 'manual_review', 'escalation', 'appeal', 'batch_review'
    priority VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    assigned_to UUID REFERENCES moderators(id) ON DELETE SET NULL,
    assigned_at TIMESTAMP WITH TIME ZONE,
    due_at TIMESTAMP WITH TIME ZONE,
    estimated_duration_minutes INTEGER DEFAULT 15,
    queue_metadata JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'in_progress', 'completed', 'overdue', 'cancelled'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create moderation decisions table
CREATE TABLE moderation_decisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    queue_id UUID REFERENCES moderation_queue(id) ON DELETE CASCADE,
    moderator_id UUID REFERENCES moderators(id) ON DELETE SET NULL,
    decision VARCHAR(100) NOT NULL, -- 'approve', 'reject', 'flag', 'escalate', 'request_changes', 'suspend'
    decision_reason TEXT,
    confidence_score DECIMAL(5,4),
    decision_metadata JSONB DEFAULT '{}'::jsonb,
    review_time_seconds INTEGER,
    quality_of_review_score DECIMAL(5,4), -- Peer review score of this decision
    appealed BOOLEAN DEFAULT false,
    appeal_decision_id UUID REFERENCES moderation_decisions(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create review comments and notes
CREATE TABLE moderation_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    decision_id UUID REFERENCES moderation_decisions(id) ON DELETE CASCADE,
    moderator_id UUID REFERENCES moderators(id) ON DELETE SET NULL,
    comment_type VARCHAR(100) DEFAULT 'note', -- 'note', 'internal_comment', 'feedback_to_author', 'escalation_note'
    comment_text TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT true,
    parent_comment_id UUID REFERENCES moderation_comments(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- QUALITY SCORING SYSTEM
-- ================================================

-- Create quality metrics table
CREATE TABLE quality_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL, -- 'readability', 'engagement', 'completeness', 'accuracy', 'originality'
    metric_value DECIMAL(10,6) NOT NULL,
    max_value DECIMAL(10,6) DEFAULT 1.0,
    weight DECIMAL(5,4) DEFAULT 1.0,
    calculation_method VARCHAR(100), -- 'automated', 'user_rating', 'system_calculation'
    calculation_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quality ratings table (user and peer ratings)
CREATE TABLE quality_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    rated_by UUID REFERENCES users(id) ON DELETE CASCADE,
    rating_type VARCHAR(100) NOT NULL, -- 'user_rating', 'peer_review', 'expert_review'
    overall_score DECIMAL(5,4),
    sub_scores JSONB DEFAULT '{}'::jsonb, -- Individual scores for different aspects
    review_text TEXT,
    is_anonymous BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(content_id, rated_by, rating_type)
);

-- Create quality score history for tracking changes
CREATE TABLE quality_score_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    previous_score DECIMAL(5,4),
    new_score DECIMAL(5,4),
    score_change DECIMAL(5,4),
    change_reason VARCHAR(255),
    change_type VARCHAR(100), -- 'manual_update', 'automated_recalculation', 'user_feedback'
    changed_by UUID REFERENCES users(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- FRAUD DETECTION AND SUSPICIOUS ACTIVITY
-- ================================================

-- Create suspicious activity patterns
CREATE TABLE suspicious_patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    pattern_type VARCHAR(100) NOT NULL, -- 'rapid_submission', 'duplicate_content', 'bot_activity', 'coordinated_behavior'
    detection_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    confidence_threshold DECIMAL(5,4) DEFAULT 0.8,
    action_config JSONB DEFAULT '{}'::jsonb,
    enabled BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create flagged activities table
CREATE TABLE flagged_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    pattern_id UUID REFERENCES suspicious_patterns(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL, -- 'content_submission', 'rating', 'review', 'account_action'
    activity_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    confidence_score DECIMAL(5,4) NOT NULL,
    risk_level VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'investigating', 'confirmed', 'dismissed', 'resolved'
    investigator_id UUID REFERENCES users(id),
    investigation_notes TEXT,
    investigation_started_at TIMESTAMP WITH TIME ZONE,
    investigation_completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create fraud risk scores table
CREATE TABLE fraud_risk_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    entity_type VARCHAR(100) NOT NULL, -- 'user', 'content', 'account'
    entity_id UUID, -- Can reference different tables
    risk_score DECIMAL(5,4) NOT NULL,
    risk_factors JSONB DEFAULT '[]'::jsonb,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    calculated_by VARCHAR(100) DEFAULT 'system',
    calculation_metadata JSONB DEFAULT '{}'::jsonb,
    UNIQUE(entity_type, entity_id, user_id)
);

-- ================================================
-- USER REPORTING AND FEEDBACK SYSTEM
-- ================================================

-- Create user reports table
CREATE TABLE user_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
    reported_content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    report_type VARCHAR(100) NOT NULL, -- 'inappropriate_content', 'spam', 'harassment', 'copyright', 'other'
    severity VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'urgent'
    description TEXT NOT NULL,
    evidence JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'under_review', 'resolved', 'dismissed', 'escalated'
    assigned_to UUID REFERENCES moderators(id) ON DELETE SET NULL,
    resolution_notes TEXT,
    resolution_type VARCHAR(100), -- 'content_removed', 'user_suspended', 'warning_issued', 'no_action'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create feedback for moderation decisions
CREATE TABLE moderation_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    decision_id UUID REFERENCES moderation_decisions(id) ON DELETE CASCADE,
    feedback_provider_id UUID REFERENCES users(id) ON DELETE SET NULL,
    feedback_type VARCHAR(100) NOT NULL, -- 'author_feedback', 'user_appeal', 'quality_feedback'
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    feedback_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- COMPLIANCE AND POLICY VIOLATIONS
-- ================================================

-- Create compliance policies table
CREATE TABLE compliance_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    policy_type VARCHAR(100) NOT NULL, -- 'legal', 'terms_of_service', 'community_guidelines', 'industry_standard'
    jurisdiction VARCHAR(100), -- 'global', 'US', 'EU', etc.
    violation_categories JSONB DEFAULT '[]'::jsonb,
    penalty_structure JSONB DEFAULT '{}'::jsonb,
    auto_enforcement BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create policy violations table
CREATE TABLE policy_violations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    policy_id UUID REFERENCES compliance_policies(id) ON DELETE CASCADE,
    violation_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) DEFAULT 'medium',
    violation_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    detection_method VARCHAR(100), -- 'automated', 'manual_report', 'audit'
    penalty_applied JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'contested', 'resolved', 'dismissed'
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create compliance reports table
CREATE TABLE compliance_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_name VARCHAR(255) NOT NULL,
    report_type VARCHAR(100) NOT NULL, -- 'violations_summary', 'policy_effectiveness', 'audit_report'
    report_period_start DATE NOT NULL,
    report_period_end DATE NOT NULL,
    generated_by UUID REFERENCES users(id),
    report_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    summary_stats JSONB DEFAULT '{}'::jsonb,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- AUTOMATED TESTING AND VALIDATION
-- ================================================

-- Create test suites for moderation components
CREATE TABLE moderation_test_suites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    test_type VARCHAR(100) NOT NULL, -- 'unit', 'integration', 'e2e', 'performance'
    target_component VARCHAR(100), -- 'scanning_rules', 'quality_scorer', 'fraud_detection'
    test_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    enabled BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create test execution results
CREATE TABLE moderation_test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_suite_id UUID REFERENCES moderation_test_suites(id) ON DELETE CASCADE,
    execution_id VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'running', 'passed', 'failed', 'error'
    test_cases_total INTEGER DEFAULT 0,
    test_cases_passed INTEGER DEFAULT 0,
    test_cases_failed INTEGER DEFAULT 0,
    execution_time_ms INTEGER,
    error_details JSONB DEFAULT '[]'::jsonb,
    performance_metrics JSONB DEFAULT '{}'::jsonb,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- WORKFLOW AUTOMATION AND ESCALATION
-- ================================================

-- Create workflow templates
CREATE TABLE moderation_workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    trigger_conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
    workflow_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
    escalation_rules JSONB DEFAULT '{}'::jsonb,
    auto_execution BOOLEAN DEFAULT false,
    enabled BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workflow executions table
CREATE TABLE workflow_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID REFERENCES moderation_workflows(id) ON DELETE CASCADE,
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    trigger_data JSONB DEFAULT '{}'::jsonb,
    execution_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed', 'cancelled'
    current_step INTEGER DEFAULT 0,
    execution_log JSONB DEFAULT '[]'::jsonb,
    completed_steps INTEGER DEFAULT 0,
    total_steps INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- NOTIFICATIONS AND ALERTS
-- ================================================

-- Create notification templates for moderation
CREATE TABLE moderation_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    notification_type VARCHAR(100) NOT NULL, -- 'content_approved', 'content_rejected', 'escalation', 'policy_violation'
    channel VARCHAR(100) NOT NULL, -- 'email', 'in_app', 'webhook', 'sms'
    template_content TEXT NOT NULL,
    variables JSONB DEFAULT '[]'::jsonb,
    enabled BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notification queue
CREATE TABLE notification_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notification_id UUID REFERENCES moderation_notifications(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
    recipient_type VARCHAR(100) DEFAULT 'user', -- 'user', 'moderator', 'admin'
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    template_data JSONB DEFAULT '{}'::jsonb,
    priority VARCHAR(50) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'sent', 'failed', 'cancelled'
    sent_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- ANALYTICS AND REPORTING
-- ================================================

-- Create moderation metrics table
CREATE TABLE moderation_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_date DATE DEFAULT CURRENT_DATE,
    metric_type VARCHAR(100) NOT NULL, -- 'daily_reviews', 'approval_rate', 'avg_review_time', 'quality_score'
    metric_value DECIMAL(10,6) NOT NULL,
    dimensions JSONB DEFAULT '{}'::jsonb, -- Additional dimensions like content type, moderator, etc.
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(metric_date, metric_type, team_id)
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Content items indexes
CREATE INDEX idx_content_items_content_type ON content_items(content_type_id);
CREATE INDEX idx_content_items_author ON content_items(author_id);
CREATE INDEX idx_content_items_team ON content_items(team_id);
CREATE INDEX idx_content_items_status ON content_items(status);
CREATE INDEX idx_content_items_priority ON content_items(moderation_priority);
CREATE INDEX idx_content_items_created ON content_items(created_at);
CREATE INDEX idx_content_items_file_hash ON content_items(file_hash);

-- Content scan results indexes
CREATE INDEX idx_content_scan_results_content ON content_scan_results(content_id);
CREATE INDEX idx_content_scan_results_rule ON content_scan_results(rule_id);
CREATE INDEX idx_content_scan_results_severity ON content_scan_results(severity);
CREATE INDEX idx_content_scan_results_processed ON content_scan_results(processed_at);

-- Moderation queue indexes
CREATE INDEX idx_moderation_queue_content ON moderation_queue(content_id);
CREATE INDEX idx_moderation_queue_assigned ON moderation_queue(assigned_to);
CREATE INDEX idx_moderation_queue_status ON moderation_queue(status);
CREATE INDEX idx_moderation_queue_priority ON moderation_queue(priority);
CREATE INDEX idx_moderation_queue_due ON moderation_queue(due_at);

-- Moderation decisions indexes
CREATE INDEX idx_moderation_decisions_content ON moderation_decisions(content_id);
CREATE INDEX idx_moderation_decisions_moderator ON moderation_decisions(moderator_id);
CREATE INDEX idx_moderation_decisions_created ON moderation_decisions(created_at);

-- Quality metrics indexes
CREATE INDEX idx_quality_metrics_content ON quality_metrics(content_id);
CREATE INDEX idx_quality_metrics_type ON quality_metrics(metric_type);

-- Flagged activities indexes
CREATE INDEX idx_flagged_activities_user ON flagged_activities(user_id);
CREATE INDEX idx_flagged_activities_pattern ON flagged_activities(pattern_id);
CREATE INDEX idx_flagged_activities_status ON flagged_activities(status);
CREATE INDEX idx_flagged_activities_risk_level ON flagged_activities(risk_level);

-- User reports indexes
CREATE INDEX idx_user_reports_content ON user_reports(reported_content_id);
CREATE INDEX idx_user_reports_reporter ON user_reports(reporter_id);
CREATE INDEX idx_user_reports_reported_user ON user_reports(reported_user_id);
CREATE INDEX idx_user_reports_status ON user_reports(status);
CREATE INDEX idx_user_reports_created ON user_reports(created_at);

-- Policy violations indexes
CREATE INDEX idx_policy_violations_content ON policy_violations(content_id);
CREATE INDEX idx_policy_violations_user ON policy_violations(user_id);
CREATE INDEX idx_policy_violations_policy ON policy_violations(policy_id);
CREATE INDEX idx_policy_violations_status ON policy_violations(status);

-- ================================================
-- TRIGGERS FOR UPDATED_AT
-- ================================================

CREATE TRIGGER update_content_types_updated_at 
    BEFORE UPDATE ON content_types 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_items_updated_at 
    BEFORE UPDATE ON content_items 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_scanning_rules_updated_at 
    BEFORE UPDATE ON content_scanning_rules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderators_updated_at 
    BEFORE UPDATE ON moderators 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_queue_updated_at 
    BEFORE UPDATE ON moderation_queue 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_decisions_updated_at 
    BEFORE UPDATE ON moderation_decisions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_comments_updated_at 
    BEFORE UPDATE ON moderation_comments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suspicious_patterns_updated_at 
    BEFORE UPDATE ON suspicious_patterns 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_flagged_activities_updated_at 
    BEFORE UPDATE ON flagged_activities 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_reports_updated_at 
    BEFORE UPDATE ON user_reports 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_policies_updated_at 
    BEFORE UPDATE ON compliance_policies 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_test_suites_updated_at 
    BEFORE UPDATE ON moderation_test_suites 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_workflows_updated_at 
    BEFORE UPDATE ON moderation_workflows 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moderation_notifications_updated_at 
    BEFORE UPDATE ON moderation_notifications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- VIEWS FOR REPORTING
-- ================================================

-- View for moderation dashboard overview
CREATE VIEW moderation_dashboard AS
SELECT 
    ci.id as content_id,
    ci.title,
    ci.content_type_id,
    ct.name as content_type_name,
    ci.status,
    ci.quality_score,
    ci.moderation_priority,
    ci.author_id,
    ci.team_id,
    ci.created_at,
    mq.assigned_to,
    mq.due_at,
    mq.status as queue_status,
    COUNT(csr.id) as total_scans,
    COUNT(CASE WHEN csr.severity IN ('high', 'critical') THEN 1 END) as high_severity_issues,
    AVG(csr.confidence_score) as avg_scan_confidence,
    COUNT(md.id) as total_decisions,
    MAX(md.created_at) as last_decision_date
FROM content_items ci
LEFT JOIN content_types ct ON ct.id = ci.content_type_id
LEFT JOIN moderation_queue mq ON mq.content_id = ci.id
LEFT JOIN content_scan_results csr ON csr.content_id = ci.id
LEFT JOIN moderation_decisions md ON md.content_id = ci.id
WHERE ci.archived = false
GROUP BY ci.id, ci.title, ci.content_type_id, ct.name, ci.status, 
         ci.quality_score, ci.moderation_priority, ci.author_id, 
         ci.team_id, ci.created_at, mq.assigned_to, mq.due_at, mq.status;

-- View for moderator performance
CREATE VIEW moderator_performance AS
SELECT 
    m.id as moderator_id,
    u.email as moderator_email,
    m.role,
    m.specializations,
    m.max_daily_reviews,
    m.current_daily_reviews,
    COUNT(DISTINCT mq.id) as items_assigned,
    COUNT(CASE WHEN mq.status = 'completed' THEN 1 END) as items_completed,
    COUNT(CASE WHEN mq.status = 'overdue' THEN 1 END) as items_overdue,
    AVG(CASE WHEN mq.status = 'completed' 
             THEN EXTRACT(EPOCH FROM (mq.updated_at - mq.assigned_at))/60 
             ELSE NULL END) as avg_completion_time_minutes,
    AVG(md.confidence_score) as avg_confidence_score,
    COUNT(CASE WHEN md.decision IN ('approve', 'reject') THEN 1 END) as total_decisions,
    COUNT(CASE WHEN md.appealed = true THEN 1 END) as decisions_appealed,
    COUNT(CASE WHEN fa.id IS NOT NULL THEN 1 END) as flagged_activities,
    m.created_at as joined_date
FROM moderators m
JOIN users u ON u.id = m.user_id
LEFT JOIN moderation_queue mq ON mq.assigned_to = m.id
LEFT JOIN moderation_decisions md ON md.moderator_id = m.id
LEFT JOIN flagged_activities fa ON fa.investigator_id = m.user_id
WHERE m.is_active = true
GROUP BY m.id, u.email, m.role, m.specializations, m.max_daily_reviews, 
         m.current_daily_reviews, m.created_at;

-- View for quality trends
CREATE VIEW quality_trends AS
SELECT 
    ci.content_type_id,
    ct.name as content_type_name,
    DATE_TRUNC('day', ci.created_at) as date,
    COUNT(*) as total_content,
    COUNT(CASE WHEN ci.status = 'approved' THEN 1 END) as approved_content,
    COUNT(CASE WHEN ci.status = 'rejected' THEN 1 END) as rejected_content,
    COUNT(CASE WHEN ci.status = 'pending' THEN 1 END) as pending_content,
    AVG(ci.quality_score) as avg_quality_score,
    COUNT(CASE WHEN ci.quality_score >= 0.8 THEN 1 END) as high_quality_content,
    COUNT(CASE WHEN ci.quality_score < 0.5 THEN 1 END) as low_quality_content,
    AVG(qr.overall_score) as avg_user_rating
FROM content_items ci
LEFT JOIN content_types ct ON ct.id = ci.content_type_id
LEFT JOIN quality_ratings qr ON qr.content_id = ci.id AND qr.rating_type = 'user_rating'
WHERE ci.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY ci.content_type_id, ct.name, DATE_TRUNC('day', ci.created_at)
ORDER BY date DESC;

-- ================================================
-- FUNCTIONS FOR MODERATION OPERATIONS
-- ================================================

-- Function to calculate content quality score
CREATE OR REPLACE FUNCTION calculate_content_quality_score(
    p_content_id UUID
) RETURNS DECIMAL(5,4) AS $$
DECLARE
    completeness_score DECIMAL(5,4) := 0;
    scan_score DECIMAL(5,4) := 1.0;
    rating_score DECIMAL(5,4) := 0.5;
    overall_score DECIMAL(5,4) := 0;
BEGIN
    -- Base completeness score (content has title and body)
    IF EXISTS (SELECT 1 FROM content_items WHERE id = p_content_id AND title IS NOT NULL AND content_body IS NOT NULL) THEN
        completeness_score := 0.8;
    END IF;
    
    -- Scan score based on severity of detected issues
    SELECT COALESCE(1.0 - (COUNT(CASE WHEN severity IN ('high', 'critical') THEN 1 END) * 0.3 + 
                          COUNT(CASE WHEN severity = 'medium' THEN 1 END) * 0.1), 1.0)
    INTO scan_score
    FROM content_scan_results 
    WHERE content_id = p_content_id AND confidence_score > 0.5;
    
    -- User rating score
    SELECT COALESCE(AVG(overall_score), 0.5)
    INTO rating_score
    FROM quality_ratings 
    WHERE content_id = p_content_id AND rating_type = 'user_rating';
    
    -- Weighted overall score
    overall_score := (completeness_score * 0.4 + scan_score * 0.4 + rating_score * 0.2);
    
    -- Update the content item with the calculated score
    UPDATE content_items 
    SET quality_score = overall_score,
        updated_at = NOW()
    WHERE id = p_content_id;
    
    RETURN overall_score;
END;
$$ LANGUAGE plpgsql;

-- Function to auto-assign content to appropriate moderators
CREATE OR REPLACE FUNCTION auto_assign_moderation_queue(
    p_content_id UUID
) RETURNS VOID AS $$
DECLARE
    content_type_name VARCHAR(255);
    priority_level VARCHAR(50);
    available_moderator UUID;
    queue_id UUID;
BEGIN
    -- Get content type and priority
    SELECT ct.name, ci.moderation_priority
    INTO content_type_name, priority_level
    FROM content_items ci
    JOIN content_types ct ON ct.id = ci.content_type_id
    WHERE ci.id = p_content_id;
    
    -- Find available moderator with matching specialization
    SELECT m.id INTO available_moderator
    FROM moderators m
    WHERE m.is_active = true 
      AND m.current_daily_reviews < m.max_daily_reviews
      AND (m.specializations = '[]'::jsonb OR content_type_name = ANY(SELECT jsonb_array_elements_text(m.specializations)))
    ORDER BY 
        CASE priority_level 
            WHEN 'critical' THEN 1
            WHEN 'high' THEN 2
            WHEN 'medium' THEN 3
            WHEN 'low' THEN 4
        END,
        m.current_daily_reviews ASC
    LIMIT 1;
    
    -- If no specialized moderator found, assign to any available
    IF available_moderator IS NULL THEN
        SELECT m.id INTO available_moderator
        FROM moderators m
        WHERE m.is_active = true AND m.current_daily_reviews < m.max_daily_reviews
        ORDER BY m.current_daily_reviews ASC
        LIMIT 1;
    END IF;
    
    -- Create queue entry if moderator found
    IF available_moderator IS NOT NULL THEN
        INSERT INTO moderation_queue (content_id, queue_type, priority, assigned_to, assigned_at, due_at)
        VALUES (p_content_id, 'manual_review', priority_level, available_moderator, NOW(), 
                NOW() + CASE priority_level
                    WHEN 'critical' THEN INTERVAL '1 hour'
                    WHEN 'high' THEN INTERVAL '4 hours'
                    WHEN 'medium' THEN INTERVAL '24 hours'
                    WHEN 'low' THEN INTERVAL '72 hours'
                END);
        
        -- Update moderator's daily review count
        UPDATE moderators 
        SET current_daily_reviews = current_daily_reviews + 1
        WHERE id = available_moderator;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to detect suspicious submission patterns
CREATE OR REPLACE FUNCTION detect_suspicious_patterns(
    p_user_id UUID,
    p_content_data JSONB
) RETURNS VOID AS $$
DECLARE
    recent_submissions INTEGER;
    similar_content_count INTEGER;
    risk_score DECIMAL(5,4) := 0;
    pattern_record RECORD;
BEGIN
    -- Check for rapid submission pattern
    SELECT COUNT(*) INTO recent_submissions
    FROM content_items 
    WHERE author_id = p_user_id 
      AND created_at > NOW() - INTERVAL '1 hour';
    
    IF recent_submissions > 10 THEN
        risk_score := risk_score + 0.3;
        
        -- Flag as suspicious activity
        INSERT INTO flagged_activities (
            user_id, pattern_id, activity_type, activity_data, confidence_score, risk_level
        )
        SELECT p_user_id, sp.id, 'content_submission', 
               jsonb_build_object('submissions_in_hour', recent_submissions), 
               0.8, 'high'
        FROM suspicious_patterns sp 
        WHERE sp.pattern_type = 'rapid_submission' AND sp.enabled = true
        LIMIT 1;
    END IF;
    
    -- Check for duplicate content
    SELECT COUNT(*) INTO similar_content_count
    FROM content_items 
    WHERE author_id = p_user_id 
      AND file_hash = (p_content_data->>'file_hash')
      AND created_at > NOW() - INTERVAL '24 hours';
    
    IF similar_content_count > 2 THEN
        risk_score := risk_score + 0.4;
        
        INSERT INTO flagged_activities (
            user_id, pattern_id, activity_type, activity_data, confidence_score, risk_level
        )
        SELECT p_user_id, sp.id, 'content_submission', 
               jsonb_build_object('similar_content_count', similar_content_count), 
               0.9, 'high'
        FROM suspicious_patterns sp 
        WHERE sp.pattern_type = 'duplicate_content' AND sp.enabled = true
        LIMIT 1;
    END IF;
    
    -- Update fraud risk score
    IF risk_score > 0.5 THEN
        INSERT INTO fraud_risk_scores (user_id, entity_type, entity_id, risk_score, risk_factors)
        VALUES (p_user_id, 'user', p_user_id, risk_score, 
                jsonb_build_array(
                    jsonb_build_object('factor', 'rapid_submission', 'score', CASE WHEN recent_submissions > 10 THEN 0.3 ELSE 0 END),
                    jsonb_build_object('factor', 'duplicate_content', 'score', CASE WHEN similar_content_count > 2 THEN 0.4 ELSE 0 END)
                )
        )
        ON CONFLICT (entity_type, entity_id, user_id)
        DO UPDATE SET 
            risk_score = GREATEST(fraud_risk_scores.risk_score, EXCLUDED.risk_score),
            risk_factors = EXCLUDED.risk_factors,
            last_updated = NOW();
    END IF;
END;
$$ LANGUAGE plpgsql;

COMMIT;