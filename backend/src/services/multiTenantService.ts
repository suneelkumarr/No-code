import { Database } from '../database/connection';
import { logger } from '../utils/logger';
import { Redis } from 'ioredis';

export interface TenantConfig {
  id: string;
  name: string;
  subdomain: string;
  status: 'active' | 'suspended' | 'pending' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
  settings: TenantSettings;
  limits: TenantLimits;
  customizations: TenantCustomizations;
}

export interface TenantSettings {
  databaseSchema: string;
  timezone: string;
  language: string;
  currency: string;
  branding: TenantBranding;
  features: string[];
  integrations: string[];
  security: TenantSecurity;
}

export interface TenantBranding {
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  customCSS?: string;
}

export interface TenantSecurity {
  authenticationMethods: string[];
  sessionTimeout: number;
  passwordPolicy: PasswordPolicy;
  twoFactorRequired: boolean;
  ipWhitelist?: string[];
  auditLogging: boolean;
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSymbols: boolean;
  preventReuse: number;
}

export interface TenantLimits {
  storageGB: number;
  users: number;
  apiCalls: number;
  dataRetention: number; // days
  customDomains: number;
  workflows: number;
  models: number;
}

export interface TenantCustomizations {
  customFields: Record<string, string>;
  workflows: Record<string, any>;
  reports: Record<string, any>;
  dashboards: Record<string, any>;
}

export interface TenantUsage {
  tenantId: string;
  timestamp: Date;
  storage: UsageMetrics;
  apiCalls: UsageMetrics;
  users: UsageMetrics;
  billing: BillingMetrics;
}

export interface UsageMetrics {
  current: number;
  limit: number;
  percentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface BillingMetrics {
  amount: number;
  currency: string;
  period: string;
  lastCharge: Date;
}

export interface TenantAnalytics {
  tenantId: string;
  period: string;
  metrics: {
    activeUsers: number;
    apiUsage: number;
    storageUsed: number;
    workflows: number;
    models: number;
    revenue: number;
  };
  trends: Record<string, number[]>;
  growth: {
    userGrowth: number;
    usageGrowth: number;
    revenueGrowth: number;
  };
}

export interface MigrationPlan {
  id: string;
  tenantId: string;
  sourceEnvironment: string;
  targetEnvironment: string;
  status: 'planned' | 'in-progress' | 'completed' | 'failed';
  createdAt: Date;
  estimatedCompletion: Date;
  actualCompletion?: Date;
  dataSize: number;
  records: number;
  operations: MigrationOperation[];
}

export interface MigrationOperation {
  type: 'schema' | 'data' | 'config' | 'users';
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  details: any;
}

export interface BackupInfo {
  tenantId: string;
  backupId: string;
  createdAt: Date;
  size: number;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'in-progress' | 'failed';
  retention: number; // days
  location: string;
  checksum: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  required: boolean;
  dependencies: string[];
  automationScript?: string;
}

export interface OnboardingPlan {
  tenantId: string;
  status: 'pending' | 'in-progress' | 'completed';
  steps: OnboardingStep[];
  createdAt: Date;
  estimatedCompletion: Date;
  actualCompletion?: Date;
}

class MultiTenantService {
  private redis: Redis;
  private db: Database;

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    this.db = Database.getInstance();
  }

