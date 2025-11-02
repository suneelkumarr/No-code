import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

export interface ThreatAnalysisResult {
  isThreat: boolean;
  threatType?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  indicators: string[];
  recommendation?: string;
}

export interface AnomalyDetectionConfig {
  method: 'statistical' | 'ml' | 'rule_based';
  sensitivity: number;
  baseline: any;
  thresholds: {
    loginFailures: number;
    accessFrequency: number;
    unusualHours: boolean;
    geographicAnomaly: boolean;
  };
}

export class ThreatDetector {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Analyze a security event for potential threats
   */
  async analyzeEvent(auditLog: any): Promise<ThreatAnalysisResult> {
    // Get active threat detection rules for the organization
    const rulesQuery = `
      SELECT * FROM threat_detection_rules 
      WHERE organization_id = $1 AND is_active = true
    `;
    
    const rulesResult = await this.pool.query(rulesQuery, [auditLog.organizationId]);
    const rules = rulesResult.rows;

    const indicators: string[] = [];
    let threatScore = 0;
    let threatType: string | undefined;
    let maxSeverity: 'low' | 'medium' | 'high' | 'critical' = 'low';

    // Analyze against each rule
    for (const rule of rules) {
      const ruleConfig = JSON.parse(rule.rule_config);
      const analysis = await this.evaluateRule(rule, ruleConfig, auditLog);
      
      if (analysis.isThreat) {
        threatScore += analysis.score;
        indicators.push(...analysis.indicators);
        if (!threatType) threatType = rule.rule_type;
        if (analysis.severity === 'critical') {
          maxSeverity = 'critical';
        } else if (analysis.severity === 'high' && maxSeverity !== 'critical') {
          maxSeverity = 'high';
        } else if (analysis.severity === 'medium' && maxSeverity === 'low') {
          maxSeverity = 'medium';
        }
      }
    }

    // Additional analysis for behavioral anomalies
    const behavioralAnalysis = await this.detectBehavioralAnomalies(auditLog);
    if (behavioralAnalysis.isThreat) {
      threatScore += behavioralAnalysis.score;
      indicators.push(...behavioralAnalysis.indicators);
      if (!threatType) threatType = 'behavioral_anomaly';
    }

    // Check for patterns in recent events
    const patternAnalysis = await this.detectPatternAnomalies(auditLog);
    if (patternAnalysis.isThreat) {
      threatScore += patternAnalysis.score;
      indicators.push(...patternAnalysis.indicators);
      if (!threatType) threatType = 'pattern_anomaly';
    }

    const isThreat = threatScore >= 75;
    const confidence = Math.min(threatScore / 100, 1.0);

    return {
      isThreat,
      threatType,
      severity: isThreat ? maxSeverity : 'low',
      confidence,
      indicators,
      recommendation: this.generateRecommendation(isThreat, threatType, indicators)
    };
  }

  /**
   * Evaluate a specific threat detection rule
   */
  private async evaluateRule(rule: any, ruleConfig: any, auditLog: any): Promise<{
    isThreat: boolean;
    score: number;
    severity: 'low' | 'medium' | 'high' | 'critical';
    indicators: string[];
  }> {
    const indicators: string[] = [];
    let score = 0;
    let isThreat = false;

    switch (rule.rule_type) {
      case 'anomaly':
        return this.evaluateAnomalyRule(ruleConfig, auditLog, indicators);
      
      case 'pattern':
        return this.evaluatePatternRule(ruleConfig, auditLog, indicators);
      
      case 'behavioral':
        return this.evaluateBehavioralRule(ruleConfig, auditLog, indicators);
      
      case 'ml':
        return this.evaluateMLRule(ruleConfig, auditLog, indicators);
      
      default:
        return { isThreat: false, score: 0, severity: 'low', indicators };
    }
  }

