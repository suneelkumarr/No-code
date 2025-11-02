import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface AuditLogEntry {
  id?: string;
  organizationId: string;
  userId?: string;
  sessionId?: string;
  eventType: string;
  eventCategory: string;
  eventDescription: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  sourceIp?: string;
  userAgent?: string;
  resourceAccessed?: string;
  additionalData?: any;
  riskScore?: number;
  isThreat?: boolean;
  threatType?: string;
  resolutionStatus?: 'open' | 'investigating' | 'resolved' | 'false_positive';
  resolvedBy?: string;
  resolvedAt?: Date;
  createdAt?: Date;
}

export class AuditLogger {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Log a security event
   */
  async log(entry: AuditLogEntry): Promise<void> {
    const query = `
      INSERT INTO security_audit_log (
        organization_id, user_id, session_id, event_type, event_category,
        event_description, severity, source_ip, user_agent, resource_accessed,
        additional_data, risk_score, is_threat, threat_type, resolution_status,
        resolved_by, resolved_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
    `;

    const riskScore = entry.riskScore !== undefined ? entry.riskScore : this.calculateRiskScore(entry);
    const isThreat = entry.isThreat !== undefined ? entry.isThreat : riskScore >= 75;

    await this.pool.query(query, [
      entry.organizationId,
      entry.userId,
      entry.sessionId,
      entry.eventType,
      entry.eventCategory,
      entry.eventDescription,
      entry.severity,
      entry.sourceIp,
      entry.userAgent,
      entry.resourceAccessed,
      entry.additionalData ? JSON.stringify(entry.additionalData) : null,
      riskScore,
      isThreat,
      entry.threatType,
      entry.resolutionStatus || 'open',
      entry.resolvedBy,
      entry.resolvedAt
    ]);

    // Trigger real-time alerting for high severity events
    if (entry.severity === 'high' || entry.severity === 'critical' || isThreat) {
      await this.triggerRealTimeAlert(entry, riskScore);
    }
  }