  /**
   * Tenant Management
   */
  async createTenant(config: Omit<TenantConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<TenantConfig> {
    const tenantId = this.generateTenantId();
    const tenantConfig: TenantConfig = {
      ...config,
      id: tenantId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create database schema for tenant
    await this.createTenantSchema(tenantId, config.settings.databaseSchema);

    // Initialize tenant data
    await this.initializeTenantData(tenantId, config);

    // Store in database
    await this.db.query(
      `INSERT INTO tenants (id, name, subdomain, status, config, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [tenantId, config.name, config.subdomain, config.status, JSON.stringify(config.settings), tenantConfig.createdAt, tenantConfig.updatedAt]
    );

    // Cache tenant config
    await this.redis.setex(`tenant:${tenantId}`, 3600, JSON.stringify(tenantConfig));
    await this.redis.setex(`tenant:subdomain:${config.subdomain}`, 3600, tenantId);

    logger.info(`Created tenant: ${tenantId}`);

    return tenantConfig;
  }

  async getTenant(tenantId: string): Promise<TenantConfig | null> {
    // Try cache first
    const cached = await this.redis.get(`tenant:${tenantId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    // Fallback to database
    const result = await this.db.query(
      'SELECT id, name, subdomain, status, config, created_at, updated_at FROM tenants WHERE id = $1 AND status != $2',
      [tenantId, 'deleted']
    );

    if (result.rows.length === 0) {
      return null;
    }

    const tenant = result.rows[0];
    const tenantConfig: TenantConfig = {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      status: tenant.status,
      createdAt: tenant.created_at,
      updatedAt: tenant.updated_at,
      settings: tenant.config,
      limits: this.extractLimits(tenant.config),
      customizations: this.extractCustomizations(tenant.config),
    };

    // Cache for future use
    await this.redis.setex(`tenant:${tenantId}`, 3600, JSON.stringify(tenantConfig));

    return tenantConfig;
  }

  async getTenantBySubdomain(subdomain: string): Promise<TenantConfig | null> {
    // Check cache
    const tenantId = await this.redis.get(`tenant:subdomain:${subdomain}`);
    if (tenantId) {
      return this.getTenant(tenantId);
    }

    // Fallback to database
    const result = await this.db.query(
      'SELECT id, name, subdomain, status, config, created_at, updated_at FROM tenants WHERE subdomain = $1 AND status != $2',
      [subdomain, 'deleted']
    );

    if (result.rows.length === 0) {
      return null;
    }

    const tenant = result.rows[0];
    const tenantConfig: TenantConfig = {
      id: tenant.id,
      name: tenant.name,
      subdomain: tenant.subdomain,
      status: tenant.status,
      createdAt: tenant.created_at,
      updatedAt: tenant.updated_at,
      settings: tenant.config,
      limits: this.extractLimits(tenant.config),
      customizations: this.extractCustomizations(tenant.config),
    };

    // Cache mappings
    await this.redis.setex(`tenant:${tenant.id}`, 3600, JSON.stringify(tenantConfig));
    await this.redis.setex(`tenant:subdomain:${subdomain}`, 3600, tenant.id);

    return tenantConfig;
  }

  async updateTenant(tenantId: string, updates: Partial<TenantConfig>): Promise<TenantConfig> {
    const currentTenant = await this.getTenant(tenantId);
    if (!currentTenant) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }

    const updatedConfig = {
      ...currentTenant,
      ...updates,
      updatedAt: new Date(),
    };

    await this.db.query(
      'UPDATE tenants SET config = $2, status = $3, updated_at = $4 WHERE id = $1',
      [tenantId, JSON.stringify(updatedConfig.settings), updatedConfig.status, updatedConfig.updatedAt]
    );

    // Update cache
    await this.redis.del(`tenant:${tenantId}`);
    await this.redis.setex(`tenant:${tenantId}`, 3600, JSON.stringify(updatedConfig));

    logger.info(`Updated tenant: ${tenantId}`);
    return updatedConfig;
  }

  async suspendTenant(tenantId: string, reason: string): Promise<void> {
    await this.updateTenant(tenantId, { status: 'suspended' });
    
    // Deactivate all tenant sessions
    await this.redis.keys(`session:${tenantId}:*`).then(keys => {
      keys.forEach(key => this.redis.del(key));
    });

    // Archive active workflows
    await this.db.query(
      'UPDATE workflows SET status = $2, updated_at = $3 WHERE tenant_id = $1 AND status = $2',
      [tenantId, 'archived', new Date()]
    );

    logger.info(`Suspended tenant: ${tenantId}, reason: ${reason}`);
  }

  async reactivateTenant(tenantId: string): Promise<void> {
    await this.updateTenant(tenantId, { status: 'active' });
    
    // Restore workflows
    await this.db.query(
      'UPDATE workflows SET status = $2, updated_at = $3 WHERE tenant_id = $1 AND status = $2',
      [tenantId, 'archived', new Date()]
    );

    logger.info(`Reactivated tenant: ${tenantId}`);
  }

  async deleteTenant(tenantId: string, preserveData: boolean = false): Promise<void> {
    const tenant = await this.getTenant(tenantId);
    if (!tenant) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }

    if (!preserveData) {
      // Hard delete - remove all data
      await this.deleteTenantSchema(tenantId);
      await this.cleanupTenantData(tenantId);
    }

    // Soft delete - mark as deleted in main tenant record
    await this.updateTenant(tenantId, { status: 'deleted' });

    // Clear cache
    await this.redis.del(`tenant:${tenantId}`);
    await this.redis.del(`tenant:subdomain:${tenant.subdomain}`);

    logger.info(`Deleted tenant: ${tenantId}, preserveData: ${preserveData}`);
  }

  /**
   * Tenant Identification and Routing
   */
  async identifyTenantFromRequest(request: any): Promise<TenantConfig | null> {
    // Try subdomain first
    const host = request.headers.host;
    if (host) {
      const subdomain = this.extractSubdomain(host);
      if (subdomain) {
        const tenant = await this.getTenantBySubdomain(subdomain);
        if (tenant) return tenant;
      }
    }

    // Try custom domain
    const customDomain = request.headers['x-tenant-domain'];
    if (customDomain) {
      const result = await this.db.query(
        'SELECT id FROM tenant_domains WHERE domain = $1 AND verified = true',
        [customDomain]
      );
      if (result.rows.length > 0) {
        return this.getTenant(result.rows[0].id);
      }
    }

    // Try header-based identification
    const tenantHeader = request.headers['x-tenant-id'];
    if (tenantHeader) {
      return this.getTenant(tenantHeader);
    }

    // Try API key
    const apiKey = this.extractApiKey(request);
    if (apiKey) {
      const result = await this.db.query(
        'SELECT tenant_id FROM api_keys WHERE key = $1 AND active = true',
        [apiKey]
      );
      if (result.rows.length > 0) {
        return this.getTenant(result.rows[0].tenant_id);
      }
    }

    return null;
  }

  async routeRequest(request: any): Promise<{
    tenantId: string;
    tenantConfig: TenantConfig;
    permissions: string[];
  } | null> {
    const tenant = await this.identifyTenantFromRequest(request);
    if (!tenant) {
      return null;
    }

    // Get user permissions for this tenant
    const userId = this.extractUserId(request);
    const permissions = await this.getUserPermissions(userId, tenant.id);

    return {
      tenantId: tenant.id,
      tenantConfig: tenant,
      permissions,
    };
  }

  /**
   * Tenant Configuration and Customization
   */
  async getTenantConfig(tenantId: string): Promise<TenantSettings> {
    const tenant = await this.getTenant(tenantId);
    if (!tenant) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }
    return tenant.settings;
  }

  async updateTenantConfig(tenantId: string, config: Partial<TenantSettings>): Promise<TenantSettings> {
    const currentConfig = await this.getTenantConfig(tenantId);
    const updatedConfig = { ...currentConfig, ...config };

    await this.updateTenant(tenantId, { settings: updatedConfig });
    
    // Invalidate related caches
    await this.redis.del(`tenant:${tenantId}:config`);
    
    // Notify tenant services
    await this.notifyTenantConfigChange(tenantId, updatedConfig);

    return updatedConfig;
  }

  async getTenantCustomizations(tenantId: string): Promise<TenantCustomizations> {
    const tenant = await this.getTenant(tenantId);
    if (!tenant) {
      throw new Error(`Tenant not found: ${tenantId}`);
    }
    return tenant.customizations;
  }

  async updateTenantCustomizations(tenantId: string, customizations: Partial<TenantCustomizations>): Promise<TenantCustomizations> {
    const currentCustomizations = await this.getTenantCustomizations(tenantId);
    const updatedCustomizations = { ...currentCustomizations, ...customizations };

    await this.updateTenant(tenantId, { customizations: updatedCustomizations });
    
    return updatedCustomizations;
  }

  /**
   * Tenant Lifecycle Management
   */
  async createOnboardingPlan(tenantId: string, plan: OnboardingPlan): Promise<OnboardingPlan> {
    await this.db.query(
      `INSERT INTO tenant_onboarding (tenant_id, plan, status, created_at)
       VALUES ($1, $2, $3, $4)`,
      [tenantId, JSON.stringify(plan), plan.status, new Date()]
    );

    // Execute automation scripts for required steps
    for (const step of plan.steps) {
      if (step.automationScript && step.required) {
        await this.executeOnboardingStep(step, tenantId);
      }
    }

    logger.info(`Created onboarding plan for tenant: ${tenantId}`);
    return plan;
  }

  async updateOnboardingStep(tenantId: string, stepId: string, status: OnboardingStep['status']): Promise<void> {
    await this.db.query(
      'UPDATE tenant_onboarding SET plan = jsonb_set(plan, $2, $3) WHERE tenant_id = $1',
      [tenantId, `{steps,${this.findStepIndex(tenantId, stepId)},status}`, JSON.stringify(status)]
    );

    if (status === 'completed') {
      await this.executePostStepActions(stepId, tenantId);
    }
  }

  async completeOnboarding(tenantId: string): Promise<void> {
    await this.db.query(
      'UPDATE tenant_onboarding SET status = $2, completed_at = $3 WHERE tenant_id = $1',
      [tenantId, 'completed', new Date()]
    );

    // Activate tenant
    await this.reactivateTenant(tenantId);

    // Send welcome notifications
    await this.sendWelcomeNotifications(tenantId);

    logger.info(`Completed onboarding for tenant: ${tenantId}`);
  }

  /**
   * Security and Compliance
   */
  async getTenantSecurity(tenantId: string): Promise<TenantSecurity> {
    const config = await this.getTenantConfig(tenantId);
    return config.security;
  }

  async updateTenantSecurity(tenantId: string, security: Partial<TenantSecurity>): Promise<TenantSecurity> {
    const config = await this.getTenantConfig(tenantId);
    const updatedSecurity = { ...config.security, ...security };
    
    await this.updateTenantConfig(tenantId, { security: updatedSecurity });
    
    // Apply security changes
    await this.applySecurityChanges(tenantId, updatedSecurity);
    
    return updatedSecurity;
  }

  async createAuditLog(tenantId: string, action: string, userId: string, details: any): Promise<void> {
    const logEntry = {
      tenantId,
      action,
      userId,
      details,
      timestamp: new Date(),
      ip: details.ip,
      userAgent: details.userAgent,
    };

    await this.db.query(
      `INSERT INTO audit_logs (tenant_id, action, user_id, details, timestamp)
       VALUES ($1, $2, $3, $4, $5)`,
      [tenantId, action, userId, JSON.stringify(logEntry), logEntry.timestamp]
    );

    // For high-priority events, also send to external monitoring
    if (this.isHighPriorityAction(action)) {
      await this.sendToExternalMonitoring(logEntry);
    }
  }

  async getAuditLogs(tenantId: string, startDate: Date, endDate: Date, filters?: any): Promise<any[]> {
    let query = 'SELECT * FROM audit_logs WHERE tenant_id = $1 AND timestamp BETWEEN $2 AND $3';
    const params = [tenantId, startDate, endDate];

    if (filters) {
      if (filters.userId) {
        query += ` AND user_id = $${params.length + 1}`;
        params.push(filters.userId);
      }
      if (filters.action) {
        query += ` AND action = $${params.length + 1}`;
        params.push(filters.action);
      }
    }

    const result = await this.db.query(query, params);
    return result.rows;
  }

  /**
   * Usage Monitoring and Billing
   */
  async trackUsage(tenantId: string, resource: string, amount: number, metadata?: any): Promise<void> {
    const usageRecord = {
      tenantId,
      resource,
      amount,
      timestamp: new Date(),
      metadata,
    };

    await this.db.query(
      `INSERT INTO tenant_usage (tenant_id, resource, amount, timestamp, metadata)
       VALUES ($1, $2, $3, $4, $5)`,
      [tenantId, resource, amount, usageRecord.timestamp, JSON.stringify(metadata)]
    );

    // Update real-time counters
    await this.redis.incrby(`usage:${tenantId}:${resource}`, amount);
    await this.redis.expire(`usage:${tenantId}:${resource}`, 86400); // 24 hours

    // Check limits and send alerts
    await this.checkUsageLimits(tenantId);
  }

  async getTenantUsage(tenantId: string, period: string): Promise<TenantUsage> {
    const endDate = new Date();
    let startDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'weekly':
        startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
    }

    const result = await this.db.query(
      `SELECT 
         resource,
         SUM(amount) as total,
         COUNT(*) as count
       FROM tenant_usage 
       WHERE tenant_id = $1 AND timestamp BETWEEN $2 AND $3
       GROUP BY resource`,
      [tenantId, startDate, endDate]
    );

    const usage: Partial<TenantUsage> = {
      tenantId,
      timestamp: new Date(),
    };

    // Process usage data
    result.rows.forEach(row => {
      switch (row.resource) {
        case 'storage':
          usage.storage = this.calculateUsageMetrics(row.total, await this.getTenantLimit(tenantId, 'storageGB'));
          break;
        case 'api_calls':
          usage.apiCalls = this.calculateUsageMetrics(row.total, await this.getTenantLimit(tenantId, 'apiCalls'));
          break;
        case 'users':
          usage.users = this.calculateUsageMetrics(row.total, await this.getTenantLimit(tenantId, 'users'));
          break;
      }
    });

    // Calculate billing
    const billing = await this.calculateBilling(tenantId, startDate, endDate);
    usage.billing = billing;

    return usage as TenantUsage;
  }

