-- Advanced Security Features Database Schema
-- Migration: security_features

-- Security Settings Table
CREATE TABLE IF NOT EXISTS security_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    setting_key VARCHAR(100) NOT NULL,
    setting_value JSONB NOT NULL,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID,
    UNIQUE(organization_id, setting_key)
);

-- Security Policies Table
CREATE TABLE IF NOT EXISTS security_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    policy_name VARCHAR(100) NOT NULL,
    policy_type VARCHAR(50) NOT NULL, -- 'password', 'session', 'access_control', 'data_encryption', etc.
    policy_config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    is_mandatory BOOLEAN DEFAULT false,
    priority INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID,
    UNIQUE(organization_id, policy_name)
);

-- User Security Profiles
CREATE TABLE IF NOT EXISTS user_security_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    security_level VARCHAR(20) DEFAULT 'standard', -- 'basic', 'standard', 'high', 'critical'
    risk_score INTEGER DEFAULT 0,
    last_security_review TIMESTAMP WITH TIME ZONE,
    security_notes TEXT,
    is_locked BOOLEAN DEFAULT false,
    lock_reason TEXT,
    locked_at TIMESTAMP WITH TIME ZONE,
    locked_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, organization_id)
);

-- Two-Factor Authentication Configurations
CREATE TABLE IF NOT EXISTS two_factor_auth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    method VARCHAR(20) NOT NULL, -- 'totp', 'sms', 'email', 'hardware', 'biometric'
    provider VARCHAR(50), -- 'google', 'authy', 'sms', 'email', etc.
    secret_key TEXT, -- Encrypted
    phone_number VARCHAR(20), -- Encrypted
    email VARCHAR(255), -- Encrypted
    recovery_codes TEXT[], -- Encrypted array
    is_primary BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    verified_at TIMESTAMP WITH TIME ZONE,
    last_used TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SSO Providers Configuration
CREATE TABLE IF NOT EXISTS sso_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    provider_type VARCHAR(20) NOT NULL, -- 'saml', 'oauth2', 'oidc'
    provider_name VARCHAR(50) NOT NULL,
    provider_config JSONB NOT NULL,
    metadata XML, -- For SAML metadata
    certificate TEXT, -- For SAML signing
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    auto_provision_users BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(organization_id, provider_name)
);

-- SSO User Mappings
CREATE TABLE IF NOT EXISTS sso_user_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    sso_provider_id UUID NOT NULL REFERENCES sso_providers(id) ON DELETE CASCADE,
    external_user_id VARCHAR(255) NOT NULL,
    external_username VARCHAR(255),
    attributes JSONB,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(sso_provider_id, external_user_id)
);

-- IP Whitelisting
CREATE TABLE IF NOT EXISTS ip_whitelisting (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    ip_address CIDR NOT NULL,
    ip_range_start INET,
    ip_range_end INET,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    applies_to VARCHAR(20) DEFAULT 'all', -- 'all', 'admin', 'api', 'web'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID
);

-- Session Management
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    session_token TEXT NOT NULL UNIQUE,
    refresh_token TEXT UNIQUE,
    ip_address INET,
    user_agent TEXT,
    device_fingerprint TEXT,
    location_data JSONB,
    is_active BOOLEAN DEFAULT true,
    is_mobile BOOLEAN DEFAULT false,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    terminated_at TIMESTAMP WITH TIME ZONE,
    terminated_by UUID
);

-- Security Audit Log
CREATE TABLE IF NOT EXISTS security_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    user_id UUID,
    session_id UUID,
    event_type VARCHAR(50) NOT NULL,
    event_category VARCHAR(30) NOT NULL, -- 'authentication', 'authorization', 'data_access', 'system', 'threat'
    event_description TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'info', -- 'low', 'medium', 'high', 'critical'
    source_ip INET,
    user_agent TEXT,
    resource_accessed VARCHAR(255),
    additional_data JSONB,
    risk_score INTEGER DEFAULT 0,
    is_threat BOOLEAN DEFAULT false,
    threat_type VARCHAR(50),
    resolution_status VARCHAR(20) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'false_positive'
    resolved_by UUID,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance Reports