  /**
   * Evaluate anomaly detection rules
   */
  private async evaluateAnomalyRule(
    ruleConfig: any,
    auditLog: any,
    indicators: string[]
  ): Promise<{ isThreat: boolean; score: number; severity: 'low' | 'medium' | 'high' | 'critical'; indicators: string[] }> {
    let score = 0;
    const detectedIndicators: string[] = [];

    // Login failure rate anomaly
    if (ruleConfig.checkLoginFailures) {
      const recentFailures = await this.getRecentLoginFailures(auditLog.userId, auditLog.organizationId, 300); // 5 minutes
      if (recentFailures >= ruleConfig.maxLoginFailures) {
        score += 50;
        detectedIndicators.push('excessive_login_failures');
      }
    }

    // Access frequency anomaly
    if (ruleConfig.checkAccessFrequency) {
      const accessCount = await this.getRecentAccessCount(auditLog.userId, auditLog.organizationId, 600); // 10 minutes
      if (accessCount >= ruleConfig.maxAccessCount) {
        score += 30;
        detectedIndicators.push('unusual_access_frequency');
      }
    }

    // Unusual time access
    if (ruleConfig.checkUnusualHours) {
      const currentHour = new Date().getHours();
      if (currentHour < 6 || currentHour > 22) { // Outside business hours
        score += 20;
        detectedIndicators.push('access_outside_business_hours');
      }
    }

    // Geographic anomaly
    if (ruleConfig.checkGeographicAnomaly && auditLog.sourceIp) {
      const isUnusualLocation = await this.isUnusualGeographicLocation(auditLog.userId, auditLog.sourceIp);
      if (isUnusualLocation) {
        score += 40;
        detectedIndicators.push('unusual_geographic_location');
      }
    }

    indicators.push(...detectedIndicators);
    const isThreat = score >= ruleConfig.threshold;
    const severity = score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'medium' : 'low';

    return { isThreat, score, severity, indicators: detectedIndicators };
  }

  /**
   * Evaluate pattern detection rules
   */
  private async evaluatePatternRule(
    ruleConfig: any,
    auditLog: any,
    indicators: string[]
  ): Promise<{ isThreat: boolean; score: number; severity: 'low' | 'medium' | 'high' | 'critical'; indicators: string[] }> {
    const detectedIndicators: string[] = [];
    let score = 0;

    // Brute force detection
    if (ruleConfig.detectBruteForce) {
      const bruteForcePattern = await this.detectBruteForcePattern(auditLog);
      if (bruteForcePattern.isDetected) {
        score += 70;
        detectedIndicators.push('brute_force_pattern');
      }
    }

    // SQL injection patterns
    if (ruleConfig.detectSQLInjection && auditLog.eventDescription) {
      const sqlInjectionPattern = this.detectSQLInjection(auditLog.eventDescription);
      if (sqlInjectionPattern.isDetected) {
        score += 80;
        detectedIndicators.push('sql_injection_pattern');
      }
    }

    // XSS patterns
    if (ruleConfig.detectXSS && auditLog.eventDescription) {
      const xssPattern = this.detectXSS(auditLog.eventDescription);
      if (xssPattern.isDetected) {
        score += 75;
        detectedIndicators.push('xss_pattern');
      }
    }

    // Path traversal attempts
    if (ruleConfig.detectPathTraversal && auditLog.resourceAccessed) {
      const pathTraversalPattern = this.detectPathTraversal(auditLog.resourceAccessed);
      if (pathTraversalPattern.isDetected) {
        score += 60;
        detectedIndicators.push('path_traversal_attempt');
      }
    }

    indicators.push(...detectedIndicators);
    const isThreat = score >= ruleConfig.threshold;
    const severity = score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'medium' : 'low';

    return { isThreat, score, severity, indicators: detectedIndicators };
  }

