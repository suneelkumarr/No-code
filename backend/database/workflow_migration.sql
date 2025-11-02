-- Workflow Automation Engine Database Schema
-- PostgreSQL migration for workflow automation system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- WORKFLOW CORE TABLES
-- ================================================

-- Workflows table - Main workflow definitions
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'draft', -- draft, published, active, paused, archived
    team_id UUID NOT NULL,
    project_id UUID,
    created_by UUID NOT NULL,
    updated_by UUID,
    
    -- Workflow metadata
    tags JSONB DEFAULT '[]'::jsonb,
    settings JSONB DEFAULT '{}'::jsonb,
    variables JSONB DEFAULT '{}'::jsonb, -- Global workflow variables
    
    -- Execution settings
    max_concurrent_executions INTEGER DEFAULT 10,
    timeout_seconds INTEGER DEFAULT 3600, -- 1 hour default
    retry_count INTEGER DEFAULT 3,
    retry_delay_seconds INTEGER DEFAULT 60,
    
    -- Performance metrics
    total_executions INTEGER DEFAULT 0,
    success_rate DECIMAL(5, 4) DEFAULT 0.0,
    average_duration DECIMAL(10, 2) DEFAULT 0.0, -- in seconds
    
    -- Version control
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    published_by UUID,
    parent_workflow_id UUID, -- For versioning
    
    -- Webhook integration
    webhook_enabled BOOLEAN DEFAULT false,
    webhook_secret VARCHAR(255),
    webhook_url TEXT,
    
    -- Template and sharing
    is_template BOOLEAN DEFAULT false,
    is_public BOOLEAN DEFAULT false,
    template_category VARCHAR(100),
    template_description TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow nodes table - Individual nodes in workflows
CREATE TABLE workflow_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    
    -- Node configuration
    name VARCHAR(255) NOT NULL,
    node_type VARCHAR(100) NOT NULL, -- trigger, action, condition, loop, etc.
    category VARCHAR(100) NOT NULL, -- api, database, email, notification, etc.
    
    -- Visual positioning
    position_x DECIMAL(10, 2) NOT NULL DEFAULT 0,
    position_y DECIMAL(10, 2) NOT NULL DEFAULT 0,
    width DECIMAL(10, 2) DEFAULT 200,
    height DECIMAL(10, 2) DEFAULT 100,
    
    -- Node configuration
    config JSONB NOT NULL DEFAULT '{}'::jsonb, -- Node-specific configuration
    input_schema JSONB DEFAULT '{}'::jsonb, -- Input data validation schema
    output_schema JSONB DEFAULT '{}'::jsonb, -- Output data validation schema
    
    -- Node execution settings
    timeout_seconds INTEGER DEFAULT 300, -- 5 minutes default
    retry_count INTEGER DEFAULT 0,
    retry_delay_seconds INTEGER DEFAULT 0,
    
    -- Conditional logic
    conditions JSONB DEFAULT '{}'::jsonb, -- Conditional execution rules
    
    -- Error handling
    error_handling JSONB DEFAULT '{
        "strategy": "fail", 
        "retry": true, 
        "fallback": null
    }'::jsonb,
    
    -- Visual styling
    styles JSONB DEFAULT '{}'::jsonb,
    
    -- Status and metadata
    is_active BOOLEAN DEFAULT true,
    order_index INTEGER NOT NULL DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow connections table - Connections between nodes
CREATE TABLE workflow_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    
    -- Connection endpoints
    source_node_id UUID NOT NULL REFERENCES workflow_nodes(id) ON DELETE CASCADE,
    target_node_id UUID NOT NULL REFERENCES workflow_nodes(id) ON DELETE CASCADE,
    
    -- Connection configuration
    connection_type VARCHAR(50) DEFAULT 'success', -- success, error, default, conditional
    condition_expression TEXT, -- JSONPath or expression for conditional connections
    label VARCHAR(255), -- Human readable label for the connection
    
    -- Visual styling
    styles JSONB DEFAULT '{}'::jsonb,
    curved BOOLEAN DEFAULT true,
    
    -- Data mapping
    data_mapping JSONB DEFAULT '{}'::jsonb, -- How output maps to input
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workflow_id, source_node_id, target_node_id, connection_type)
);

