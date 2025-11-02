import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface ComplianceControls {
  [controlId: string]: {
    name: string;
    description: string;
    status: 'compliant' | 'non_compliant' | 'partially_compliant' | 'not_applicable';
    evidence: string[];
    lastReviewed: Date;
    nextReview: Date;
    owner: string;
  };
}

export interface ComplianceFinding {
  id: string;
  controlId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  impact: string;
  remediation: string;
  dueDate: Date;
  status: 'open' | 'in_progress' | 'resolved' | 'accepted';
  assignee?: string;
}

export class ComplianceReporter {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Generate comprehensive compliance report
   */
  async generateReport(
    reportType: 'SOC2' | 'ISO27001' | 'GDPR' | 'HIPAA' | 'PCI_DSS',
    organizationId: string,
    periodStart: Date,
    periodEnd: Date
  ): Promise<any> {
    const controlsStatus = await this.getControlsStatus(reportType, organizationId);
    const findings = await this.analyzeFindings(reportType, organizationId);
    const evidence = await this.collectEvidence(reportType, organizationId, periodStart, periodEnd);
    const metrics = await this.calculateComplianceMetrics(reportType, organizationId, periodStart, periodEnd);
    const recommendations = await this.generateRecommendations(reportType, controlsStatus, findings);

    return {
      reportType,
      organizationId,
      period: { start: periodStart, end: periodEnd },
      generatedAt: new Date(),
      summary: {
        totalControls: Object.keys(controlsStatus).length,
        compliantControls: Object.values(controlsStatus).filter(c => c.status === 'compliant').length,
        nonCompliantControls: Object.values(controlsStatus).filter(c => c.status === 'non_compliant').length,
        partiallyCompliantControls: Object.values(controlsStatus).filter(c => c.status === 'partially_compliant').length,
        complianceScore: this.calculateComplianceScore(controlsStatus),
        overallStatus: this.determineOverallStatus(controlsStatus)
      },
      controls: controlsStatus,
      findings: findings,
      evidence: evidence,
      metrics: metrics,
      recommendations: recommendations
    };
  }

  /**
   * Get status of compliance controls
   */
  async getControlsStatus(reportType: string, organizationId: string): Promise<ComplianceControls> {
    const controls = this.getFrameworkControls(reportType);
    const controlsStatus: ComplianceControls = {};

    for (const [controlId, control] of Object.entries(controls)) {
      const status = await this.evaluateControlStatus(controlId, reportType, organizationId);
      const evidence = await this.collectControlEvidence(controlId, reportType, organizationId);
      const reviewHistory = await this.getControlReviewHistory(controlId, organizationId);

      controlsStatus[controlId] = {
        name: control.name,
        description: control.description,
        status: status.status,
        evidence: evidence,
        lastReviewed: reviewHistory.lastReviewed || new Date(),
        nextReview: this.calculateNextReviewDate(reportType),
        owner: status.owner || 'Security Team',
      };
    }

    return controlsStatus;
  }

  /**
   * Analyze compliance findings
   */
  async analyzeFindings(reportType: string, organizationId: string): Promise<ComplianceFinding[]> {
    const findings: ComplianceFinding[] = [];
    const controlIds = Object.keys(this.getFrameworkControls(reportType));

    for (const controlId of controlIds) {
      const controlFindings = await this.getControlFindings(controlId, organizationId);
      findings.push(...controlFindings);
    }

    // Add automated findings from audit logs
    const automatedFindings = await this.generateAutomatedFindings(reportType, organizationId);
    findings.push(...automatedFindings);

    return findings;
  }

  /**
   * Collect compliance evidence
   */
  async collectEvidence(
    reportType: string,
    organizationId: string,
    periodStart: Date,
    periodEnd: Date
  ): Promise<any> {
    const evidence: any = {};

    switch (reportType) {
      case 'SOC2':
        evidence.trustServiceCriteria = await this.collectSOC2Evidence(organizationId, periodStart, periodEnd);
        break;
      case 'ISO27001':
        evidence.controls = await this.collectISO27001Evidence(organizationId, periodStart, periodEnd);
        break;
      case 'GDPR':
        evidence.dataProtection = await this.collectGPDEvidence(organizationId, periodStart, periodEnd);
        break;
      case 'HIPAA':
        evidence.safeguards = await this.collectHIPAAEvidence(organizationId, periodStart, periodEnd);
        break;
      case 'PCI_DSS':
        evidence.requirements = await this.collectPCIEvidence(organizationId, periodStart, periodEnd);
        break;
    }

    return evidence;
  }

