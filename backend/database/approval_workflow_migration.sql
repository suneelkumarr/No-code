-- Review and Approval Workflow Database Schema
-- PostgreSQL migration for approval workflow management system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- APPROVAL WORKFLOW CORE TABLES
-- ================================================

-- Approval workflows table - Main approval workflow definitions
CREATE TABLE approval_workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'draft', -- draft, active, paused, archived
    team_id UUID NOT NULL,
    project_id UUID,
    workflow_type VARCHAR(50) NOT NULL, -- sequential, parallel, conditional, matrix
    
    -- Workflow configuration
    config JSONB DEFAULT '{}'::jsonb, -- General workflow configuration
    settings JSONB DEFAULT '{}'::jsonb, -- Workflow settings
    
    -- Version control
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    published_by UUID,
    parent_workflow_id UUID, -- For versioning
    
    -- Performance metrics
    total_requests INTEGER DEFAULT 0,
    success_rate DECIMAL(5, 4) DEFAULT 0.0,
    average_completion_time DECIMAL(10, 2) DEFAULT 0.0, -- in hours
    
    -- Template and sharing
    is_template BOOLEAN DEFAULT false,
    is_public BOOLEAN DEFAULT false,
    template_category VARCHAR(100),
    template_description TEXT,
    
    created_by UUID NOT NULL,
    updated_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval steps table - Individual steps in approval workflows
CREATE TABLE approval_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES approval_workflows(id) ON DELETE CASCADE,
    
    -- Step configuration
    name VARCHAR(255) NOT NULL,
    step_type VARCHAR(50) NOT NULL, -- approval, review, notification, escalation, condition
    order_index INTEGER NOT NULL,
    
    -- Step configuration
    config JSONB NOT NULL DEFAULT '{}'::jsonb, -- Step-specific configuration
    conditions JSONB DEFAULT '{}'::jsonb, -- Conditional execution rules
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval rules table - Business rules for workflow logic
CREATE TABLE approval_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES approval_workflows(id) ON DELETE CASCADE,
    
    -- Rule configuration
    name VARCHAR(255) NOT NULL,
    rule_type VARCHAR(50) NOT NULL, -- routing, escalation, conditional, deadline, notification
    conditions JSONB NOT NULL DEFAULT '{}'::jsonb, -- Rule conditions
    actions JSONB NOT NULL DEFAULT '{}'::jsonb, -- Rule actions
    priority INTEGER DEFAULT 0, -- Rule priority (higher = more important)
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval triggers table - Events that start approval workflows
CREATE TABLE approval_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES approval_workflows(id) ON DELETE CASCADE,
    
    -- Trigger configuration
    name VARCHAR(255) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL, -- manual, automatic, scheduled, event_based, api
    conditions JSONB DEFAULT '{}'::jsonb, -- Trigger conditions
    config JSONB DEFAULT '{}'::jsonb, -- Trigger-specific configuration
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- APPROVAL REQUEST TABLES
-- ================================================

-- Approval requests table - Individual approval requests
CREATE TABLE approval_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES approval_workflows(id),
    
    -- Request information
    title VARCHAR(255) NOT NULL,
    description TEXT,
    requester_id UUID NOT NULL,
    requester_team_id UUID NOT NULL,
    project_id UUID,
    
    -- Priority and timing
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    status VARCHAR(30) DEFAULT 'pending', -- pending, in_review, approved, rejected, cancelled, escalated
    current_step_id UUID, -- References approval_steps
    
    -- Timing
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    due_date TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Request data
    data JSONB DEFAULT '{}'::jsonb, -- Request-specific data
    attachments JSONB DEFAULT '[]'::jsonb, -- File attachments
    metadata JSONB DEFAULT '{}'::jsonb, -- Additional metadata
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual approvals table - Each approval decision
CREATE TABLE approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES approval_requests(id) ON DELETE CASCADE,
    step_id UUID NOT NULL REFERENCES approval_steps(id),
    
    -- Reviewer information
    reviewer_id UUID NOT NULL, -- Can be user_id, role_id, or external_reviewer_id
    reviewer_type VARCHAR(20) NOT NULL, -- user, role, external
    
    -- Approval decision
    status VARCHAR(30) DEFAULT 'pending', -- pending, approved, rejected, delegated, escalated
    decision VARCHAR(20), -- approve, reject
    comments TEXT,
    conditions JSONB DEFAULT '{}'::jsonb, -- Approval conditions
    
    -- Timing
    deadline TIMESTAMP WITH TIME ZONE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    escalated_at TIMESTAMP WITH TIME ZONE,
    escalation_level INTEGER DEFAULT 0,
    
    -- Delegation tracking
    delegation_history JSONB DEFAULT '[]'::jsonb,
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval escalations table - Escalation tracking
CREATE TABLE approval_escalations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    approval_id UUID NOT NULL REFERENCES approvals(id) ON DELETE CASCADE,
    
    -- Escalation details
    original_reviewer_id UUID NOT NULL,
    escalated_by UUID NOT NULL,
    reason TEXT NOT NULL,
    escalation_level INTEGER NOT NULL,
    
    -- Escalation timing
    escalated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    new_deadline TIMESTAMP WITH TIME ZONE,
    
    -- Resolution
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID,
    resolution TEXT,
    
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- NOTIFICATION SYSTEM TABLES
-- ================================================