-- Workflow executions table - Individual workflow runs
CREATE TABLE workflow_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    trigger_type VARCHAR(50) NOT NULL, -- manual, webhook, scheduled, event
    trigger_config JSONB DEFAULT '{}'::jsonb,
    
    -- Execution metadata
    triggered_by UUID, -- User who triggered (for manual triggers)
    started_by UUID, -- User who initiated
    team_id UUID NOT NULL,
    project_id UUID,
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed, cancelled, paused
    current_step INTEGER DEFAULT 0,
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_seconds DECIMAL(10, 2),
    
    -- Input and output
    input_data JSONB DEFAULT '{}'::jsonb,
    output_data JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    error_details JSONB DEFAULT '{}'::jsonb,
    
    -- Execution context
    context JSONB DEFAULT '{}'::jsonb, -- Execution-specific context and variables
    environment JSONB DEFAULT '{}'::jsonb, -- Environment variables
    
    -- Performance metrics
    steps_completed INTEGER DEFAULT 0,
    total_steps INTEGER DEFAULT 0,
    success_rate DECIMAL(5, 4) DEFAULT 0.0,
    
    -- Scheduling info (for cron triggers)
    scheduled_at TIMESTAMP WITH TIME ZONE,
    next_execution_at TIMESTAMP WITH TIME ZONE,
    
    -- Retry information
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    -- Webhook details
    webhook_payload JSONB DEFAULT '{}'::jsonb,
    webhook_headers JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow execution steps table - Individual node executions within an execution
CREATE TABLE workflow_execution_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    execution_id UUID NOT NULL REFERENCES workflow_executions(id) ON DELETE CASCADE,
    node_id UUID NOT NULL REFERENCES workflow_nodes(id) ON DELETE CASCADE,
    
    -- Step metadata
    step_number INTEGER NOT NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed, skipped
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_ms INTEGER,
    
    -- Data
    input_data JSONB DEFAULT '{}'::jsonb,
    output_data JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    error_stack TEXT,
    error_details JSONB DEFAULT '{}'::jsonb,
    
    -- Execution context
    context JSONB DEFAULT '{}'::jsonb, -- Step-specific context
    
    -- Performance metrics
    cpu_time_ms INTEGER DEFAULT 0,
    memory_used_mb DECIMAL(10, 2) DEFAULT 0.0,
    
    -- Retry information
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 0,
    next_retry_at TIMESTAMP WITH TIME ZONE,
    
    -- Logs and debugging
    logs JSONB DEFAULT '[]'::jsonb,
    debug_info JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(execution_id, node_id)
);

-- ================================================
-- TRIGGERS AND SCHEDULING
-- ================================================

-- Workflow triggers table - Define what triggers workflow execution
CREATE TABLE workflow_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    trigger_type VARCHAR(50) NOT NULL, -- webhook, cron, manual, event
    
    -- Webhook triggers
    webhook_method VARCHAR(10), -- GET, POST, PUT, DELETE
    webhook_path VARCHAR(255),
    webhook_headers JSONB DEFAULT '{}'::jsonb,
    webhook_auth_type VARCHAR(50), -- none, basic, bearer, api_key
    webhook_auth_config JSONB DEFAULT '{}'::jsonb,
    
    -- Cron triggers
    cron_expression VARCHAR(100),
    cron_timezone VARCHAR(50) DEFAULT 'UTC',
    is_active BOOLEAN DEFAULT true,
    
    -- Event triggers
    event_type VARCHAR(100),
    event_filters JSONB DEFAULT '{}'::jsonb,
    
    -- Manual triggers
    allow_manual_trigger BOOLEAN DEFAULT true,
    
    -- Trigger configuration
    config JSONB DEFAULT '{}'::jsonb,
    conditions JSONB DEFAULT '{}'::jsonb, -- When to trigger
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow schedules table - Cron-based scheduling
CREATE TABLE workflow_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    trigger_id UUID REFERENCES workflow_triggers(id) ON DELETE CASCADE,
    
    -- Schedule configuration
    name VARCHAR(255) NOT NULL,
    cron_expression VARCHAR(100) NOT NULL,
    timezone VARCHAR(50) DEFAULT 'UTC',
    
    -- Execution settings
    is_active BOOLEAN DEFAULT true,
    max_concurrent_executions INTEGER DEFAULT 1,
    timeout_minutes INTEGER DEFAULT 60,
    
    -- Schedule metadata
    next_execution_at TIMESTAMP WITH TIME ZONE,
    last_execution_at TIMESTAMP WITH TIME ZONE,
    execution_count INTEGER DEFAULT 0,
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    
    -- Configuration
    config JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- NODE TYPES AND TEMPLATES
