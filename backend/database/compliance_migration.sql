-- Compliance Reporting and Audit Trail Database Schema

-- Data Subject Requests (GDPR/CCPA)
CREATE TABLE data_subject_requests (
  id UUID PRIMARY KEY,
  requester_id VARCHAR(255) NOT NULL,
  request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('access', 'rectification', 'erasure', 'portability', 'restriction', 'objection', 'consent_withdrawal')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected', 'expired')),
  request_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  completion_date TIMESTAMP WITH TIME ZONE,
  verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
  processing_notes TEXT[],
  data_controller VARCHAR(255) NOT NULL,
  legal_basis VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- CCPA Consumer Requests
CREATE TABLE ccpa_requests (
  id UUID PRIMARY KEY,
  consumer_id VARCHAR(255) NOT NULL,
  request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('know', 'delete', 'opt_out', 'correct')),
  business_purpose TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
  request_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  completion_date TIMESTAMP WITH TIME ZONE,
  response_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Immutable Audit Log Entries
CREATE TABLE compliance_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id VARCHAR(255) NOT NULL UNIQUE,
  event_type VARCHAR(100) NOT NULL,
  event_category VARCHAR(50) NOT NULL CHECK (event_category IN ('compliance', 'data_access', 'security', 'privacy', 'system', 'user_action')),
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  user_id VARCHAR(255),
  user_email VARCHAR(255),
  organization_id VARCHAR(255) NOT NULL,
  ip_address INET,
  user_agent TEXT,
  resource VARCHAR(255),
  action VARCHAR(255) NOT NULL,
  outcome VARCHAR(20) NOT NULL CHECK (outcome IN ('success', 'failure', 'warning')),
  description TEXT NOT NULL,
  additional_data JSONB,
  chain_hash VARCHAR(64) NOT NULL,
  previous_hash VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- HIPAA-Specific Audit Log
CREATE TABLE hipaa_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id VARCHAR(255) NOT NULL UNIQUE,
  event_type VARCHAR(100) NOT NULL,
  event_category VARCHAR(50) NOT NULL CHECK (event_category IN ('data_access', 'data_modification', 'security', 'system', 'user_action')),
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  user_email VARCHAR(255),
  organization_id VARCHAR(255) NOT NULL,
  patient_id VARCHAR(255),
  hipaa_covered_entity VARCHAR(255),
  access_reason VARCHAR(255),
  ip_address INET,
  user_agent TEXT,
  resource VARCHAR(255),
  action VARCHAR(255) NOT NULL,
  outcome VARCHAR(20) NOT NULL CHECK (outcome IN ('success', 'failure', 'warning')),
  description TEXT NOT NULL,
  additional_data JSONB,
  chain_hash VARCHAR(64) NOT NULL,
  previous_hash VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Custom Compliance Rules
CREATE TABLE custom_compliance_rules (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  framework VARCHAR(100) NOT NULL,
  control_id VARCHAR(100),
  rule_type VARCHAR(20) NOT NULL CHECK (rule_type IN ('automated', 'manual', 'hybrid')),
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  conditions JSONB NOT NULL DEFAULT '[]',
  actions JSONB NOT NULL DEFAULT '[]',
  last_executed TIMESTAMP WITH TIME ZONE,
  execution_count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance Controls Framework
CREATE TABLE compliance_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  framework VARCHAR(100) NOT NULL,
  control_id VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  implementation_guidance TEXT,
  testing_procedures TEXT[],
  evidence_requirements TEXT[],
  owner VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'not_implemented' CHECK (status IN ('implemented', 'partially_implemented', 'not_implemented', 'not_applicable')),
  last_assessment_date TIMESTAMP WITH TIME ZONE,
  next_assessment_date TIMESTAMP WITH TIME ZONE,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(framework, control_id)
);

-- SOX Controls Documentation
CREATE TABLE sox_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id VARCHAR(100) NOT NULL,
  organization_id VARCHAR(255) NOT NULL,
  control_owner VARCHAR(255),
  description TEXT,
  control_type VARCHAR(100),
  testing_frequency VARCHAR(50),
  last_tested TIMESTAMP WITH TIME ZONE,
  next_test_date TIMESTAMP WITH TIME ZONE,
  effectiveness_rating VARCHAR(50),
  documentation JSONB,
  deficiencies JSONB DEFAULT '[]',
  remediation_plan TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'under_review', 'remediation_required')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SOX Control Deficiencies
