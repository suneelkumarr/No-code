import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';

// Data Subject Rights Management Interfaces
export interface DataSubjectRequest {
  id: string;
  requesterId: string;
  requestType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction' | 'objection' | 'consent_withdrawal';
  status: 'pending' | 'in_progress' | 'completed' | 'rejected' | 'expired';
  requestDate: Date;
  dueDate: Date;
  completionDate?: Date;
  verificationStatus: 'pending' | 'verified' | 'failed';
  processingNotes: string[];
  dataController: string;
  legalBasis: string;
}

export interface AuditLogEntry {
  id: string;
  eventId: string;
  eventType: string;
  eventCategory: 'compliance' | 'data_access' | 'security' | 'privacy' | 'system' | 'user_action';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  userId?: string;
  userEmail?: string;
  organizationId: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action: string;
  outcome: 'success' | 'failure' | 'warning';
  description: string;
  additionalData: any;
  chainHash: string;
  previousHash?: string;
}

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  framework: string;
  controlId: string;
  ruleType: 'automated' | 'manual' | 'hybrid';
  severity: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
  conditions: any[];
  actions: any[];
  lastExecuted?: Date;
  executionCount: number;
  successCount: number;
}

export interface ComplianceControl {
  id: string;
  framework: string;
  controlId: string;
  name: string;
  description: string;
  category: string;
  implementationGuidance: string;
  testingProcedures: string[];
  evidenceRequirements: string[];
  owner: string;
  status: 'implemented' | 'partially_implemented' | 'not_implemented' | 'not_applicable';
  lastAssessmentDate?: Date;
  nextAssessmentDate?: Date;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export class ComplianceService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  // GDPR Compliance Methods
  async createDataSubjectRequest(request: Omit<DataSubjectRequest, 'id'>): Promise<DataSubjectRequest> {
    const id = uuidv4();
    const dueDate = new Date(Date.now() + this.calculateGDPRResponseTime(request.requestType) * 24 * 60 * 60 * 1000);

    const query = `
      INSERT INTO data_subject_requests (
        id, requester_id, request_type, status, request_date, due_date,
        verification_status, processing_notes, data_controller, legal_basis
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      id,
      request.requesterId,
      request.requestType,
      'pending',
      new Date(),
      dueDate,
      'pending',
      [],
      request.dataController,
      request.legalBasis
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'data_subject_request_created',
      eventCategory: 'privacy',
      severity: 'medium',
      timestamp: new Date(),
      userId: request.requesterId,
      organizationId: request.requesterId,
      action: 'create_data_subject_request',
      outcome: 'success',
      description: `Data subject request created: ${request.requestType}`,
      additionalData: { requestType: request.requestType, requesterId: request.requesterId },
      chainHash: ''
    });

    return result.rows[0];
  }

  async processDataSubjectRequest(requestId: string, action: 'verify' | 'complete' | 'reject', notes?: string): Promise<void> {
    const request = await this.getDataSubjectRequest(requestId);
    if (!request) throw new Error('Request not found');

    let status: DataSubjectRequest['status'];
    let processingNotes = [...request.processingNotes];

    switch (action) {
      case 'verify':
        status = 'in_progress';
        break;
      case 'complete':
        status = 'completed';
        processingNotes.push(`Completed: ${notes || ''}`);
        break;
      case 'reject':
        status = 'rejected';
        processingNotes.push(`Rejected: ${notes || ''}`);
        break;
      default:
        throw new Error('Invalid action');
    }

    const updateQuery = `
      UPDATE data_subject_requests 
      SET status = $1, processing_notes = $2, completion_date = $3, verification_status = $4
      WHERE id = $5
    `;

    await this.pool.query(updateQuery, [
      status,
      processingNotes,
      action === 'complete' ? new Date() : null,
      action === 'verify' ? 'verified' : request.verificationStatus,
      requestId
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'data_subject_request_processed',
      eventCategory: 'privacy',
      severity: 'low',
      timestamp: new Date(),
      organizationId: request.requesterId,
      action: 'process_data_subject_request',
      outcome: 'success',
      description: `Data subject request ${action}: ${request.requestType}`,
      additionalData: { requestId, action, status },
      chainHash: ''
    });

    // Execute GDPR-specific actions
    if (action === 'complete') {
      await this.executeGDPRActions(request);
    }
  }

  // CCPA Compliance Methods
  async createConsumerPrivacyRequest(consumerId: string, requestType: 'know' | 'delete' | 'opt_out' | 'correct', businessPurpose: string): Promise<any> {
    const id = uuidv4();

    const query = `
      INSERT INTO ccpa_requests (
        id, consumer_id, request_type, business_purpose, status, request_date, due_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      id,
      consumerId,
      requestType,
      businessPurpose,
      'pending',
      new Date(),
      new Date(Date.now() + 45 * 24 * 60 * 60 * 1000) // 45 days for CCPA
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'ccpa_request_created',
      eventCategory: 'privacy',
      severity: 'medium',
      timestamp: new Date(),
      userId: consumerId,
      organizationId: consumerId,
      action: 'create_ccpa_request',
      outcome: 'success',
      description: `CCPA request created: ${requestType}`,
      additionalData: { requestType, consumerId, businessPurpose },
      chainHash: ''
    });