-- Notifications table - All types of notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Notification type and routing
    type VARCHAR(20) NOT NULL, -- email, in_app, mobile_push, webhook, sms
    recipient_type VARCHAR(20) NOT NULL, -- user, role, team, external
    recipient_id UUID NOT NULL, -- Who receives the notification
    
    -- Notification content
    template_id VARCHAR(255),
    subject VARCHAR(500),
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Priority and status
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    status VARCHAR(20) DEFAULT 'pending', -- pending, sent, delivered, failed, read
    
    -- Timing
    scheduled_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    read_at TIMESTAMP WITH TIME ZONE,
    
    -- Retry logic
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    -- Related entities
    request_id UUID REFERENCES approval_requests(id),
    approval_id UUID REFERENCES approvals(id),
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notification templates table - Reusable notification templates
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Template identification
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- approval_requested, approval_decided, escalation, deadline_warning
    
    -- Template content
    type VARCHAR(20) NOT NULL, -- email, in_app, mobile_push, webhook, sms
    subject_template TEXT, -- For email templates
    content_template TEXT NOT NULL, -- Template with variables
    variables JSONB DEFAULT '{}'::jsonb, -- Variable definitions
    
    -- Template metadata
    is_active BOOLEAN DEFAULT true,
    usage_count INTEGER DEFAULT 0,
    
    created_by UUID NOT NULL,
    team_id UUID NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- TEMPLATE SYSTEM TABLES
-- ================================================

-- Approval templates table - Reusable approval workflow templates
CREATE TABLE approval_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Template identification
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- procurement, hr, legal, finance, etc.
    
    -- Template content
    workflow_config JSONB DEFAULT '{}'::jsonb, -- Workflow configuration
    steps JSONB NOT NULL DEFAULT '[]'::jsonb, -- Step definitions
    rules JSONB DEFAULT '[]'::jsonb, -- Rule definitions
    variables JSONB DEFAULT '{}'::jsonb, -- Template variables
    
    -- Template metadata
    tags JSONB DEFAULT '[]'::jsonb,
    difficulty_level VARCHAR(20) DEFAULT 'beginner', -- beginner, intermediate, advanced
    estimated_time_minutes INTEGER, -- Estimated completion time
    
    -- Community features
    is_public BOOLEAN DEFAULT false,
    rating DECIMAL(3, 2) DEFAULT 0.0, -- Average rating (0-5)
    usage_count INTEGER DEFAULT 0,
    
    created_by UUID NOT NULL,
    team_id UUID NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template ratings table - Community ratings for templates
CREATE TABLE template_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID NOT NULL REFERENCES approval_templates(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(template_id, user_id)
);

-- ================================================
-- EXTERNAL INTEGRATION TABLES
-- ================================================