CREATE TABLE sox_control_deficiencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  control_id VARCHAR(100) NOT NULL,
  deficiency_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT,
  identified_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  remediation_status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (remediation_status IN ('open', 'in_progress', 'remediated', 'accepted')),
  remediation_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SOC 2 Assessments
CREATE TABLE soc2_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  trust_services_criteria TEXT[] NOT NULL,
  assessment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  assessor VARCHAR(255),
  controls_tested INTEGER NOT NULL DEFAULT 0,
  controls_passed INTEGER NOT NULL DEFAULT 0,
  controls_failed INTEGER NOT NULL DEFAULT 0,
  deficiencies JSONB DEFAULT '[]',
  management_response JSONB,
  conclusion VARCHAR(100),
  report_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- SOC 2 Control Recommendations
CREATE TABLE soc2_control_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  control_id VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  priority VARCHAR(20) NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  category VARCHAR(100),
  estimated_effort VARCHAR(100),
  due_date TIMESTAMP WITH TIME ZONE,
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'dismissed')),
  created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PCI DSS Assessments
CREATE TABLE pci_dss_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  assessment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  assessor VARCHAR(255),
  requirements JSONB NOT NULL,
  requirements_passed INTEGER NOT NULL DEFAULT 0,
  requirements_failed INTEGER NOT NULL DEFAULT 0,
  compensating_controls JSONB DEFAULT '[]',
  timeline TIMESTAMP WITH TIME ZONE,
  findings JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  status VARCHAR(30) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'under_review')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Security Incidents
CREATE TABLE security_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  incident_type VARCHAR(100) NOT NULL,
  severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  affected_systems TEXT[],
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'contained', 'resolved', 'closed')),
  discovered_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_date TIMESTAMP WITH TIME ZONE,
  assigned_to VARCHAR(255),
  root_cause TEXT,
  remediation_actions TEXT[],
  lessons_learned TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Security Findings
CREATE TABLE security_findings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  violation_type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  control_id VARCHAR(100),
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'accepted', 'dismissed')),
  due_date TIMESTAMP WITH TIME ZONE,
  remediation_steps TEXT[],
  created_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_date TIMESTAMP WITH TIME ZONE,
  assigned_to VARCHAR(255),
  evidence JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance Report Schedules
CREATE TABLE compliance_report_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  report_type VARCHAR(100) NOT NULL,
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly')),
  recipients TEXT[] NOT NULL,
  custom_config JSONB DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  next_run_date TIMESTAMP WITH TIME ZONE NOT NULL,
  last_run_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance Reports Archive
CREATE TABLE compliance_reports_archive (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  report_type VARCHAR(100) NOT NULL,
  report_data JSONB NOT NULL,
  period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  generated_by VARCHAR(255),
  file_path VARCHAR(500),
  file_size INTEGER,
  checksum VARCHAR(64),
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- GDPR-specific: Data Processing Records
CREATE TABLE gdpr_data_processing_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  controller_id VARCHAR(255),
  processor_id VARCHAR(255),
  processing_activity VARCHAR(255) NOT NULL,
  purpose TEXT NOT NULL,
  legal_basis VARCHAR(255) NOT NULL,
  data_categories TEXT[] NOT NULL,
  data_subjects TEXT[] NOT NULL,
  recipients TEXT[],
  international_transfers BOOLEAN DEFAULT false,
  transfer_mechanism VARCHAR(100),
  retention_period VARCHAR(100),
  security_measures TEXT,
  documentation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data Protection Impact Assessments
CREATE TABLE data_protection_impact_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id VARCHAR(255) NOT NULL,
  assessment_title VARCHAR(255) NOT NULL,
  processing_activity VARCHAR(255) NOT NULL,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  necessity_proportionate BOOLEAN NOT NULL,
  risks_identified JSONB NOT NULL DEFAULT '[]',
  mitigations JSONB NOT NULL DEFAULT '[]',
  consulted_data_subject BOOLEAN DEFAULT false,
  consulted_authority BOOLEAN DEFAULT false,
  dpo_opinion TEXT,
  management_decision TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'under_review', 'approved', 'rejected')),
  created_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  reviewed_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Consent Management