  /**
   * Evaluate behavioral detection rules
   */
  private async evaluateBehavioralRule(
    ruleConfig: any,
    auditLog: any,
    indicators: string[]
  ): Promise<{ isThreat: boolean; score: number; severity: 'low' | 'medium' | 'high' | 'critical'; indicators: string[] }> {
    const detectedIndicators: string[] = [];
    let score = 0;

    // Unusual resource access patterns
    if (ruleConfig.checkResourceAccess && auditLog.resourceAccessed) {
      const isUnusualResource = await this.isUnusualResourceAccess(auditLog.userId, auditLog.resourceAccessed, auditLog.organizationId);
      if (isUnusualResource) {
        score += 35;
        detectedIndicators.push('unusual_resource_access');
      }
    }

    // Privilege escalation detection
    if (ruleConfig.checkPrivilegeEscalation && auditLog.eventType === 'authorization') {
      const isPrivilegeEscalation = await this.detectPrivilegeEscalation(auditLog.userId, auditLog.additionalData);
      if (isPrivilegeEscalation.detected) {
        score += 60;
        detectedIndicators.push('privilege_escalation_attempt');
      }
    }

    // Data exfiltration detection
    if (ruleConfig.checkDataExfiltration && auditLog.eventCategory === 'data_access') {
      const isDataExfiltration = await this.detectDataExfiltration(auditLog);
      if (isDataExfiltration.detected) {
        score += 70;
        detectedIndicators.push('potential_data_exfiltration');
      }
    }

    // Time-based behavioral analysis
    if (ruleConfig.checkTimePatterns) {
      const unusualTimePattern = await this.checkTimePatternAnomaly(auditLog.userId, auditLog.organizationId);
      if (unusualTimePattern.anomalous) {
        score += 25;
        detectedIndicators.push('unusual_time_pattern');
      }
    }

    indicators.push(...detectedIndicators);
    const isThreat = score >= ruleConfig.threshold;
    const severity = score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'medium' : 'low';

    return { isThreat, score, severity, indicators: detectedIndicators };
  }

  /**
   * Evaluate ML-based detection rules
   */
  private async evaluateMLRule(
    ruleConfig: any,
    auditLog: any,
    indicators: string[]
  ): Promise<{ isThreat: boolean; score: number; severity: 'low' | 'medium' | 'high' | 'critical'; indicators: string[] }> {
    // This is a simplified ML detection - in practice, you'd integrate with actual ML models
    const features = await this.extractFeatures(auditLog);
    const prediction = await this.runMLPrediction(features, ruleConfig.model);
    
    if (prediction.isThreat) {
      indicators.push(...prediction.indicators);
      const severity = prediction.score >= 80 ? 'critical' : prediction.score >= 60 ? 'high' : 'medium';
      return { isThreat: true, score: prediction.score, severity, indicators: prediction.indicators };
    }

    return { isThreat: false, score: 0, severity: 'low', indicators };
  }

  /**
   * Detect behavioral anomalies
   */
  private async detectBehavioralAnomalies(auditLog: any): Promise<ThreatAnalysisResult> {
    const indicators: string[] = [];
    let anomalyScore = 0;

    // User behavior baseline analysis
    const baseline = await this.getUserBehaviorBaseline(auditLog.userId, auditLog.organizationId);
    if (baseline) {
      // Check if current behavior deviates significantly from baseline
      const deviation = this.calculateBehaviorDeviation(auditLog, baseline);
      if (deviation.score > 50) {
        anomalyScore += deviation.score;
        indicators.push(...deviation.indicators);
      }
    }

    // Device fingerprint analysis
    if (auditLog.userAgent) {
      const isKnownDevice = await this.isKnownDevice(auditLog.userId, auditLog.userAgent);
      if (!isKnownDevice) {
        anomalyScore += 30;
        indicators.push('unknown_device_access');
      }
    }

    // Session analysis
    const sessionAnomaly = await this.detectSessionAnomaly(auditLog);
    if (sessionAnomaly.isAnomalous) {
      anomalyScore += sessionAnomaly.score;
      indicators.push(...sessionAnomaly.indicators);
    }

    const isThreat = anomalyScore >= 50;
    const confidence = Math.min(anomalyScore / 100, 1.0);

    return {
      isThreat,
      threatType: isThreat ? 'behavioral_anomaly' : undefined,
      severity: isThreat ? (anomalyScore >= 75 ? 'critical' : anomalyScore >= 60 ? 'high' : 'medium') : 'low',
      confidence,
      indicators,
      recommendation: isThreat ? 'Review user behavior patterns and verify identity' : undefined
    };
  }