  /**
   * Log authentication event
   */
  async logAuthEvent(
    organizationId: string,
    userId: string | undefined,
    eventType: 'login_success' | 'login_failed' | 'logout' | 'password_change' | 'mfa_verified' | 'mfa_failed',
    sourceIp?: string,
    userAgent?: string,
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      userId,
      eventType,
      eventCategory: 'authentication',
      eventDescription: this.getAuthEventDescription(eventType),
      severity: this.getAuthEventSeverity(eventType),
      sourceIp,
      userAgent,
      additionalData
    });
  }

  /**
   * Log authorization event
   */
  async logAuthzEvent(
    organizationId: string,
    userId: string | undefined,
    resource: string,
    action: string,
    result: 'granted' | 'denied',
    reason?: string,
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      userId,
      eventType: 'authorization',
      eventCategory: 'authorization',
      eventDescription: `${result.toUpperCase()} ${action} on ${resource}${reason ? ` (${reason})` : ''}`,
      severity: result === 'denied' ? 'medium' : 'low',
      resourceAccessed: resource,
      additionalData: {
        action,
        result,
        reason,
        ...additionalData
      }
    });
  }

  /**
   * Log data access event
   */
  async logDataAccess(
    organizationId: string,
    userId: string | undefined,
    resource: string,
    operation: 'read' | 'write' | 'delete' | 'export',
    recordCount?: number,
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      userId,
      eventType: 'data_access',
      eventCategory: 'data_access',
      eventDescription: `${operation.toUpperCase()} operation on ${resource}${recordCount ? ` (${recordCount} records)` : ''}`,
      severity: operation === 'delete' ? 'high' : 'low',
      resourceAccessed: resource,
      additionalData: {
        operation,
        recordCount,
        ...additionalData
      }
    });
  }

  /**
   * Log configuration change
   */
  async logConfigChange(
    organizationId: string,
    userId: string,
    resource: string,
    changeType: 'create' | 'update' | 'delete',
    changes?: any,
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      userId,
      eventType: 'configuration_change',
      eventCategory: 'system',
      eventDescription: `${changeType.toUpperCase()} ${resource}`,
      severity: 'medium',
      resourceAccessed: resource,
      additionalData: {
        changeType,
        changes,
        ...additionalData
      }
    });
  }

  /**
   * Log security policy violation
   */
  async logPolicyViolation(
    organizationId: string,
    userId: string | undefined,
    policyType: string,
    violation: string,
    sourceIp?: string,
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      userId,
      eventType: 'policy_violation',
      eventCategory: 'security_policy',
      eventDescription: `Policy violation: ${violation}`,
      severity: 'high',
      sourceIp,
      additionalData: {
        policyType,
        violation,
        ...additionalData
      }
    });
  }

  /**
   * Log system event
   */
  async logSystemEvent(
    organizationId: string,
    eventType: string,
    description: string,
    severity: 'low' | 'medium' | 'high' | 'critical' = 'medium',
    additionalData?: any
  ): Promise<void> {
    await this.log({
      organizationId,
      eventType,
      eventCategory: 'system',
      eventDescription: description,
      severity,
      additionalData
    });
  }

  /**
   * Get audit logs with filtering
   */
  async getAuditLogs(
    organizationId: string,
    options: {
      startDate?: Date;
      endDate?: Date;
      eventType?: string;
      eventCategory?: string;
      severity?: string;
      userId?: string;
      isThreat?: boolean;
      limit?: number;
      offset?: number;
    } = {}
  ): Promise<any[]> {
    let query = `
      SELECT * FROM security_audit_log 
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];
    let paramIndex = 2;

    if (options.startDate) {
      query += ` AND created_at >= $${paramIndex}`;
      params.push(options.startDate);
      paramIndex++;
    }

    if (options.endDate) {
      query += ` AND created_at <= $${paramIndex}`;
      params.push(options.endDate);
      paramIndex++;
    }

    if (options.eventType) {
      query += ` AND event_type = $${paramIndex}`;
      params.push(options.eventType);
      paramIndex++;
    }

    if (options.eventCategory) {
      query += ` AND event_category = $${paramIndex}`;
      params.push(options.eventCategory);
      paramIndex++;
    }

    if (options.severity) {
      query += ` AND severity = $${paramIndex}`;
      params.push(options.severity);
      paramIndex++;
    }

    if (options.userId) {
      query += ` AND user_id = $${paramIndex}`;
      params.push(options.userId);
      paramIndex++;
    }

    if (options.isThreat !== undefined) {
      query += ` AND is_threat = $${paramIndex}`;
      params.push(options.isThreat);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC`;

    if (options.limit) {
      query += ` LIMIT $${paramIndex}`;
      params.push(options.limit);
      paramIndex++;
    }

    if (options.offset) {
      query += ` OFFSET $${paramIndex}`;
      params.push(options.offset);
    }

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get audit statistics
   */
  async getAuditStatistics(
    organizationId: string,
    period: 'day' | 'week' | 'month' = 'month'
  ): Promise<any> {
    const interval = this.getPeriodInterval(period);
    
    const query = `
      SELECT 
        event_category,
        event_type,
        severity,
        COUNT(*) as count,
        COUNT(CASE WHEN is_threat = true THEN 1 END) as threat_count,
        AVG(risk_score) as avg_risk_score
      FROM security_audit_log 
      WHERE organization_id = $1 
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '${interval}'
      GROUP BY event_category, event_type, severity
      ORDER BY count DESC
    `;

    const result = await this.pool.query(query, [organizationId]);
    return result.rows;
  }

  /**
   * Search audit logs
   */
  async searchAuditLogs(
    organizationId: string,
    searchTerm: string,
    options: {
      startDate?: Date;
      endDate?: Date;
      eventCategory?: string;
      limit?: number;
    } = {}
  ): Promise<any[]> {
    let query = `
      SELECT * FROM security_audit_log 
      WHERE organization_id = $1 
      AND (event_description ILIKE $2 OR additional_data::text ILIKE $2)
    `;
    const params: any[] = [organizationId, `%${searchTerm}%`];
    let paramIndex = 3;

    if (options.startDate) {
      query += ` AND created_at >= $${paramIndex}`;
      params.push(options.startDate);
      paramIndex++;
    }

    if (options.endDate) {
      query += ` AND created_at <= $${paramIndex}`;
      params.push(options.endDate);
      paramIndex++;
    }

    if (options.eventCategory) {
      query += ` AND event_category = $${paramIndex}`;
      params.push(options.eventCategory);
      paramIndex++;
    }

    query += ` ORDER BY created_at DESC`;

    if (options.limit) {
      query += ` LIMIT $${paramIndex}`;
      params.push(options.limit);
    }

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Resolve audit event
   */
  async resolveEvent(
    eventId: string,
    resolutionStatus: 'resolved' | 'false_positive',
    resolvedBy: string,
    notes?: string
  ): Promise<void> {
    const query = `
      UPDATE security_audit_log 
      SET resolution_status = $1, resolved_by = $2, resolved_at = CURRENT_TIMESTAMP
      WHERE id = $3
    `;

    await this.pool.query(query, [resolutionStatus, resolvedBy, eventId]);

    // Log the resolution action
    const eventQuery = 'SELECT organization_id, user_id, event_description FROM security_audit_log WHERE id = $1';
    const eventResult = await this.pool.query(eventQuery, [eventId]);
    
    if (eventResult.rows.length > 0) {
      const event = eventResult.rows[0];
      await this.log({
        organizationId: event.organization_id,
        userId: resolvedBy,
        eventType: 'event_resolved',
        eventCategory: 'incident_management',
        eventDescription: `Event resolved: ${event.event_description}`,
        severity: 'low',
        additionalData: {
          originalEventId: eventId,
          resolutionStatus,
          notes
        }
      });
    }
  }

  /**
   * Calculate risk score based on event characteristics
   */
  private calculateRiskScore(entry: AuditLogEntry): number {
    let score = 0;

    // Base score by severity
    switch (entry.severity) {
      case 'low': score += 10; break;
      case 'medium': score += 25; break;
      case 'high': score += 50; break;
      case 'critical': score += 75; break;
    }

    // Increase score for certain event types
    const highRiskEventTypes = [
      'login_failed',
      'unauthorized_access',
      'privilege_escalation',
      'data_exfiltration',
      'malware_detected',
      'configuration_tampering'
    ];

    if (highRiskEventTypes.includes(entry.eventType)) {
      score += 30;
    }

    // Increase score for suspicious patterns
    if (this.isSuspiciousActivity(entry)) {
      score += 20;
    }

    // Cap at 100
    return Math.min(score, 100);
  }

  /**
   * Check if activity appears suspicious
   */
  private isSuspiciousActivity(entry: AuditLogEntry): boolean {
    // Check for rapid successive failures
    if (entry.eventType === 'login_failed' && entry.sourceIp) {
      // This would require checking recent events from same IP
      // Simplified implementation
      return false; // Would implement actual check
    }

    // Check for unusual access patterns
    if (entry.eventCategory === 'data_access' && entry.severity === 'high') {
      return true;
    }

    return false;
  }

  /**
   * Trigger real-time alert for critical events
   */
  private async triggerRealTimeAlert(entry: AuditLogEntry, riskScore: number): Promise<void> {
    // In a real implementation, this would send alerts via email, Slack, PagerDuty, etc.
    console.warn(`SECURITY ALERT: ${entry.severity.toUpperCase()} - ${entry.eventDescription}`);
    
    // Store alert in database for dashboard
    await this.log({
      organizationId: entry.organizationId,
      eventType: 'security_alert',
      eventCategory: 'alerting',
      eventDescription: `Security alert triggered: ${entry.eventDescription}`,
      severity: entry.severity,
      additionalData: {
        originalEventId: entry.id,
        riskScore,
        alertType: 'real_time'
      }
    });
  }

  /**
   * Get auth event description
   */
  private getAuthEventDescription(eventType: string): string {
    const descriptions: { [key: string]: string } = {
      'login_success': 'User successfully logged in',
      'login_failed': 'User login attempt failed',
      'logout': 'User logged out',
      'password_change': 'Password was changed',
      'mfa_verified': 'Multi-factor authentication verified',
      'mfa_failed': 'Multi-factor authentication failed'
    };

    return descriptions[eventType] || `Authentication event: ${eventType}`;
  }

  /**
   * Get auth event severity
   */
  private getAuthEventSeverity(eventType: string): 'low' | 'medium' | 'high' | 'critical' {
    const severities: { [key: string]: 'low' | 'medium' | 'high' | 'critical' } = {
      'login_success': 'low',
      'login_failed': 'medium',
      'logout': 'low',
      'password_change': 'medium',
      'mfa_verified': 'low',
      'mfa_failed': 'high'
    };

    return severities[eventType] || 'medium';
  }

  /**
   * Get period interval for SQL queries
   */
  private getPeriodInterval(period: 'day' | 'week' | 'month'): string {
    const intervals: { [key: string]: string } = {
      day: '1 day',
      week: '1 week',
      month: '1 month'
    };

    return intervals[period] || '1 month';
  }

  /**
   * Export audit logs to file
   */
  async exportAuditLogs(
    organizationId: string,
    options: {
      startDate?: Date;
      endDate?: Date;
      format?: 'json' | 'csv';
      eventCategories?: string[];
    } = {}
  ): Promise<string> {
    const logs = await this.getAuditLogs(organizationId, {
      startDate: options.startDate,
      endDate: options.endDate,
      eventCategory: options.eventCategories?.[0], // Simplified for now
      limit: 10000 // Reasonable limit for exports
    });

    if (options.format === 'csv') {
      return this.convertToCSV(logs);
    }

    return JSON.stringify(logs, null, 2);
  }

  /**
   * Convert logs to CSV format
   */
  private convertToCSV(logs: any[]): string {
    if (logs.length === 0) return '';

    const headers = Object.keys(logs[0]);
    const csvRows = [headers.join(',')];

    for (const log of logs) {
      const values = headers.map(header => {
        const value = log[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  /**
   * Get compliance-relevant audit data
   */
  async getComplianceData(
    organizationId: string,
    complianceType: 'SOC2' | 'ISO27001' | 'GDPR',
    startDate: Date,
    endDate: Date
  ): Promise<any> {
    // Filter events based on compliance requirements
    const query = `
      SELECT * FROM security_audit_log 
      WHERE organization_id = $1 
      AND created_at >= $2 
      AND created_at <= $3
      AND event_category IN ($4, $5, $6)
      ORDER BY created_at
    `;

    const categories = this.getComplianceCategories(complianceType);
    
    const result = await this.pool.query(query, [
      organizationId,
      startDate,
      endDate,
      categories[0],
      categories[1],
      categories[2]
    ]);

    return {
      complianceType,
      period: { startDate, endDate },
      events: result.rows,
      summary: {
        totalEvents: result.rows.length,
        threatsDetected: result.rows.filter((row: any) => row.is_threat).length,
        resolvedEvents: result.rows.filter((row: any) => row.resolution_status === 'resolved').length,
        categories: this.categorizeEvents(result.rows)
      }
    };
  }

  /**
   * Get compliance-relevant event categories
   */
  private getComplianceCategories(complianceType: string): string[] {
    const categories: { [key: string]: string[] } = {
      SOC2: ['authentication', 'authorization', 'system', 'security_policy'],
      ISO27001: ['authentication', 'authorization', 'system', 'incident'],
      GDPR: ['data_access', 'authentication', 'system']
    };

    return categories[complianceType] || ['authentication', 'authorization', 'system'];
  }

  /**
   * Categorize events for reporting
   */
  private categorizeEvents(events: any[]): any {
    const categories: { [key: string]: number } = {};
    
    for (const event of events) {
      categories[event.event_category] = (categories[event.event_category] || 0) + 1;
    }

    return categories;
  }
}