CREATE TABLE consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  data_subject_id VARCHAR(255) NOT NULL,
  consent_type VARCHAR(100) NOT NULL,
  purpose TEXT NOT NULL,
  legal_basis VARCHAR(255) NOT NULL,
  consent_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (consent_status IN ('active', 'withdrawn', 'expired')),
  consent_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  withdrawal_date TIMESTAMP WITH TIME ZONE,
  expiry_date TIMESTAMP WITH TIME ZONE,
  evidence_url VARCHAR(500),
  ip_address INET,
  user_agent TEXT,
  consent_method VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_compliance_audit_logs_org_timestamp ON compliance_audit_logs(organization_id, timestamp);
CREATE INDEX idx_compliance_audit_logs_event_type ON compliance_audit_logs(event_type);
CREATE INDEX idx_compliance_audit_logs_severity ON compliance_audit_logs(severity);
CREATE INDEX idx_compliance_audit_logs_chain_hash ON compliance_audit_logs(chain_hash);

CREATE INDEX idx_hipaa_audit_log_org_timestamp ON hipaa_audit_log(organization_id, timestamp);
CREATE INDEX idx_hipaa_audit_log_user ON hipaa_audit_log(user_id);
CREATE INDEX idx_hipaa_audit_log_patient ON hipaa_audit_log(patient_id);

CREATE INDEX idx_data_subject_requests_requester ON data_subject_requests(requester_id);
CREATE INDEX idx_data_subject_requests_type_status ON data_subject_requests(request_type, status);
CREATE INDEX idx_data_subject_requests_due_date ON data_subject_requests(due_date);

CREATE INDEX idx_ccpa_requests_consumer ON ccpa_requests(consumer_id);
CREATE INDEX idx_ccpa_requests_type_status ON ccpa_requests(request_type, status);

CREATE INDEX idx_custom_rules_active_framework ON custom_compliance_rules(is_active, framework);
CREATE INDEX idx_custom_rules_last_executed ON custom_compliance_rules(last_executed);

CREATE INDEX idx_sox_controls_org ON sox_controls(organization_id);
CREATE INDEX idx_sox_controls_status ON sox_controls(status);
CREATE INDEX idx_sox_control_deficiencies_org ON sox_control_deficiencies(organization_id, status);

CREATE INDEX idx_soc2_assessments_org_date ON soc2_assessments(organization_id, assessment_date);
CREATE INDEX idx_pci_assessments_org_date ON pci_dss_assessments(organization_id, assessment_date);

CREATE INDEX idx_security_incidents_org_status ON security_incidents(organization_id, status);
CREATE INDEX idx_security_incidents_severity ON security_incidents(severity);

CREATE INDEX idx_security_findings_org_status ON security_findings(organization_id, status);
CREATE INDEX idx_security_findings_risk_level ON security_findings(risk_level);

CREATE INDEX idx_report_schedules_org_active ON compliance_report_schedules(organization_id, is_active);
CREATE INDEX idx_report_schedules_next_run ON compliance_report_schedules(next_run_date);

CREATE INDEX idx_consent_records_subject ON consent_records(data_subject_id);
CREATE INDEX idx_consent_records_status ON consent_records(consent_status);

-- Create functions for automated compliance checks
CREATE OR REPLACE FUNCTION check_audit_trail_integrity(org_id VARCHAR, start_ts TIMESTAMP, end_ts TIMESTAMP)
RETURNS BOOLEAN AS $$
DECLARE
  rec RECORD;
  prev_hash VARCHAR := '';
  hash_match BOOLEAN := true;