-- External integrations table - Third-party system integrations
CREATE TABLE external_integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Integration identification
    system_type VARCHAR(100) NOT NULL, -- slack, teams, jira, service_now, etc.
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Integration configuration
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    auth_config JSONB DEFAULT '{}'::jsonb, -- Encrypted authentication data
    
    -- Integration settings
    is_active BOOLEAN DEFAULT true,
    sync_direction VARCHAR(20) DEFAULT 'bidirectional', -- import, export, bidirectional
    
    -- Usage tracking
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_count INTEGER DEFAULT 0,
    success_count INTEGER DEFAULT 0,
    error_count INTEGER DEFAULT 0,
    
    team_id UUID NOT NULL,
    created_by UUID NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Integration sync logs table - Track synchronization activities
CREATE TABLE integration_sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    integration_id UUID NOT NULL REFERENCES external_integrations(id) ON DELETE CASCADE,
    
    -- Sync details
    sync_type VARCHAR(50) NOT NULL, -- import, export, webhook
    direction VARCHAR(20) NOT NULL, -- inbound, outbound
    status VARCHAR(20) NOT NULL, -- success, failed, partial
    
    -- Data
    records_processed INTEGER DEFAULT 0,
    records_success INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    
    -- Error handling
    error_message TEXT,
    error_details JSONB,
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    
    metadata JSONB DEFAULT '{}'::jsonb
);

-- ================================================
-- AUDIT AND COMPLIANCE TABLES
-- ================================================

-- Approval audit logs table - Comprehensive audit trail
CREATE TABLE approval_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Audit details
    workflow_id UUID REFERENCES approval_workflows(id),
    request_id UUID REFERENCES approval_requests(id),
    approval_id UUID REFERENCES approvals(id),
    
    -- Actor information
    user_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL, -- create, update, delete, approve, reject, escalate, delegate
    resource_type VARCHAR(50) NOT NULL, -- workflow, step, request, approval, rule, trigger
    
    -- Change tracking
    resource_id UUID NOT NULL,
    old_values JSONB, -- Previous values (for updates)
    new_values JSONB, -- New values (for creates/updates)
    
    -- Additional context
    ip_address INET,
    user_agent TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approval comments table - Comments on approval requests
CREATE TABLE approval_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES approval_requests(id) ON DELETE CASCADE,
    approval_id UUID REFERENCES approvals(id), -- Optional link to specific approval
    
    -- Comment details
    author_id UUID NOT NULL,
    content TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false, -- Internal comments vs. visible to requester
    
    -- Threading
    parent_comment_id UUID REFERENCES approval_comments(id), -- For threaded discussions
    
    -- Metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- ANALYTICS AND REPORTING TABLES
-- ================================================

-- Approval metrics table - Pre-calculated metrics for reporting
CREATE TABLE approval_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Entity references
    workflow_id UUID REFERENCES approval_workflows(id),
    team_id UUID NOT NULL,
    
    -- Time period
    period_type VARCHAR(20) NOT NULL, -- daily, weekly, monthly, quarterly, yearly
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Metrics
    total_requests INTEGER DEFAULT 0,
    approved_requests INTEGER DEFAULT 0,
    rejected_requests INTEGER DEFAULT 0,
    cancelled_requests INTEGER DEFAULT 0,
    
    avg_completion_time_hours DECIMAL(10, 2) DEFAULT 0.0,
    median_completion_time_hours DECIMAL(10, 2) DEFAULT 0.0,
    
    approval_rate DECIMAL(5, 4) DEFAULT 0.0,
    on_time_completion_rate DECIMAL(5, 4) DEFAULT 0.0,
    
    -- Additional metrics
    escalated_requests INTEGER DEFAULT 0,
    delegated_approvals INTEGER DEFAULT 0,
    overdue_requests INTEGER DEFAULT 0,
    
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workflow_id, period_type, period_start, period_end)
);