CREATE TABLE IF NOT EXISTS compliance_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    report_type VARCHAR(30) NOT NULL, -- 'SOC2', 'ISO27001', 'GDPR', 'HIPAA', 'PCI_DSS'
    report_name VARCHAR(100) NOT NULL,
    report_period_start DATE NOT NULL,
    report_period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'in_review', 'completed', 'submitted'
    report_data JSONB NOT NULL,
    controls_status JSONB, -- Status of various compliance controls
    findings JSONB, -- Any compliance findings or issues
    generated_by UUID,
    reviewed_by UUID,
    submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Threat Detection Rules
CREATE TABLE IF NOT EXISTS threat_detection_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    rule_name VARCHAR(100) NOT NULL,
    rule_type VARCHAR(30) NOT NULL, -- 'anomaly', 'pattern', 'behavioral', 'ml'
    rule_config JSONB NOT NULL,
    severity_threshold INTEGER DEFAULT 50, -- 0-100 scale
    is_active BOOLEAN DEFAULT true,
    false_positive_rate DECIMAL(3,2) DEFAULT 0.05,
    last_triggered TIMESTAMP WITH TIME ZONE,
    trigger_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID
);

-- Security Incidents
CREATE TABLE IF NOT EXISTS security_incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    incident_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL, -- 'low', 'medium', 'high', 'critical'
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    affected_users UUID[],
    affected_systems VARCHAR(100)[],
    detection_method VARCHAR(30), -- 'automated', 'manual', 'external_report'
    detection_rule_id UUID,
    status VARCHAR(20) DEFAULT 'open', -- 'open', 'investigating', 'contained', 'resolved', 'closed'
    assigned_to UUID,
    resolution_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_time_minutes INTEGER,
    business_impact VARCHAR(50),
    regulatory_notification_required BOOLEAN DEFAULT false,
    notification_sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data Encryption Keys
CREATE TABLE IF NOT EXISTS encryption_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    key_name VARCHAR(100) NOT NULL,
    key_type VARCHAR(30) NOT NULL, -- 'aes256', 'rsa4096', 'ed25519'
    key_purpose VARCHAR(50) NOT NULL, -- 'database', 'file_storage', 'api_communication', 'user_passwords'
    key_data TEXT NOT NULL, -- Encrypted private key or salt
    public_key TEXT, -- For asymmetric encryption
    key_version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    rotation_required BOOLEAN DEFAULT false,
    last_rotated TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(organization_id, key_name, key_version)
);

-- Security Assessments
CREATE TABLE IF NOT EXISTS security_assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    assessment_type VARCHAR(30) NOT NULL, -- 'vulnerability_scan', 'penetration_test', 'security_review', 'compliance_audit'
    assessment_name VARCHAR(100) NOT NULL,
    scope VARCHAR(100) NOT NULL,
    methodology VARCHAR(50),
    assessor VARCHAR(100),
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(20) DEFAULT 'planned', -- 'planned', 'in_progress', 'completed', 'cancelled'
    findings JSONB,
    risk_rating VARCHAR(20), -- 'low', 'medium', 'high', 'critical'
    recommendations JSONB,
    remediation_plan TEXT,
    report_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_security_settings_org_key ON security_settings(organization_id, setting_key);