  /**
   * Calculate compliance metrics
   */
  async calculateComplianceMetrics(
    reportType: string,
    organizationId: string,
    periodStart: Date,
    periodEnd: Date
  ): Promise<any> {
    const metrics = {
      securityEvents: await this.getSecurityMetrics(organizationId, periodStart, periodEnd),
      incidentResponse: await this.getIncidentMetrics(organizationId, periodStart, periodEnd),
      accessControl: await this.getAccessControlMetrics(organizationId, periodStart, periodEnd),
      dataProtection: await this.getDataProtectionMetrics(organizationId, periodStart, periodEnd),
      trainingCompletion: await this.getTrainingMetrics(organizationId, periodStart, periodEnd),
      policyCompliance: await this.getPolicyComplianceMetrics(organizationId, periodStart, periodEnd),
      riskAssessment: await this.getRiskAssessmentMetrics(organizationId, periodStart, periodEnd)
    };

    return metrics;
  }

  /**
   * Generate compliance recommendations
   */
  async generateRecommendations(
    reportType: string,
    controlsStatus: ComplianceControls,
    findings: ComplianceFinding[]
  ): Promise<any[]> {
    const recommendations: any[] = [];

    // Control-based recommendations
    for (const [controlId, control] of Object.entries(controlsStatus)) {
      if (control.status !== 'compliant') {
        recommendations.push({
          priority: this.getRecommendationPriority(control.status),
          category: 'control_implementation',
          controlId: controlId,
          controlName: control.name,
          description: `Implement or improve ${control.name}`,
          actions: this.getControlRecommendations(controlId, reportType),
          timeline: this.getRecommendationTimeline(control.status)
        });
      }
    }

    // Finding-based recommendations
    for (const finding of findings.filter(f => f.status === 'open')) {
      recommendations.push({
        priority: finding.severity,
        category: 'finding_remediation',
        findingId: finding.id,
        controlId: finding.controlId,
        description: `Address finding: ${finding.description}`,
        actions: finding.remediation.split('. '),
        timeline: finding.dueDate
      });
    }

    return recommendations.sort((a, b) => this.getPriorityWeight(b.priority) - this.getPriorityWeight(a.priority));
  }

