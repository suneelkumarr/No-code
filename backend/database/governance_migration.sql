-- Data Governance and Compliance Migration
-- PostgreSQL migration for governance policies, permissions, and audit logs

-- ================================================
-- DATA CLASSIFICATION AND SENSITIVITY LEVELS
-- ================================================

-- Create data sensitivity levels table
CREATE TABLE data_sensitivity_levels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    level VARCHAR(50) NOT NULL UNIQUE, -- 'public', 'internal', 'confidential', 'restricted'
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color_code VARCHAR(7), -- hex color
    priority INTEGER DEFAULT 0,
    required_clearance VARCHAR(50), -- minimum clearance level required
    retention_days INTEGER, -- default retention period
    audit_required BOOLEAN DEFAULT true,
    encryption_required BOOLEAN DEFAULT false,
    access_controls JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data classification categories
CREATE TABLE data_classification_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES data_classification_categories(id),
    rules JSONB DEFAULT '{}'::jsonb, -- classification rules
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data assets catalog
CREATE TABLE data_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'database', 'file_system', 'api', 'data_warehouse', 'ai_model'
    location TEXT NOT NULL,
    sensitivity_level_id UUID REFERENCES data_sensitivity_levels(id),
    classification_category_id UUID REFERENCES data_classification_categories(id),
    owner_user_id UUID REFERENCES users(id),
    owner_team_id UUID REFERENCES teams(id),
    description TEXT,
    schema_metadata JSONB DEFAULT '{}'::jsonb, -- for databases/tables
    access_patterns JSONB DEFAULT '{}'::jsonb, -- access logs, frequency
    data_lineage JSONB DEFAULT '[]'::jsonb, -- upstream/downstream dependencies
    privacy_flags JSONB DEFAULT '{}'::jsonb, -- GDPR, CCPA flags
    compliance_frameworks JSONB DEFAULT '[]'::jsonb, -- GDPR, CCPA, HIPAA, SOC2, etc.
    tags JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data quality metrics