  async generateUsageReport(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    const usage = await this.getTenantUsage(tenantId, 'monthly');
    const auditLogs = await this.getAuditLogs(tenantId, startDate, endDate);
    
    return {
      tenantId,
      period: { startDate, endDate },
      usage,
      auditLogs: auditLogs.length,
      topActions: this.getTopActions(auditLogs),
      securityEvents: this.getSecurityEvents(auditLogs),
      recommendations: await this.generateRecommendations(tenantId, usage),
    };
  }

  /**
   * Analytics and Reporting
   */
  async getTenantAnalytics(tenantId: string, period: string): Promise<TenantAnalytics> {
    const startDate = this.getStartDate(period);
    const endDate = new Date();

    // Get basic metrics
    const [users, apiUsage, storage, workflows, models, revenue] = await Promise.all([
      this.getActiveUsers(tenantId, startDate, endDate),
      this.getApiUsage(tenantId, startDate, endDate),
      this.getStorageUsage(tenantId, startDate, endDate),
      this.getWorkflowCount(tenantId, startDate, endDate),
      this.getModelCount(tenantId, startDate, endDate),
      this.getRevenue(tenantId, startDate, endDate),
    ]);

    // Calculate trends
    const trends = await this.calculateTrends(tenantId, startDate, endDate);
    
    // Calculate growth
    const growth = await this.calculateGrowth(tenantId, startDate, endDate);

    return {
      tenantId,
      period,
      metrics: {
        activeUsers: users,
        apiUsage,
        storageUsed: storage,
        workflows,
        models,
        revenue,
      },
      trends,
      growth,
    };
  }