  /**
   * Detect pattern anomalies
   */
  private async detectPatternAnomalies(auditLog: any): Promise<ThreatAnalysisResult> {
    const indicators: string[] = [];
    let patternScore = 0;

    // Look for coordinated attack patterns
    const attackPattern = await this.detectCoordinatedAttackPattern(auditLog);
    if (attackPattern.isDetected) {
      patternScore += attackPattern.score;
      indicators.push(...attackPattern.indicators);
    }

    // Check for automation patterns
    const automationPattern = await this.detectAutomationPattern(auditLog);
    if (automationPattern.isDetected) {
      patternScore += automationPattern.score;
      indicators.push(...automationPattern.indicators);
    }

    // Cross-site request forgery patterns
    if (auditLog.eventType === 'data_access') {
      const csrfPattern = await this.detectCSRFPattern(auditLog);
      if (csrfPattern.isDetected) {
        patternScore += csrfPattern.score;
        indicators.push('csrf_pattern_detected');
      }
    }

    const isThreat = patternScore >= 40;
    const confidence = Math.min(patternScore / 100, 1.0);

    return {
      isThreat,
      threatType: isThreat ? 'pattern_anomaly' : undefined,
      severity: isThreat ? (patternScore >= 75 ? 'critical' : patternScore >= 60 ? 'high' : 'medium') : 'low',
      confidence,
      indicators,
      recommendation: isThreat ? 'Investigate potential coordinated attack' : undefined
    };
  }

  /**
   * Get recent login failures for a user
   */
  private async getRecentLoginFailures(userId: string, organizationId: string, minutes: number): Promise<number> {
    const query = `
      SELECT COUNT(*) as failure_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND event_type = 'login_failed'
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '${minutes} minutes'
    `;

    const result = await this.pool.query(query, [organizationId, userId]);
    return parseInt(result.rows[0].failure_count) || 0;
  }

  /**
   * Get recent access count for a user
   */
  private async getRecentAccessCount(userId: string, organizationId: string, minutes: number): Promise<number> {
    const query = `
      SELECT COUNT(*) as access_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND event_category = 'data_access'
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '${minutes} minutes'
    `;

    const result = await this.pool.query(query, [organizationId, userId]);
    return parseInt(result.rows[0].access_count) || 0;
  }

  /**
   * Check if IP address represents unusual geographic location
   */
  private async isUnusualGeographicLocation(userId: string, ipAddress: string): Promise<boolean> {
    // This would integrate with IP geolocation services
    // For now, simplified implementation
    const query = `
      SELECT DISTINCT source_ip
      FROM security_audit_log
      WHERE user_id = $1
      AND source_ip IS NOT NULL
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
    `;

    const result = await this.pool.query(query, [userId]);
    const knownIPs = result.rows.map((row: any) => row.source_ip);
    
    // Check if IP is significantly different from known IPs
    // This is a simplified geographic check
    return !knownIPs.includes(ipAddress) && knownIPs.length > 0;
  }

  /**
   * Detect brute force attack patterns
   */
  private async detectBruteForcePattern(auditLog: any): Promise<{ isDetected: boolean; score: number; indicators: string[] }> {
    const indicators: string[] = [];
    
    if (auditLog.eventType !== 'login_failed') {
      return { isDetected: false, score: 0, indicators };
    }

    // Check for multiple failures from same IP
    const query = `
      SELECT COUNT(*) as failure_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND source_ip = $2
      AND event_type = 'login_failed'
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '15 minutes'
    `;

    const result = await this.pool.query(query, [auditLog.organizationId, auditLog.sourceIp]);
    const failureCount = parseInt(result.rows[0].failure_count) || 0;

    if (failureCount >= 10) {
      indicators.push('multiple_login_failures_same_ip');
      return { isDetected: true, score: 70, indicators };
    }

    return { isDetected: false, score: 0, indicators };
  }

