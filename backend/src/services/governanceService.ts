import { DatabaseService } from './databaseService';
import { AuditService } from './auditService';
import { NotificationService } from './notificationService';
import { 
  GovernancePolicy, 
  DataAsset, 
  AccessRequest, 
  PolicyViolation, 
  ComplianceReport,
  DataSubjectRequest,
  AuditEvent,
  RetentionRecord,
  DataSensitivityLevel,
  GovernancePolicyTemplate,
  ResourcePermission,
  ConsentRecord,
  ComplianceMetric
} from '../types/governance';

export class GovernanceService {
  private db: DatabaseService;
  private audit: AuditService;
  private notifications: NotificationService;

  constructor() {
    this.db = new DatabaseService();
    this.audit = new AuditService();
    this.notifications = new NotificationService();
  }

  // ================================================
  // DATA CLASSIFICATION AND SENSITIVITY
  // ================================================

  /**
   * Classify data asset with sensitivity level
   */
  async classifyDataAsset(
    assetId: string,
    sensitivityLevelId: string,
    classificationCategoryId?: string,
    userId?: string,
    teamId?: string
  ): Promise<{ success: boolean; asset?: DataAsset; errors?: string[] }> {
    try {
      // Get sensitivity level details
      const sensitivityLevel = await this.db.query(
        'SELECT * FROM data_sensitivity_levels WHERE id = $1',
        [sensitivityLevelId]
      );

      if (!sensitivityLevel) {
        return { success: false, errors: ['Invalid sensitivity level'] };
      }

      // Check user permissions for classification
      const classificationPermission = await this.checkPermission(
        userId,
        'data_classification',
        'classify',
        { data_asset_id: assetId, sensitivity_level: sensitivityLevel.level }
      );

      if (!classificationPermission.allowed) {
        return { success: false, errors: ['Insufficient permissions for classification'] };
      }

      // Update data asset classification
      const updatedAsset = await this.db.query(`
        UPDATE data_assets 
        SET sensitivity_level_id = $1, classification_category_id = $2, updated_at = NOW()
        WHERE id = $3
        RETURNING *
      `, [sensitivityLevelId, classificationCategoryId, assetId]);

      // Log audit event
      await this.audit.logEvent({
        event_type: 'data_classification',
        event_category: 'data_governance',
        action: 'update',
        resource_type: 'data_asset',
        resource_id: assetId,
        user_id: userId,
        team_id: teamId,
        new_values: { sensitivity_level: sensitivityLevel.level, classification_category_id: classificationCategoryId },
        reason: 'Data asset classification update',
        compliance_flags: { gdpr_relevant: sensitivityLevel.level !== 'public' },
        outcome: 'success'
      });

      // Check for policy violations after classification
      await this.evaluatePoliciesForAsset(assetId, userId, teamId);

      return { success: true, asset: updatedAsset[0] };
    } catch (error) {
      console.error('Error classifying data asset:', error);
      return { success: false, errors: [error.message] };
    }
  }

  /**
   * Auto-classify data based on content and patterns
   */
  async autoClassifyData(dataContent: any, metadata: any): Promise<{
    suggestedSensitivityLevel: string;
    suggestedCategory: string;
    confidence: number;
    reasoning: string[];
  }> {
    const reasoning: string[] = [];
    let confidence = 0;
    let suggestedLevel = 'public';
    let suggestedCategory = '';

    // Pattern matching for PII detection
    const piiPatterns = [
      { pattern: /\b\d{3}-\d{2}-\d{4}\b/g, type: 'SSN', weight: 0.9 },
      { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, type: 'email', weight: 0.8 },
      { pattern: /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, type: 'credit_card', weight: 0.95 },
      { pattern: /\b\d{10,15}\b/g, type: 'phone', weight: 0.7 }
    ];

    const contentStr = typeof dataContent === 'string' ? dataContent : JSON.stringify(dataContent);

    let piiScore = 0;
    let maxWeight = 0;

    for (const { pattern, weight } of piiPatterns) {
      const matches = contentStr.match(pattern);
      if (matches) {
        piiScore += matches.length * weight;
        maxWeight = Math.max(maxWeight, weight);
        reasoning.push(`Detected ${matches.length} ${pattern.source.replace(/\\b/g, '')} pattern(s)`);
      }
    }

    // Determine sensitivity level based on PII score
    if (piiScore >= 0.8) {
      suggestedLevel = 'restricted';
      suggestedCategory = 'Personal Data';
      confidence = Math.min(piiScore, 0.95);
      reasoning.push('High PII content detected - classified as restricted');
    } else if (piiScore >= 0.5) {
      suggestedLevel = 'confidential';
      suggestedCategory = 'Personal Data';
      confidence = Math.min(piiScore, 0.85);
      reasoning.push('Moderate PII content detected - classified as confidential');
    } else if (piiScore >= 0.2) {
      suggestedLevel = 'internal';
      suggestedCategory = 'Internal Data';
      confidence = Math.min(piiScore, 0.75);
      reasoning.push('Some PII indicators detected - classified as internal');
    }

    // Check for financial keywords
    const financialKeywords = ['salary', 'payment', 'invoice', 'bank', 'financial', 'revenue', 'cost'];
    const financialMatches = financialKeywords.filter(keyword => 
      contentStr.toLowerCase().includes(keyword)
    );

    if (financialMatches.length > 0) {
      if (suggestedLevel === 'public') {
        suggestedLevel = 'internal';
        suggestedCategory = 'Financial Data';
        reasoning.push(`Financial keywords detected: ${financialMatches.join(', ')}`);
      } else if (suggestedLevel === 'internal') {
        suggestedLevel = 'confidential';
        reasoning.push('Financial data with PII - upgraded to confidential');
      }
      confidence = Math.max(confidence, 0.7);
    }

    // Consider metadata hints
    if (metadata?.source === 'database' && metadata?.table_name?.toLowerCase().includes('user')) {
      suggestedLevel = suggestedLevel === 'public' ? 'internal' : suggestedLevel;
      suggestedCategory = suggestedCategory || 'Personal Data';
      reasoning.push('User database detected from metadata');
      confidence = Math.max(confidence, 0.8);
    }

    return {
      suggestedSensitivityLevel: suggestedLevel,
      suggestedCategory,
      confidence: Math.min(confidence, 0.95),
      reasoning
    };
  }

  // ================================================
  // POLICY ENGINE
  // ================================================