  async generateCrossTenantReport(criteria: any): Promise<any> {
    const tenants = await this.getAllActiveTenants();
    
    const report = {
      generatedAt: new Date(),
      criteria,
      summary: {
        totalTenants: tenants.length,
        totalUsers: 0,
        totalUsage: 0,
        totalRevenue: 0,
      },
      tenants: [],
    };

    for (const tenant of tenants) {
      const analytics = await this.getTenantAnalytics(tenant.id, 'monthly');
      
      report.tenants.push({
        tenantId: tenant.id,
        name: tenant.name,
        ...analytics.metrics,
      });

      report.summary.totalUsers += analytics.metrics.activeUsers;
      report.summary.totalUsage += analytics.metrics.apiUsage;
      report.summary.totalRevenue += analytics.metrics.revenue;
    }

    return report;
  }

  /**
   * Migration and Data Export
   */
  async createMigrationPlan(plan: Omit<MigrationPlan, 'id' | 'createdAt' | 'status'>): Promise<MigrationPlan> {
    const migrationPlan: MigrationPlan = {
      ...plan,
      id: this.generateId(),
      status: 'planned',
      createdAt: new Date(),
    };

    await this.db.query(
      `INSERT INTO migration_plans (id, tenant_id, source_env, target_env, data_size, records, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [migrationPlan.id, plan.tenantId, plan.sourceEnvironment, plan.targetEnvironment, 
       plan.dataSize, plan.records, migrationPlan.status, migrationPlan.createdAt]
    );

    return migrationPlan;
  }

  async executeMigration(migrationId: string): Promise<void> {
    const plan = await this.getMigrationPlan(migrationId);
    if (!plan) {
      throw new Error(`Migration plan not found: ${migrationId}`);
    }

    await this.updateMigrationStatus(migrationId, 'in-progress');

    try {
      for (const operation of plan.operations) {
        await this.executeMigrationOperation(migrationId, operation);
      }
      
      await this.updateMigrationStatus(migrationId, 'completed');
      await this.db.query(
        'UPDATE migration_plans SET completed_at = $2 WHERE id = $1',
        [migrationId, new Date()]
      );
    } catch (error) {
      await this.updateMigrationStatus(migrationId, 'failed');
      throw error;
    }
  }

  async exportTenantData(tenantId: string, format: 'json' | 'csv' | 'sql'): Promise<string> {
    // Gather all tenant data
    const data = {
      tenant: await this.getTenant(tenantId),
      users: await this.getTenantUsers(tenantId),
      workflows: await this.getTenantWorkflows(tenantId),
      models: await this.getTenantModels(tenantId),
      settings: await this.getTenantConfig(tenantId),
      customizations: await this.getTenantCustomizations(tenantId),
      auditLogs: await this.getAuditLogs(tenantId, new Date(0), new Date()),
    };

    switch (format) {
      case 'json':
        return JSON.stringify(data, null, 2);
      case 'csv':
        return this.convertToCSV(data);
      case 'sql':
        return this.convertToSQL(data, tenantId);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }

  /**
   * Backup and Recovery
   */
  async createBackup(tenantId: string, type: 'full' | 'incremental' | 'differential'): Promise<BackupInfo> {
    const backupId = this.generateId();
    const backupInfo: BackupInfo = {
      tenantId,
      backupId,
      createdAt: new Date(),
      size: 0,
      type,
      status: 'in-progress',
      retention: await this.getTenantRetention(tenantId),
      location: '',
      checksum: '',
    };

    await this.db.query(
      `INSERT INTO backups (tenant_id, backup_id, type, status, created_at, location)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [tenantId, backupId, type, 'in-progress', new Date(), '']
    );

    try {
      // Execute backup based on type
      const backupData = await this.executeBackup(tenantId, type);
      
      backupInfo.size = backupData.size;
      backupInfo.location = backupData.location;
      backupInfo.checksum = backupData.checksum;
      backupInfo.status = 'completed';

      await this.db.query(
        `UPDATE backups SET status = $3, size = $4, location = $5, checksum = $6 
         WHERE tenant_id = $1 AND backup_id = $2`,
        [tenantId, backupId, 'completed', backupInfo.size, backupInfo.location, backupInfo.checksum]
      );

      // Schedule retention cleanup
      await this.scheduleBackupRetention(tenantId, backupId, backupInfo.retention);

      logger.info(`Created backup for tenant ${tenantId}: ${backupId}`);
    } catch (error) {
      backupInfo.status = 'failed';
      await this.db.query(
        'UPDATE backups SET status = $3 WHERE tenant_id = $1 AND backup_id = $2',
        [tenantId, backupId, 'failed']
      );
      throw error;
    }

    return backupInfo;
  }