-- User approval statistics table - Individual user performance metrics
CREATE TABLE user_approval_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    user_id UUID NOT NULL,
    team_id UUID NOT NULL,
    
    -- Time period
    period_type VARCHAR(20) NOT NULL,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Performance metrics
    total_decisions INTEGER DEFAULT 0,
    approvals_given INTEGER DEFAULT 0,
    rejections_given INTEGER DEFAULT 0,
    delegations_made INTEGER DEFAULT 0,
    
    avg_response_time_hours DECIMAL(10, 2) DEFAULT 0.0,
    on_time_decisions_rate DECIMAL(5, 4) DEFAULT 0.0,
    
    -- Workload metrics
    pending_decisions INTEGER DEFAULT 0,
    overdue_decisions INTEGER DEFAULT 0,
    
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, period_type, period_start, period_end)
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Approval workflows indexes
CREATE INDEX idx_approval_workflows_team_id ON approval_workflows(team_id);
CREATE INDEX idx_approval_workflows_status ON approval_workflows(status);
CREATE INDEX idx_approval_workflows_workflow_type ON approval_workflows(workflow_type);
CREATE INDEX idx_approval_workflows_created_by ON approval_workflows(created_by);

-- Approval steps indexes
CREATE INDEX idx_approval_steps_workflow_id ON approval_steps(workflow_id);
CREATE INDEX idx_approval_steps_order_index ON approval_steps(workflow_id, order_index);

-- Approval requests indexes
CREATE INDEX idx_approval_requests_workflow_id ON approval_requests(workflow_id);
CREATE INDEX idx_approval_requests_requester_id ON approval_requests(requester_id);
CREATE INDEX idx_approval_requests_team_id ON approval_requests(requester_team_id);
CREATE INDEX idx_approval_requests_status ON approval_requests(status);
CREATE INDEX idx_approval_requests_priority ON approval_requests(priority);
CREATE INDEX idx_approval_requests_submitted_at ON approval_requests(submitted_at);
CREATE INDEX idx_approval_requests_due_date ON approval_requests(due_date);
CREATE INDEX idx_approval_requests_current_step ON approval_requests(current_step_id);

-- Approvals indexes
CREATE INDEX idx_approvals_request_id ON approvals(request_id);
CREATE INDEX idx_approvals_step_id ON approvals(step_id);
CREATE INDEX idx_approvals_reviewer_id ON approvals(reviewer_id);
CREATE INDEX idx_approvals_reviewer_type ON approvals(reviewer_type);
CREATE INDEX idx_approvals_status ON approvals(status);
CREATE INDEX idx_approvals_deadline ON approvals(deadline);
CREATE INDEX idx_approvals_submitted_at ON approvals(submitted_at);