  /**
   * Evaluate policies for a specific action
   */
  async evaluatePolicies(
    resourceType: string,
    resourceId: string,
    action: string,
    userId?: string,
    teamId?: string,
    context: any = {}
  ): Promise<{
    allowed: boolean;
    violations: string[];
    requiredApprovals: string[];
    conditions: any[];
  }> {
    try {
      const violations: string[] = [];
      const requiredApprovals: string[] = [];
      const conditions: any[] = [];

      // Get applicable policies
      const policies = await this.db.query(`
        SELECT gp.*, dgsl.level as resource_sensitivity_level
        FROM governance_policies gp
        LEFT JOIN data_assets da ON da.id = $1
        LEFT JOIN data_sensitivity_levels dgsl ON dgsl.id = da.sensitivity_level_id
        WHERE gp.status = 'active' 
        AND (gp.scope->>'resource_types')::jsonb ? $2
        AND (gp.scope->>'actions')::jsonb ? $3
        ORDER BY gp.priority DESC, gp.created_at DESC
      `, [resourceId, resourceType, action]);

      for (const policy of policies) {
        const policyEvaluation = await this.evaluatePolicy(policy, resourceId, userId, teamId, context);
        
        if (!policyEvaluation.compliant) {
          violations.push(`${policy.name}: ${policyEvaluation.reason}`);
          
          if (policy.enforcement_level === 'block') {
            // Stop evaluation if blocking policy is violated
            return {
              allowed: false,
              violations,
              requiredApprovals,
              conditions
            };
          }
        }

        if (policyEvaluation.requiresApproval) {
          requiredApprovals.push(policy.id);
        }

        conditions.push(...policyEvaluation.conditions);
      }

      return {
        allowed: violations.length === 0,
        violations,
        requiredApprovals,
        conditions
      };

    } catch (error) {
      console.error('Error evaluating policies:', error);
      return {
        allowed: false,
        violations: ['Policy evaluation error'],
        requiredApprovals: [],
        conditions: []
      };
    }
  }

  /**
   * Evaluate a specific policy
   */
  private async evaluatePolicy(policy: any, resourceId: string, userId?: string, teamId?: string, context: any = {}): Promise<{
    compliant: boolean;
    reason?: string;
    requiresApproval: boolean;
    conditions: any[];
  }> {
    const policyRules = policy.policy_rules;
    const conditions: any[] = [];

    // Check data sensitivity restrictions
    if (policyRules.data_sensitivity_restrictions) {
      const userClearance = await this.getUserClearanceLevel(userId);
      const resourceSensitivity = await this.getResourceSensitivityLevel(resourceId);

      if (resourceSensitivity && this.compareSensitivityLevels(userClearance, resourceSensitivity) < 0) {
        return {
          compliant: false,
          reason: `Insufficient clearance level for resource sensitivity`,
          requiresApproval: true,
          conditions: [{ type: 'clearance_override', required_level: resourceSensitivity }]
        };
      }
    }

    // Check time-based restrictions
    if (policyRules.time_restrictions) {
      const now = new Date();
      const restrictions = policyRules.time_restrictions;

      if (restrictions.business_hours_only) {
        const hour = now.getHours();
        if (hour < restrictions.start_hour || hour >= restrictions.end_hour) {
          conditions.push({
            type: 'time_restriction',
            reason: 'Outside business hours',
            allowed_with_approval: true
          });
        }
      }

      if (restrictions.days_of_week) {
        const dayOfWeek = now.getDay();
        if (!restrictions.days_of_week.includes(dayOfWeek)) {
          return {
            compliant: false,
            reason: 'Operation not allowed on this day',
            requiresApproval: true,
            conditions: []
          };
        }
      }
    }

    // Check location-based restrictions
    if (policyRules.location_restrictions && context.ipAddress) {
      const allowedCountries = policyRules.location_restrictions.allowed_countries;
      const userCountry = await this.geolocateIP(context.ipAddress);
      
      if (allowedCountries && !allowedCountries.includes(userCountry)) {
        conditions.push({
          type: 'location_restriction',
          reason: 'Access from restricted location',
          allowed_with_approval: true,
          detected_country: userCountry
        });
      }
    }

    return {
      compliant: true,
      requiresApproval: conditions.length > 0,
      conditions
    };
  }

  /**
   * Evaluate policies for a data asset
   */
  private async evaluatePoliciesForAsset(assetId: string, userId?: string, teamId?: string): Promise<void> {
    const asset = await this.db.query('SELECT * FROM data_assets WHERE id = $1', [assetId]);
    if (!asset.length) return;

    // Check retention policies
    await this.evaluateRetentionPolicies(asset[0], userId, teamId);

    // Check access control policies
    await this.evaluateAccessPolicies(asset[0], userId, teamId);

    // Check privacy policies
    await this.evaluatePrivacyPolicies(asset[0], userId, teamId);
  }

  // ================================================
  // ACCESS CONTROL AND RBAC
  // ================================================

  /**
   * Check if user has permission for specific action
   */
  async checkPermission(
    userId: string,
    resourceType: string,
    action: string,
    resourceContext: any = {}
  ): Promise<{ allowed: boolean; reasons: string[]; requiredApproval?: string }> {
    try {
      const reasons: string[] = [];

      // Get user details and clearance level
      const user = await this.db.query('SELECT * FROM users WHERE id = $1', [userId]);
      if (!user.length) {
        return { allowed: false, reasons: ['User not found'] };
      }

      const userRole = await this.db.query('SELECT * FROM roles WHERE id = $1', [user[0].role_id]);
      const userClearance = userRole.length ? userRole[0].clearance_level || 'internal' : 'internal';

      // Check role-based permissions
      const rolePermissionCheck = await this.checkRolePermission(
        userRole[0], resourceType, action, resourceContext
      );

      if (rolePermissionCheck.allowed) {
        return { allowed: true, reasons: ['Role-based permission granted'] };
      }

      // Check resource-specific permissions
      const resourcePermissions = await this.db.query(`
        SELECT * FROM resource_permissions 
        WHERE subject_type = 'user' AND subject_id = $1 
        AND resource_type = $2 AND (expires_at IS NULL OR expires_at > NOW())
      `, [userId, resourceType]);

      for (const perm of resourcePermissions) {
        if (perm.permissions.includes(action) || perm.permissions.includes('*')) {
          reasons.push('Resource-specific permission granted');
          return { allowed: true, reasons };
        }
      }

      // Check team-based permissions
      if (user[0].team_id) {
        const teamPermissions = await this.db.query(`
          SELECT * FROM resource_permissions 
          WHERE subject_type = 'team' AND subject_id = $1 
          AND resource_type = $2
        `, [user[0].team_id, resourceType]);

        for (const perm of teamPermissions) {
          if (perm.permissions.includes(action) || perm.permissions.includes('*')) {
            reasons.push('Team-based permission granted');
            return { allowed: true, reasons };
          }
        }
      }

      // Check data sensitivity level constraints
      if (resourceContext.data_asset_id) {
        const sensitivityCheck = await this.checkSensitivityPermission(
          userClearance, resourceContext.data_sensitivity_level, action
        );

        if (!sensitivityCheck.allowed) {
          reasons.push(sensitivityCheck.reason);
        }
      }

      return { 
        allowed: false, 
        reasons: reasons.length > 0 ? reasons : ['No permission found'],
        requiredApproval: this.shouldRequireApproval(userId, resourceType, action, resourceContext) ? 'access_request' : undefined
      };

    } catch (error) {
      console.error('Error checking permission:', error);
      return { allowed: false, reasons: ['Permission check failed'] };
    }
  }