  async restoreFromBackup(tenantId: string, backupId: string): Promise<void> {
    const backupInfo = await this.getBackupInfo(tenantId, backupId);
    if (!backupInfo || backupInfo.status !== 'completed') {
      throw new Error(`Invalid backup: ${backupId}`);
    }

    // Verify backup integrity
    const isValid = await this.verifyBackupIntegrity(backupInfo);
    if (!isValid) {
      throw new Error('Backup integrity check failed');
    }

    // Create current state backup before restore
    await this.createBackup(tenantId, 'full');

    // Perform restore
    await this.executeRestore(tenantId, backupInfo);

    // Update audit log
    await this.createAuditLog(tenantId, 'backup_restore', 'system', { backupId });

    logger.info(`Restored tenant ${tenantId} from backup ${backupId}`);
  }

  async getBackupList(tenantId: string): Promise<BackupInfo[]> {
    const result = await this.db.query(
      `SELECT * FROM backups WHERE tenant_id = $1 ORDER BY created_at DESC`,
      [tenantId]
    );

    return result.rows.map(row => ({
      tenantId: row.tenant_id,
      backupId: row.backup_id,
      createdAt: row.created_at,
      size: row.size,
      type: row.type,
      status: row.status,
      retention: row.retention,
      location: row.location,
      checksum: row.checksum,
    }));
  }