-- Notifications indexes
CREATE INDEX idx_notifications_recipient_type_id ON notifications(recipient_type, recipient_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_priority ON notifications(priority);
CREATE INDEX idx_notifications_scheduled_at ON notifications(scheduled_at);
CREATE INDEX idx_notifications_request_id ON notifications(request_id);
CREATE INDEX idx_notifications_approval_id ON notifications(approval_id);

-- Audit logs indexes
CREATE INDEX idx_approval_audit_logs_workflow_id ON approval_audit_logs(workflow_id);
CREATE INDEX idx_approval_audit_logs_user_id ON approval_audit_logs(user_id);
CREATE INDEX idx_approval_audit_logs_action ON approval_audit_logs(action);
CREATE INDEX idx_approval_audit_logs_resource_type ON approval_audit_logs(resource_type);
CREATE INDEX idx_approval_audit_logs_created_at ON approval_audit_logs(created_at);

-- Comments indexes
CREATE INDEX idx_approval_comments_request_id ON approval_comments(request_id);
CREATE INDEX idx_approval_comments_approval_id ON approval_comments(approval_id);
CREATE INDEX idx_approval_comments_author_id ON approval_comments(author_id);
CREATE INDEX idx_approval_comments_parent_id ON approval_comments(parent_comment_id);
CREATE INDEX idx_approval_comments_created_at ON approval_comments(created_at);

-- ================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- ================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_approval_workflows_updated_at 
    BEFORE UPDATE ON approval_workflows 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_steps_updated_at 
    BEFORE UPDATE ON approval_steps 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_rules_updated_at 
    BEFORE UPDATE ON approval_rules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_triggers_updated_at 
    BEFORE UPDATE ON approval_triggers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_requests_updated_at 
    BEFORE UPDATE ON approval_requests 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approvals_updated_at 
    BEFORE UPDATE ON approvals 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_escalations_updated_at 
    BEFORE UPDATE ON approval_escalations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notifications_updated_at 
    BEFORE UPDATE ON notifications 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_templates_updated_at 
    BEFORE UPDATE ON notification_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_approval_templates_updated_at 
    BEFORE UPDATE ON approval_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_external_integrations_updated_at 
    BEFORE UPDATE ON external_integrations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- FUNCTIONS FOR COMPLEX OPERATIONS
-- ================================================

-- Function to calculate approval statistics for a workflow
CREATE OR REPLACE FUNCTION calculate_workflow_stats(workflow_uuid UUID, days_back INTEGER DEFAULT 30)
RETURNS TABLE (
    total_requests BIGINT,
    approved_requests BIGINT,
    rejected_requests BIGINT,
    avg_completion_hours NUMERIC,
    approval_rate NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_requests,
        COUNT(*) FILTER (WHERE ar.status = 'approved') as approved_requests,
        COUNT(*) FILTER (WHERE ar.status = 'rejected') as rejected_requests,
        AVG(EXTRACT(EPOCH FROM (ar.completed_at - ar.submitted_at))/3600) as avg_completion_hours,
        CASE 
            WHEN COUNT(*) > 0 THEN 
                COUNT(*) FILTER (WHERE ar.status = 'approved')::NUMERIC / COUNT(*)::NUMERIC
            ELSE 0 
        END as approval_rate
    FROM approval_requests ar
    WHERE ar.workflow_id = workflow_uuid
        AND ar.submitted_at >= NOW() - INTERVAL '1 day' * days_back;
END;
$$ LANGUAGE plpgsql;

-- Function to get next approval step for a workflow
CREATE OR REPLACE FUNCTION get_next_approval_step(workflow_uuid UUID, current_step_uuid UUID DEFAULT NULL)
RETURNS UUID AS $$
DECLARE
    next_step_uuid UUID;
BEGIN
    SELECT ast.id INTO next_step_uuid
    FROM approval_steps ast
    WHERE ast.workflow_id = workflow_uuid
        AND ast.is_active = true
        AND (
            current_step_uuid IS NULL 
            OR ast.order_index > (
                SELECT COALESCE(as2.order_index, -1)
                FROM approval_steps as2
                WHERE as2.id = current_step_uuid
            )
        )
    ORDER BY ast.order_index
    LIMIT 1;
    
    RETURN next_step_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to check if all required approvals are complete for a step
CREATE OR REPLACE FUNCTION are_step_approvals_complete(request_uuid UUID, step_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    required_approvals INTEGER;
    completed_approvals INTEGER;
BEGIN
    -- Count required approvals
    SELECT COUNT(*) INTO required_approvals
    FROM approvals a
    WHERE a.request_id = request_uuid 
        AND a.step_id = step_uuid 
        AND a.metadata->>'approval_type' = 'required';
    
    IF required_approvals = 0 THEN
        -- If no required approvals, check if any approvals exist
        SELECT COUNT(*) INTO completed_approvals
        FROM approvals a
        WHERE a.request_id = request_uuid 
            AND a.step_id = step_uuid 
            AND a.status = 'approved';
        
        RETURN completed_approvals > 0;
    END IF;
    
    -- Check if all required approvals are approved
    SELECT COUNT(*) INTO completed_approvals
    FROM approvals a
    WHERE a.request_id = request_uuid 
        AND a.step_id = step_uuid 
        AND a.metadata->>'approval_type' = 'required'
        AND a.status = 'approved';
    
    RETURN completed_approvals = required_approvals;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- VIEWS FOR COMMON QUERIES
-- ================================================

-- View for active approval workflows with step counts
CREATE VIEW active_approval_workflows AS
SELECT 
    aw.*,
    COUNT(DISTINCT ast.id) as step_count,
    COUNT(DISTINCT atr.id) as trigger_count,
    COUNT(DISTINCT ar.id) as request_count,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'approved') as approved_count,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'rejected') as rejected_count
FROM approval_workflows aw
LEFT JOIN approval_steps ast ON aw.id = ast.workflow_id AND ast.is_active = true
LEFT JOIN approval_triggers atr ON aw.id = atr.workflow_id AND atr.is_active = true
LEFT JOIN approval_requests ar ON aw.id = ar.workflow_id
WHERE aw.status = 'active'
GROUP BY aw.id;

-- View for pending approvals by user
CREATE VIEW user_pending_approvals AS
SELECT 
    a.*,
    ar.title as request_title,
    ar.description as request_description,
    ar.priority,
    ar.submitted_at,
    ar.due_date,
    aw.name as workflow_name,
    u.username as requester_username
FROM approvals a
JOIN approval_requests ar ON a.request_id = ar.id
JOIN approval_workflows aw ON ar.workflow_id = aw.id
JOIN users u ON ar.requester_id = u.id
WHERE a.status = 'pending' 
    AND a.reviewer_type = 'user'
ORDER BY ar.priority DESC, ar.due_date ASC;

-- View for approval statistics by workflow
CREATE VIEW workflow_approval_stats AS
SELECT 
    aw.id,
    aw.name as workflow_name,
    aw.team_id,
    COUNT(DISTINCT ar.id) as total_requests,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'approved') as approved_requests,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'rejected') as rejected_requests,
    COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'in_review') as pending_requests,
    AVG(CASE WHEN ar.completed_at IS NOT NULL 
        THEN EXTRACT(EPOCH FROM ar.completed_at - ar.submitted_at)/3600 
        ELSE NULL END) as avg_completion_hours,
    CASE 
        WHEN COUNT(DISTINCT ar.id) > 0 THEN 
            COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'approved')::NUMERIC / 
            COUNT(DISTINCT ar.id)::NUMERIC
        ELSE 0 
    END as approval_rate