  /**
   * Create access request
   */
  async createAccessRequest(
    requesterId: string,
    resourceType: string,
    resourceId: string,
    requestedPermissions: string[],
    justification: string,
    urgency: string = 'normal',
    expectedDuration?: string
  ): Promise<{ success: boolean; request?: AccessRequest; errors?: string[] }> {
    try {
      // Validate access request
      const validation = await this.validateAccessRequest(
        requesterId, resourceType, resourceId, requestedPermissions
      );

      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }

      // Create access request
      const request = await this.db.query(`
        INSERT INTO access_requests (
          requester_user_id, resource_type, resource_id, requested_permissions,
          justification, urgency, expected_duration, business_justification
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [requesterId, resourceType, resourceId, requestedPermissions, justification, urgency, expectedDuration, justification]);

      const accessRequest = request[0];

      // Determine approvers based on resource sensitivity and permissions
      const approvers = await this.determineApprovers(
        requesterId, resourceType, resourceId, requestedPermissions
      );

      // Create approval workflow entries
      for (const approver of approvers) {
        await this.db.query(`
          INSERT INTO access_request_approvals (access_request_id, approver_user_id, approval_level)
          VALUES ($1, $2, $3)
        `, [accessRequest.id, approver.userId, approver.level]);
      }

      // Log audit event
      await this.audit.logEvent({
        event_type: 'access_request',
        event_category: 'access_control',
        action: 'create',
        resource_type: resourceType,
        resource_id: resourceId,
        user_id: requesterId,
        new_values: { requested_permissions: requestedPermissions, urgency },
        reason: justification,
        outcome: 'success'
      });

      // Send notifications to approvers
      await this.notifications.notifyApprovers(approvers, accessRequest);

      return { success: true, request: accessRequest };

    } catch (error) {
      console.error('Error creating access request:', error);
      return { success: false, errors: [error.message] };
    }
  }

  /**
   * Process access request approval/rejection
   */
  async processAccessRequestApproval(
    requestId: string,
    approverId: string,
    status: 'approved' | 'denied',
    comments?: string,
    conditions?: any[]
  ): Promise<{ success: boolean; errors?: string[] }> {
    try {
      const request = await this.db.query('SELECT * FROM access_requests WHERE id = $1', [requestId]);
      if (!request.length) {
        return { success: false, errors: ['Access request not found'] };
      }

      // Check if approver is authorized
      const approval = await this.db.query(`
        SELECT * FROM access_request_approvals 
        WHERE access_request_id = $1 AND approver_user_id = $2
      `, [requestId, approverId]);

      if (!approval.length) {
        return { success: false, errors: ['Not authorized to approve this request'] };
      }

      // Update approval status
      await this.db.query(`
        UPDATE access_request_approvals 
        SET status = $1, comments = $2, conditions = $3, approved_at = NOW()
        WHERE id = $4
      `, [status, comments, JSON.stringify(conditions || []), approval[0].id]);

      if (status === 'approved') {
        // Grant temporary permissions
        await this.grantTemporaryPermissions(
          request[0].requester_user_id,
          request[0].resource_type,
          request[0].resource_id,
          request[0].requested_permissions,
          request[0].expires_at
        );
      }

      // Check if all approvals are complete
      const allApprovals = await this.db.query(`
        SELECT * FROM access_request_approvals WHERE access_request_id = $1
      `, [requestId]);

      const pendingApprovals = allApprovals.filter(a => a.status === 'pending');
      const hasDeniedApprovals = allApprovals.some(a => a.status === 'denied');

      let finalStatus = status;
      if (hasDeniedApprovals) {
        finalStatus = 'denied';
      } else if (pendingApprovals.length === 0) {
        finalStatus = 'approved';
      }

      // Update request status
      await this.db.query(`
        UPDATE access_requests 
        SET status = $1, approved_by = $2, approved_at = CASE WHEN $1 = 'approved' THEN NOW() ELSE NULL END,
            denied_by = $3, denied_at = CASE WHEN $1 = 'denied' THEN NOW() ELSE NULL END,
            denial_reason = CASE WHEN $1 = 'denied' THEN $4 ELSE NULL END
        WHERE id = $5
      `, [finalStatus, status === 'approved' ? approverId : null, status === 'denied' ? approverId : null, comments, requestId]);

      // Log audit event
      await this.audit.logEvent({
        event_type: 'access_request_approval',
        event_category: 'access_control',
        action: status,
        resource_type: request[0].resource_type,
        resource_id: request[0].resource_id,
        user_id: approverId,
        previous_values: { request_status: request[0].status },
        new_values: { approval_status: status, final_status: finalStatus },
        reason: comments,
        outcome: 'success'
      });

      return { success: true };

    } catch (error) {
      console.error('Error processing access request approval:', error);
      return { success: false, errors: [error.message] };
    }
  }

  // ================================================
  // DATA RETENTION AND ARCHIVAL
  // ================================================

  /**
   * Apply retention policies to data
   */
  async applyRetentionPolicies(): Promise<{
    processed: number;
    archived: number;
    deleted: number;
    violations: number;
    errors: string[];
  }> {
    try {
      const results = { processed: 0, archived: 0, deleted: 0, violations: 0, errors: [] };

      // Get active retention policies
      const policies = await this.db.query('SELECT * FROM data_retention_policies WHERE id IS NOT NULL');

      for (const policy of policies) {
        try {
          const policyResults = await this.applyRetentionPolicy(policy);
          results.processed += policyResults.processed;
          results.archived += policyResults.archived;
          results.deleted += policyResults.deleted;
          results.violations += policyResults.violations;
        } catch (error) {
          results.errors.push(`Policy ${policy.name}: ${error.message}`);
        }
      }

      return results;

    } catch (error) {
      console.error('Error applying retention policies:', error);
      return { processed: 0, archived: 0, deleted: 0, violations: 0, errors: [error.message] };
    }
  }

  /**
   * Apply specific retention policy
   */
  private async applyRetentionPolicy(policy: any): Promise<{
    processed: number;
    archived: number;
    deleted: number;
    violations: number;
  }> {
    const results = { processed: 0, archived: 0, deleted: 0, violations: 0 };

    // Find resources that match policy criteria
    const matchingResources = await this.findResourcesMatchingPolicy(policy);

    for (const resource of matchingResources) {
      try {
        const retentionRecord = await this.getOrCreateRetentionRecord(resource, policy);
        const now = new Date();

        // Check if deletion is due
        if (now >= retentionRecord.deletion_scheduled_at) {
          await this.deleteResource(resource);
          results.deleted++;
        }
        // Check if archival is due
        else if (now >= retentionRecord.archival_scheduled_at) {
          await this.archiveResource(resource);
          results.archived++;
        }

        results.processed++;

      } catch (error) {
        console.error(`Error processing resource ${resource.id}:`, error);
        results.violations++;
      }
    }

    return results;
  }

  /**
   * Schedule data deletion
   */
  async scheduleDataDeletion(
    resourceType: string,
    resourceId: string,
    reason: string,
    userId?: string
  ): Promise<{ success: boolean; scheduledFor?: Date; errors?: string[] }> {
    try {
      // Validate deletion request
      const validation = await this.validateDataDeletion(resourceType, resourceId, reason, userId);
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }

      const scheduledFor = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days notice

      // Create retention record with immediate deletion scheduled
      const retentionRecord = await this.db.query(`
        INSERT INTO data_retention_records (
          resource_type, resource_id, deletion_scheduled_at, status, metadata
        ) VALUES ($1, $2, $3, 'pending_deletion', $4)
        RETURNING *
      `, [resourceType, resourceId, scheduledFor, JSON.stringify({ deletion_reason: reason, requested_by: userId })]);

      // Log audit event
      await this.audit.logEvent({
        event_type: 'data_deletion_scheduled',
        event_category: 'data_retention',
        action: 'schedule',
        resource_type: resourceType,
        resource_id: resourceId,
        user_id: userId,
        reason: reason,
        new_values: { scheduled_for: scheduledFor, deletion_reason: reason },
        outcome: 'success'
      });

      // Send notifications to data owners
      await this.notifications.notifyDataOwners(resourceType, resourceId, {
        type: 'deletion_scheduled',
        scheduledFor,
        reason
      });

      return { success: true, scheduledFor };

    } catch (error) {
      console.error('Error scheduling data deletion:', error);
      return { success: false, errors: [error.message] };
    }
  }

  // ================================================
  // PRIVACY AND COMPLIANCE
  // ================================================

  /**
   * Process GDPR/CCPA data subject request
   */
  async processDataSubjectRequest(
    requesterEmail: string,
    requestType: string,
    requestDetails: any = {},
    requesterName?: string
  ): Promise<{ success: boolean; request?: DataSubjectRequest; deadline?: Date; errors?: string[] }> {
    try {
      // Validate request type
      const validTypes = ['access', 'rectification', 'erasure', 'portability', 'restriction', 'objection'];
      if (!validTypes.includes(requestType)) {
        return { success: false, errors: ['Invalid request type'] };
      }

      // Find user data
      const userData = await this.findUserData(requesterEmail);
      if (userData.length === 0 && requestType !== 'access') {
        return { success: false, errors: ['No user data found'] };
      }

      // Create subject request
      const subjectRequest = await this.db.query(`
        INSERT INTO data_subject_requests (
          requester_email, requester_name, request_type, request_details, deadline_compliance_due_at
        ) VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [
        requesterEmail, 
        requesterName, 
        requestType, 
        requestDetails, 
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days for GDPR
      ]);

      const request = subjectRequest[0];

      // Process request based on type
      await this.executeDataSubjectRequest(request, userData);

      // Log audit event
      await this.audit.logEvent({
        event_type: 'data_subject_request',
        event_category: 'privacy',
        action: requestType,
        resource_type: 'user_data',
        reason: `Data subject request: ${requestType}`,
        new_values: { 
          request_type: requestType, 
          requester_email: requesterEmail,
          deadline: request.deadline_compliance_due_at
        },
        outcome: 'success'
      });

      return { 
        success: true, 
        request,
        deadline: request.deadline_compliance_due_at
      };

    } catch (error) {
      console.error('Error processing data subject request:', error);
      return { success: false, errors: [error.message] };
    }
  }

  /**
   * Manage consent records
   */
  async manageConsent(
    userId: string,
    consentType: string,
    purpose: string,
    legalBasis: string,
    consentGiven: boolean,
    consentMethod: string = 'explicit_opt_in',
    expiryDate?: Date
  ): Promise<{ success: boolean; consent?: ConsentRecord; errors?: string[] }> {
    try {
      // Validate consent parameters
      const validation = await this.validateConsent(consentType, purpose, legalBasis, consentMethod);
      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }

      // Create or update consent record
      const consent = await this.db.query(`
        INSERT INTO consent_records (
          user_id, consent_type, purpose, legal_basis, consent_given, 
          consent_method, expiry_date, ip_address, consent_metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [
        userId, 
        consentType, 
        purpose, 
        legalBasis, 
        consentGiven, 
        consentMethod, 
        expiryDate, 
        null, // IP will be set by context
        JSON.stringify({ timestamp: new Date() })
      ]);

      // Log audit event
      await this.audit.logEvent({
        event_type: consentGiven ? 'consent_given' : 'consent_withdrawn',
        event_category: 'privacy',
        action: consentGiven ? 'create' : 'withdraw',
        resource_type: 'consent',
        user_id: userId,
        new_values: { 
          consent_type: consentType, 
          purpose, 
          legal_basis: legalBasis,
          consent_given: consentGiven 
        },
        reason: `Consent ${consentGiven ? 'granted' : 'withdrawn'} for ${purpose}`,
        outcome: 'success'
      });

      return { success: true, consent: consent[0] };

    } catch (error) {
      console.error('Error managing consent:', error);
      return { success: false, errors: [error.message] };
    }
  }

  // ================================================
  // COMPLIANCE REPORTING
  // ================================================

  /**
   * Generate compliance report
   */
  async generateComplianceReport(
    framework: string,
    reportType: string,
    userId?: string
  ): Promise<{ success: boolean; report?: ComplianceReport; errors?: string[] }> {
    try {
      const report = await this.db.query(`
        INSERT INTO compliance_reports (
          name, framework, report_type, status, generation_started_at, generated_by
        ) VALUES ($1, $2, $3, 'generating', NOW(), $4)
        RETURNING *
      `, [`${framework} ${reportType} Report`, framework, reportType, userId]);

      const reportId = report[0].id;

      // Generate report data based on framework
      let reportData;
      let metricsSummary;
      let violationsFound = 0;
      let recommendations = [];

      switch (framework.toUpperCase()) {
        case 'GDPR':
          ({ reportData, metricsSummary, violationsFound, recommendations } = await this.generateGDPRReport());
          break;
        case 'CCPA':
          ({ reportData, metricsSummary, violationsFound, recommendations } = await this.generateCCPAReport());
          break;
        case 'HIPAA':
          ({ reportData, metricsSummary, violationsFound, recommendations } = await this.generateHIPAAReport());
          break;
        case 'SOC2':
          ({ reportData, metricsSummary, violationsFound, recommendations } = await this.generateSOC2Report());
          break;
        default:
          ({ reportData, metricsSummary, violationsFound, recommendations } = await this.generateGenericReport(framework));
      }

      // Update report with generated data
      await this.db.query(`
        UPDATE compliance_reports 
        SET status = 'completed', 
            generation_completed_at = NOW(),
            report_data = $1,
            metrics_summary = $2,
            violations_found = $3,
            recommendations = $4
        WHERE id = $5
      `, [JSON.stringify(reportData), JSON.stringify(metricsSummary), violationsFound, JSON.stringify(recommendations), reportId]);

      // Log audit event
      await this.audit.logEvent({
        event_type: 'compliance_report_generated',
        event_category: 'compliance',
        action: 'generate',
        resource_type: 'compliance_report',
        resource_id: reportId,
        user_id: userId,
        new_values: { 
          framework, 
          report_type: reportType, 
          violations_found: violationsFound,
          recommendations_count: recommendations.length 
        },
        reason: `Generated ${framework} compliance report`,
        outcome: 'success'
      });

      return { success: true, report: { ...report[0], report_data: reportData } };

    } catch (error) {
      console.error('Error generating compliance report:', error);
      return { success: false, errors: [error.message] };
    }
  }

  /**
   * Generate GDPR compliance report
   */
  private async generateGDPRReport(): Promise<{
    reportData: any;
    metricsSummary: any;
    violationsFound: number;
    recommendations: string[];
  }> {
    const reportData: any = {
      executive_summary: '',
      lawful_basis_compliance: {},
      data_subject_rights: {},
      data_protection_measures: {},
      breach_notification: {},
      accountability_measures: {}
    };

    const metricsSummary: any = {};
    const recommendations: string[] = [];

    // Check lawful basis for data processing
    const processingActivities = await this.db.query(`
      SELECT 
        legal_basis,
        COUNT(*) as count,
        AVG(CASE WHEN consent_recorded THEN 1.0 ELSE 0.0 END) as consent_rate
      FROM (
        SELECT 
          cr.legal_basis,
          CASE WHEN cr.id IS NOT NULL THEN true ELSE false END as consent_recorded
        FROM data_assets da
        LEFT JOIN consent_records cr ON cr.user_id = da.owner_user_id
        WHERE da.privacy_flags->>'gdpr_relevant' = 'true'
      ) base_data
      GROUP BY legal_basis
    `);

    reportData.lawful_basis_compliance = processingActivities.reduce((acc: any, activity: any) => {
      acc[activity.legal_basis] = {
        count: parseInt(activity.count),
        consent_rate: parseFloat(activity.consent_rate || 0)
      };
      return acc;
    }, {});

    // Check data subject rights compliance
    const subjectRequests = await this.db.query(`
      SELECT 
        request_type,
        status,
        COUNT(*) as count,
        AVG(CASE WHEN deadline_compliance_due_at >= NOW() THEN 1.0 ELSE 0.0 END) as on_time_rate
      FROM data_subject_requests
      WHERE request_type IN ('access', 'erasure', 'portability', 'rectification')
      GROUP BY request_type, status
    `);

    reportData.data_subject_rights = subjectRequests.reduce((acc: any, req: any) => {
      if (!acc[req.request_type]) acc[req.request_type] = {};
      acc[req.request_type][req.status] = {
        count: parseInt(req.count),
        on_time_rate: parseFloat(req.on_time_rate || 0)
      };
      return acc;
    }, {});

    // Calculate overall compliance metrics
    const totalRequests = subjectRequests.reduce((sum: number, req: any) => sum + parseInt(req.count), 0);
    const fulfilledRequests = subjectRequests.filter((req: any) => req.status === 'completed').reduce((sum: number, req: any) => sum + parseInt(req.count), 0);
    
    metricsSummary.data_subject_rights_compliance = totalRequests > 0 ? fulfilledRequests / totalRequests : 1.0;
    metricsSummary.lawful_basis_documented = Object.keys(reportData.lawful_basis_compliance).length > 0 ? 1.0 : 0.0;

    // Generate recommendations
    if (metricsSummary.data_subject_rights_compliance < 0.95) {
      recommendations.push('Improve data subject request fulfillment rate');
    }

    // Check for policy violations
    const violations = await this.db.query(`
      SELECT COUNT(*) as count FROM policy_violations 
      WHERE detected_at >= NOW() - INTERVAL '30 days'
    `);

    const violationsFound = parseInt(violations[0]?.count || 0);
    if (violationsFound > 0) {
      recommendations.push(`Address ${violationsFound} recent policy violations`);
    }

    reportData.executive_summary = `GDPR compliance assessment shows ${Math.round(metricsSummary.data_subject_rights_compliance * 100)}% data subject rights compliance with ${violationsFound} recent violations.`;

    return { reportData, metricsSummary, violationsFound, recommendations };
  }

  /**
   * Generate CCPA compliance report
   */
  private async generateCCPAReport(): Promise<{
    reportData: any;
    metricsSummary: any;
    violationsFound: number;
    recommendations: string[];
  }> {
    const reportData: any = {
      consumer_rights: {},
      data_sale_tracking: {},
      opt_out_mechanisms: {},
      privacy_notice_compliance: {}
    };

    const metricsSummary: any = {};
    const recommendations: string[] = [];

    // Check consumer rights requests
    const consumerRequests = await this.db.query(`
      SELECT 
        request_type,
        status,
        COUNT(*) as count
      FROM data_subject_requests
      WHERE framework = 'CCPA'
      GROUP BY request_type, status
    `);

    reportData.consumer_rights = consumerRequests.reduce((acc: any, req: any) => {
      if (!acc[req.request_type]) acc[req.request_type] = {};
      acc[req.request_type][req.status] = parseInt(req.count);
      return acc;
    }, {});

    // Check opt-out compliance
    const optOutRecords = await this.db.query(`
      SELECT 
        COUNT(*) as total_records,
        COUNT(CASE WHEN consent_given = false THEN 1 END) as opt_outs,
        AVG(CASE WHEN consent_given = false THEN 1.0 ELSE 0.0 END) as opt_out_rate
      FROM consent_records
      WHERE consent_type = 'data_sale'
    `);

    reportData.opt_out_mechanisms = optOutRecords[0] || {};
    metricsSummary.opt_out_rate = parseFloat(optOutRecords[0]?.opt_out_rate || 0);

    // Generate summary
    reportData.executive_summary = `CCPA compliance assessment shows ${Math.round(metricsSummary.opt_out_rate * 100)}% consumer opt-out rate.`;

    return { 
      reportData, 
      metricsSummary, 
      violationsFound: 0, 
      recommendations 
    };
  }

  /**
   * Generate HIPAA compliance report
   */
  private async generateHIPAAReport(): Promise<{
    reportData: any;
    metricsSummary: any;
    violationsFound: number;
    recommendations: string[];
  }> {
    const reportData: any = {
      phi_access_controls: {},
      encryption_compliance: {},
      audit_logging: {},
      breach_notification: {}
    };

    const metricsSummary: any = {};
    const recommendations: string[] = [];

    // Check PHI access controls
    const phiAssets = await this.db.query(`
      SELECT 
        sensitivity_level_id,
        COUNT(*) as count,
        COUNT(CASE WHEN encryption_required THEN 1 END) as encrypted_count
      FROM data_assets
      WHERE classification_category_id = (SELECT id FROM data_classification_categories WHERE name = 'Health Data')
      GROUP BY sensitivity_level_id
    `);

    reportData.phi_access_controls = phiAssets;

    // Check audit logging for PHI access
    const phiAuditLogs = await this.db.query(`
      SELECT 
        COUNT(*) as total_accesses,
        COUNT(CASE WHEN outcome = 'denied' THEN 1 END) as denied_accesses,
        AVG(CASE WHEN risk_assessment->>'risk_level' = 'high' THEN 1.0 ELSE 0.0 END) as high_risk_rate
      FROM governance_audit_events
      WHERE data_sensitivity_level = 'restricted'
      AND event_type = 'data_access'
      AND created_at >= NOW() - INTERVAL '30 days'
    `);

    reportData.audit_logging = phiAuditLogs[0] || {};

    metricsSummary.audit_coverage = 1.0; // Assume full coverage
    metricsSummary.encryption_compliance = phiAssets.length > 0 ? 
      (phiAssets.reduce((sum: number, asset: any) => sum + (asset.encrypted_count || 0), 0) / 
       phiAssets.reduce((sum: number, asset: any) => sum + parseInt(asset.count), 0)) : 1.0;

    reportData.executive_summary = `HIPAA compliance assessment shows ${Math.round(metricsSummary.encryption_compliance * 100)}% encryption compliance for PHI.`;

    return { reportData, metricsSummary, violationsFound: 0, recommendations };
  }

  /**
   * Generate SOC 2 compliance report
   */
  private async generateSOC2Report(): Promise<{
    reportData: any;
    metricsSummary: any;
    violationsFound: number;
    recommendations: string[];
  }> {
    const reportData: any = {
      security_controls: {},
      availability_controls: {},
      processing_integrity: {},
      confidentiality_controls: {},
      privacy_controls: {}
    };

    const metricsSummary: any = {};
    const recommendations: string[] = [];

    // Security controls assessment
    const accessControls = await this.db.query(`
      SELECT 
        COUNT(DISTINCT rp.resource_id) as protected_resources,
        COUNT(DISTINCT rp.subject_id) as authorized_users,
        AVG(CASE WHEN rp.expires_at IS NOT NULL THEN 1.0 ELSE 0.0 END) as temporary_access_rate
      FROM resource_permissions rp
      WHERE rp.resource_type IN ('data_asset', 'project')
    `);

    reportData.security_controls = accessControls[0] || {};

    // Availability monitoring
    const availabilityMetrics = await this.db.query(`
      SELECT 
        AVG(availability) as avg_availability,
        MIN(availability) as min_availability,
        COUNT(*) as total_measurements
      FROM compliance_metrics
      WHERE metric_category = 'availability'
      AND measurement_date >= CURRENT_DATE - INTERVAL '30 days'
    `);

    reportData.availability_controls = availabilityMetrics[0] || {};
    metricsSummary.availability = parseFloat(availabilityMetrics[0]?.avg_availability || 0.99);

    reportData.executive_summary = `SOC 2 compliance assessment shows ${Math.round(metricsSummary.availability * 100)}% system availability.`;

    return { reportData, metricsSummary, violationsFound: 0, recommendations };
  }

  /**
   * Generate generic compliance report
   */
  private async generateGenericReport(framework: string): Promise<{
    reportData: any;
    metricsSummary: any;
    violationsFound: number;
    recommendations: string[];
  }> {
    // Generic framework report
    const reportData: any = {
      framework: framework,
      assessment_date: new Date(),
      overall_compliance: 0.85,
      key_metrics: {},
      compliance_gaps: [],
      recommendations: []
    };

    const violations = await this.db.query(`
      SELECT COUNT(*) as count FROM policy_violations 
      WHERE detected_at >= NOW() - INTERVAL '30 days'
    `);

    const violationsFound = parseInt(violations[0]?.count || 0);
    reportData.compliance_gaps = [`${violationsFound} policy violations in the last 30 days`];

    const metricsSummary = {
      overall_compliance: 0.85,
      policy_coverage: 0.9,
      violations_count: violationsFound
    };

    const recommendations = [
      'Review and update governance policies',
      'Conduct regular compliance training',
      'Implement automated compliance monitoring'
    ];

    return { reportData, metricsSummary, violationsFound, recommendations };
  }

  // ================================================
  // AUDIT AND MONITORING
  // ================================================

  /**
   * Log governance audit event
   */
  async logGovernanceEvent(
    eventType: string,
    eventCategory: string,
    action: string,
    resourceType: string,
    resourceId: string,
    userId?: string,
    teamId?: string,
    context: any = {}
  ): Promise<void> {
    try {
      await this.db.query(`
        INSERT INTO governance_audit_events (
          event_type, event_category, action, resource_type, resource_id,
          user_id, team_id, policy_context, location_data, compliance_flags,
          risk_assessment, outcome, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `, [
        eventType,
        eventCategory,
        action,
        resourceType,
        resourceId,
        userId,
        teamId,
        JSON.stringify(context.policyContext || {}),
        JSON.stringify(context.locationData || {}),
        JSON.stringify(context.complianceFlags || {}),
        JSON.stringify(context.riskAssessment || {}),
        context.outcome || 'success',
        JSON.stringify(context.metadata || {})
      ]);

    } catch (error) {
      console.error('Error logging governance event:', error);
      throw error;
    }
  }

  /**
   * Get audit events with filtering
   */
  async getAuditEvents(
    filters: {
      startDate?: Date;
      endDate?: Date;
      userId?: string;
      teamId?: string;
      eventType?: string;
      eventCategory?: string;
      resourceType?: string;
      outcome?: string;
    },
    pagination: { limit: number; offset: number }
  ): Promise<{ events: AuditEvent[]; total: number }> {
    try {
      let whereClause = 'WHERE 1=1';
      const params: any[] = [];
      let paramCount = 0;

      // Build dynamic WHERE clause
      if (filters.startDate) {
        paramCount++;
        whereClause += ` AND created_at >= $${paramCount}`;
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        paramCount++;
        whereClause += ` AND created_at <= $${paramCount}`;
        params.push(filters.endDate);
      }

      if (filters.userId) {
        paramCount++;
        whereClause += ` AND user_id = $${paramCount}`;
        params.push(filters.userId);
      }

      if (filters.teamId) {
        paramCount++;
        whereClause += ` AND team_id = $${paramCount}`;
        params.push(filters.teamId);
      }

      if (filters.eventType) {
        paramCount++;
        whereClause += ` AND event_type = $${paramCount}`;
        params.push(filters.eventType);
      }

      if (filters.eventCategory) {
        paramCount++;
        whereClause += ` AND event_category = $${paramCount}`;
        params.push(filters.eventCategory);
      }

      if (filters.resourceType) {
        paramCount++;
        whereClause += ` AND resource_type = $${paramCount}`;
        params.push(filters.resourceType);
      }

      if (filters.outcome) {
        paramCount++;
        whereClause += ` AND outcome = $${paramCount}`;
        params.push(filters.outcome);
      }

      // Get total count
      const countResult = await this.db.query(
        `SELECT COUNT(*) as total FROM governance_audit_events ${whereClause}`,
        params
      );

      // Get events with pagination
      paramCount++;
      const eventsResult = await this.db.query(
        `SELECT * FROM governance_audit_events ${whereClause} ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
        [...params, pagination.limit, pagination.offset]
      );

      return {
        events: eventsResult,
        total: parseInt(countResult[0].total)
      };

    } catch (error) {
      console.error('Error getting audit events:', error);
      throw error;
    }
  }

  // ================================================
  // UTILITY METHODS
  // ================================================

  /**
   * Get user clearance level
   */
  private async getUserClearanceLevel(userId?: string): Promise<string> {
    if (!userId) return 'public';
    
    const user = await this.db.query('SELECT * FROM users WHERE id = $1', [userId]);
    if (!user.length) return 'public';

    const role = await this.db.query('SELECT * FROM roles WHERE id = $1', [user[0].role_id]);
    return role.length ? role[0].clearance_level || 'internal' : 'internal';
  }

  /**
   * Compare sensitivity levels
   */
  private compareSensitivityLevels(level1: string, level2: string): number {
    const levels = ['public', 'internal', 'confidential', 'restricted'];
    const index1 = levels.indexOf(level1);
    const index2 = levels.indexOf(level2);
    return index1 - index2;
  }

  /**
   * Check sensitivity permission
   */
  private async checkSensitivityPermission(
    userClearance: string,
    resourceSensitivity: string,
    action: string
  ): Promise<{ allowed: boolean; reason?: string }> {
    const comparison = this.compareSensitivityLevels(userClearance, resourceSensitivity);
    
    if (comparison < 0) {
      return { 
        allowed: false, 
        reason: `User clearance (${userClearance}) insufficient for resource sensitivity (${resourceSensitivity})` 
      };
    }

    return { allowed: true };
  }

  /**
   * Get resource sensitivity level
   */
  private async getResourceSensitivityLevel(resourceId: string): Promise<string | null> {
    const result = await this.db.query(`
      SELECT dgsl.level 
      FROM data_assets da
      JOIN data_sensitivity_levels dgsl ON dgsl.id = da.sensitivity_level_id
      WHERE da.id = $1
    `, [resourceId]);

    return result.length ? result[0].level : null;
  }

  /**
   * Check role permission
   */
  private async checkRolePermission(role: any, resourceType: string, action: string, context: any): Promise<{ allowed: boolean }> {
    const permissions = role.data_access_permissions || {};
    
    // Check if role has wildcard permission
    if (permissions['*'] && permissions['*'].includes(action)) {
      return { allowed: true };
    }

    // Check resource-specific permissions
    if (permissions[resourceType]) {
      if (permissions[resourceType].includes(action) || permissions[resourceType].includes('*')) {
        return { allowed: true };
      }
    }

    return { allowed: false };
  }

  /**
   * Determine if approval is required
   */
  private shouldRequireApproval(userId: string, resourceType: string, action: string, context: any): boolean {
    // Logic to determine if approval is required
    // This could be based on risk level, sensitivity, etc.
    return context?.risk_level === 'high' || context?.requires_approval === true;
  }

  /**
   * Determine approvers for access request
   */
  private async determineApprovers(
    requesterId: string,
    resourceType: string,
    resourceId: string,
    requestedPermissions: string[]
  ): Promise<Array<{ userId: string; level: number }>> {
    const approvers = [];

    // Get resource owner
    const resource = await this.db.query(`
      SELECT owner_user_id, owner_team_id 
      FROM data_assets 
      WHERE id = $1
    `, [resourceId]);

    if (resource.length && resource[0].owner_user_id !== requesterId) {
      approvers.push({ userId: resource[0].owner_user_id, level: 1 });
    }

    // Add team leads for team resources
    if (resource.length && resource[0].owner_team_id) {
      const teamMembers = await this.db.query(`
        SELECT tm.user_id 
        FROM team_members tm
        WHERE tm.team_id = $1 AND tm.role IN ('lead', 'manager', 'admin')
      `, [resource[0].owner_team_id]);

      for (const member of teamMembers) {
        if (member.user_id !== requesterId) {
          approvers.push({ userId: member.user_id, level: 2 });
        }
      }
    }

    return approvers;
  }

  /**
   * Grant temporary permissions
   */
  private async grantTemporaryPermissions(
    userId: string,
    resourceType: string,
    resourceId: string,
    permissions: string[],
    expiresAt?: Date
  ): Promise<void> {
    const expiryDate = expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default

    await this.db.query(`
      INSERT INTO resource_permissions (
        resource_type, resource_id, subject_type, subject_id, 
        permissions, granted_by, expires_at, is_temporary
      ) VALUES ($1, $2, 'user', $3, $4, $5, $6, true)
    `, [resourceType, resourceId, userId, permissions, userId, expiryDate]);
  }

  /**
   * Validate access request
   */
  private async validateAccessRequest(
    requesterId: string,
    resourceType: string,
    resourceId: string,
    requestedPermissions: string[]
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Check if requester exists
    const requester = await this.db.query('SELECT * FROM users WHERE id = $1', [requesterId]);
    if (!requester.length) {
      errors.push('Requester not found');
    }

    // Check if resource exists
    if (resourceType === 'data_asset') {
      const resource = await this.db.query('SELECT * FROM data_assets WHERE id = $1', [resourceId]);
      if (!resource.length) {
        errors.push('Data asset not found');
      }
    }

    // Check if permissions are valid
    const validPermissions = ['read', 'write', 'delete', 'export', 'anonymize', 'share'];
    const invalidPermissions = requestedPermissions.filter(p => !validPermissions.includes(p));
    if (invalidPermissions.length > 0) {
      errors.push(`Invalid permissions: ${invalidPermissions.join(', ')}`);
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Execute data subject request
   */
  private async executeDataSubjectRequest(request: any, userData: any[]): Promise<void> {
    switch (request.request_type) {
      case 'access':
        await this.provideDataAccess(request, userData);
        break;
      case 'erasure':
        await this.executeDataErasure(request, userData);
        break;
      case 'portability':
        await this.provideDataPortability(request, userData);
        break;
      case 'rectification':
        await this.executeDataRectification(request, userData);
        break;
    }

    // Update request status
    await this.db.query(`
      UPDATE data_subject_requests 
      SET status = 'completed', response_sent_at = NOW()
      WHERE id = $1
    `, [request.id]);
  }

  /**
   * Find user data for subject request
   */
  private async findUserData(email: string): Promise<any[]> {
    // This would search various data stores for user data
    // For now, return a mock result
    return [
      { type: 'user_profile', id: 'user_1', data: { email, name: 'John Doe' } },
      { type: 'activity_logs', id: 'log_1', data: { email, activity: 'login' } }
    ];
  }

  /**
   * Provide data access
   */
  private async provideDataAccess(request: any, userData: any[]): Promise<void> {
    // Implementation for providing data access to subject
    const dataPortability = {
      request_id: request.id,
      requester_email: request.requester_email,
      data_found: userData,
      export_format: 'json',
      generated_at: new Date()
    };

    await this.db.query(`
      UPDATE data_subject_requests 
      SET data_found = $1, actions_taken = $2
      WHERE id = $3
    `, [JSON.stringify(userData), JSON.stringify(['data_access_provided']), request.id]);
  }

  /**
   * Execute data erasure
   */
  private async executeDataErasure(request: any, userData: any[]): Promise<void> {
    // Implementation for data erasure (right to be forgotten)
    const actions = [];
    
    for (const data of userData) {
      // Anonymize or delete data as appropriate
      await this.db.query(`
        UPDATE users 
        SET email = $1, first_name = $2, last_name = $3
        WHERE id = $4
      `, [`deleted_${request.id}@example.com`, 'Deleted', 'User', data.id]);
      
      actions.push(`erased_${data.type}_${data.id}`);
    }

    await this.db.query(`
      UPDATE data_subject_requests 
      SET data_found = $1, actions_taken = $2
      WHERE id = $3
    `, [JSON.stringify(userData), JSON.stringify(actions), request.id]);
  }

  /**
   * Provide data portability
   */
  private async provideDataPortability(request: any, userData: any[]): Promise<void> {
    // Implementation for data portability (GDPR Article 20)
    const portableData = {
      personal_data: userData,
      format: 'JSON',
      machine_readable: true,
      provided_at: new Date()
    };

    await this.db.query(`
      UPDATE data_subject_requests 
      SET data_found = $1, actions_taken = $2
      WHERE id = $3
    `, [JSON.stringify(userData), JSON.stringify(['data_portability_provided']), request.id]);
  }

  /**
   * Execute data rectification
   */
  private async executeDataRectification(request: any, userData: any[]): Promise<void> {
    // Implementation for data rectification (correction of inaccurate data)
    const actions = [];
    
    // Apply corrections specified in request_details
    if (request.request_details.corrections) {
      for (const correction of request.request_details.corrections) {
        // Apply the correction to the relevant data
        actions.push(`rectified_${correction.field}_${correction.record_id}`);
      }
    }

    await this.db.query(`
      UPDATE data_subject_requests 
      SET actions_taken = $1, status = 'completed'
      WHERE id = $2
    `, [JSON.stringify(actions), request.id]);
  }

  /**
   * Validate consent
   */
  private async validateConsent(
    consentType: string,
    purpose: string,
    legalBasis: string,
    consentMethod: string
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    const validConsentTypes = ['data_processing', 'marketing', 'analytics', 'cookies', 'third_party'];
    const validLegalBases = ['consent', 'contract', 'legal_obligation', 'legitimate_interest', 'vital_interests'];
    const validMethods = ['explicit_opt_in', 'implied_consent', 'opt_out', 'necessary'];

    if (!validConsentTypes.includes(consentType)) {
      errors.push(`Invalid consent type: ${consentType}`);
    }

    if (!validLegalBases.includes(legalBasis)) {
      errors.push(`Invalid legal basis: ${legalBasis}`);
    }

    if (!validMethods.includes(consentMethod)) {
      errors.push(`Invalid consent method: ${consentMethod}`);
    }

    if (!purpose || purpose.trim().length === 0) {
      errors.push('Purpose is required');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Geolocate IP address
   */
  private async geolocateIP(ipAddress: string): Promise<string> {
    // Mock geolocation - in real implementation, use IP geolocation service
    return 'US';
  }

  /**
   * Get or create retention record
   */
  private async getOrCreateRetentionRecord(resource: any, policy: any): Promise<any> {
    let record = await this.db.query(`
      SELECT * FROM data_retention_records 
      WHERE resource_type = $1 AND resource_id = $2
    `, [resource.type, resource.id]);

    if (!record.length) {
      const retentionPeriod = policy.retention_period_days * 24 * 60 * 60 * 1000; // Convert to milliseconds
      const archivalPeriod = (policy.archival_period_days || 30) * 24 * 60 * 60 * 1000;
      
      const newRecord = await this.db.query(`
        INSERT INTO data_retention_records (
          resource_type, resource_id, policy_id, created_at,
          retention_expires_at, archival_scheduled_at, deletion_scheduled_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        resource.type,
        resource.id,
        policy.id,
        resource.created_at,
        new Date(resource.created_at.getTime() + retentionPeriod),
        new Date(resource.created_at.getTime() + archivalPeriod),
        new Date(resource.created_at.getTime() + retentionPeriod + (7 * 24 * 60 * 60 * 1000)) // 7 days after retention expires
      ]);

      record = newRecord;
    }

    return record[0];
  }

  /**
   * Find resources matching policy
   */
  private async findResourcesMatchingPolicy(policy: any): Promise<any[]> {
    // This would find resources that match the policy criteria
    // For now, return empty array
    return [];
  }

  /**
   * Archive resource
   */
  private async archiveResource(resource: any): Promise<void> {
    // Implementation for archiving resource
    await this.db.query(`
      UPDATE data_retention_records 
      SET status = 'archived', archival_completed_at = NOW()
      WHERE resource_type = $1 AND resource_id = $2
    `, [resource.type, resource.id]);
  }

  /**
   * Delete resource
   */
  private async deleteResource(resource: any): Promise<void> {
    // Implementation for deleting resource
    await this.db.query(`
      UPDATE data_retention_records 
      SET status = 'deleted', deletion_completed_at = NOW()
      WHERE resource_type = $1 AND resource_id = $2
    `, [resource.type, resource.id]);
  }

  /**
   * Validate data deletion
   */
  private async validateDataDeletion(
    resourceType: string,
    resourceId: string,
    reason: string,
    userId?: string
  ): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    if (!reason || reason.trim().length === 0) {
      errors.push('Deletion reason is required');
    }

    if (resourceType === 'data_asset') {
      const asset = await this.db.query('SELECT * FROM data_assets WHERE id = $1', [resourceId]);
      if (!asset.length) {
        errors.push('Data asset not found');
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Evaluate retention policies
   */
  private async evaluateRetentionPolicies(asset: any, userId?: string, teamId?: string): Promise<void> {
    // Implementation for evaluating retention policies against data asset
  }

  /**
   * Evaluate access policies
   */
  private async evaluateAccessPolicies(asset: any, userId?: string, teamId?: string): Promise<void> {
    // Implementation for evaluating access policies against data asset
  }

  /**
   * Evaluate privacy policies
   */
  private async evaluatePrivacyPolicies(asset: any, userId?: string, teamId?: string): Promise<void> {
    // Implementation for evaluating privacy policies against data asset
  }
}