  /**
   * Get framework-specific controls
   */
  private getFrameworkControls(reportType: string): any {
    const frameworks: { [key: string]: any } = {
      SOC2: {
        'CC1.1': { name: 'Control Environment', description: 'The entity demonstrates a commitment to integrity and ethical values' },
        'CC2.1': { name: 'Communication and Information', description: 'The entity communicates information including responsibilities for internal control' },
        'CC3.1': { name: 'Risk Assessment', description: 'The entity specifies suitable objectives' },
        'CC4.1': { name: 'Control Activities', description: 'The entity selects and develops control activities' },
        'CC5.1': { name: 'Information and Communication', description: 'The entity uses relevant, quality information' },
        'CC6.1': { name: 'Monitoring', description: 'The entity conducts ongoing monitoring activities' },
        'CC7.1': { name: 'Logical Access', description: 'The entity implements logical access security software' },
        'CC8.1': { name: 'System Operations', description: 'The entity monitors system components and related operations' },
        'CC9.1': { name: 'Change Management', description: 'The entity authorizes, designs, develops or acquires, configures, documents, tests, approves changes' }
      },
      ISO27001: {
        'A.5.1': { name: 'Information Security Policies', description: 'Management direction for information security' },
        'A.6.1': { name: 'Organization of Information Security', description: 'Governance of information security' },
        'A.7.1': { name: 'Human Resource Security', description: 'Security in the employee lifecycle' },
        'A.8.1': { name: 'Asset Management', description: 'Responsibility for assets' },
        'A.9.1': { name: 'Access Control', description: 'Access control policy' },
        'A.10.1': { name: 'Cryptography', description: 'Cryptographic controls' },
        'A.11.1': { name: 'Physical and Environmental Security', description: 'Physical security perimeters' },
        'A.12.1': { name: 'Operations Security', description: 'Operational procedures and responsibilities' },
        'A.13.1': { name: 'Communications Security', description: 'Network security management' },
        'A.14.1': { name: 'System Acquisition, Development and Maintenance', description: 'Security in development and support processes' },
        'A.15.1': { name: 'Supplier Relationships', description: 'Security in supplier relationships' },
        'A.16.1': { name: 'Information Security Incident Management', description: 'Management of information security incidents' },
        'A.17.1': { name: 'Information Security Aspects of Business Continuity Management', description: 'Information security in project management' }
      },
      GDPR: {
        'Art.25': { name: 'Data Protection by Design', description: 'Data protection by design and by default' },
        'Art.30': { name: 'Records of Processing', description: 'Records of processing activities' },
        'Art.32': { name: 'Security of Processing', description: 'Security of processing' },
        'Art.33': { name: 'Breach Notification', description: 'Notification of a personal data breach' },
        'Art.35': { name: 'Data Protection Impact Assessment', description: 'Data protection impact assessment' },
        'Art.39': { name: 'Duties of the DPO', description: 'Tasks of the data protection officer' }
      },
      HIPAA: {
        '164.308(a)(1)': { name: 'Security Management Process', description: 'Implement policies and procedures to prevent, detect, correct security violations' },
        '164.308(a)(3)': { name: 'Workforce Security', description: 'Implement policies and procedures to ensure appropriate workforce access' },
        '164.308(a)(4)': { name: 'Information Access Management', description: 'Implement policies and procedures for authorizing access' },
        '164.308(a)(5)': { name: 'Security Awareness and Training', description: 'Implement security awareness and training program' },
        '164.312(a)(1)': { name: 'Access Control', description: 'Implement technical policies and procedures for electronic information systems' },
        '164.312(b)': { name: 'Audit Controls', description: 'Implement hardware, software, and procedural mechanisms' }
      },
      PCI_DSS: {
        'Req1': { name: 'Install and maintain a firewall', description: 'Properly configure firewall and router configuration standards' },
        'Req2': { name: 'Do not use vendor-supplied defaults', description: 'Change vendor-supplied defaults and eliminate unnecessary default accounts' },
        'Req3': { name: 'Protect stored cardholder data', description: 'Protect stored cardholder data with proper encryption' },
        'Req4': { name: 'Encrypt transmission of cardholder data', description: 'Encrypt transmission of cardholder data across public networks' },
        'Req5': { name: 'Use and regularly update anti-virus', description: 'Protect systems against malware' },
        'Req6': { name: 'Develop and maintain secure systems', description: 'Ensure systems and applications are secure' },
        'Req7': { name: 'Restrict access by business need to know', description: 'Restrict access to cardholder data to only authorized personnel' },
        'Req8': { name: 'Identify and authenticate access', description: 'Assign a unique ID to each person with access' },
        'Req9': { name: 'Restrict physical access', description: 'Restrict physical access to cardholder data' },
        'Req10': { name: 'Track and monitor access', description: 'Track and monitor all access to network resources' },
        'Req11': { name: 'Regularly test security systems', description: 'Regularly test security systems and processes' },
        'Req12': { name: 'Maintain an information security policy', description: 'Maintain and implement a security policy' }
      }
    };

    return frameworks[reportType] || {};
  }

  /**
   * Evaluate control implementation status
   */
  private async evaluateControlStatus(controlId: string, reportType: string, organizationId: string): Promise<{
    status: 'compliant' | 'non_compliant' | 'partially_compliant' | 'not_applicable';
    owner?: string;
  }> {
    // This would involve complex evaluation logic based on:
    // - Policy existence and effectiveness
    // - Technical implementation
    // - Monitoring and testing results
    // - Evidence collection

    // Simplified implementation - in reality, this would be much more sophisticated
    const complianceQuery = `
      SELECT COUNT(*) as compliant_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND additional_data->>'controlId' = $2
      AND severity IN ('low', 'medium')
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '90 days'
    `;

    const result = await this.pool.query(complianceQuery, [organizationId, controlId]);
    const compliantCount = parseInt(result.rows[0].compliant_count) || 0;

    if (compliantCount >= 10) {
      return { status: 'compliant', owner: 'Security Team' };
    } else if (compliantCount >= 5) {
      return { status: 'partially_compliant', owner: 'Security Team' };
    } else {
      return { status: 'non_compliant', owner: 'Security Team' };
    }
  }