CREATE TABLE data_quality_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data_asset_id UUID REFERENCES data_assets(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL, -- 'completeness', 'accuracy', 'consistency', 'validity', 'timeliness'
    metric_value DECIMAL(5, 4), -- 0.0000 to 1.0000
    threshold DECIMAL(5, 4), -- acceptable threshold
    measurement_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb,
    issues_found JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- GOVERNANCE POLICIES AND RULES
-- ================================================

-- Create governance policy templates
CREATE TABLE governance_policy_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL, -- 'data_retention', 'access_control', 'privacy', 'compliance', 'security'
    description TEXT,
    framework VARCHAR(100), -- 'GDPR', 'CCPA', 'HIPAA', 'SOC2', 'ISO27001'
    template_content JSONB NOT NULL, -- policy template with placeholders
    variables JSONB DEFAULT '{}'::jsonb, -- variables for template customization
    applicable_sensitivity_levels JSONB DEFAULT '[]'::jsonb,
    applicable_data_types JSONB DEFAULT '[]'::jsonb,
    version VARCHAR(50) DEFAULT '1.0',
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create governance policies (instances)
CREATE TABLE governance_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    template_id UUID REFERENCES governance_policy_templates(id),
    category VARCHAR(100) NOT NULL,
    description TEXT,
    framework VARCHAR(100),
    policy_rules JSONB NOT NULL, -- actual policy rules
    scope JSONB NOT NULL, -- what resources it applies to
    enforcement_level VARCHAR(50) DEFAULT 'advisory', -- 'advisory', 'warning', 'block'
    conditions JSONB DEFAULT '{}'::jsonb, -- when policy applies
    actions JSONB DEFAULT '[]'::jsonb, -- actions to take when violated
    version VARCHAR(50) DEFAULT '1.0',
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'inactive', 'draft'
    priority INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    effective_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    effective_to TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create policy violations
CREATE TABLE policy_violations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_id UUID REFERENCES governance_policies(id),
    user_id UUID REFERENCES users(id),
    team_id UUID REFERENCES teams(id),
    resource_type VARCHAR(100), -- 'data_asset', 'user', 'project', 'api_call'
    resource_id UUID,
    violation_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    description TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'dismissed'
    resolution JSONB DEFAULT '{}'::jsonb,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- ================================================
-- ACCESS CONTROL AND PERMISSIONS
-- ================================================

-- Enhance existing roles table with additional governance columns
ALTER TABLE roles ADD COLUMN IF NOT EXISTS governance_scope JSONB DEFAULT '{}'::jsonb;
ALTER TABLE roles ADD COLUMN IF NOT EXISTS clearance_level VARCHAR(50) DEFAULT 'internal';
ALTER TABLE roles ADD COLUMN IF NOT EXISTS data_access_permissions JSONB DEFAULT '{}'::jsonb;

-- Create fine-grained permissions
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource_type VARCHAR(100) NOT NULL, -- 'data_asset', 'user', 'project', 'team', 'api'
    action VARCHAR(100) NOT NULL, -- 'read', 'write', 'delete', 'export', 'anonymize'
    condition_type VARCHAR(50), -- 'data_sensitivity', 'user_role', 'team_membership', 'time_based'
    conditions JSONB DEFAULT '{}'::jsonb,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create resource permissions (RBAC entries)
CREATE TABLE resource_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID NOT NULL,
    subject_type VARCHAR(50) NOT NULL, -- 'user', 'team', 'role'
    subject_id UUID NOT NULL,
    permissions JSONB NOT NULL, -- array of permissions
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    conditions JSONB DEFAULT '{}'::jsonb, -- additional conditions
    is_temporary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create access request workflow
CREATE TABLE access_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_user_id UUID REFERENCES users(id),
    requester_team_id UUID REFERENCES teams(id),
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID NOT NULL,
    requested_permissions JSONB NOT NULL,
    justification TEXT NOT NULL,
    urgency VARCHAR(50) DEFAULT 'normal', -- 'low', 'normal', 'high', 'emergency'
    expected_duration VARCHAR(100), -- '1_day', '1_week', '1_month', 'permanent'
    business_justification TEXT,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'denied', 'expired', 'revoked'
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    denied_by UUID REFERENCES users(id),
    denied_at TIMESTAMP WITH TIME ZONE,
    denial_reason TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create approval workflow for access requests
CREATE TABLE access_request_approvals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_request_id UUID REFERENCES access_requests(id) ON DELETE CASCADE,
    approver_user_id UUID REFERENCES users(id),
    approval_level INTEGER DEFAULT 1, -- for multi-level approvals
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'denied'
    comments TEXT,
    conditions JSONB DEFAULT '{}'::jsonb, -- additional conditions if approved
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- DATA RETENTION AND ARCHIVAL
-- ================================================

-- Create data retention policies
CREATE TABLE data_retention_policies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    resource_type VARCHAR(100) NOT NULL,
    sensitivity_levels JSONB DEFAULT '[]'::jsonb,
    retention_period_days INTEGER NOT NULL,
    archival_period_days INTEGER, -- days before permanent deletion
    archival_location TEXT,
    deletion_policy JSONB DEFAULT '{}'::jsonb,
    notification_settings JSONB DEFAULT '{}'::jsonb,
    exceptions JSONB DEFAULT '[]'::jsonb, -- exceptions to the policy
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data retention records
CREATE TABLE data_retention_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data_asset_id UUID REFERENCES data_assets(id),
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID NOT NULL,
    policy_id UUID REFERENCES data_retention_policies(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    retention_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    archival_scheduled_at TIMESTAMP WITH TIME ZONE,
    archival_completed_at TIMESTAMP WITH TIME ZONE,
    deletion_scheduled_at TIMESTAMP WITH TIME ZONE,
    deletion_completed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'archived', 'deleted', 'pending_deletion'
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create retention violation alerts
CREATE TABLE retention_violation_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_id UUID REFERENCES data_retention_policies(id),
    data_retention_record_id UUID REFERENCES data_retention_records(id),
    violation_type VARCHAR(100) NOT NULL, -- 'retention_expired', 'archival_overdue', 'deletion_overdue'
    severity VARCHAR(50) DEFAULT 'medium',
    description TEXT,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- ================================================
-- PRIVACY AND COMPLIANCE
-- ================================================

-- Create privacy compliance settings
CREATE TABLE privacy_compliance_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID, -- reference to organization/team
    gdpr_enabled BOOLEAN DEFAULT false,
    ccpa_enabled BOOLEAN DEFAULT false,
    data_processing_consent_required BOOLEAN DEFAULT true,
    data_minimization_enabled BOOLEAN DEFAULT true,
    right_to_be_forgotten_enabled BOOLEAN DEFAULT true,
    data_portability_enabled BOOLEAN DEFAULT true,
    consent_expiry_days INTEGER DEFAULT 365,
    data_retention_override_days INTEGER,
    cookie_consent_required BOOLEAN DEFAULT true,
    privacy_policy_url TEXT,
    data_controller_info JSONB DEFAULT '{}'::jsonb,
    dpo_contact_info JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data subject requests (GDPR/CCPA rights)
CREATE TABLE data_subject_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_email VARCHAR(255) NOT NULL,
    requester_name VARCHAR(255),
    request_type VARCHAR(100) NOT NULL, -- 'access', 'rectification', 'erasure', 'portability', 'restriction', 'objection'
    request_details JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'received', -- 'received', 'processing', 'completed', 'rejected', 'requires_additional_info'
    priority VARCHAR(50) DEFAULT 'normal',
    data_controller_response TEXT,
    verification_method VARCHAR(100), -- how requester's identity was verified
    verification_completed_at TIMESTAMP WITH TIME ZONE,
    data_found JSONB DEFAULT '[]'::jsonb, -- what data was found
    actions_taken JSONB DEFAULT '[]'::jsonb, -- what actions were performed
    request_received_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deadline_compliance_due_at TIMESTAMP WITH TIME ZONE, -- 30 days for GDPR
    response_sent_at TIMESTAMP WITH TIME ZONE,
    handled_by UUID REFERENCES users(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create consent records
CREATE TABLE consent_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    consent_type VARCHAR(100) NOT NULL, -- 'data_processing', 'marketing', 'analytics', 'cookies', 'third_party'
    purpose TEXT NOT NULL,
    legal_basis VARCHAR(100), -- 'consent', 'contract', 'legal_obligation', 'legitimate_interest', 'vital_interests'
    consent_given BOOLEAN NOT NULL,
    consent_method VARCHAR(100), -- 'explicit_opt_in', 'implied_consent', 'opt_out', 'necessary'
    consent_version VARCHAR(50),
    withdrawn_at TIMESTAMP WITH TIME ZONE,
    withdrawn_reason TEXT,
    expiry_date TIMESTAMP WITH TIME ZONE,
    ip_address INET,
    user_agent TEXT,
    consent_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- ENHANCED AUDIT LOGGING
-- ================================================

-- Create comprehensive audit events
CREATE TABLE governance_audit_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    session_id VARCHAR(255),
    event_type VARCHAR(100) NOT NULL, -- 'data_access', 'data_modification', 'policy_violation', 'access_request', 'consent_change'
    event_category VARCHAR(100) NOT NULL, -- 'security', 'privacy', 'compliance', 'data_governance'
    action VARCHAR(100) NOT NULL, -- 'create', 'read', 'update', 'delete', 'export', 'anonymize', 'share'
    resource_type VARCHAR(100),
    resource_id UUID,
    resource_name VARCHAR(255),
    data_sensitivity_level VARCHAR(50),
    policy_context JSONB DEFAULT '{}'::jsonb, -- which policies were evaluated
    permission_check_results JSONB DEFAULT '[]'::jsonb,
    previous_values JSONB,
    new_values JSONB,
    reason TEXT,
    business_context JSONB DEFAULT '{}'::jsonb,
    location_data JSONB DEFAULT '{}'::jsonb, -- IP, location, device info
    compliance_flags JSONB DEFAULT '{}'::jsonb,
    risk_assessment JSONB DEFAULT '{}'::jsonb,
    outcome VARCHAR(50) NOT NULL, -- 'success', 'denied', 'partial', 'error'
    error_details TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create audit log retention
CREATE TABLE audit_log_retention (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    retention_days INTEGER NOT NULL,
    archive_after_days INTEGER NOT NULL,
    compression_enabled BOOLEAN DEFAULT true,
    encryption_enabled BOOLEAN DEFAULT true,
    last_archived_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- COMPLIANCE REPORTING
-- ================================================

-- Create compliance reports
CREATE TABLE compliance_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    framework VARCHAR(100) NOT NULL, -- 'GDPR', 'CCPA', 'HIPAA', 'SOC2', 'ISO27001'
    report_type VARCHAR(100) NOT NULL, -- 'quarterly', 'annual', 'on_demand', 'incident'
    status VARCHAR(50) DEFAULT 'generating', -- 'generating', 'completed', 'failed'
    generation_started_at TIMESTAMP WITH TIME ZONE,
    generation_completed_at TIMESTAMP WITH TIME ZONE,
    report_data JSONB NOT NULL, -- the actual report data
    metrics_summary JSONB DEFAULT '{}'::jsonb,
    violations_found INTEGER DEFAULT 0,
    recommendations JSONB DEFAULT '[]'::jsonb,
    generated_by UUID REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    file_location TEXT, -- if report is exported to file
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create compliance metrics
CREATE TABLE compliance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(100) NOT NULL,
    framework VARCHAR(100) NOT NULL,
    metric_category VARCHAR(100) NOT NULL, -- 'security', 'privacy', 'data_governance', 'access_control'
    current_value DECIMAL(10, 4),
    target_value DECIMAL(10, 4),
    threshold_warning DECIMAL(10, 4),
    threshold_critical DECIMAL(10, 4),
    measurement_date DATE DEFAULT CURRENT_DATE,
    trend VARCHAR(20), -- 'improving', 'declining', 'stable'
    calculation_method TEXT,
    data_source JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================
-- INDEXES FOR PERFORMANCE
-- ================================================

-- Data classification indexes
CREATE INDEX idx_data_assets_sensitivity_level ON data_assets(sensitivity_level_id);
CREATE INDEX idx_data_assets_classification_category ON data_assets(classification_category_id);
CREATE INDEX idx_data_assets_owner_user ON data_assets(owner_user_id);
CREATE INDEX idx_data_assets_owner_team ON data_assets(owner_team_id);
CREATE INDEX idx_data_assets_type ON data_assets(type);
CREATE INDEX idx_data_assets_tags ON data_assets USING GIN(tags);

-- Policy and governance indexes
CREATE INDEX idx_governance_policies_category ON governance_policies(category);
CREATE INDEX idx_governance_policies_status ON governance_policies(status);
CREATE INDEX idx_governance_policies_framework ON governance_policies(framework);
CREATE INDEX idx_policy_violations_policy_id ON policy_violations(policy_id);
CREATE INDEX idx_policy_violations_status ON policy_violations(status);
CREATE INDEX idx_policy_violations_detected_at ON policy_violations(detected_at);

-- Access control indexes
CREATE INDEX idx_resource_permissions_resource ON resource_permissions(resource_type, resource_id);
CREATE INDEX idx_resource_permissions_subject ON resource_permissions(subject_type, subject_id);
CREATE INDEX idx_access_requests_requester ON access_requests(requester_user_id);
CREATE INDEX idx_access_requests_status ON access_requests(status);
CREATE INDEX idx_access_requests_resource ON access_requests(resource_type, resource_id);
CREATE INDEX idx_access_request_approvals_request ON access_request_approvals(access_request_id);
CREATE INDEX idx_access_request_approvals_approver ON access_request_approvals(approver_user_id);

-- Retention and archival indexes
CREATE INDEX idx_data_retention_records_asset ON data_retention_records(data_asset_id);
CREATE INDEX idx_data_retention_records_status ON data_retention_records(status);
CREATE INDEX idx_data_retention_records_expires ON data_retention_records(retention_expires_at);
CREATE INDEX idx_retention_violation_alerts_policy ON retention_violation_alerts(policy_id);

-- Privacy and compliance indexes
CREATE INDEX idx_data_subject_requests_email ON data_subject_requests(requester_email);
CREATE INDEX idx_data_subject_requests_type ON data_subject_requests(request_type);
CREATE INDEX idx_data_subject_requests_status ON data_subject_requests(status);
CREATE INDEX idx_consent_records_user ON consent_records(user_id);
CREATE INDEX idx_consent_records_type ON consent_records(consent_type);

-- Audit indexes
CREATE INDEX idx_governance_audit_events_user ON governance_audit_events(user_id);
CREATE INDEX idx_governance_audit_events_team ON governance_audit_events(team_id);
CREATE INDEX idx_governance_audit_events_type ON governance_audit_events(event_type);
CREATE INDEX idx_governance_audit_events_category ON governance_audit_events(event_category);
CREATE INDEX idx_governance_audit_events_resource ON governance_audit_events(resource_type, resource_id);
CREATE INDEX idx_governance_audit_events_created_at ON governance_audit_events(created_at);

-- Compliance reporting indexes
CREATE INDEX idx_compliance_reports_framework ON compliance_reports(framework);
CREATE INDEX idx_compliance_reports_type ON compliance_reports(report_type);
CREATE INDEX idx_compliance_reports_status ON compliance_reports(status);
CREATE INDEX idx_compliance_metrics_framework ON compliance_metrics(framework);
CREATE INDEX idx_compliance_metrics_category ON compliance_metrics(metric_category);

-- ================================================
-- TRIGGERS FOR AUTOMATED UPDATES
-- ================================================

-- Add triggers for updated_at
CREATE TRIGGER update_data_sensitivity_levels_updated_at 
    BEFORE UPDATE ON data_sensitivity_levels 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_classification_categories_updated_at 
    BEFORE UPDATE ON data_classification_categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_assets_updated_at 
    BEFORE UPDATE ON data_assets 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_governance_policy_templates_updated_at 
    BEFORE UPDATE ON governance_policy_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_governance_policies_updated_at 
    BEFORE UPDATE ON governance_policies 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_retention_policies_updated_at 
    BEFORE UPDATE ON data_retention_policies 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_privacy_compliance_settings_updated_at 
    BEFORE UPDATE ON privacy_compliance_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_audit_log_retention_updated_at 
    BEFORE UPDATE ON audit_log_retention 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- INITIAL DATA SETUP
-- ================================================

-- Insert default data sensitivity levels
INSERT INTO data_sensitivity_levels (level, name, description, color_code, priority, required_clearance, retention_days, encryption_required) VALUES
('public', 'Public', 'Information that can be freely shared', '#22C55E', 1, 'none', 365, false),
('internal', 'Internal', 'Internal company information', '#3B82F6', 2, 'employee', 1095, false),
('confidential', 'Confidential', 'Sensitive business information', '#F59E0B', 3, 'manager', 2555, true),
('restricted', 'Restricted', 'Highly sensitive information', '#EF4444', 4, 'executive', 3650, true);

-- Insert default data classification categories
INSERT INTO data_classification_categories (name, description, rules) VALUES
('Personal Data', 'Data that can identify individuals', '{"gdpr_relevant": true, "requires_consent": true}'::jsonb),
('Financial Data', 'Financial and payment information', '{"encryption_required": true, "access_logging": true}'::jsonb),
('Health Data', 'Medical and health information', '{"hipaa_relevant": true, "special_handling": true}'::jsonb),
('Intellectual Property', 'Company IP, patents, trade secrets', '{"high_restriction": true, "audit_trail": true}'::jsonb),
('Customer Data', 'Customer information and records', '{"customer_privacy": true, "retention_policy": true}'::jsonb),
('Employee Data', 'HR and employee information', '{"privacy_protection": true, "limited_access": true}'::jsonb);

-- Insert default governance policy templates
INSERT INTO governance_policy_templates (name, category, description, framework, template_content, variables, applicable_sensitivity_levels, applicable_data_types) VALUES
('GDPR Data Processing', 'privacy', 'GDPR-compliant data processing requirements', 'GDPR',
'{"name": "GDPR Data Processing", "rules": ["Process only with lawful basis", "Ensure data minimization", "Provide data subject rights", "Report breaches within 72 hours"]}'::jsonb,
'{"lawful_bases": ["consent", "contract", "legal_obligation"], "breach_reporting_hours": 72}'::jsonb,
'["internal", "confidential", "restricted"]'::jsonb,
'["personal_data", "customer_data"]'::jsonb),

('Data Retention Policy', 'data_retention', 'Automated data retention and deletion', 'General',
'{"name": "Data Retention Policy", "rules": ["Automatic retention enforcement", "Archive before deletion", "Notify owners before deletion"]}'::jsonb,
'{"retention_periods": {"public": 365, "internal": 1095, "confidential": 2555, "restricted": 3650}}'::jsonb,
'["public", "internal", "confidential", "restricted"]'::jsonb,
'["all"]'::jsonb),

('Access Control Policy', 'access_control', 'Role-based access control requirements', 'General',
'{"name": "Access Control Policy", "rules": ["Principle of least privilege", "Regular access reviews", "Temporary access expiration", "Audit all access"]}'::jsonb,
'{"review_frequency_days": 90, "max_temp_access_days": 30}'::jsonb,
'["internal", "confidential", "restricted"]'::jsonb,
'["all"]'::jsonb);

-- Insert default permissions
INSERT INTO permissions (resource_type, action, condition_type, conditions, description) VALUES
('data_asset', 'read', 'data_sensitivity', '{"max_level": "restricted"}', 'Read data based on sensitivity level'),
('data_asset', 'write', 'data_sensitivity', '{"max_level": "confidential"}', 'Write/update data based on sensitivity level'),
('data_asset', 'delete', 'data_sensitivity', '{"max_level": "internal"}', 'Delete data based on sensitivity level'),
('data_asset', 'export', 'data_sensitivity', '{"max_level": "internal"}', 'Export data based on sensitivity level'),
('user', 'view_profile', 'team_membership', '{}', 'View user profile information'),
('project', 'access', 'team_membership', '{}', 'Access project resources'),
('api', 'call', 'rate_limit', '{"requests_per_hour": 1000}', 'API access with rate limiting');

-- Insert default audit log retention policies
INSERT INTO audit_log_retention (table_name, retention_days, archive_after_days, compression_enabled, encryption_enabled) VALUES
('governance_audit_events', 2555, 365, true, true), -- 7 years retention
('policy_violations', 1825, 365, true, true), -- 5 years retention
('access_requests', 1095, 365, true, true), -- 3 years retention
('data_subject_requests', 2555, 365, true, true), -- GDPR requirement
('consent_records', 1825, 365, true, true), -- 5 years retention
('retention_violation_alerts', 1095, 365, true, true); -- 3 years retention

-- Insert default privacy compliance settings template
INSERT INTO privacy_compliance_settings (
    gdpr_enabled, ccpa_enabled, data_processing_consent_required, data_minimization_enabled,
    right_to_be_forgotten_enabled, data_portability_enabled, consent_expiry_days,
    cookie_consent_required
) VALUES 
(true, true, true, true, true, true, 365, true);

COMMIT;