-- ================================================

-- Workflow node types table - Available node types and their definitions
CREATE TABLE workflow_node_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Node definition
    input_schema JSONB DEFAULT '{}'::jsonb,
    output_schema JSONB DEFAULT '{}'::jsonb,
    config_schema JSONB DEFAULT '{}'::jsonb,
    
    -- UI configuration
    icon VARCHAR(100),
    color VARCHAR(7), -- hex color
    default_width DECIMAL(10, 2) DEFAULT 200,
    default_height DECIMAL(10, 2) DEFAULT 100,
    
    -- Execution settings
    default_timeout_seconds INTEGER DEFAULT 300,
    supports_async BOOLEAN DEFAULT false,
    supports_parallel BOOLEAN DEFAULT false,
    
    -- Template data
    template_config JSONB DEFAULT '{}'::jsonb,
    example_configs JSONB DEFAULT '[]'::jsonb,
    
    -- Documentation
    documentation_url TEXT,
    help_text TEXT,
    
    -- System integration
    is_system BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow templates table - Reusable workflow templates
CREATE TABLE workflow_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    
    -- Template content
    workflow_config JSONB NOT NULL, -- Complete workflow JSON
    nodes JSONB NOT NULL, -- Node definitions
    connections JSONB NOT NULL, -- Connection definitions
    
    -- Template metadata
    preview_image_url TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    difficulty_level VARCHAR(50) DEFAULT 'beginner', -- beginner, intermediate, advanced
    estimated_time_minutes INTEGER,
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3, 2), -- Average rating
    rating_count INTEGER DEFAULT 0,
    
    -- Creator info
    created_by UUID NOT NULL,
    team_id UUID NOT NULL,
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    
    -- Version control
    version INTEGER DEFAULT 1,
    changelog TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- MONITORING AND ANALYTICS
-- ================================================

-- Workflow analytics table - Performance metrics and analytics
CREATE TABLE workflow_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    
    -- Execution metrics
    total_executions INTEGER DEFAULT 0,
    successful_executions INTEGER DEFAULT 0,
    failed_executions INTEGER DEFAULT 0,
    cancelled_executions INTEGER DEFAULT 0,
    
    -- Performance metrics
    average_duration_seconds DECIMAL(10, 2) DEFAULT 0.0,
    median_duration_seconds DECIMAL(10, 2) DEFAULT 0.0,
    min_duration_seconds DECIMAL(10, 2) DEFAULT 0.0,
    max_duration_seconds DECIMAL(10, 2) DEFAULT 0.0,
    
    -- Node performance
    most_used_nodes JSONB DEFAULT '{}'::jsonb,
    slowest_nodes JSONB DEFAULT '[]'::jsonb,
    error_rates_by_node JSONB DEFAULT '{}'::jsonb,
    
    -- User engagement
    unique_users INTEGER DEFAULT 0,
    unique_teams INTEGER DEFAULT 0,
    
    -- Resource usage
    total_cpu_time_ms INTEGER DEFAULT 0,
    total_memory_mb DECIMAL(10, 2) DEFAULT 0.0,
    total_api_calls INTEGER DEFAULT 0,
    
    -- Created at for this analytics entry
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workflow_id, date)
);

-- Workflow audit logs table - Audit trail for workflow changes
CREATE TABLE workflow_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    team_id UUID NOT NULL,
    
    -- Change information
    action VARCHAR(100) NOT NULL, -- create, update, delete, execute, publish, etc.
    resource_type VARCHAR(100), -- workflow, node, connection, execution, etc.
    resource_id UUID,
    
    -- Change details
    old_values JSONB,
    new_values JSONB,
    changes JSONB DEFAULT '{}'::jsonb, -- Detailed change information
    
    -- Context
    ip_address INET,
    user_agent TEXT,
    request_id VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workflow notifications table - Notifications and alerts