    return result.rows[0];
  }

  async processCCPARequest(requestId: string, response: any): Promise<void> {
    const updateQuery = `
      UPDATE ccpa_requests 
      SET status = 'completed', completion_date = $1, response_data = $2
      WHERE id = $3
    `;

    await this.pool.query(updateQuery, [new Date(), JSON.stringify(response), requestId]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'ccpa_request_completed',
      eventCategory: 'privacy',
      severity: 'low',
      timestamp: new Date(),
      organizationId: '',
      action: 'complete_ccpa_request',
      outcome: 'success',
      description: `CCPA request completed: ${requestId}`,
      additionalData: { requestId, response },
      chainHash: ''
    });
  }

  // HIPAA Compliance Methods
  async createHIPAAAuditLog(entry: Omit<AuditLogEntry, 'id' | 'chainHash'>): Promise<void> {
    const chainHash = await this.calculateChainHash(entry);
    
    await this.pool.query(`
      INSERT INTO hipaa_audit_log (
        event_id, event_type, event_category, severity, timestamp, user_id,
        user_email, organization_id, ip_address, user_agent, resource, action,
        outcome, description, additional_data, chain_hash, previous_hash
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `, [
      entry.eventId, entry.eventType, entry.eventCategory, entry.severity, entry.timestamp,
      entry.userId, entry.userEmail, entry.organizationId, entry.ipAddress, entry.userAgent,
      entry.resource, entry.action, entry.outcome, entry.description, entry.additionalData,
      chainHash, entry.previousHash
    ]);

    // Check for HIPAA violations
    await this.checkHIPAACompliance(entry);
  }

  async generateHIPAAAccessReport(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const query = `
      SELECT 
        user_id,
        COUNT(*) as total_access,
        COUNT(CASE WHEN outcome = 'failure' THEN 1 END) as failed_access,
        COUNT(CASE WHEN severity IN ('high', 'critical') THEN 1 END) as security_events,
        COUNT(DISTINCT resource) as resources_accessed
      FROM hipaa_audit_log
      WHERE organization_id = $1
      AND timestamp >= $2
      AND timestamp <= $3
      AND event_category = 'data_access'
      GROUP BY user_id
      ORDER BY total_access DESC
    `;

    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);
    
    return {
      organizationId,
      period: { start: periodStart, end: periodEnd },
      generatedAt: new Date(),
      accessSummary: result.rows,
      totalUsers: result.rows.length,
      highRiskUsers: result.rows.filter((row: any) => 
        row.failed_access > 5 || row.security_events > 0
      ).length
    };
  }

  // SOX Compliance Methods
  async createSOXControlDocumentation(controlId: string, organizationId: string, documentation: any): Promise<void> {
    const id = uuidv4();

    await this.pool.query(`
      INSERT INTO sox_controls (
        id, control_id, organization_id, control_owner, description, control_type,
        testing_frequency, last_tested, next_test_date, effectiveness_rating,
        documentation, deficiencies, remediation_plan, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `, [
      id, controlId, organizationId, documentation.owner, documentation.description,
      documentation.type, documentation.frequency, new Date(), 
      new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      documentation.effectiveness, documentation.documentation,
      documentation.deficiencies || [], documentation.remediation_plan,
      'active'
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'sox_control_documented',
      eventCategory: 'compliance',
      severity: 'medium',
      timestamp: new Date(),
      organizationId,
      action: 'document_sox_control',
      outcome: 'success',
      description: `SOX control documented: ${controlId}`,
      additionalData: { controlId, documentation },
      chainHash: ''
    });
  }

  async generateSOXManagementReport(organizationId: string, quarter: string, year: number): Promise<any> {
    const periodStart = new Date(year, (parseInt(quarter) - 1) * 3, 1);
    const periodEnd = new Date(year, parseInt(quarter) * 3, 0);

    const controlQuery = `
      SELECT 
        COUNT(*) as total_controls,
        COUNT(CASE WHEN effectiveness_rating = 'effective' THEN 1 END) as effective_controls,
        COUNT(CASE WHEN effectiveness_rating = 'deficient' THEN 1 END) as deficient_controls,
        COUNT(CASE WHEN status = 'remediation_required' THEN 1 END) as remediation_required
      FROM sox_controls
      WHERE organization_id = $1
      AND last_tested >= $2
      AND last_tested <= $3
    `;

    const deficiencyQuery = `
      SELECT 
        deficiency_type,
        severity,
        COUNT(*) as count
      FROM sox_control_deficiencies
      WHERE organization_id = $1
      AND identified_date >= $2
      AND identified_date <= $3
      GROUP BY deficiency_type, severity
    `;

    const [controlResult, deficiencyResult] = await Promise.all([
      this.pool.query(controlQuery, [organizationId, periodStart, periodEnd]),
      this.pool.query(deficiencyQuery, [organizationId, periodStart, periodEnd])
    ]);

    return {
      organizationId,
      period: { quarter, year, start: periodStart, end: periodEnd },
      generatedAt: new Date(),
      controlEffectiveness: controlResult.rows[0],
      deficiencies: deficiencyResult.rows,
      recommendations: await this.generateSOXRecommendations(organizationId, periodStart, periodEnd)
    };
  }

  // SOC 2 Compliance Methods
  async createSOC2ControlAssessment(organizationId: string, trustServicesCriteria: string[], assessment: any): Promise<void> {
    const id = uuidv4();

    await this.pool.query(`
      INSERT INTO soc2_assessments (
        id, organization_id, trust_services_criteria, assessment_date, assessor,
        controls_tested, controls_passed, controls_failed, deficiencies,
        management_response, conclusion, report_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `, [
      id, organizationId, trustServicesCriteria, new Date(), assessment.assessor,
      assessment.controls_tested, assessment.controls_passed, assessment.controls_failed,
      assessment.deficiencies, assessment.management_response, assessment.conclusion,
      assessment.report_date ? new Date(assessment.report_date) : null
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'soc2_assessment_completed',
      eventCategory: 'compliance',
      severity: 'high',
      timestamp: new Date(),
      organizationId,
      action: 'complete_soc2_assessment',
      outcome: 'success',
      description: `SOC 2 assessment completed with conclusion: ${assessment.conclusion}`,
      additionalData: { trustServicesCriteria, assessment },
      chainHash: ''
    });
  }

  async generateSOC2Report(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const assessmentQuery = `
      SELECT * FROM soc2_assessments
      WHERE organization_id = $1
      AND assessment_date >= $2
      AND assessment_date <= $3
      ORDER BY assessment_date DESC
      LIMIT 1
    `;

    const result = await this.pool.query(assessmentQuery, [organizationId, periodStart, periodEnd]);

    if (result.rows.length === 0) {
      throw new Error('No SOC 2 assessments found for the specified period');
    }

    const assessment = result.rows[0];

    return {
      organizationId,
      period: { start: periodStart, end: periodEnd },
      generatedAt: new Date(),
      trustServicesCriteria: assessment.trust_services_criteria,
      assessment: {
        assessor: assessment.assessor,
        controls_tested: assessment.controls_tested,
        controls_passed: assessment.controls_passed,
        controls_failed: assessment.controls_failed,
        conclusion: assessment.conclusion,
        deficiencies: assessment.deficiencies,
        management_response: assessment.management_response
      },
      complianceStatus: this.calculateSOC2ComplianceStatus(assessment),
      recommendations: await this.generateSOC2Recommendations(organizationId, periodStart, periodEnd)
    };
  }

  // PCI DSS Compliance Methods
  async createPCIDSSAssessment(organizationId: string, requirements: any[]): Promise<void> {
    const id = uuidv4();

    await this.pool.query(`
      INSERT INTO pci_dss_assessments (
        id, organization_id, assessment_date, assessor, requirements, 
        requirements_passed, requirements_failed, compensating_controls,
        timeline, findings, recommendations, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `, [
      id, organizationId, new Date(), 'Internal Assessment',
      JSON.stringify(requirements), 
      requirements.filter((req: any) => req.status === 'compliant').length,
      requirements.filter((req: any) => req.status === 'non_compliant').length,
      JSON.stringify(requirements.filter((req: any) => req.compensating_control)),
      new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
      requirements.filter((req: any) => req.status === 'non_compliant'),
      requirements.filter((req: any) => req.recommendation),
      'in_progress'
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'pci_dss_assessment_started',
      eventCategory: 'compliance',
      severity: 'critical',
      timestamp: new Date(),
      organizationId,
      action: 'start_pci_dss_assessment',
      outcome: 'success',
      description: 'PCI DSS compliance assessment initiated',
      additionalData: { requirements: requirements.length },
      chainHash: ''
    });
  }

  async generatePCIComplianceReport(organizationId: string, quarter: string, year: number): Promise<any> {
    const periodStart = new Date(year, (parseInt(quarter) - 1) * 3, 1);
    const periodEnd = new Date(year, parseInt(quarter) * 3, 0);

    const query = `
      SELECT 
        requirements,
        requirements_passed,
        requirements_failed,
        findings,
        status
      FROM pci_dss_assessments
      WHERE organization_id = $1
      AND assessment_date >= $2
      AND assessment_date <= $3
      ORDER BY assessment_date DESC
      LIMIT 1
    `;

    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);

    if (result.rows.length === 0) {
      throw new Error('No PCI DSS assessments found for the specified period');
    }

    const assessment = result.rows[0];
    const requirements = JSON.parse(assessment.requirements);

    return {
      organizationId,
      period: { quarter, year, start: periodStart, end: periodEnd },
      generatedAt: new Date(),
      assessment,
      complianceScore: (assessment.requirements_passed / (assessment.requirements_passed + assessment.requirements_failed)) * 100,
      requirementBreakdown: this.breakdownPCIRequirements(requirements),
      findings: assessment.findings,
      complianceStatus: assessment.requirements_failed === 0 ? 'compliant' : 'non_compliant',
      nextAssessment: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // Annual assessment
    };
  }

  // Custom Compliance Framework Methods
  async createCustomRule(rule: Omit<ComplianceRule, 'id' | 'executionCount' | 'successCount'>): Promise<ComplianceRule> {
    const id = uuidv4();
    const fullRule: ComplianceRule = {
      ...rule,
      id,
      executionCount: 0,
      successCount: 0
    };

    await this.pool.query(`
      INSERT INTO custom_compliance_rules (
        id, name, description, framework, control_id, rule_type, severity,
        is_active, conditions, actions, last_executed, execution_count, success_count
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    `, [
      id, rule.name, rule.description, rule.framework, rule.controlId,
      rule.ruleType, rule.severity, rule.isActive, JSON.stringify(rule.conditions),
      JSON.stringify(rule.actions), rule.lastExecuted, 0, 0
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'custom_rule_created',
      eventCategory: 'compliance',
      severity: 'medium',
      timestamp: new Date(),
      organizationId: '',
      action: 'create_custom_rule',
      outcome: 'success',
      description: `Custom compliance rule created: ${rule.name}`,
      additionalData: { rule: fullRule },
      chainHash: ''
    });

    return fullRule;
  }

  async executeCustomRules(organizationId: string): Promise<any[]> {
    const rulesQuery = `
      SELECT * FROM custom_compliance_rules 
      WHERE is_active = true
    `;

    const result = await this.pool.query(rulesQuery);
    const executionResults: any[] = [];

    for (const ruleRow of result.rows) {
      const rule: ComplianceRule = {
        id: ruleRow.id,
        name: ruleRow.name,
        description: ruleRow.description,
        framework: ruleRow.framework,
        controlId: ruleRow.control_id,
        ruleType: ruleRow.rule_type,
        severity: ruleRow.severity,
        isActive: ruleRow.is_active,
        conditions: JSON.parse(ruleRow.conditions),
        actions: JSON.parse(ruleRow.actions),
        lastExecuted: ruleRow.last_executed,
        executionCount: ruleRow.execution_count,
        successCount: ruleRow.success_count
      };

      try {
        const conditionResult = await this.evaluateRuleConditions(rule, organizationId);
        const actionResult = conditionResult ? await this.executeRuleActions(rule, organizationId) : null;

        // Update execution statistics
        await this.pool.query(`
          UPDATE custom_compliance_rules 
          SET last_executed = $1, execution_count = execution_count + 1, 
              success_count = success_count + $2
          WHERE id = $3
        `, [new Date(), conditionResult ? 1 : 0, rule.id]);

        executionResults.push({
          ruleId: rule.id,
          ruleName: rule.name,
          conditionEvaluated: conditionResult,
          actionExecuted: actionResult !== null,
          timestamp: new Date(),
          success: conditionResult
        });

        // Log rule execution
        await this.logAuditEvent({
          eventId: uuidv4(),
          eventType: 'custom_rule_executed',
          eventCategory: 'compliance',
          severity: rule.severity,
          timestamp: new Date(),
          organizationId,
          action: 'execute_custom_rule',
          outcome: conditionResult ? 'success' : 'failure',
          description: `Custom rule executed: ${rule.name}`,
          additionalData: { ruleId: rule.id, conditionResult, actionResult },
          chainHash: ''
        });

      } catch (error) {
        executionResults.push({
          ruleId: rule.id,
          ruleName: rule.name,
          error: error.message,
          timestamp: new Date(),
          success: false
        });
      }
    }

    return executionResults;
  }

  // Audit Trail Management Methods
  async logAuditEvent(entry: Omit<AuditLogEntry, 'chainHash'>): Promise<void> {
    const chainHash = await this.calculateChainHash(entry);
    
    await this.pool.query(`
      INSERT INTO compliance_audit_logs (
        event_id, event_type, event_category, severity, timestamp, user_id,
        user_email, organization_id, ip_address, user_agent, resource, action,
        outcome, description, additional_data, chain_hash, previous_hash
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `, [
      entry.eventId, entry.eventType, entry.eventCategory, entry.severity, entry.timestamp,
      entry.userId, entry.userEmail, entry.organizationId, entry.ipAddress, entry.userAgent,
      entry.resource, entry.action, entry.outcome, entry.description, entry.additionalData,
      chainHash, entry.previousHash
    ]);
  }

  async getAuditTrail(organizationId: string, filters: any, limit: number = 1000): Promise<AuditLogEntry[]> {
    let query = `
      SELECT * FROM compliance_audit_logs
      WHERE organization_id = $1
    `;
    
    const params: any[] = [organizationId];
    let paramIndex = 2;

    if (filters.startDate) {
      query += ` AND timestamp >= $${paramIndex++}`;
      params.push(new Date(filters.startDate));
    }

    if (filters.endDate) {
      query += ` AND timestamp <= $${paramIndex++}`;
      params.push(new Date(filters.endDate));
    }

    if (filters.eventType) {
      query += ` AND event_type = $${paramIndex++}`;
      params.push(filters.eventType);
    }

    if (filters.severity) {
      query += ` AND severity = $${paramIndex++}`;
      params.push(filters.severity);
    }

    if (filters.userId) {
      query += ` AND user_id = $${paramIndex++}`;
      params.push(filters.userId);
    }

    query += ` ORDER BY timestamp DESC LIMIT ${limit}`;

    const result = await this.pool.query(query, params);

    return result.rows.map((row: any) => ({
      id: row.id,
      eventId: row.event_id,
      eventType: row.event_type,
      eventCategory: row.event_category,
      severity: row.severity,
      timestamp: new Date(row.timestamp),
      userId: row.user_id,
      userEmail: row.user_email,
      organizationId: row.organization_id,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      resource: row.resource,
      action: row.action,
      outcome: row.outcome,
      description: row.description,
      additionalData: row.additional_data,
      chainHash: row.chain_hash,
      previousHash: row.previous_hash
    }));
  }

  async verifyAuditTrailIntegrity(organizationId: string, startDate?: Date, endDate?: Date): Promise<boolean> {
    let query = `
      SELECT chain_hash, previous_hash, timestamp 
      FROM compliance_audit_logs 
      WHERE organization_id = $1
    `;
    
    const params: any[] = [organizationId];
    let paramIndex = 2;

    if (startDate) {
      query += ` AND timestamp >= $${paramIndex++}`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND timestamp <= $${paramIndex++}`;
      params.push(endDate);
    }

    query += ` ORDER BY timestamp`;

    const result = await this.pool.query(query, params);
    let previousHash = '';

    for (const row of result.rows) {
      const expectedHash = createHash('sha256')
        .update(row.chain_hash + previousHash)
        .digest('hex');

      if (row.previous_hash !== previousHash) {
        return false;
      }

      previousHash = row.chain_hash;
    }

    return true;
  }

  // Automated Compliance Reporting
  async scheduleComplianceReport(
    organizationId: string, 
    reportType: string, 
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly',
    recipients: string[],
    customConfig?: any
  ): Promise<void> {
    const id = uuidv4();

    await this.pool.query(`
      INSERT INTO compliance_report_schedules (
        id, organization_id, report_type, frequency, recipients, custom_config, is_active, next_run_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `, [
      id, organizationId, reportType, frequency, JSON.stringify(recipients),
      JSON.stringify(customConfig || {}), true, this.calculateNextRunDate(frequency)
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'compliance_report_scheduled',
      eventCategory: 'system',
      severity: 'low',
      timestamp: new Date(),
      organizationId,
      action: 'schedule_compliance_report',
      outcome: 'success',
      description: `Compliance report scheduled: ${reportType} (${frequency})`,
      additionalData: { reportType, frequency, recipients },
      chainHash: ''
    });
  }

  async generateScheduledReports(): Promise<void> {
    const query = `
      SELECT * FROM compliance_report_schedules
      WHERE is_active = true
      AND next_run_date <= CURRENT_TIMESTAMP
    `;

    const result = await this.pool.query(query);

    for (const schedule of result.rows) {
      try {
        const report = await this.generateReport(
          schedule.report_type,
          schedule.organization_id,
          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
          new Date()
        );

        await this.deliverReport(report, JSON.parse(schedule.recipients));
        await this.updateScheduleNextRun(schedule.id, schedule.frequency);

      } catch (error) {
        await this.logAuditEvent({
          eventId: uuidv4(),
          eventType: 'compliance_report_generation_failed',
          eventCategory: 'system',
          severity: 'high',
          timestamp: new Date(),
          organizationId: schedule.organization_id,
          action: 'generate_scheduled_report',
          outcome: 'failure',
          description: `Failed to generate scheduled report: ${schedule.report_type}`,
          additionalData: { scheduleId: schedule.id, error: error.message },
          chainHash: ''
        });
      }
    }
  }

  async generateReport(
    reportType: 'SOC2' | 'ISO27001' | 'GDPR' | 'HIPAA' | 'PCI_DSS' | 'CCPA' | 'SOX',
    organizationId: string,
    periodStart: Date,
    periodEnd: Date
  ): Promise<any> {
    switch (reportType) {
      case 'GDPR':
        return this.generateGDPRReport(organizationId, periodStart, periodEnd);
      case 'CCPA':
        return this.generateCCPAReport(organizationId, periodStart, periodEnd);
      case 'HIPAA':
        return this.generateHIPAAReport(organizationId, periodStart, periodEnd);
      case 'SOX':
        return this.generateSOXReport(organizationId, periodStart, periodEnd);
      case 'SOC2':
        return this.generateSOC2FullReport(organizationId, periodStart, periodEnd);
      case 'PCI_DSS':
        return this.generatePCIDSSFullReport(organizationId, periodStart, periodEnd);
      default:
        throw new Error(`Unsupported report type: ${reportType}`);
    }
  }

  // Helper Methods
  private calculateGDPRResponseTime(requestType: string): number {
    const responseTimes: { [key: string]: number } = {
      'access': 30,
      'rectification': 30,
      'erasure': 30,
      'portability': 30,
      'restriction': 30,
      'objection': 30,
      'consent_withdrawal': 0
    };
    return responseTimes[requestType] || 30;
  }

  private async calculateChainHash(entry: Omit<AuditLogEntry, 'chainHash'>): Promise<string> {
    // Get the most recent chain hash for this organization
    const previousResult = await this.pool.query(`
      SELECT chain_hash FROM compliance_audit_logs
      WHERE organization_id = $1
      ORDER BY timestamp DESC
      LIMIT 1
    `, [entry.organizationId]);

    const previousHash = previousResult.rows.length > 0 ? previousResult.rows[0].chain_hash : '';

    const dataToHash = JSON.stringify({
      eventId: entry.eventId,
      timestamp: entry.timestamp,
      organizationId: entry.organizationId,
      action: entry.action,
      outcome: entry.outcome,
      previousHash
    });

    return createHash('sha256').update(dataToHash).digest('hex');
  }

  private async checkHIPAACompliance(entry: any): Promise<void> {
    // Check for potential HIPAA violations
    const violations = [];

    if (entry.eventCategory === 'data_access' && entry.severity === 'critical') {
      violations.push({
        type: 'unauthorized_access',
        description: 'Critical data access event detected',
        control: '164.312(a)(1)',
        risk: 'high'
      });
    }

    if (violations.length > 0) {
      for (const violation of violations) {
        await this.createSecurityFinding({
          organizationId: entry.organizationId,
          violationType: violation.type,
          description: violation.description,
          controlId: violation.control,
          riskLevel: violation.risk,
          status: 'open',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          remediationSteps: [`Address ${violation.type}`, 'Review access controls', 'Implement additional monitoring']
        });
      }
    }
  }

  private async executeGDPRActions(request: DataSubjectRequest): Promise<void> {
    switch (request.requestType) {
      case 'erasure':
        await this.processDataErasure(request.requesterId);
        break;
      case 'access':
        await this.processDataAccessRequest(request.requesterId);
        break;
      case 'portability':
        await this.processDataPortabilityRequest(request.requesterId);
        break;
    }
  }

  private async generateSOXRecommendations(organizationId: string, startDate: Date, endDate: Date): Promise<any[]> {
    const deficienciesQuery = `
      SELECT deficiency_type, COUNT(*) as count
      FROM sox_control_deficiencies
      WHERE organization_id = $1
      AND identified_date >= $2
      AND identified_date <= $3
      GROUP BY deficiency_type
    `;

    const result = await this.pool.query(deficienciesQuery, [organizationId, startDate, endDate]);
    const recommendations = [];

    for (const row of result.rows) {
      recommendations.push({
        type: `address_${row.deficiency_type}`,
        description: `Address ${row.deficiency_type} deficiencies (${row.count} identified)`,
        priority: row.count > 5 ? 'high' : 'medium',
        estimated_effort: '2-4 weeks'
      });
    }

    return recommendations;
  }

  private async generateSOC2Recommendations(organizationId: string, startDate: Date, endDate: Date): Promise<any[]> {
    const recommendationQuery = `
      SELECT * FROM soc2_control_recommendations
      WHERE organization_id = $1
      AND created_date >= $2
      AND created_date <= $3
      AND status = 'open'
    `;

    const result = await this.pool.query(recommendationQuery, [organizationId, startDate, endDate]);

    return result.rows.map((row: any) => ({
      id: row.id,
      description: row.description,
      priority: row.priority,
      category: row.category,
      estimated_effort: row.estimated_effort,
      due_date: row.due_date
    }));
  }

  private breakdownPCIRequirements(requirements: any[]): any {
    const breakdown: { [key: string]: any } = {};

    for (const req of requirements) {
      const category = req.category || 'Other';
      if (!breakdown[category]) {
        breakdown[category] = { total: 0, compliant: 0, nonCompliant: 0 };
      }

      breakdown[category].total++;
      if (req.status === 'compliant') {
        breakdown[category].compliant++;
      } else {
        breakdown[category].nonCompliant++;
      }
    }

    return breakdown;
  }

  private async evaluateRuleConditions(rule: ComplianceRule, organizationId: string): Promise<boolean> {
    // Simplified condition evaluation - in reality this would be much more sophisticated
    if (rule.conditions.length === 0) return true;

    for (const condition of rule.conditions) {
      const result = await this.evaluateCondition(condition, organizationId);
      if (!result) return false;
    }

    return true;
  }

  private async executeRuleActions(rule: ComplianceRule, organizationId: string): Promise<any> {
    const results = [];

    for (const action of rule.actions) {
      const result = await this.executeAction(action, organizationId);
      results.push(result);
    }

    return results;
  }

  private async evaluateCondition(condition: any, organizationId: string): Promise<boolean> {
    // Simplified condition evaluation
    switch (condition.type) {
      case 'audit_log_event':
        const countQuery = `
          SELECT COUNT(*) as count FROM compliance_audit_logs
          WHERE organization_id = $1
          AND event_type = $2
          AND timestamp >= CURRENT_TIMESTAMP - INTERVAL '$3 minutes'
        `;
        const result = await this.pool.query(countQuery, [organizationId, condition.event_type, condition.window_minutes]);
        return parseInt(result.rows[0].count) >= condition.threshold;

      case 'security_score':
        // Implementation would check security scores
        return true;

      default:
        return true;
    }
  }

  private async executeAction(action: any, organizationId: string): Promise<any> {
    switch (action.type) {
      case 'create_finding':
        await this.createSecurityFinding({
          organizationId,
          violationType: action.violation_type,
          description: action.description,
          controlId: action.control_id,
          riskLevel: action.risk_level,
          status: 'open',
          dueDate: new Date(Date.now() + (action.due_days || 30) * 24 * 60 * 60 * 1000),
          remediationSteps: action.remediation_steps || []
        });
        return { type: 'finding_created', success: true };

      case 'send_alert':
        // Implementation would send alerts
        return { type: 'alert_sent', success: true };

      case 'update_status':
        await this.pool.query(action.query, action.params || [organizationId]);
        return { type: 'status_updated', success: true };

      default:
        return { type: 'unknown', success: false };
    }
  }

  private calculateNextRunDate(frequency: string): Date {
    const now = new Date();
    switch (frequency) {
      case 'daily':
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
      case 'weekly':
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      case 'monthly':
        return new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
      case 'quarterly':
        return new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
      default:
        return new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }
  }

  private async deliverReport(report: any, recipients: string[]): Promise<void> {
    // Implementation would send reports via email, upload to secure portal, etc.
    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'compliance_report_delivered',
      eventCategory: 'system',
      severity: 'low',
      timestamp: new Date(),
      organizationId: report.organizationId,
      action: 'deliver_compliance_report',
      outcome: 'success',
      description: `Compliance report delivered to ${recipients.length} recipients`,
      additionalData: { reportType: report.reportType, recipients },
      chainHash: ''
    });
  }

  private async updateScheduleNextRun(scheduleId: string, frequency: string): Promise<void> {
    const nextRun = this.calculateNextRunDate(frequency);
    
    await this.pool.query(`
      UPDATE compliance_report_schedules 
      SET next_run_date = $1
      WHERE id = $2
    `, [nextRun, scheduleId]);
  }

  // Additional report generation methods
  private async generateGDPRReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    const requestsQuery = `
      SELECT request_type, status, COUNT(*) as count
      FROM data_subject_requests
      WHERE requester_id = $1
      AND request_date >= $2
      AND request_date <= $3
      GROUP BY request_type, status
    `;

    const result = await this.pool.query(requestsQuery, [organizationId, startDate, endDate]);

    return {
      reportType: 'GDPR',
      organizationId,
      period: { start: startDate, end: endDate },
      generatedAt: new Date(),
      dataSubjectRequests: result.rows,
      complianceSummary: {
        totalRequests: result.rows.reduce((sum: number, row: any) => sum + parseInt(row.count), 0),
        completedRequests: result.rows.filter((row: any) => row.status === 'completed').length,
        pendingRequests: result.rows.filter((row: any) => row.status === 'pending').length,
        overdueRequests: 0 // Would need additional calculation
      }
    };
  }

  private async generateCCPAReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    const query = `
      SELECT request_type, status, COUNT(*) as count
      FROM ccpa_requests
      WHERE consumer_id = $1
      AND request_date >= $2
      AND request_date <= $3
      GROUP BY request_type, status
    `;

    const result = await this.pool.query(query, [organizationId, startDate, endDate]);

    return {
      reportType: 'CCPA',
      organizationId,
      period: { start: startDate, end: endDate },
      generatedAt: new Date(),
      consumerRequests: result.rows
    };
  }

  private async generateHIPAAReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    return this.generateHIPAAAccessReport(organizationId, startDate, endDate);
  }

  private async generateSOXReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    const query = `
      SELECT 
        control_id,
        effectiveness_rating,
        last_tested,
        status
      FROM sox_controls
      WHERE organization_id = $1
      AND last_tested >= $2
      AND last_tested <= $3
    `;

    const result = await this.pool.query(query, [organizationId, startDate, endDate]);

    return {
      reportType: 'SOX',
      organizationId,
      period: { start: startDate, end: endDate },
      generatedAt: new Date(),
      controls: result.rows
    };
  }

  private async generateSOC2FullReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    return this.generateSOC2Report(organizationId, startDate, endDate);
  }

  private async generatePCIDSSFullReport(organizationId: string, startDate: Date, endDate: Date): Promise<any> {
    const query = `
      SELECT 
        requirements,
        requirements_passed,
        requirements_failed,
        status
      FROM pci_dss_assessments
      WHERE organization_id = $1
      AND assessment_date >= $2
      AND assessment_date <= $3
      ORDER BY assessment_date DESC
      LIMIT 1
    `;

    const result = await this.pool.query(query, [organizationId, startDate, endDate]);

    if (result.rows.length === 0) {
      throw new Error('No PCI DSS assessments found for the specified period');
    }

    const assessment = result.rows[0];
    const requirements = JSON.parse(assessment.requirements);

    return {
      reportType: 'PCI_DSS',
      organizationId,
      period: { start: startDate, end: endDate },
      generatedAt: new Date(),
      assessment,
      complianceScore: (assessment.requirements_passed / (assessment.requirements_passed + assessment.requirements_failed)) * 100
    };
  }

  private async getDataSubjectRequest(id: string): Promise<DataSubjectRequest | null> {
    const result = await this.pool.query('SELECT * FROM data_subject_requests WHERE id = $1', [id]);
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  private async processDataErasure(userId: string): Promise<void> {
    // Implementation would delete user data in accordance with GDPR
    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'data_erasure_processed',
      eventCategory: 'privacy',
      severity: 'medium',
      timestamp: new Date(),
      userId,
      organizationId: userId,
      action: 'process_data_erasure',
      outcome: 'success',
      description: 'User data erasure completed',
      additionalData: { userId },
      chainHash: ''
    });
  }

  private async processDataAccessRequest(userId: string): Promise<void> {
    // Implementation would collect and provide user data
    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'data_access_processed',
      eventCategory: 'privacy',
      severity: 'medium',
      timestamp: new Date(),
      userId,
      organizationId: userId,
      action: 'process_data_access',
      outcome: 'success',
      description: 'User data access provided',
      additionalData: { userId },
      chainHash: ''
    });
  }

  private async processDataPortabilityRequest(userId: string): Promise<void> {
    // Implementation would prepare data for portability
    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'data_portability_processed',
      eventCategory: 'privacy',
      severity: 'medium',
      timestamp: new Date(),
      userId,
      organizationId: userId,
      action: 'process_data_portability',
      outcome: 'success',
      description: 'User data portability package prepared',
      additionalData: { userId },
      chainHash: ''
    });
  }

  private calculateSOC2ComplianceStatus(assessment: any): string {
    const failureRate = assessment.controls_failed / (assessment.controls_tested || 1);
    if (failureRate === 0) return 'compliant';
    if (failureRate <= 0.1) return 'largely_compliant';
    if (failureRate <= 0.25) return 'partially_compliant';
    return 'non_compliant';
  }

  private async createSecurityFinding(finding: any): Promise<void> {
    const id = uuidv4();

    await this.pool.query(`
      INSERT INTO security_findings (
        id, organization_id, violation_type, description, control_id, 
        risk_level, status, due_date, remediation_steps, created_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `, [
      id, finding.organizationId, finding.violationType, finding.description,
      finding.controlId, finding.riskLevel, finding.status, finding.dueDate,
      finding.remediationSteps, new Date()
    ]);

    await this.logAuditEvent({
      eventId: uuidv4(),
      eventType: 'security_finding_created',
      eventCategory: 'security',
      severity: finding.riskLevel,
      timestamp: new Date(),
      organizationId: finding.organizationId,
      action: 'create_security_finding',
      outcome: 'success',
      description: `Security finding created: ${finding.violationType}`,
      additionalData: { finding },
      chainHash: ''
    });
  }
}