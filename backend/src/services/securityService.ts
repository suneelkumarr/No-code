import { Pool, PoolClient, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import { SAMLUtils, OAuth2Utils, OpenIDConnectUtils } from './authProviders';
import { EncryptionService } from './encryptionService';
import { AuditLogger } from './auditLogger';
import { ThreatDetector } from './threatDetector';
import { ComplianceReporter } from './complianceReporter';

export interface SecuritySettings {
  id: string;
  organizationId: string;
  settingKey: string;
  settingValue: any;
  description?: string;
  isEncrypted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityPolicy {
  id: string;
  organizationId: string;
  policyName: string;
  policyType: string;
  policyConfig: any;
  isActive: boolean;
  isMandatory: boolean;
  priority: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSecurityProfile {
  id: string;
  userId: string;
  organizationId: string;
  securityLevel: 'basic' | 'standard' | 'high' | 'critical';
  riskScore: number;
  lastSecurityReview?: Date;
  securityNotes?: string;
  isLocked: boolean;
  lockReason?: string;
  lockedAt?: Date;
  lockedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TwoFactorAuth {
  id: string;
  userId: string;
  organizationId: string;
  method: 'totp' | 'sms' | 'email' | 'hardware' | 'biometric';
  provider?: string;
  secretKey?: string;
  phoneNumber?: string;
  email?: string;
  recoveryCodes: string[];
  isPrimary: boolean;
  isVerified: boolean;
  verifiedAt?: Date;
  lastUsed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SSOProvider {
  id: string;
  organizationId: string;
  providerType: 'saml' | 'oauth2' | 'oidc';
  providerName: string;
  providerConfig: any;
  metadata?: string;
  certificate?: string;
  isActive: boolean;
  isDefault: boolean;
  autoProvisionUsers: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPWhitelist {
  id: string;
  organizationId: string;
  name: string;
  ipAddress: string;
  ipRangeStart?: string;
  ipRangeEnd?: string;
  description?: string;
  isActive: boolean;
  appliesTo: 'all' | 'admin' | 'api' | 'web';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSession {
  id: string;
  userId: string;
  organizationId: string;
  sessionToken: string;
  refreshToken?: string;
  ipAddress?: string;
  userAgent?: string;
  deviceFingerprint?: string;
  locationData?: any;
  isActive: boolean;
  isMobile: boolean;
  lastActivity: Date;
  expiresAt: Date;
  createdAt: Date;
  terminatedAt?: Date;
  terminatedBy?: string;
}

export interface SecurityAuditLog {
  id: string;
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
  riskScore: number;
  isThreat: boolean;
  threatType?: string;
  resolutionStatus: 'open' | 'investigating' | 'resolved' | 'false_positive';
  resolvedBy?: string;
  resolvedAt?: Date;
  createdAt: Date;
}

export interface ComplianceReport {
  id: string;
  organizationId: string;
  reportType: 'SOC2' | 'ISO27001' | 'GDPR' | 'HIPAA' | 'PCI_DSS';
  reportName: string;
  reportPeriodStart: Date;
  reportPeriodEnd: Date;
  status: 'draft' | 'in_review' | 'completed' | 'submitted';
  reportData: any;
  controlsStatus?: any;
  findings?: any;
  generatedBy?: string;
  reviewedBy?: string;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ThreatDetectionRule {
  id: string;
  organizationId: string;
  ruleName: string;
  ruleType: 'anomaly' | 'pattern' | 'behavioral' | 'ml';
  ruleConfig: any;
  severityThreshold: number;
  isActive: boolean;
  falsePositiveRate: number;
  lastTriggered?: Date;
  triggerCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SecurityIncident {
  id: string;
  organizationId: string;
  incidentType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  affectedUsers: string[];
  affectedSystems: string[];
  detectionMethod: 'automated' | 'manual' | 'external_report';
  detectionRuleId?: string;
  status: 'open' | 'investigating' | 'contained' | 'resolved' | 'closed';
  assignedTo?: string;
  resolutionNotes?: string;
  resolvedAt?: Date;
  resolutionTimeMinutes?: number;
  businessImpact?: string;
  regulatoryNotificationRequired: boolean;
  notificationSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class SecurityService {
  private pool: Pool;
  private encryptionService: EncryptionService;
  private auditLogger: AuditLogger;
  private threatDetector: ThreatDetector;
  private complianceReporter: ComplianceReporter;

  constructor(pool: Pool) {
    this.pool = pool;
    this.encryptionService = new EncryptionService(pool);
    this.auditLogger = new AuditLogger(pool);
    this.threatDetector = new ThreatDetector(pool);
    this.complianceReporter = new ComplianceReporter(pool);
  }

  // Security Settings Management
  async getSecuritySettings(organizationId: string): Promise<SecuritySettings[]> {
    const query = `
      SELECT * FROM security_settings 
      WHERE organization_id = $1 
      ORDER BY setting_key
    `;
    const result = await this.pool.query(query, [organizationId]);
    return result.rows;
  }

  async updateSecuritySetting(
    organizationId: string,
    settingKey: string,
    settingValue: any,
    description?: string,
    isEncrypted: boolean = false
  ): Promise<SecuritySettings> {
    const encryptedValue = isEncrypted ? 
      this.encryptionService.encrypt(JSON.stringify(settingValue)) : 
      JSON.stringify(settingValue);

    const query = `
      INSERT INTO security_settings (organization_id, setting_key, setting_value, description, is_encrypted)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (organization_id, setting_key) 
      DO UPDATE SET setting_value = $3, description = $4, is_encrypted = $5, updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      organizationId, 
      settingKey, 
      encryptedValue, 
      description, 
      isEncrypted
    ]);

    await this.auditLogger.log({
      organizationId,
      eventType: 'security_setting_updated',
      eventCategory: 'configuration',
      eventDescription: `Security setting ${settingKey} updated`,
      severity: 'low',
      additionalData: { settingKey, isEncrypted }
    });

    return result.rows[0];
  }

  // Security Policies Management
  async getSecurityPolicies(organizationId: string): Promise<SecurityPolicy[]> {
    const query = `
      SELECT * FROM security_policies 
      WHERE organization_id = $1 
      ORDER BY priority DESC, policy_name
    `;
    const result = await this.pool.query(query, [organizationId]);
    return result.rows;
  }

  async createSecurityPolicy(policy: Omit<SecurityPolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<SecurityPolicy> {
    const query = `
      INSERT INTO security_policies (
        organization_id, policy_name, policy_type, policy_config, 
        is_active, is_mandatory, priority, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      policy.organizationId,
      policy.policyName,
      policy.policyType,
      JSON.stringify(policy.policyConfig),
      policy.isActive,
      policy.isMandatory,
      policy.priority,
      policy.createdBy
    ]);

    await this.auditLogger.log({
      organizationId: policy.organizationId,
      eventType: 'security_policy_created',
      eventCategory: 'configuration',
      eventDescription: `Security policy ${policy.policyName} created`,
      severity: 'medium',
      additionalData: { policyType: policy.policyType, priority: policy.priority }
    });

    return result.rows[0];
  }

  // Two-Factor Authentication
  async setupTwoFactorAuth(
    userId: string,
    organizationId: string,
    method: TwoFactorAuth['method'],
    provider?: string
  ): Promise<{ qrCode?: string; secret?: string; backupCodes?: string[] }> {
    let secretKey: string;
    let qrCode: string;

    if (method === 'totp') {
      const secret = speakeasy.generateSecret({
        name: `SecureApp (${userId})`,
        issuer: 'SecureApp',
        length: 32
      });

      secretKey = secret.base32;
      qrCode = await qrcode.toDataURL(secret.otpauth_url!);

      await this.saveTwoFactorSecret(userId, organizationId, secretKey, method, provider);
      
      const backupCodes = this.generateBackupCodes();
      await this.saveBackupCodes(userId, organizationId, backupCodes);

      return { qrCode, secret: secretKey, backupCodes };
    }

    // For other methods (SMS, Email, Hardware, Biometric), 
    // implementation would vary based on the provider
    return {};
  }

  private async saveTwoFactorSecret(
    userId: string,
    organizationId: string,
    secretKey: string,
    method: TwoFactorAuth['method'],
    provider?: string
  ): Promise<void> {
    const encryptedSecret = this.encryptionService.encrypt(secretKey);
    
    const query = `
      INSERT INTO two_factor_auth (
        user_id, organization_id, method, provider, secret_key, is_primary
      ) VALUES ($1, $2, $3, $4, $5, $6)
    `;

    await this.pool.query(query, [
      userId,
      organizationId,
      method,
      provider,
      encryptedSecret,
      true
    ]);
  }

  private generateBackupCodes(): string[] {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  private async saveBackupCodes(userId: string, organizationId: string, codes: string[]): Promise<void> {
    const encryptedCodes = codes.map(code => this.encryptionService.encrypt(code));
    
    const query = `
      UPDATE two_factor_auth 
      SET recovery_codes = $1, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $2 AND organization_id = $3
    `;

    await this.pool.query(query, [encryptedCodes, userId, organizationId]);
  }

  async verifyTwoFactorCode(
    userId: string,
    organizationId: string,
    code: string,
    method: TwoFactorAuth['method']
  ): Promise<boolean> {
    const query = `
      SELECT * FROM two_factor_auth 
      WHERE user_id = $1 AND organization_id = $2 AND method = $3 AND is_verified = true
      ORDER BY is_primary DESC, created_at DESC
      LIMIT 1
    `;

    const result = await this.pool.query(query, [userId, organizationId, method]);
    
    if (result.rows.length === 0) {
      return false;
    }

    const twoFactor = result.rows[0];

    if (method === 'totp') {
      const isValid = speakeasy.totp.verify({
        secret: this.encryptionService.decrypt(twoFactor.secret_key),
        encoding: 'base32',
        token: code,
        window: 2
      });

      if (isValid) {
        await this.pool.query(
          'UPDATE two_factor_auth SET last_used = CURRENT_TIMESTAMP WHERE id = $1',
          [twoFactor.id]
        );
        return true;
      }
    }

    return false;
  }

  // SSO Configuration
  async configureSSOProvider(config: Omit<SSOProvider, 'id' | 'createdAt' | 'updatedAt'>): Promise<SSOProvider> {
    let processedConfig = config.providerConfig;

    if (config.providerType === 'saml') {
      processedConfig = await SAMLUtils.processMetadata(config.providerConfig.metadata);
    } else if (config.providerType === 'oauth2') {
      processedConfig = OAuth2Utils.validateConfig(config.providerConfig);
    } else if (config.providerType === 'oidc') {
      processedConfig = OpenIDConnectUtils.validateConfig(config.providerConfig);
    }

    const query = `
      INSERT INTO sso_providers (
        organization_id, provider_type, provider_name, provider_config,
        metadata, certificate, is_active, is_default, auto_provision_users
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      config.organizationId,
      config.providerType,
      config.providerName,
      JSON.stringify(processedConfig),
      config.metadata,
      config.certificate,
      config.isActive,
      config.isDefault,
      config.autoProvisionUsers
    ]);

    await this.auditLogger.log({
      organizationId: config.organizationId,
      eventType: 'sso_provider_configured',
      eventCategory: 'authentication',
      eventDescription: `SSO provider ${config.providerName} configured`,
      severity: 'medium',
      additionalData: { providerType: config.providerType, providerName: config.providerName }
    });

    return result.rows[0];
  }

  async initiateSSOLogin(providerId: string, userId?: string): Promise<string> {
    const query = 'SELECT * FROM sso_providers WHERE id = $1 AND is_active = true';
    const result = await this.pool.query(query, [providerId]);

    if (result.rows.length === 0) {
      throw new Error('SSO provider not found or inactive');
    }

    const provider = result.rows[0];
    let redirectUrl: string;

    switch (provider.provider_type) {
      case 'saml':
        redirectUrl = await SAMLUtils.generateAuthRequest(provider);
        break;
      case 'oauth2':
        redirectUrl = OAuth2Utils.generateAuthUrl(provider.provider_config);
        break;
      case 'oidc':
        redirectUrl = OpenIDConnectUtils.generateAuthUrl(provider.provider_config);
        break;
      default:
        throw new Error('Unsupported SSO provider type');
    }

    return redirectUrl;
  }

  async handleSSOCallback(
    providerId: string,
    callbackData: any,
    userId?: string
  ): Promise<{ success: boolean; user?: any; redirect?: string }> {
    const query = 'SELECT * FROM sso_providers WHERE id = $1 AND is_active = true';
    const result = await this.pool.query(query, [providerId]);

    if (result.rows.length === 0) {
      throw new Error('SSO provider not found or inactive');
    }

    const provider = result.rows[0];
    let userInfo: any;

    try {
      switch (provider.provider_type) {
        case 'saml':
          userInfo = await SAMLUtils.processResponse(callbackData, provider);
          break;
        case 'oauth2':
          userInfo = await OAuth2Utils.exchangeCodeForToken(callbackData.code, provider.provider_config);
          break;
        case 'oidc':
          userInfo = await OpenIDConnectUtils.processCallback(callbackData, provider.provider_config);
          break;
        default:
          throw new Error('Unsupported SSO provider type');
      }

      // Check if user mapping exists
      const mappingQuery = `
        SELECT u.* FROM sso_user_mappings sum
        JOIN users u ON u.id = sum.user_id
        WHERE sum.sso_provider_id = $1 AND sum.external_user_id = $2
      `;
      
      const mappingResult = await this.pool.query(mappingQuery, [providerId, userInfo.externalUserId]);
      
      if (mappingResult.rows.length > 0) {
        // User exists, update last login
        await this.pool.query(
          'UPDATE sso_user_mappings SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
          [mappingResult.rows[0].id]
        );

        return { success: true, user: mappingResult.rows[0] };
      } else if (provider.auto_provision_users && userId) {
        // Auto-provision new user
        const newUser = await this.createUserFromSSO(userInfo, providerId, userId);
        return { success: true, user: newUser };
      } else {
        // User doesn't exist and auto-provision is disabled
        return { success: false };
      }
    } catch (error) {
      await this.auditLogger.log({
        organizationId: provider.organization_id,
        eventType: 'sso_login_failed',
        eventCategory: 'authentication',
        eventDescription: `SSO login failed for provider ${provider.provider_name}`,
        severity: 'high',
        additionalData: { error: error.message, providerId }
      });
      
      throw error;
    }
  }

  private async createUserFromSSO(userInfo: any, providerId: string, adminUserId: string): Promise<any> {
    // Create user account from SSO info
    const userQuery = `
      INSERT INTO users (
        email, username, first_name, last_name, is_active, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const userResult = await this.pool.query(userQuery, [
      userInfo.email,
      userInfo.username || userInfo.email,
      userInfo.firstName || '',
      userInfo.lastName || '',
      true,
      adminUserId
    ]);

    const user = userResult.rows[0];

    // Create SSO mapping
    const mappingQuery = `
      INSERT INTO sso_user_mappings (
        user_id, sso_provider_id, external_user_id, external_username, attributes
      ) VALUES ($1, $2, $3, $4, $5)
    `;

    await this.pool.query(mappingQuery, [
      user.id,
      providerId,
      userInfo.externalUserId,
      userInfo.username,
      JSON.stringify(userInfo.attributes || {})
    ]);

    return user;
  }

  // IP Whitelisting
  async addIPWhitelist(ipWhitelist: Omit<IPWhitelist, 'id' | 'createdAt' | 'updatedAt'>): Promise<IPWhitelist> {
    const query = `
      INSERT INTO ip_whitelisting (
        organization_id, name, ip_address, ip_range_start, ip_range_end,
        description, is_active, applies_to, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      ipWhitelist.organizationId,
      ipWhitelist.name,
      ipWhitelist.ipAddress,
      ipWhitelist.ipRangeStart,
      ipWhitelist.ipRangeEnd,
      ipWhitelist.description,
      ipWhitelist.isActive,
      ipWhitelist.appliesTo,
      ipWhitelist.createdBy
    ]);

    await this.auditLogger.log({
      organizationId: ipWhitelist.organizationId,
      eventType: 'ip_whitelist_added',
      eventCategory: 'access_control',
      eventDescription: `IP whitelist ${ipWhitelist.name} added`,
      severity: 'medium',
      additionalData: { ipAddress: ipWhitelist.ipAddress, appliesTo: ipWhitelist.appliesTo }
    });

    return result.rows[0];
  }

  async checkIPAccess(
    organizationId: string,
    ipAddress: string,
    accessType: 'all' | 'admin' | 'api' | 'web' = 'all'
  ): Promise<boolean> {
    const query = `
      SELECT * FROM ip_whitelisting 
      WHERE organization_id = $1 
      AND is_active = true 
      AND (applies_to = $2 OR applies_to = 'all')
      AND (
        ip_address::inet >>= $3::inet OR
        (ip_range_start IS NOT NULL AND ip_range_end IS NOT NULL AND 
         $3::inet BETWEEN ip_range_start::inet AND ip_range_end::inet)
      )
    `;

    const result = await this.pool.query(query, [organizationId, accessType, ipAddress]);
    return result.rows.length > 0;
  }

  // Session Management
  async createSession(
    userId: string,
    organizationId: string,
    ipAddress?: string,
    userAgent?: string,
    deviceFingerprint?: string
  ): Promise<UserSession> {
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const refreshToken = crypto.randomBytes(32).toString('hex');
    
    // Get session policy to determine duration
    const policyQuery = `
      SELECT policy_config FROM security_policies 
      WHERE organization_id = $1 AND policy_type = 'session' AND is_active = true
      ORDER BY priority DESC LIMIT 1
    `;
    
    const policyResult = await this.pool.query(policyQuery, [organizationId]);
    const sessionConfig = policyResult.rows.length > 0 ? 
      JSON.parse(policyResult.rows[0].policy_config) : 
      { maxDuration: 480, idleTimeout: 60 };

    const expiresAt = new Date(Date.now() + sessionConfig.maxDuration * 60 * 1000);

    const query = `
      INSERT INTO user_sessions (
        user_id, organization_id, session_token, refresh_token,
        ip_address, user_agent, device_fingerprint, is_mobile,
        expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const isMobile = userAgent ? /Mobile|Android|iPhone|iPad/.test(userAgent) : false;

    const result = await this.pool.query(query, [
      userId,
      organizationId,
      sessionToken,
      refreshToken,
      ipAddress,
      userAgent,
      deviceFingerprint,
      isMobile,
      expiresAt
    ]);

    await this.auditLogger.log({
      organizationId,
      userId,
      sessionId: result.rows[0].id,
      eventType: 'session_created',
      eventCategory: 'authentication',
      eventDescription: 'User session created',
      severity: 'low',
      sourceIp: ipAddress,
      userAgent
    });

    return result.rows[0];
  }

  async validateSession(sessionToken: string): Promise<UserSession | null> {
    const query = `
      SELECT * FROM user_sessions 
      WHERE session_token = $1 
      AND is_active = true 
      AND expires_at > CURRENT_TIMESTAMP
    `;

    const result = await this.pool.query(query, [sessionToken]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const session = result.rows[0];

    // Update last activity
    await this.pool.query(
      'UPDATE user_sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = $1',
      [session.id]
    );

    return session;
  }

  async terminateSession(sessionToken: string, terminatedBy?: string): Promise<void> {
    const query = `
      UPDATE user_sessions 
      SET is_active = false, terminated_at = CURRENT_TIMESTAMP, terminated_by = $2
      WHERE session_token = $1 AND is_active = true
    `;

    await this.pool.query(query, [sessionToken, terminatedBy]);
  }

  async refreshSession(refreshToken: string): Promise<UserSession | null> {
    const query = `
      SELECT * FROM user_sessions 
      WHERE refresh_token = $1 
      AND is_active = true 
      AND expires_at > CURRENT_TIMESTAMP
    `;

    const result = await this.pool.query(query, [refreshToken]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const session = result.rows[0];
    
    // Create new session token
    const newSessionToken = crypto.randomBytes(32).toString('hex');
    const newRefreshToken = crypto.randomBytes(32).toString('hex');

    const updateQuery = `
      UPDATE user_sessions 
      SET session_token = $1, refresh_token = $2, last_activity = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `;

    const updateResult = await this.pool.query(updateQuery, [
      newSessionToken,
      newRefreshToken,
      session.id
    ]);

    return updateResult.rows[0];
  }

  // Security Audit and Monitoring
  async logSecurityEvent(auditLog: Omit<SecurityAuditLog, 'id' | 'createdAt'>): Promise<void> {
    await this.auditLogger.log(auditLog);

    // Check if this event triggers threat detection
    if (auditLog.severity === 'high' || auditLog.severity === 'critical' || auditLog.isThreat) {
      await this.threatDetector.analyzeEvent(auditLog);
    }
  }

  async getSecurityDashboard(organizationId: string): Promise<any> {
    // Get recent security events
    const eventsQuery = `
      SELECT event_category, severity, COUNT(*) as count
      FROM security_audit_log 
      WHERE organization_id = $1 
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '30 days'
      GROUP BY event_category, severity
      ORDER BY count DESC
    `;

    // Get active threats
    const threatsQuery = `
      SELECT COUNT(*) as threat_count
      FROM security_audit_log 
      WHERE organization_id = $1 
      AND is_threat = true 
      AND resolution_status = 'open'
    `;

    // Get session statistics
    const sessionsQuery = `
      SELECT 
        COUNT(*) as total_sessions,
        COUNT(CASE WHEN is_active = true THEN 1 END) as active_sessions,
        COUNT(CASE WHEN last_activity > CURRENT_TIMESTAMP - INTERVAL '1 hour' THEN 1 END) as recent_sessions
      FROM user_sessions 
      WHERE organization_id = $1
    `;

    // Get compliance status
    const complianceQuery = `
      SELECT report_type, status, COUNT(*) as count
      FROM compliance_reports 
      WHERE organization_id = $1 
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '1 year'
      GROUP BY report_type, status
    `;

    const [eventsResult, threatsResult, sessionsResult, complianceResult] = await Promise.all([
      this.pool.query(eventsQuery, [organizationId]),
      this.pool.query(threatsQuery, [organizationId]),
      this.pool.query(sessionsQuery, [organizationId]),
      this.pool.query(complianceQuery, [organizationId])
    ]);

    return {
      securityEvents: eventsResult.rows,
      activeThreats: parseInt(threatsResult.rows[0]?.threat_count || '0'),
      sessionStats: sessionsResult.rows[0],
      complianceStatus: complianceResult.rows,
      timestamp: new Date()
    };
  }

  // Compliance Reporting
  async generateComplianceReport(
    organizationId: string,
    reportType: ComplianceReport['reportType'],
    periodStart: Date,
    periodEnd: Date,
    generatedBy: string
  ): Promise<ComplianceReport> {
    const reportData = await this.complianceReporter.generateReport(
      reportType,
      organizationId,
      periodStart,
      periodEnd
    );

    const controlsStatus = await this.complianceReporter.getControlsStatus(reportType, organizationId);
    const findings = await this.complianceReporter.analyzeFindings(reportType, organizationId);

    const query = `
      INSERT INTO compliance_reports (
        organization_id, report_type, report_name, report_period_start, 
        report_period_end, report_data, controls_status, findings, generated_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const reportName = `${reportType} Report - ${periodStart.toISOString().split('T')[0]} to ${periodEnd.toISOString().split('T')[0]}`;

    const result = await this.pool.query(query, [
      organizationId,
      reportType,
      reportName,
      periodStart,
      periodEnd,
      JSON.stringify(reportData),
      JSON.stringify(controlsStatus),
      JSON.stringify(findings),
      generatedBy
    ]);

    await this.auditLogger.log({
      organizationId,
      userId: generatedBy,
      eventType: 'compliance_report_generated',
      eventCategory: 'compliance',
      eventDescription: `${reportType} compliance report generated`,
      severity: 'medium',
      additionalData: { reportType, periodStart, periodEnd }
    });

    return result.rows[0];
  }

  // Threat Detection and Incident Management
  async createThreatDetectionRule(
    rule: Omit<ThreatDetectionRule, 'id' | 'createdAt' | 'updatedAt' | 'lastTriggered' | 'triggerCount'>
  ): Promise<ThreatDetectionRule> {
    const query = `
      INSERT INTO threat_detection_rules (
        organization_id, rule_name, rule_type, rule_config, severity_threshold,
        is_active, false_positive_rate, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      rule.organizationId,
      rule.ruleName,
      rule.ruleType,
      JSON.stringify(rule.ruleConfig),
      rule.severityThreshold,
      rule.isActive,
      rule.falsePositiveRate,
      rule.createdBy
    ]);

    await this.auditLogger.log({
      organizationId: rule.organizationId,
      userId: rule.createdBy,
      eventType: 'threat_rule_created',
      eventCategory: 'threat_detection',
      eventDescription: `Threat detection rule ${rule.ruleName} created`,
      severity: 'medium',
      additionalData: { ruleType: rule.ruleType, severityThreshold: rule.severityThreshold }
    });

    return result.rows[0];
  }

  async createSecurityIncident(
    incident: Omit<SecurityIncident, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<SecurityIncident> {
    const query = `
      INSERT INTO security_incidents (
        organization_id, incident_type, severity, title, description,
        affected_users, affected_systems, detection_method, detection_rule_id,
        status, business_impact, regulatory_notification_required
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      incident.organizationId,
      incident.incidentType,
      incident.severity,
      incident.title,
      incident.description,
      incident.affectedUsers,
      incident.affectedSystems,
      incident.detectionMethod,
      incident.detectionRuleId,
      incident.status,
      incident.businessImpact,
      incident.regulatoryNotificationRequired
    ]);

    await this.auditLogger.log({
      organizationId: incident.organizationId,
      eventType: 'security_incident_created',
      eventCategory: 'incident',
      eventDescription: `Security incident: ${incident.title}`,
      severity: incident.severity,
      additionalData: { 
        incidentType: incident.incidentType, 
        affectedUsers: incident.affectedUsers.length,
        affectedSystems: incident.affectedSystems.length
      }
    });

    return result.rows[0];
  }

  async resolveSecurityIncident(
    incidentId: string,
    resolutionNotes: string,
    resolvedBy: string
  ): Promise<void> {
    const incidentQuery = 'SELECT * FROM security_incidents WHERE id = $1';
    const incidentResult = await this.pool.query(incidentQuery, [incidentId]);
    
    if (incidentResult.rows.length === 0) {
      throw new Error('Security incident not found');
    }

    const incident = incidentResult.rows[0];
    const resolutionTime = Math.floor((Date.now() - new Date(incident.created_at).getTime()) / (1000 * 60));

    const query = `
      UPDATE security_incidents 
      SET status = 'resolved', resolution_notes = $1, resolved_at = CURRENT_TIMESTAMP,
          resolved_by = $2, resolution_time_minutes = $3, updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
    `;

    await this.pool.query(query, [
      resolutionNotes,
      resolvedBy,
      resolutionTime,
      incidentId
    ]);

    await this.auditLogger.log({
      organizationId: incident.organization_id,
      userId: resolvedBy,
      eventType: 'security_incident_resolved',
      eventCategory: 'incident',
      eventDescription: `Security incident resolved: ${incident.title}`,
      severity: incident.severity,
      additionalData: { resolutionTime, resolutionNotes }
    });
  }

  // Encryption and Data Protection
  async rotateEncryptionKey(keyId: string, rotatedBy: string): Promise<void> {
    const keyQuery = 'SELECT * FROM encryption_keys WHERE id = $1 AND is_active = true';
    const keyResult = await this.pool.query(keyQuery, [keyId]);
    
    if (keyResult.rows.length === 0) {
      throw new Error('Encryption key not found or inactive');
    }

    const key = keyResult.rows[0];
    const newKeyVersion = key.key_version + 1;
    
    // Generate new encryption key
    const newKeyData = this.encryptionService.generateKey(key.key_type);
    
    const insertQuery = `
      INSERT INTO encryption_keys (
        organization_id, key_name, key_type, key_purpose, key_data, public_key,
        key_version, is_active, rotation_required, last_rotated
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `;

    await this.pool.query(insertQuery, [
      key.organization_id,
      key.key_name,
      key.key_type,
      key.key_purpose,
      this.encryptionService.encrypt(newKeyData),
      key.public_key,
      newKeyVersion,
      true,
      false,
      new Date()
    ]);

    // Mark old key as inactive
    await this.pool.query(
      'UPDATE encryption_keys SET is_active = false, rotation_required = true WHERE id = $1',
      [keyId]
    );

    await this.auditLogger.log({
      organizationId: key.organization_id,
      userId: rotatedBy,
      eventType: 'encryption_key_rotated',
      eventCategory: 'encryption',
      eventDescription: `Encryption key ${key.key_name} rotated to version ${newKeyVersion}`,
      severity: 'high',
      additionalData: { keyId, oldVersion: key.key_version, newVersion: newKeyVersion }
    });
  }

  // Security Assessment Management
  async createSecurityAssessment(
    assessment: Omit<SecurityIncident, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<any> {
    const query = `
      INSERT INTO security_assessments (
        organization_id, assessment_type, assessment_name, scope, methodology,
        assessor, start_date, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      assessment.organizationId,
      assessment.incidentType, // Using incidentType as assessment_type
      assessment.title,
      assessment.description, // Using description as scope
      assessment.businessImpact || 'Standard',
      assessment.assignedTo || 'System',
      new Date(assessment.createdAt),
      'planned'
    ]);

    await this.auditLogger.log({
      organizationId: assessment.organizationId,
      userId: assessment.assignedTo,
      eventType: 'security_assessment_created',
      eventCategory: 'assessment',
      eventDescription: `Security assessment created: ${assessment.title}`,
      severity: 'medium',
      additionalData: { 
        assessmentType: assessment.incidentType,
        scope: assessment.description
      }
    });

    return result.rows[0];
  }

  // Utility methods
  async validateSecurityPolicy(
    organizationId: string,
    policyType: string,
    context: any
  ): Promise<boolean> {
    const query = `
      SELECT * FROM security_policies 
      WHERE organization_id = $1 AND policy_type = $2 AND is_active = true
      ORDER BY priority DESC, is_mandatory DESC
    `;

    const result = await this.pool.query(query, [organizationId, policyType]);
    
    for (const policy of result.rows) {
      const policyConfig = JSON.parse(policy.policy_config);
      
      if (!this.evaluatePolicy(policyConfig, context)) {
        if (policy.is_mandatory) {
          return false;
        }
      }
    }

    return true;
  }

  private evaluatePolicy(policyConfig: any, context: any): boolean {
    // Implement policy evaluation logic based on policy type
    // This is a simplified version - in practice, you'd have more sophisticated evaluation
    
    switch (context.policyType) {
      case 'password':
        return this.validatePasswordPolicy(policyConfig, context.password);
      case 'session':
        return this.validateSessionPolicy(policyConfig, context.sessionData);
      case 'access_control':
        return this.validateAccessControlPolicy(policyConfig, context.user, context.resource);
      default:
        return true;
    }
  }

  private validatePasswordPolicy(config: any, password: string): boolean {
    if (config.minLength && password.length < config.minLength) return false;
    if (config.requireUppercase && !/[A-Z]/.test(password)) return false;
    if (config.requireLowercase && !/[a-z]/.test(password)) return false;
    if (config.requireNumbers && !/\d/.test(password)) return false;
    if (config.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
    return true;
  }

  private validateSessionPolicy(config: any, sessionData: any): boolean {
    const sessionAge = Date.now() - new Date(sessionData.createdAt).getTime();
    const maxAgeMs = config.maxDuration * 60 * 1000;
    
    if (sessionAge > maxAgeMs) return false;
    
    const idleTime = Date.now() - new Date(sessionData.lastActivity).getTime();
    const maxIdleMs = config.idleTimeout * 60 * 1000;
    
    if (idleTime > maxIdleMs) return false;
    
    return true;
  }

  private validateAccessControlPolicy(config: any, user: any, resource: any): boolean {
    // Implement access control validation
    // This is a simplified version
    
    if (config.requireMFAforAdmin && user.role === 'admin' && !user.mfaEnabled) {
      return false;
    }
    
    if (config.requireMFAforSensitive && resource.sensitivity === 'high' && !user.mfaEnabled) {
      return false;
    }
    
    return true;
  }

  async cleanupExpiredSessions(): Promise<void> {
    const query = `
      UPDATE user_sessions 
      SET is_active = false, terminated_at = CURRENT_TIMESTAMP
      WHERE expires_at < CURRENT_TIMESTAMP AND is_active = true
    `;

    const result = await this.pool.query(query);
    
    if (result.rowCount > 0) {
      await this.auditLogger.log({
        organizationId: '00000000-0000-0000-0000-000000000000',
        eventType: 'sessions_cleaned',
        eventCategory: 'maintenance',
        eventDescription: `Cleaned up ${result.rowCount} expired sessions`,
        severity: 'low'
      });
    }
  }

  async getSecurityMetrics(organizationId: string, days: number = 30): Promise<any> {
    const query = `
      SELECT 
        event_category,
        severity,
        COUNT(*) as count,
        COUNT(CASE WHEN is_threat = true THEN 1 END) as threat_count
      FROM security_audit_log 
      WHERE organization_id = $1 
      AND created_at > CURRENT_TIMESTAMP - INTERVAL '${days} days'
      GROUP BY event_category, severity
      ORDER BY count DESC
    `;

    const result = await this.pool.query(query, [organizationId]);
    
    return {
      period: `${days} days`,
      eventsByCategory: result.rows,
      timestamp: new Date()
    };
  }
}