FROM approval_workflows aw
LEFT JOIN approval_requests ar ON aw.id = ar.workflow_id
GROUP BY aw.id, aw.name, aw.team_id;

-- ================================================
-- SAMPLE DATA (OPTIONAL)
-- ================================================

-- Insert sample notification templates
INSERT INTO notification_templates (name, description, category, type, subject_template, content_template, created_by, team_id) VALUES
('approval_requested', 'Notification when a new approval is requested', 'approval_requested', 'email', 
 'New Approval Request: {{request_title}}', 
 'A new approval request "{{request_title}}" has been submitted and requires your review.', 
 (SELECT id FROM users LIMIT 1), 
 (SELECT id FROM teams LIMIT 1)),
('approval_decided', 'Notification when an approval decision is made', 'approval_decided', 'email',
 'Approval Decision: {{request_title}}',
 'Your approval request "{{request_title}}" has been {{decision}}.',
 (SELECT id FROM users LIMIT 1),
 (SELECT id FROM teams LIMIT 1)),
('deadline_warning', 'Notification when approval deadline is approaching', 'deadline_warning', 'email',
 'Approval Deadline Approaching: {{request_title}}',
 'Your approval "{{request_title}}" is due in {{hours_remaining}} hours.',
 (SELECT id FROM users LIMIT 1),
 (SELECT id FROM teams LIMIT 1));

-- Insert sample approval template
INSERT INTO approval_templates (name, description, category, workflow_config, steps, variables, difficulty_level, estimated_time_minutes, created_by, team_id, is_public) VALUES
('Standard Purchase Approval', 'Standard approval process for purchase orders', 'procurement', 
 '{"version": "1.0", "settings": {"auto_advance": true, "allow_delegation": true}}',
 '[
   {
     "name": "Manager Approval",
     "step_type": "approval",
     "config": {
       "approvers": [{"user_id": null, "role_id": "manager", "approval_type": "required", "weight": 1}],
       "timeout_settings": {"deadline_hours": 48},
       "escalation_rules": {"escalation_timeout_hours": 24, "max_escalation_levels": 2}
     }
   },
   {
     "name": "Finance Approval",
     "step_type": "approval", 
     "config": {
       "approvers": [{"role_id": "finance", "approval_type": "required", "weight": 1}],
       "timeout_settings": {"deadline_hours": 24},
       "escalation_rules": {"escalation_timeout_hours": 12, "max_escalation_levels": 1}
     }
   }
 ]',
 '{"currency": "USD", "min_amount": 0, "max_amount": 999999}',
 'beginner',
 120,
 (SELECT id FROM users LIMIT 1),
 (SELECT id FROM teams LIMIT 1),
 true);

COMMIT;