  /**
   * Detect SQL injection patterns
   */
  private detectSQLInjection(text: string): { isDetected: boolean; indicators: string[] } {
    const indicators: string[] = [];
    const sqlPatterns = [
      /union\s+select/i,
      /select\s+.*\s+from/i,
      /drop\s+table/i,
      /insert\s+into/i,
      /update\s+.*\s+set/i,
      /delete\s+from/i,
      /exec\s*\(/i,
      /script\b.*>/i
    ];

    let matches = 0;
    for (const pattern of sqlPatterns) {
      if (pattern.test(text)) {
        matches++;
        indicators.push('sql_pattern_match');
      }
    }

    return {
      isDetected: matches >= 1,
      indicators
    };
  }

  /**
   * Detect XSS patterns
   */
  private detectXSS(text: string): { isDetected: boolean; indicators: string[] } {
    const indicators: string[] = [];
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /<iframe[^>]*>.*?<\/iframe>/gi,
      /<object[^>]*>.*?<\/object>/gi,
      /<embed[^>]*>.*?<\/embed>/gi
    ];

    let matches = 0;
    for (const pattern of xssPatterns) {
      if (pattern.test(text)) {
        matches++;
        indicators.push('xss_pattern_match');
      }
    }

    return {
      isDetected: matches >= 1,
      indicators
    };
  }

  /**
   * Detect path traversal attempts
   */
  private detectPathTraversal(path: string): { isDetected: boolean; indicators: string[] } {
    const indicators: string[] = [];
    const traversalPatterns = [
      /\.\.\//g,
      /%2e%2e%2f/gi,
      /%252e%252e%252f/gi,
      /\\\.\./g
    ];

    let matches = 0;
    for (const pattern of traversalPatterns) {
      if (pattern.test(path)) {
        matches++;
        indicators.push('path_traversal_pattern_match');
      }
    }

    return {
      isDetected: matches >= 1,
      indicators
    };
  }

  /**
   * Check if resource access is unusual for the user
   */
  private async isUnusualResourceAccess(userId: string, resource: string, organizationId: string): Promise<boolean> {
    const query = `
      SELECT COUNT(*) as access_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND resource_accessed = $3
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '7 days'
    `;

    const result = await this.pool.query(query, [organizationId, userId, resource]);
    const accessCount = parseInt(result.rows[0].access_count) || 0;

    // Consider it unusual if user has accessed this resource less than 3 times in a week
    return accessCount < 3;
  }

  /**
   * Detect privilege escalation attempts
   */
  private async detectPrivilegeEscalation(userId: string, additionalData: any): Promise<{ detected: boolean; indicators: string[] }> {
    const indicators: string[] = [];
    
    // Check if there's a sudden change in user permissions
    // This is simplified - real implementation would track permission changes
    if (additionalData && additionalData.action === 'privilege_escalation') {
      indicators.push('privilege_escalation_indicators');
      return { detected: true, indicators };
    }

    return { detected: false, indicators };
  }

  /**
   * Detect potential data exfiltration
   */
  private async detectDataExfiltration(auditLog: any): Promise<{ detected: boolean; score: number; indicators: string[] }> {
    const indicators: string[] = [];
    
    // Check for large data exports
    if (auditLog.additionalData && auditLog.additionalData.recordCount > 1000) {
      indicators.push('large_data_export');
      return { detected: true, score: 60, indicators };
    }

    // Check for unusual export times or frequencies
    const query = `
      SELECT COUNT(*) as export_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND event_type = 'data_access'
      AND event_description ILIKE '%export%'
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '1 hour'
    `;

    const result = await this.pool.query(query, [auditLog.organizationId, auditLog.userId]);
    const exportCount = parseInt(result.rows[0].export_count) || 0;

    if (exportCount >= 5) {
      indicators.push('multiple_exports_short_period');
      return { detected: true, score: 50, indicators };
    }

    return { detected: false, score: 0, indicators };
  }