CREATE TABLE workflow_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
    execution_id UUID REFERENCES workflow_executions(id) ON DELETE CASCADE,
    
    -- Notification details
    type VARCHAR(50) NOT NULL, -- success, failure, timeout, user_action, etc.
    severity VARCHAR(50) NOT NULL, -- info, warning, error, critical
    
    -- Recipients
    recipient_type VARCHAR(50) NOT NULL, -- user, team, webhook, email
    recipient_id UUID, -- User ID or Team ID
    recipient_config JSONB DEFAULT '{}'::jsonb, -- Email address, webhook URL, etc.
    
    -- Message content
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending', -- pending, sent, failed, read
    sent_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Workflow indexes
CREATE INDEX idx_workflows_team_id ON workflows(team_id);
CREATE INDEX idx_workflows_project_id ON workflows(project_id);
CREATE INDEX idx_workflows_status ON workflows(status);
CREATE INDEX idx_workflows_created_by ON workflows(created_by);
CREATE INDEX idx_workflows_published ON workflows(is_published);
CREATE INDEX idx_workflows_template ON workflows(is_template);

-- Workflow nodes indexes
CREATE INDEX idx_workflow_nodes_workflow_id ON workflow_nodes(workflow_id);
CREATE INDEX idx_workflow_nodes_type ON workflow_nodes(node_type);
CREATE INDEX idx_workflow_nodes_category ON workflow_nodes(category);
CREATE INDEX idx_workflow_nodes_order ON workflow_nodes(workflow_id, order_index);

-- Workflow connections indexes
CREATE INDEX idx_workflow_connections_workflow_id ON workflow_connections(workflow_id);
CREATE INDEX idx_workflow_connections_source ON workflow_connections(source_node_id);
CREATE INDEX idx_workflow_connections_target ON workflow_connections(target_node_id);

-- Workflow executions indexes
CREATE INDEX idx_workflow_executions_workflow_id ON workflow_executions(workflow_id);
CREATE INDEX idx_workflow_executions_status ON workflow_executions(status);
CREATE INDEX idx_workflow_executions_team_id ON workflow_executions(team_id);
CREATE INDEX idx_workflow_executions_started_at ON workflow_executions(started_at);
CREATE INDEX idx_workflow_executions_trigger_type ON workflow_executions(trigger_type);

-- Workflow execution steps indexes
CREATE INDEX idx_workflow_execution_steps_execution_id ON workflow_execution_steps(execution_id);
CREATE INDEX idx_workflow_execution_steps_node_id ON workflow_execution_steps(node_id);
CREATE INDEX idx_workflow_execution_steps_status ON workflow_execution_steps(status);
CREATE INDEX idx_workflow_execution_steps_step_number ON workflow_execution_steps(execution_id, step_number);

-- Workflow triggers indexes
CREATE INDEX idx_workflow_triggers_workflow_id ON workflow_triggers(workflow_id);
CREATE INDEX idx_workflow_triggers_type ON workflow_triggers(trigger_type);
CREATE INDEX idx_workflow_triggers_active ON workflow_triggers(is_active);

-- Workflow schedules indexes
CREATE INDEX idx_workflow_schedules_workflow_id ON workflow_schedules(workflow_id);
CREATE INDEX idx_workflow_schedules_active ON workflow_schedules(is_active);
CREATE INDEX idx_workflow_schedules_next_execution ON workflow_schedules(next_execution_at);

-- Workflow analytics indexes
CREATE INDEX idx_workflow_analytics_workflow_id ON workflow_analytics(workflow_id);
CREATE INDEX idx_workflow_analytics_date ON workflow_analytics(date);

-- Workflow audit logs indexes
CREATE INDEX idx_workflow_audit_logs_workflow_id ON workflow_audit_logs(workflow_id);
CREATE INDEX idx_workflow_audit_logs_user_id ON workflow_audit_logs(user_id);
CREATE INDEX idx_workflow_audit_logs_action ON workflow_audit_logs(action);
CREATE INDEX idx_workflow_audit_logs_created_at ON workflow_audit_logs(created_at);

-- Workflow notifications indexes
CREATE INDEX idx_workflow_notifications_workflow_id ON workflow_notifications(workflow_id);
CREATE INDEX idx_workflow_notifications_execution_id ON workflow_notifications(execution_id);
CREATE INDEX idx_workflow_notifications_status ON workflow_notifications(status);
CREATE INDEX idx_workflow_notifications_recipient ON workflow_notifications(recipient_type, recipient_id);