BEGIN
  FOR rec IN 
    SELECT chain_hash, previous_hash 
    FROM compliance_audit_logs 
    WHERE organization_id = org_id 
    AND timestamp >= start_ts 
    AND timestamp <= end_ts 
    ORDER BY timestamp
  LOOP
    IF rec.previous_hash != prev_hash THEN
      hash_match := false;
      BREAK;
    END IF;
    prev_hash := rec.chain_hash;
  END LOOP;
  
  RETURN hash_match;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate compliance score
CREATE OR REPLACE FUNCTION calculate_compliance_score(framework_type VARCHAR, org_id VARCHAR)
RETURNS DECIMAL AS $$
DECLARE
  total_controls INTEGER;
  compliant_controls INTEGER;
  score DECIMAL;
BEGIN
  SELECT COUNT(*) INTO total_controls
  FROM compliance_controls 
  WHERE framework = framework_type;

  SELECT COUNT(*) INTO compliant_controls
  FROM compliance_controls 
  WHERE framework = framework_type 
  AND status = 'implemented';

  IF total_controls = 0 THEN
    RETURN 0;
  END IF;

  score := (compliant_controls::DECIMAL / total_controls::DECIMAL) * 100;
  RETURN ROUND(score, 2);
END;
$$ LANGUAGE plpgsql;

-- Function to generate next assessment date
CREATE OR REPLACE FUNCTION calculate_next_assessment_date(last_assessment DATE, framework_type VARCHAR)
RETURNS DATE AS $$
DECLARE
  months_interval INTEGER;
BEGIN
  CASE framework_type
    WHEN 'SOC2' THEN months_interval := 12;
    WHEN 'ISO27001' THEN months_interval := 12;
    WHEN 'HIPAA' THEN months_interval := 12;
    WHEN 'PCI_DSS' THEN months_interval := 12;
    WHEN 'GDPR' THEN months_interval := 6;
    WHEN 'CCPA' THEN months_interval := 6;
    ELSE months_interval := 12;
  END CASE;

  RETURN last_assessment + (months_interval || ' months')::INTERVAL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update audit log chain hash
CREATE OR REPLACE FUNCTION update_audit_log_chain_hash()
RETURNS TRIGGER AS $$
DECLARE
  prev_hash VARCHAR;
  new_chain_hash VARCHAR;
BEGIN
  -- Get previous hash for this organization
  SELECT chain_hash INTO prev_hash
  FROM compliance_audit_logs
  WHERE organization_id = NEW.organization_id
  AND timestamp < NEW.timestamp
  ORDER BY timestamp DESC
  LIMIT 1;

  -- Set previous hash
  NEW.previous_hash := prev_hash;

  -- Calculate new chain hash
  new_chain_hash := encode(
    digest(
      NEW.event_id || NEW.timestamp::text || NEW.organization_id || 
      NEW.action || NEW.outcome || COALESCE(prev_hash, ''), 
      'sha256'
    ), 
    'hex'
  );

  NEW.chain_hash := new_chain_hash;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_audit_log_chain_hash
  BEFORE INSERT ON compliance_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION update_audit_log_chain_hash();

-- Similar trigger for HIPAA audit log
CREATE OR REPLACE FUNCTION update_hipaa_audit_log_chain_hash()
RETURNS TRIGGER AS $$
DECLARE
  prev_hash VARCHAR;
  new_chain_hash VARCHAR;
BEGIN
  SELECT chain_hash INTO prev_hash
  FROM hipaa_audit_log
  WHERE organization_id = NEW.organization_id
  AND timestamp < NEW.timestamp
  ORDER BY timestamp DESC
  LIMIT 1;

  NEW.previous_hash := prev_hash;

  new_chain_hash := encode(
    digest(
      NEW.event_id || NEW.timestamp::text || NEW.organization_id || 
      NEW.action || NEW.outcome || COALESCE(prev_hash, ''), 
      'sha256'
    ), 
    'hex'
  );

  NEW.chain_hash := new_chain_hash;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_hipaa_audit_log_chain_hash
  BEFORE INSERT ON hipaa_audit_log
  FOR EACH ROW
  EXECUTE FUNCTION update_hipaa_audit_log_chain_hash();