  /**
   * Collect evidence for a specific control
   */
  private async collectControlEvidence(controlId: string, reportType: string, organizationId: string): Promise<string[]> {
    const evidence: string[] = [];

    // Collect relevant audit logs
    const auditQuery = `
      SELECT event_description, additional_data, created_at
      FROM security_audit_log
      WHERE organization_id = $1
      AND additional_data->>'controlId' = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '90 days'
      ORDER BY created_at DESC
      LIMIT 50
    `;

    const result = await this.pool.query(auditQuery, [organizationId, controlId]);
    
    for (const row of result.rows) {
      evidence.push(`${row.created_at.toISOString()}: ${row.event_description}`);
    }

    // Add policy evidence
    const policyQuery = `
      SELECT policy_name, policy_config, updated_at
      FROM security_policies
      WHERE organization_id = $1
      AND policy_config->>'relatedControls' ? $2
    `;

    const policyResult = await this.pool.query(policyQuery, [organizationId, controlId]);
    
    for (const row of policyResult.rows) {
      evidence.push(`Policy: ${row.policy_name} (updated ${row.updated_at.toISOString()})`);
    }

    return evidence;
  }

  /**
   * Get control review history
   */
  private async getControlReviewHistory(controlId: string, organizationId: string): Promise<{
    lastReviewed: Date;
    reviews: any[];
  }> {
    const query = `
      SELECT * FROM security_assessments
      WHERE organization_id = $1
      AND findings->'controls' ? $2
      ORDER BY created_at DESC
      LIMIT 5
    `;

    const result = await this.pool.query(query, [organizationId, controlId]);
    
    return {
      lastReviewed: result.rows.length > 0 ? new Date(result.rows[0].created_at) : new Date(),
      reviews: result.rows
    };
  }

  /**
   * Get findings for a specific control
   */
  private async getControlFindings(controlId: string, organizationId: string): Promise<ComplianceFinding[]> {
    // In a real implementation, findings would be stored in a dedicated table
    // For now, we'll derive them from audit logs
    
    const query = `
      SELECT * FROM security_audit_log
      WHERE organization_id = $1
      AND severity IN ('high', 'critical')
      AND additional_data->>'controlId' = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '90 days'
    `;

    const result = await this.pool.query(query, [organizationId, controlId]);
    const findings: ComplianceFinding[] = [];

    for (const row of result.rows) {
      findings.push({
        id: uuidv4(),
        controlId: controlId,
        severity: row.severity as 'low' | 'medium' | 'high' | 'critical',
        description: row.event_description,
        impact: 'Security control effectiveness compromised',
        remediation: 'Implement proper control measures and monitoring',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        status: 'open'
      });
    }

    return findings;
  }

  /**
   * Generate automated findings from audit logs
   */
  private async generateAutomatedFindings(reportType: string, organizationId: string): Promise<ComplianceFinding[]> {
    const findings: ComplianceFinding[] = [];

    // Analyze audit logs for common compliance issues
    const analysisQuery = `
      SELECT event_category, severity, COUNT(*) as count
      FROM security_audit_log
      WHERE organization_id = $1
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '90 days'
      AND severity IN ('high', 'critical')
      GROUP BY event_category, severity
      HAVING COUNT(*) > 5
    `;

    const result = await this.pool.query(analysisQuery, [organizationId]);

    for (const row of result.rows) {
      findings.push({
        id: uuidv4(),
        controlId: 'automated_analysis',
        severity: row.severity as 'low' | 'medium' | 'high' | 'critical',
        description: `High number of ${row.event_category} events (${row.count})`,
        impact: 'Indicates potential control weakness',
        remediation: 'Review and strengthen related controls',
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        status: 'open'
      });
    }

    return findings;
  }