CREATE INDEX idx_security_policies_org_type ON security_policies(organization_id, policy_type);
CREATE INDEX idx_user_security_profiles_user_org ON user_security_profiles(user_id, organization_id);
CREATE INDEX idx_two_factor_auth_user_org ON two_factor_auth(user_id, organization_id);
CREATE INDEX idx_sso_providers_org ON sso_providers(organization_id);
CREATE INDEX idx_sso_user_mappings_provider_user ON sso_user_mappings(sso_provider_id, external_user_id);
CREATE INDEX idx_ip_whitelisting_org_active ON ip_whitelisting(organization_id, is_active);
CREATE INDEX idx_user_sessions_user_active ON user_sessions(user_id, is_active);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_audit_log_org_event ON security_audit_log(organization_id, event_type);
CREATE INDEX idx_audit_log_severity_time ON security_audit_log(severity, created_at);
CREATE INDEX idx_audit_log_threat ON security_audit_log(is_threat, created_at);
CREATE INDEX idx_compliance_reports_org_type ON compliance_reports(organization_id, report_type);
CREATE INDEX idx_threat_rules_org_active ON threat_detection_rules(organization_id, is_active);
CREATE INDEX idx_security_incidents_org_status ON security_incidents(organization_id, status);
CREATE INDEX idx_encryption_keys_org_active ON encryption_keys(organization_id, is_active);
CREATE INDEX idx_security_assessments_org_type ON security_assessments(organization_id, assessment_type);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_security_settings_updated_at BEFORE UPDATE ON security_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_security_policies_updated_at BEFORE UPDATE ON security_policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_security_profiles_updated_at BEFORE UPDATE ON user_security_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_two_factor_auth_updated_at BEFORE UPDATE ON two_factor_auth FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sso_providers_updated_at BEFORE UPDATE ON sso_providers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sso_user_mappings_updated_at BEFORE UPDATE ON sso_user_mappings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ip_whitelisting_updated_at BEFORE UPDATE ON ip_whitelisting FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_compliance_reports_updated_at BEFORE UPDATE ON compliance_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_threat_detection_rules_updated_at BEFORE UPDATE ON threat_detection_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_security_incidents_updated_at BEFORE UPDATE ON security_incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_encryption_keys_updated_at BEFORE UPDATE ON encryption_keys FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_security_assessments_updated_at BEFORE UPDATE ON security_assessments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default security policies
INSERT INTO security_policies (organization_id, policy_name, policy_type, policy_config, description) VALUES 
(
    '00000000-0000-0000-0000-000000000000', 
    'Default Password Policy', 
    'password', 
    '{
        "minLength": 12,
        "requireUppercase": true,
        "requireLowercase": true,
        "requireNumbers": true,
        "requireSpecialChars": true,
        "maxAge": 90,
        "historyCount": 12,
        "lockoutThreshold": 5,
        "lockoutDuration": 30
    }', 
    'Default password complexity and rotation policy'
),
(
    '00000000-0000-0000-0000-000000000000', 
    'Default Session Policy', 
    'session', 
    '{
        "maxDuration": 480,
        "idleTimeout": 60,
        "concurrentSessions": 3,
        "requireReauthForSensitive": true,
        "secureCookies": true,
        "httpOnlyCookies": true,
        "sameSitePolicy": "strict"
    }', 
    'Default session management and timeout policy'
),
(
    '00000000-0000-0000-0000-000000000000', 
    'Default Access Control Policy', 
    'access_control', 
    '{
        "require MFA for admin": true,
        "require MFA for API access": true,
        "require MFA for sensitive data": true,
        "ipRestrictionEnabled": false,
        "allowedIPRanges": [],
        "geoBlockingEnabled": false,
        "blockedCountries": []
    }', 
    'Default access control and MFA requirements'
);

-- Insert default security settings
INSERT INTO security_settings (organization_id, setting_key, setting_value, description) VALUES 
(
    '00000000-0000-0000-0000-000000000000', 
    'encryption_settings', 
    '{
        "databaseEncryption": true,
        "fileEncryption": true,
        "apiEncryption": true,
        "algorithm": "AES-256-GCM",
        "keyRotationInterval": 90
    }', 
    'Data encryption configuration'
),
(
    '00000000-0000-0000-0000-000000000000', 
    'threat_detection', 
    '{
        "enabled": true,
        "mlDetection": true,
        "anomalyDetection": true,
        "realTimeMonitoring": true,
        "alertThreshold": 75,
        "autoResponse": false
    }', 
    'Threat detection configuration'
),
(
    '00000000-0000-0000-0000-000000000000', 
    'audit_logging', 
    '{
        "enabled": true,
        "logLevel": "info",
        "retentionPeriod": 2555,
        "includeMetadata": true,
        "realTimeAlerts": true,
        "complianceLogging": true
    }', 
    'Security audit logging configuration'
);

COMMIT;