  /**
   * Check for time pattern anomalies
   */
  private async checkTimePatternAnomaly(userId: string, organizationId: string): Promise<{ anomalous: boolean; indicators: string[] }> {
    const indicators: string[] = [];
    
    // Get user's typical access patterns
    const query = `
      SELECT EXTRACT(hour FROM created_at) as access_hour, COUNT(*) as frequency
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
      GROUP BY EXTRACT(hour FROM created_at)
      ORDER BY frequency DESC
    `;

    const result = await this.pool.query(query, [organizationId, userId]);
    const accessPatterns = result.rows;

    if (accessPatterns.length === 0) {
      return { anomalous: false, indicators };
    }

    // Check if current time is unusual based on historical patterns
    const currentHour = new Date().getHours();
    const typicalHours = accessPatterns.slice(0, 3).map((row: any) => parseInt(row.access_hour));
    
    const isUnusualTime = !typicalHours.includes(currentHour);
    if (isUnusualTime) {
      indicators.push('access_at_unusual_time');
      return { anomalous: true, indicators };
    }

    return { anomalous: false, indicators };
  }

  /**
   * Get user behavior baseline
   */
  private async getUserBehaviorBaseline(userId: string, organizationId: string): Promise<any> {
    const query = `
      SELECT 
        AVG(EXTRACT(hour FROM created_at)) as typical_hour,
        AVG(EXTRACT(dow FROM created_at)) as typical_day,
        COUNT(DISTINCT resource_accessed) as resource_variety,
        COUNT(*) / 30.0 as avg_daily_activity
      FROM security_audit_log
      WHERE organization_id = $1
      AND user_id = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
      GROUP BY user_id
    `;

    const result = await this.pool.query(query, [organizationId, userId]);
    return result.rows[0] || null;
  }

  /**
   * Calculate behavior deviation score
   */
  private calculateBehaviorDeviation(auditLog: any, baseline: any): { score: number; indicators: string[] } {
    const indicators: string[] = [];
    let score = 0;

    // Time deviation
    const currentHour = new Date().getHours();
    const timeDeviation = Math.abs(currentHour - baseline.typical_hour);
    if (timeDeviation > 6) {
      score += 30;
      indicators.push('unusual_access_time');
    }

    // Resource variety deviation
    // This would need more complex calculation based on current session vs baseline

    return { score, indicators };
  }

  /**
   * Check if device is known
   */
  private async isKnownDevice(userId: string, userAgent: string): Promise<boolean> {
    const query = `
      SELECT COUNT(*) as device_count
      FROM security_audit_log
      WHERE user_id = $1
      AND user_agent = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '90 days'
    `;

    const result = await this.pool.query(query, [userId, userAgent]);
    return parseInt(result.rows[0].device_count) > 0;
  }

  /**
   * Detect session anomalies
   */
  private async detectSessionAnomaly(auditLog: any): Promise<{ isAnomalous: boolean; score: number; indicators: string[] }> {
    const indicators: string[] = [];
    let score = 0;

    // Check for session hopping
    if (auditLog.sessionId) {
      const sessionQuery = `
        SELECT DISTINCT session_id
        FROM security_audit_log
        WHERE user_id = $1
        AND created_at > CURRENT_TIMESTAMP - INTERVAL '5 minutes'
        AND session_id IS NOT NULL
      `;

      const result = await this.pool.query(sessionQuery, [auditLog.userId]);
      const activeSessions = result.rows.length;

      if (activeSessions > 3) {
        score += 40;
        indicators.push('multiple_active_sessions');
      }
    }

    return { isAnomalous: score >= 40, score, indicators };
  }