-- ================================================
-- TRIGGERS FOR UPDATED_AT
-- ================================================

-- Add triggers for updated_at
CREATE TRIGGER update_workflows_updated_at BEFORE UPDATE ON workflows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_nodes_updated_at BEFORE UPDATE ON workflow_nodes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_connections_updated_at BEFORE UPDATE ON workflow_connections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_executions_updated_at BEFORE UPDATE ON workflow_executions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_execution_steps_updated_at BEFORE UPDATE ON workflow_execution_steps FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_triggers_updated_at BEFORE UPDATE ON workflow_triggers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_schedules_updated_at BEFORE UPDATE ON workflow_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_node_types_updated_at BEFORE UPDATE ON workflow_node_types FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_templates_updated_at BEFORE UPDATE ON workflow_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- INSERT DEFAULT NODE TYPES
-- ================================================

INSERT INTO workflow_node_types (name, category, display_name, description, icon, color, default_timeout_seconds, is_system) VALUES
-- Trigger nodes
('webhook_trigger', 'trigger', 'Webhook Trigger', 'Start workflow when a webhook is received', 'webhook', '#4F46E5', 30, true),
('cron_trigger', 'trigger', 'Cron Trigger', 'Start workflow on a schedule', 'clock', '#4F46E5', 30, true),
('manual_trigger', 'trigger', 'Manual Trigger', 'Start workflow manually', 'play', '#4F46E5', 30, true),
('event_trigger', 'trigger', 'Event Trigger', 'Start workflow when an event occurs', 'zap', '#4F46E5', 30, true),

-- Action nodes
('http_request', 'api', 'HTTP Request', 'Make HTTP requests to external APIs', 'globe', '#059669', 300, true),
('database_query', 'database', 'Database Query', 'Execute database queries', 'database', '#DC2626', 300, true),
('send_email', 'communication', 'Send Email', 'Send email notifications', 'mail', '#7C3AED', 120, true),
('send_slack', 'communication', 'Send Slack Message', 'Send messages to Slack', 'message-circle', '#059669', 120, true),
('send_webhook', 'api', 'Send Webhook', 'Send webhook to external services', 'send', '#4F46E5', 120, true),
('file_operation', 'storage', 'File Operation', 'Read, write, or process files', 'file', '#B45309', 300, true),
('transform_data', 'data', 'Transform Data', 'Transform and process data', 'git-branch', '#EC4899', 300, true),
('ai_completion', 'ai', 'AI Completion', 'Generate text using AI models', 'brain', '#8B5CF6', 600, true),
('image_processing', 'ai', 'Image Processing', 'Process and analyze images', 'image', '#EF4444', 600, true),

-- Logic nodes
('condition', 'logic', 'Condition', 'Add conditional logic to workflows', 'git-branch', '#F59E0B', 60, true),
('switch', 'logic', 'Switch', 'Multi-branch conditional logic', 'toggle-left', '#F59E0B', 60, true),
('loop', 'logic', 'Loop', 'Iterate over data sets', 'repeat', '#F59E0B', 300, true),
('delay', 'logic', 'Delay', 'Add delays between steps', 'clock', '#F59E0B', 60, true),

-- Utility nodes
('set_variable', 'utility', 'Set Variable', 'Set workflow variables', 'variable', '#6B7280', 30, true),
('get_variable', 'utility', 'Get Variable', 'Get workflow variables', 'archive', '#6B7280', 30, true),
('log_message', 'utility', 'Log Message', 'Add logging to workflows', 'message-square', '#6B7280', 30, true),
('notification', 'communication', 'Notification', 'Send system notifications', 'bell', '#F59E0B', 60, true),

-- Integration nodes
('salesforce', 'integration', 'Salesforce', 'Integrate with Salesforce CRM', 'cloud', '#0EA5E9', 300, true),
('stripe', 'integration', 'Stripe', 'Integrate with Stripe payment system', 'credit-card', '#0EA5E9', 300, true),
('google_sheets', 'integration', 'Google Sheets', 'Read and write Google Sheets', 'table', '#0EA5E9', 300, true),
('github', 'integration', 'GitHub', 'Integrate with GitHub', 'github', '#0EA5E9', 300, true);

COMMIT;