  // Private helper methods
  private async createTenantSchema(tenantId: string, schemaName: string): Promise<void> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    
    await this.db.query(`
      CREATE SCHEMA IF NOT EXISTS ${schema};
      GRANT ALL PRIVILEGES ON SCHEMA ${schema} TO ${process.env.DB_USER};
    `);

    // Create common tables
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS ${schema}.users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ${schema}.workflows (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'draft',
        config JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ${schema}.models (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        version VARCHAR(20) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'training',
        config JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS ${schema}.audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        action VARCHAR(100) NOT NULL,
        user_id UUID,
        details JSONB,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    logger.info(`Created schema for tenant: ${tenantId}`);
  }

  private async deleteTenantSchema(tenantId: string): Promise<void> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    await this.db.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE;`);
    logger.info(`Deleted schema for tenant: ${tenantId}`);
  }

  private async initializeTenantData(tenantId: string, config: Omit<TenantConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    
    // Create default admin user
    await this.db.query(
      `INSERT INTO ${schema}.users (email, name, role) VALUES ($1, $2, $3)`,
      ['admin@default.local', 'Admin User', 'admin']
    );

    // Initialize default workflow
    await this.db.query(
      `INSERT INTO ${schema}.workflows (name, description, config) VALUES ($1, $2, $3)`,
      ['Welcome Workflow', 'Welcome workflow for new tenants', JSON.stringify({
        steps: ['welcome', 'setup', 'tutorial'],
        triggers: ['tenant.created']
      })]
    );

    logger.info(`Initialized tenant data for: ${tenantId}`);
  }

  private generateTenantId(): string {
    return `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private extractSubdomain(host: string): string | null {
    const parts = host.split('.');
    if (parts.length < 3) return null;
    return parts[0];
  }

  private extractApiKey(request: any): string | null {
    const auth = request.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      return auth.substring(7);
    }
    return request.headers['x-api-key'] || null;
  }

  private extractUserId(request: any): string | null {
    return request.user?.id || request.headers['x-user-id'] || null;
  }

  private extractLimits(config: any): TenantLimits {
    return config.limits || {
      storageGB: 10,
      users: 100,
      apiCalls: 10000,
      dataRetention: 365,
      customDomains: 3,
      workflows: 50,
      models: 10,
    };
  }

  private extractCustomizations(config: any): TenantCustomizations {
    return config.customizations || {
      customFields: {},
      workflows: {},
      reports: {},
      dashboards: {},
    };
  }