  /**
   * Detect coordinated attack patterns
   */
  private async detectCoordinatedAttackPattern(auditLog: any): Promise<{ isDetected: boolean; score: number; indicators: string[] }> {
    const indicators: string[] = [];
    
    // Check for similar attack patterns from multiple sources
    const query = `
      SELECT source_ip, COUNT(*) as pattern_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND event_type = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '1 hour'
      GROUP BY source_ip
      HAVING COUNT(*) >= 5
    `;

    const result = await this.pool.query(query, [auditLog.organizationId, auditLog.eventType]);
    
    if (result.rows.length >= 3) {
      indicators.push('coordinated_attack_pattern');
      return { isDetected: true, score: 80, indicators };
    }

    return { isDetected: false, score: 0, indicators };
  }

  /**
   * Detect automation patterns
   */
  private async detectAutomationPattern(auditLog: any): Promise<{ isDetected: boolean; score: number; indicators: string[] }> {
    const indicators: string[] = [];
    
    // Check for rapid-fire requests
    const query = `
      SELECT COUNT(*) as request_count
      FROM security_audit_log
      WHERE organization_id = $1
      AND source_ip = $2
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '1 minute'
    `;

    const result = await this.pool.query(query, [auditLog.organizationId, auditLog.sourceIp]);
    const requestCount = parseInt(result.rows[0].request_count) || 0;

    if (requestCount >= 60) { // More than 1 request per second
      indicators.push('rapid_automation_pattern');
      return { isDetected: true, score: 70, indicators };
    }

    return { isDetected: false, score: 0, indicators };
  }

  /**
   * Detect CSRF patterns
   */
  private async detectCSRFPattern(auditLog: any): Promise<{ isDetected: boolean; score: number }> {
    // This would analyze for CSRF token issues, referrer problems, etc.
    // Simplified implementation
    return { isDetected: false, score: 0 };
  }

  /**
   * Extract features for ML analysis
   */
  private async extractFeatures(auditLog: any): Promise<any> {
    return {
      hour: new Date().getHours(),
      dayOfWeek: new Date().getDay(),
      isWeekend: new Date().getDay() === 0 || new Date().getDay() === 6,
      userRole: auditLog.additionalData?.userRole || 'unknown',
      resourceType: auditLog.additionalData?.resourceType || 'unknown',
      operationType: auditLog.eventType,
      sourceIp: auditLog.sourceIp,
      userAgent: auditLog.userAgent
    };
  }

  /**
   * Run ML prediction (placeholder)
   */
  private async runMLPrediction(features: any, model: any): Promise<{ isThreat: boolean; score: number; indicators: string[] }> {
    // This would integrate with actual ML models
    // Placeholder implementation
    const score = Math.random() * 100;
    return {
      isThreat: score >= 70,
      score,
      indicators: score >= 70 ? ['ml_anomaly_detected'] : []
    };
  }

  /**
   * Generate security recommendations
   */
  private generateRecommendation(isThreat: boolean, threatType: string | undefined, indicators: string[]): string {
    if (!isThreat) return 'No immediate action required';

    const recommendations: { [key: string]: string } = {
      'behavioral_anomaly': 'Review user behavior patterns and verify identity through additional authentication',
      'pattern_anomaly': 'Investigate potential coordinated attack and consider implementing additional rate limiting',
      'anomaly': 'Analyze unusual access patterns and review user permissions',
      'brute_force_pattern': 'Implement additional rate limiting and consider IP blocking',
      'sql_injection_pattern': 'Review input validation and implement parameterized queries',
      'privilege_escalation': 'Audit user permissions and review access logs',
      'data_exfiltration': 'Investigate data access patterns and implement additional monitoring'
    };

    return recommendations[threatType || 'anomaly'] || 'Review security event and take appropriate action';
  }
}