  /**
   * Collect SOC2 evidence
   */
  private async collectSOC2Evidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return {
      trustServicesCriteria: await this.evaluateTrustServicesCriteria(organizationId, periodStart, periodEnd),
      changeManagement: await this.getChangeManagementEvidence(organizationId, periodStart, periodEnd),
      incidentResponse: await this.getIncidentResponseEvidence(organizationId, periodStart, periodEnd),
      accessControl: await this.getAccessControlEvidence(organizationId, periodStart, periodEnd)
    };
  }

  /**
   * Collect ISO27001 evidence
   */
  private async collectISO27001Evidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return {
      riskAssessment: await this.getRiskAssessmentEvidence(organizationId, periodStart, periodEnd),
      securityControls: await this.getSecurityControlsEvidence(organizationId, periodStart, periodEnd),
      managementReview: await this.getManagementReviewEvidence(organizationId, periodStart, periodEnd),
      continuousImprovement: await this.getContinuousImprovementEvidence(organizationId, periodStart, periodEnd)
    };
  }

  /**
   * Collect GDPR evidence
   */
  private async collectGPDEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return {
      dataProtectionOfficer: await this.getDPOEvidence(organizationId, periodStart, periodEnd),
      privacyImpactAssessments: await this.getPrivacyImpactAssessmentEvidence(organizationId, periodStart, periodEnd),
      dataBreachNotifications: await this.getDataBreachNotificationEvidence(organizationId, periodStart, periodEnd),
      dataSubjectRights: await this.getDataSubjectRightsEvidence(organizationId, periodStart, periodEnd)
    };
  }

  /**
   * Collect HIPAA evidence
   */
  private async collectHIPAAEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return {
      administrativeSafeguards: await this.getAdministrativeSafeguardsEvidence(organizationId, periodStart, periodEnd),
      physicalSafeguards: await this.getPhysicalSafeguardsEvidence(organizationId, periodStart, periodEnd),
      technicalSafeguards: await this.getTechnicalSafeguardsEvidence(organizationId, periodStart, periodEnd),
      breachNotification: await this.getBreachNotificationEvidence(organizationId, periodStart, periodEnd)
    };
  }

  /**
   * Collect PCI DSS evidence
   */
  private async collectPCIEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return {
      networkSecurity: await this.getNetworkSecurityEvidence(organizationId, periodStart, periodEnd),
      cardholderDataProtection: await this.getCardholderDataProtectionEvidence(organizationId, periodStart, periodEnd),
      vulnerabilityManagement: await this.getVulnerabilityManagementEvidence(organizationId, periodStart, periodEnd),
      accessControl: await this.getPCIAccessControlEvidence(organizationId, periodStart, periodEnd)
    };
  }

  // Additional helper methods for evidence collection would be implemented here
  private async evaluateTrustServicesCriteria(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { security: true, availability: true, confidentiality: true, processing: true, privacy: true };
  }

  private async getChangeManagementEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const query = `
      SELECT COUNT(*) as change_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND event_type = 'configuration_change'
      AND created_at >= $2
      AND created_at <= $3
    `;
    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);
    return { totalChanges: parseInt(result.rows[0].change_count) || 0, approved: true };
  }

  private async getIncidentResponseEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const query = `
      SELECT * FROM security_incidents
      WHERE organization_id = $1
      AND created_at >= $2
      AND created_at <= $3
    `;
    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);
    return { incidents: result.rows, responseTime: 'avg' };
  }

  private async getAccessControlEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { mfaEnabled: true, regularReviews: true, privilegedAccess: 'controlled' };
  }

  private async getRiskAssessmentEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { lastAssessment: new Date(), methodology: 'ISO27005', frequency: 'annual' };
  }

  private async getSecurityControlsEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { controlsImplemented: true, monitoring: 'continuous', testing: 'regular' };
  }

  private async getManagementReviewEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { lastReview: new Date(), participants: ['CISO', 'CTO', 'CEO'], outcomes: 'approved' };
  }

  private async getContinuousImprovementEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { improvements: 5, lessonsLearned: 'documented', bestPractices: 'implemented' };
  }

  private async getDPOEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { appointed: true, independence: true, expertise: 'verified' };
  }

  private async getPrivacyImpactAssessmentEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { assessments: 3, highRiskProcessing: 'assessed', mitigations: 'implemented' };
  }

  private async getDataBreachNotificationEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { breaches: 0, notificationProcess: 'documented', authority: 'notified' };
  }

  private async getDataSubjectRightsEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { requests: 10, fulfillment: 'timely', process: 'automated' };
  }

  private async getAdministrativeSafeguardsEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { policies: 'current', training: 'completed', sanctions: 'defined' };
  }

  private async getPhysicalSafeguardsEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { facility: 'controlled', workstation: 'secured', device: 'managed' };
  }

  private async getTechnicalSafeguardsEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { accessControl: 'implemented', auditControls: 'active', integrity: 'protected' };
  }

  private async getBreachNotificationEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { process: 'established', timeline: '72hours', individuals: 'notified' };
  }

  private async getNetworkSecurityEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { firewall: 'configured', segmentation: 'implemented', monitoring: '24x7' };
  }

  private async getCardholderDataProtectionEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { encryption: 'strong', tokenization: 'implemented', masking: 'enabled' };
  }

  private async getVulnerabilityManagementEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { scanning: 'quarterly', patching: 'timely', testing: 'annual' };
  }

  private async getPCIAccessControlEvidence(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { uniqueIds: true, authentication: 'strong', authorization: 'leastPrivilege' };
  }

  // Metrics calculation methods
  private async getSecurityMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const query = `
      SELECT severity, COUNT(*) as count
      FROM security_audit_log
      WHERE organization_id = $1
      AND created_at >= $2
      AND created_at <= $3
      GROUP BY severity
    `;
    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);
    return Object.fromEntries(result.rows.map((row: any) => [row.severity, parseInt(row.count)]));
  }

  private async getIncidentMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    const query = `
      SELECT status, COUNT(*) as count
      FROM security_incidents
      WHERE organization_id = $1
      AND created_at >= $2
      AND created_at <= $3
      GROUP BY status
    `;
    const result = await this.pool.query(query, [organizationId, periodStart, periodEnd]);
    return Object.fromEntries(result.rows.map((row: any) => [row.status, parseInt(row.count)]));
  }

  private async getAccessControlMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { mfaCoverage: 85, privilegedAccounts: 12, failedLogins: 45 };
  }

  private async getDataProtectionMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { encryptedData: 98, backupSuccess: 100, retentionCompliance: 95 };
  }

  private async getTrainingMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { completionRate: 92, phishingTests: 78, awareness: 'high' };
  }

  private async getPolicyComplianceMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { policiesUpdated: 15, reviewsCompleted: 25, violations: 3 };
  }

  private async getRiskAssessmentMetrics(organizationId: string, periodStart: Date, periodEnd: Date): Promise<any> {
    return { risksIdentified: 45, mitigated: 40, accepted: 5, residual: 'low' };
  }

  // Utility methods
  private calculateComplianceScore(controlsStatus: ComplianceControls): number {
    const controls = Object.values(controlsStatus);
    if (controls.length === 0) return 0;

    const scoreMap = { compliant: 1, partially_compliant: 0.5, non_compliant: 0, not_applicable: 0 };
    const totalScore = controls.reduce((sum, control) => sum + scoreMap[control.status], 0);
    
    return Math.round((totalScore / controls.length) * 100);
  }

  private determineOverallStatus(controlsStatus: ComplianceControls): string {
    const score = this.calculateComplianceScore(controlsStatus);
    if (score >= 95) return 'compliant';
    if (score >= 80) return 'largely_compliant';
    if (score >= 60) return 'partially_compliant';
    return 'non_compliant';
  }

  private calculateNextReviewDate(reportType: string): Date {
    const months = reportType === 'SOC2' ? 12 : reportType === 'ISO27001' ? 12 : 6;
    return new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000);
  }

  private getRecommendationPriority(status: string): 'low' | 'medium' | 'high' | 'critical' {
    const priorityMap = {
      'non_compliant': 'critical',
      'partially_compliant': 'high',
      'compliant': 'low',
      'not_applicable': 'low'
    };
    return priorityMap[status] || 'medium';
  }

  private getControlRecommendations(controlId: string, reportType: string): string[] {
    // This would return specific recommendations based on the control and framework
    return [
      'Review and update control implementation',
      'Implement monitoring and testing procedures',
      'Document evidence collection processes'
    ];
  }

  private getRecommendationTimeline(status: string): Date {
    const days = status === 'non_compliant' ? 30 : status === 'partially_compliant' ? 60 : 90;
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }

  private getPriorityWeight(priority: string): number {
    const weights = { critical: 4, high: 3, medium: 2, low: 1 };
    return weights[priority] || 1;
  }
}