  private async getUserPermissions(userId: string, tenantId: string): Promise<string[]> {
    if (!userId) return [];
    
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(
      `SELECT role FROM ${schema}.users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) return [];

    return this.getRolePermissions(result.rows[0].role);
  }

  private getRolePermissions(role: string): string[] {
    const permissions: Record<string, string[]> = {
      admin: ['*'],
      user: ['read', 'write'],
      viewer: ['read'],
    };
    return permissions[role] || [];
  }

  private async getTenantLimit(tenantId: string, limitType: keyof TenantLimits): Promise<number> {
    const tenant = await this.getTenant(tenantId);
    return tenant?.limits[limitType] || 0;
  }

  private calculateUsageMetrics(current: number, limit: number): UsageMetrics {
    const percentage = limit > 0 ? (current / limit) * 100 : 0;
    return {
      current,
      limit,
      percentage: Math.min(percentage, 100),
      trend: 'stable', // Would need historical data to calculate
    };
  }

  private async calculateBilling(tenantId: string, startDate: Date, endDate: Date): Promise<BillingMetrics> {
    const result = await this.db.query(
      `SELECT SUM(amount) as total FROM tenant_usage 
       WHERE tenant_id = $1 AND timestamp BETWEEN $2 AND $3 AND resource = 'billing'`,
      [tenantId, startDate, endDate]
    );

    return {
      amount: result.rows[0]?.total || 0,
      currency: 'USD',
      period: 'monthly',
      lastCharge: new Date(),
    };
  }

  private getStartDate(period: string): Date {
    const now = new Date();
    switch (period) {
      case 'daily': return new Date(now.getTime() - 24 * 60 * 60 * 1000);
      case 'weekly': return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'monthly': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case 'yearly': return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default: return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  private async getActiveUsers(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(
      `SELECT COUNT(DISTINCT user_id) FROM ${schema}.audit_logs 
       WHERE timestamp BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    return parseInt(result.rows[0]?.count || '0');
  }

  private async getApiUsage(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const result = await this.db.query(
      `SELECT SUM(amount) FROM tenant_usage 
       WHERE tenant_id = $1 AND resource = 'api_calls' AND timestamp BETWEEN $2 AND $3`,
      [tenantId, startDate, endDate]
    );
    return parseInt(result.rows[0]?.sum || '0');
  }

  private async getStorageUsage(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const result = await this.db.query(
      `SELECT SUM(amount) FROM tenant_usage 
       WHERE tenant_id = $1 AND resource = 'storage' AND timestamp BETWEEN $2 AND $3`,
      [tenantId, startDate, endDate]
    );
    return parseInt(result.rows[0]?.sum || '0');
  }

  private async getWorkflowCount(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(
      `SELECT COUNT(*) FROM ${schema}.workflows 
       WHERE created_at BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    return parseInt(result.rows[0]?.count || '0');
  }

  private async getModelCount(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(
      `SELECT COUNT(*) FROM ${schema}.models 
       WHERE created_at BETWEEN $1 AND $2`,
      [startDate, endDate]
    );
    return parseInt(result.rows[0]?.count || '0');
  }

  private async getRevenue(tenantId: string, startDate: Date, endDate: Date): Promise<number> {
    const result = await this.db.query(
      `SELECT SUM(amount) FROM tenant_usage 
       WHERE tenant_id = $1 AND resource = 'billing' AND timestamp BETWEEN $2 AND $3`,
      [tenantId, startDate, endDate]
    );
    return parseFloat(result.rows[0]?.sum || '0');
  }

  private async calculateTrends(tenantId: string, startDate: Date, endDate: Date): Promise<Record<string, number[]>> {
    // This would implement trend calculation logic
    // For now, return empty trends
    return {};
  }

  private async calculateGrowth(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    // This would implement growth calculation logic
    return {
      userGrowth: 0,
      usageGrowth: 0,
      revenueGrowth: 0,
    };
  }

  private async getAllActiveTenants(): Promise<TenantConfig[]> {
    const result = await this.db.query(
      'SELECT id, name, subdomain, status, config, created_at, updated_at FROM tenants WHERE status = $1',
      ['active']
    );

    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      subdomain: row.subdomain,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      settings: row.config,
      limits: this.extractLimits(row.config),
      customizations: this.extractCustomizations(row.config),
    }));
  }

  private isHighPriorityAction(action: string): boolean {
    const highPriorityActions = [
      'login',
      'logout',
      'password_change',
      'admin_access',
      'data_export',
      'backup_restore',
    ];
    return highPriorityActions.includes(action);
  }

  private async sendToExternalMonitoring(logEntry: any): Promise<void> {
    // Implement external monitoring integration
    logger.info('Sent to external monitoring:', logEntry);
  }

  private async notifyTenantConfigChange(tenantId: string, config: TenantSettings): Promise<void> {
    // Notify tenant-specific services about config changes
    await this.redis.publish(`tenant:${tenantId}:config`, JSON.stringify(config));
  }

  private async applySecurityChanges(tenantId: string, security: TenantSecurity): Promise<void> {
    // Apply security configuration changes
    await this.redis.setex(`tenant:${tenantId}:security`, 3600, JSON.stringify(security));
  }

  private async checkUsageLimits(tenantId: string): Promise<void> {
    const usage = await this.getTenantUsage(tenantId, 'monthly');
    
    if (usage.storage?.percentage > 90) {
      await this.sendLimitAlert(tenantId, 'storage', usage.storage.percentage);
    }
    
    if (usage.apiCalls?.percentage > 90) {
      await this.sendLimitAlert(tenantId, 'api_calls', usage.apiCalls.percentage);
    }
  }

  private async sendLimitAlert(tenantId: string, resource: string, percentage: number): Promise<void> {
    const alert = {
      tenantId,
      resource,
      percentage,
      message: `Tenant ${tenantId} has used ${percentage}% of their ${resource} limit`,
      timestamp: new Date(),
    };
    
    await this.db.query(
      `INSERT INTO alerts (tenant_id, resource, message, created_at)
       VALUES ($1, $2, $3, $4)`,
      [tenantId, resource, alert.message, alert.timestamp]
    );
  }

  private getTopActions(auditLogs: any[]): any[] {
    const actionCounts: Record<string, number> = {};
    auditLogs.forEach(log => {
      actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
    });
    
    return Object.entries(actionCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([action, count]) => ({ action, count }));
  }

  private getSecurityEvents(auditLogs: any[]): any[] {
    return auditLogs.filter(log => 
      ['login', 'logout', 'password_change', 'failed_login', 'admin_access'].includes(log.action)
    );
  }

  private async generateRecommendations(tenantId: string, usage: TenantUsage): Promise<string[]> {
    const recommendations: string[] = [];
    
    if (usage.storage?.percentage > 80) {
      recommendations.push('Consider upgrading storage plan to avoid data loss');
    }
    
    if (usage.apiCalls?.percentage > 90) {
      recommendations.push('Implement caching to reduce API usage');
    }
    
    return recommendations;
  }

  private async executeOnboardingStep(step: OnboardingStep, tenantId: string): Promise<void> {
    if (step.automationScript) {
      // Execute automation script
      // This would implement the specific automation logic
      logger.info(`Executing onboarding step ${step.id} for tenant ${tenantId}`);
    }
  }

  private findStepIndex(tenantId: string, stepId: string): number {
    // Find step index in JSONB array
    return 0; // Placeholder
  }

  private async executePostStepActions(stepId: string, tenantId: string): Promise<void> {
    // Execute post-step actions
    logger.info(`Executing post-step actions for ${stepId}, tenant ${tenantId}`);
  }

  private async sendWelcomeNotifications(tenantId: string): Promise<void> {
    // Send welcome emails and notifications
    logger.info(`Sending welcome notifications for tenant ${tenantId}`);
  }

  private async getMigrationPlan(migrationId: string): Promise<MigrationPlan | null> {
    const result = await this.db.query(
      'SELECT * FROM migration_plans WHERE id = $1',
      [migrationId]
    );
    
    if (result.rows.length === 0) return null;
    
    const plan = result.rows[0];
    return {
      id: plan.id,
      tenantId: plan.tenant_id,
      sourceEnvironment: plan.source_env,
      targetEnvironment: plan.target_env,
      status: plan.status,
      createdAt: plan.created_at,
      estimatedCompletion: plan.estimated_completion,
      actualCompletion: plan.completed_at,
      dataSize: plan.data_size,
      records: plan.records,
      operations: [], // Would load from separate table
    };
  }

  private async updateMigrationStatus(migrationId: string, status: MigrationPlan['status']): Promise<void> {
    await this.db.query(
      'UPDATE migration_plans SET status = $2 WHERE id = $1',
      [migrationId, status]
    );
  }

  private async executeMigrationOperation(migrationId: string, operation: MigrationOperation): Promise<void> {
    operation.status = 'running';
    
    // Execute the specific migration operation
    switch (operation.type) {
      case 'schema':
        // Execute schema migration
        break;
      case 'data':
        // Execute data migration
        break;
      case 'config':
        // Execute configuration migration
        break;
      case 'users':
        // Execute user migration
        break;
    }
    
    operation.status = 'completed';
    operation.progress = 100;
  }

  private async getTenantUsers(tenantId: string): Promise<any[]> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(`SELECT * FROM ${schema}.users`);
    return result.rows;
  }

  private async getTenantWorkflows(tenantId: string): Promise<any[]> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(`SELECT * FROM ${schema}.workflows`);
    return result.rows;
  }

  private async getTenantModels(tenantId: string): Promise<any[]> {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    const result = await this.db.query(`SELECT * FROM ${schema}.models`);
    return result.rows;
  }

  private convertToCSV(data: any): string {
    // Convert tenant data to CSV format
    return 'tenant_id,name,status,created_at\n' +
           `${data.tenant.id},${data.tenant.name},${data.tenant.status},${data.tenant.createdAt}`;
  }

  private convertToSQL(data: any, tenantId: string): string {
    const schema = `tenant_${tenantId.replace(/-/g, '_')}`;
    let sql = `-- Tenant data export for ${tenantId}\n`;
    
    // Add tenant record
    sql += `INSERT INTO tenants (id, name, status) VALUES ('${tenantId}', '${data.tenant.name}', '${data.tenant.status}');\n\n`;
    
    // Add user records
    data.users.forEach((user: any) => {
      sql += `INSERT INTO ${schema}.users (id, email, name, role) VALUES ('${user.id}', '${user.email}', '${user.name}', '${user.role}');\n`;
    });
    
    return sql;
  }

  private async getTenantRetention(tenantId: string): Promise<number> {
    const tenant = await this.getTenant(tenantId);
    return tenant?.limits.dataRetention || 365;
  }

  private async executeBackup(tenantId: string, type: string): Promise<{ size: number; location: string; checksum: string }> {
    // Execute backup logic
    return {
      size: 0,
      location: `/backups/${tenantId}/${Date.now()}.backup`,
      checksum: 'dummy_checksum',
    };
  }

  private async scheduleBackupRetention(tenantId: string, backupId: string, retention: number): Promise<void> {
    // Schedule backup deletion after retention period
    const deleteAt = new Date(Date.now() + retention * 24 * 60 * 60 * 1000);
    await this.db.query(
      `INSERT INTO scheduled_deletions (backup_id, delete_at) VALUES ($1, $2)`,
      [backupId, deleteAt]
    );
  }

  private async getBackupInfo(tenantId: string, backupId: string): Promise<BackupInfo | null> {
    const result = await this.db.query(
      'SELECT * FROM backups WHERE tenant_id = $1 AND backup_id = $2',
      [tenantId, backupId]
    );
    
    if (result.rows.length === 0) return null;
    
    const row = result.rows[0];
    return {
      tenantId: row.tenant_id,
      backupId: row.backup_id,
      createdAt: row.created_at,
      size: row.size,
      type: row.type,
      status: row.status,
      retention: row.retention,
      location: row.location,
      checksum: row.checksum,
    };
  }

  private async verifyBackupIntegrity(backupInfo: BackupInfo): Promise<boolean> {
    // Implement backup verification logic
    return true;
  }

  private async executeRestore(tenantId: string, backupInfo: BackupInfo): Promise<void> {
    // Execute restore logic
    logger.info(`Restoring tenant ${tenantId} from backup ${backupInfo.backupId}`);
  }

  private async cleanupTenantData(tenantId: string): Promise<void> {
    // Clean up all tenant-related data
    await this.db.query('DELETE FROM tenant_usage WHERE tenant_id = $1', [tenantId]);
    await this.db.query('DELETE FROM audit_logs WHERE tenant_id = $1', [tenantId]);
    await this.db.query('DELETE FROM backups WHERE tenant_id = $1', [tenantId]);
    // Add more cleanup as needed
  }
}

export default MultiTenantService;