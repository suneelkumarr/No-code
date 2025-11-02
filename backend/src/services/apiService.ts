/**
 * Developer Tools and API Access Service
 * Comprehensive API management system for marketplace operations
 * Created: 2025-11-01
 */

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from './databaseService';
import { AnalyticsService } from './analyticsService';
import { AuditService } from './auditService';
import { WebhookService } from './webhookService';
import { NotificationService } from './notificationService';

export interface ApiKey {
  id: string;
  developer_account_id: string;
  name: string;
  key_hash: string;
  key_prefix: string;
  status: 'active' | 'inactive' | 'expired' | 'revoked';
  permissions: string[];
  rate_limit_hourly: number;
  rate_limit_daily: number;
  rate_limit_monthly: number;
  expires_at?: Date;
  last_used_at?: Date;
  usage_count: number;
  created_at: Date;
  updated_at: Date;
  metadata: Record<string, any>;
}

export interface DeveloperAccount {
  id: string;
  user_id: string;
  company_name?: string;
  website_url?: string;
  description?: string;
  logo_url?: string;
  status: 'pending' | 'approved' | 'suspended' | 'rejected';
  tier: 'free' | 'basic' | 'professional' | 'enterprise';
  created_at: Date;
  updated_at: Date;
  approved_at?: Date;
  approved_by?: string;
  metadata: Record<string, any>;
}

export interface ApiEndpoint {
  id: string;
  name: string;
  method: string;
  path: string;
  description: string;
  category: string;
  required_permissions: string[];
  rate_limit_per_minute: number;
  rate_limit_per_hour: number;
  is_public: boolean;
  is_deprecated: boolean;
  deprecation_message?: string;
  created_at: Date;
  updated_at: Date;
  documentation: Record<string, any>;
  example_requests: Record<string, any>;
  example_responses: Record<string, any>;
}

export interface ApiAccessLog {
  id: string;
  api_key_id?: string;
  developer_account_id: string;
  endpoint_id: string;
  method: string;
  path: string;
  status_code: number;
  response_time_ms?: number;
  request_size_bytes?: number;
  response_size_bytes?: number;
  user_agent?: string;
  ip_address?: string;
  timestamp: Date;
  request_headers: Record<string, any>;
  response_headers: Record<string, any>;
  error_message?: string;
  correlation_id?: string;
  metadata: Record<string, any>;
}

export interface RateLimitInfo {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  total: number;
  windowSeconds: number;
}

export class ApiService {
  private db: DatabaseService;
  private analytics: AnalyticsService;
  private audit: AuditService;
  private webhook: WebhookService;
  private notification: NotificationService;
  private rateLimitStore: Map<string, { count: number; resetAt: Date }> = new Map();

  constructor() {
    this.db = new DatabaseService();
    this.analytics = new AnalyticsService();
    this.audit = new AuditService();
    this.webhook = new WebhookService();
    this.notification = new NotificationService();
  }

  /**
   * Generate a secure API key
   */
  generateApiKey(): { key: string; hash: string; prefix: string } {
    const key = `mk_${crypto.randomBytes(32).toString('hex')}`;
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    const prefix = key.substring(0, 8);
    
    return {
      key,
      hash,
      prefix
    };
  }

  /**
   * Create a new developer account
   */
  async createDeveloperAccount(data: {
    user_id: string;
    company_name?: string;
    website_url?: string;
    description?: string;
    logo_url?: string;
  }): Promise<DeveloperAccount> {
    const account: DeveloperAccount = {
      id: uuidv4(),
      user_id: data.user_id,
      company_name: data.company_name,
      website_url: data.website_url,
      description: data.description,
      logo_url: data.logo_url,
      status: 'pending',
      tier: 'free',
      created_at: new Date(),
      updated_at: new Date(),
      metadata: {}
    };

    const query = `
      INSERT INTO developer_accounts 
      (id, user_id, company_name, website_url, description, logo_url, status, tier, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await this.db.query(query, [
      account.id, account.user_id, account.company_name, account.website_url,
      account.description, account.logo_url, account.status, account.tier, account.metadata
    ]);

    await this.audit.log({
      user_id: data.user_id,
      action: 'developer_account_created',
      resource_type: 'developer_account',
      resource_id: account.id,
      metadata: { company_name: data.company_name }
    });

    return result.rows[0] as DeveloperAccount;
  }

  /**
   * Create a new API key for a developer account
   */
  async createApiKey(developerAccountId: string, data: {
    name: string;
    permissions?: string[];
    rate_limit_hourly?: number;
    rate_limit_daily?: number;
    rate_limit_monthly?: number;
    expires_at?: Date;
  }): Promise<{ apiKey: ApiKey; plainTextKey: string }> {
    const { key, hash, prefix } = this.generateApiKey();

    const apiKey: ApiKey = {
      id: uuidv4(),
      developer_account_id: developerAccountId,
      name: data.name,
      key_hash: hash,
      key_prefix: prefix,
      status: 'active',
      permissions: data.permissions || [],
      rate_limit_hourly: data.rate_limit_hourly || 1000,
      rate_limit_daily: data.rate_limit_daily || 10000,
      rate_limit_monthly: data.rate_limit_monthly || 100000,
      expires_at: data.expires_at,
      usage_count: 0,
      created_at: new Date(),
      updated_at: new Date(),
      metadata: {}
    };

    const query = `
      INSERT INTO api_keys 
      (id, developer_account_id, name, key_hash, key_prefix, status, permissions, 
       rate_limit_hourly, rate_limit_daily, rate_limit_monthly, expires_at, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const result = await this.db.query(query, [
      apiKey.id, apiKey.developer_account_id, apiKey.name, apiKey.key_hash,
      apiKey.key_prefix, apiKey.status, apiKey.permissions, apiKey.rate_limit_hourly,
      apiKey.rate_limit_daily, apiKey.rate_limit_monthly, apiKey.expires_at, apiKey.metadata
    ]);

    await this.audit.log({
      user_id: developerAccountId,
      action: 'api_key_created',
      resource_type: 'api_key',
      resource_id: apiKey.id,
      metadata: { name: data.name, prefix }
    });

    // Send webhook notification
    await this.webhook.trigger(developerAccountId, 'api_key.created', {
      api_key_id: apiKey.id,
      name: data.name,
      prefix
    });

    return {
      apiKey: result.rows[0] as ApiKey,
      plainTextKey: key
    };
  }

  /**
   * Authenticate API key
   */
  async authenticateApiKey(key: string): Promise<ApiKey | null> {
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    
    const query = `
      SELECT ak.*, da.status as developer_status 
      FROM api_keys ak
      JOIN developer_accounts da ON ak.developer_account_id = da.id
      WHERE ak.key_hash = $1 
      AND ak.status = 'active'
      AND da.status = 'approved'
      AND (ak.expires_at IS NULL OR ak.expires_at > NOW())
    `;

    const result = await this.db.query(query, [hash]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const apiKey = result.rows[0] as ApiKey;
    
    // Update last used timestamp
    await this.updateApiKeyUsage(apiKey.id);
    
    return apiKey;
  }

  /**
   * Check rate limiting for API key
   */
  async checkRateLimit(apiKey: ApiKey, endpointPath: string): Promise<RateLimitInfo> {
    const now = new Date();
    const minuteWindow = Math.floor(now.getTime() / 60000);
    const hourWindow = Math.floor(now.getTime() / 3600000);
    const dayWindow = Math.floor(now.getTime() / 86400000);

    const bucketKeys = [
      `${apiKey.id}:${endpointPath}:minute:${minuteWindow}`,
      `${apiKey.id}:${endpointPath}:hour:${hourWindow}`,
      `${apiKey.id}:${endpointPath}:day:${dayWindow}`
    ];

    const limits = [
      { key: bucketKeys[0], limit: 60, windowSeconds: 60 },
      { key: bucketKeys[1], limit: apiKey.rate_limit_hourly, windowSeconds: 3600 },
      { key: bucketKeys[2], limit: apiKey.rate_limit_daily, windowSeconds: 86400 }
    ];

    for (const limit of limits) {
      const bucket = this.rateLimitStore.get(limit.key) || { count: 0, resetAt: new Date(now.getTime() + limit.windowSeconds * 1000) };
      
      if (now >= bucket.resetAt) {
        bucket.count = 0;
        bucket.resetAt = new Date(now.getTime() + limit.windowSeconds * 1000);
      }

      if (bucket.count >= limit.limit) {
        return {
          allowed: false,
          remaining: 0,
          resetAt: bucket.resetAt,
          total: limit.limit,
          windowSeconds: limit.windowSeconds
        };
      }

      bucket.count++;
      this.rateLimitStore.set(limit.key, bucket);
    }

    return {
      allowed: true,
      remaining: 999999, // We'll calculate this properly in production
      resetAt: new Date(now.getTime() + 60000),
      total: 60,
      windowSeconds: 60
    };
  }

  /**
   * Log API access
   */
  async logAccess(data: {
    api_key_id?: string;
    developer_account_id: string;
    endpoint_id: string;
    method: string;
    path: string;
    status_code: number;
    response_time_ms?: number;
    request_size_bytes?: number;
    response_size_bytes?: number;
    user_agent?: string;
    ip_address?: string;
    request_headers?: Record<string, any>;
    response_headers?: Record<string, any>;
    error_message?: string;
    correlation_id?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const log: ApiAccessLog = {
      id: uuidv4(),
      ...data,
      timestamp: new Date(),
      metadata: data.metadata || {}
    };

    const query = `
      INSERT INTO api_access_logs 
      (id, api_key_id, developer_account_id, endpoint_id, method, path, status_code,
       response_time_ms, request_size_bytes, response_size_bytes, user_agent, ip_address,
       timestamp, request_headers, response_headers, error_message, correlation_id, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
    `;

    await this.db.query(query, [
      log.id, log.api_key_id, log.developer_account_id, log.endpoint_id,
      log.method, log.path, log.status_code, log.response_time_ms,
      log.request_size_bytes, log.response_size_bytes, log.user_agent,
      log.ip_address, log.timestamp, log.request_headers, log.response_headers,
      log.error_message, log.correlation_id, log.metadata
    ]);

    // Update analytics
    await this.analytics.updateApiUsage(log.developer_account_id);
  }

  /**
   * Get API documentation
   */
  async getApiDocumentation(): Promise<ApiEndpoint[]> {
    const query = `SELECT * FROM api_endpoints ORDER BY category, path`;
    const result = await this.db.query(query);
    return result.rows as ApiEndpoint[];
  }

  /**
   * Create webhook
   */
  async createWebhook(developerAccountId: string, data: {
    name: string;
    url: string;
    events: string[];
    secret?: string;
  }): Promise<any> {
    const secretHash = data.secret ? crypto.createHash('sha256').update(data.secret).digest('hex') : null;

    const query = `
      INSERT INTO webhooks 
      (id, developer_account_id, name, url, secret_hash, events, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'active')
      RETURNING *
    `;

    const result = await this.db.query(query, [
      uuidv4(), developerAccountId, data.name, data.url,
      secretHash, data.events
    ]);

    return result.rows[0];
  }

  /**
   * Generate SDK for programming language
   */
  async generateSdk(developerAccountId: string, language: string, version: string = '1.0'): Promise<{
    jobId: string;
    status: string;
  }> {
    const jobId = uuidv4();

    const query = `
      INSERT INTO sdk_generation_jobs 
      (id, developer_account_id, language, version, status)
      VALUES ($1, $2, $3, $4, 'pending')
      RETURNING *
    `;

    await this.db.query(query, [jobId, developerAccountId, language, version]);

    // In a real implementation, this would trigger an async SDK generation process
    // For now, we'll simulate it with a setTimeout
    setTimeout(async () => {
      await this.db.query(
        'UPDATE sdk_generation_jobs SET status = $1, download_url = $2, completed_at = NOW() WHERE id = $3',
        ['completed', `https://api.marketplace.com/sdks/${language}_${version}.zip`, jobId]
      );
    }, 5000);

    return { jobId, status: 'pending' };
  }

  /**
   * Get API analytics for developer
   */
  async getApiAnalytics(developerAccountId: string, timeframe: string = '30d'): Promise<any> {
    const now = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    const query = `
      SELECT 
        DATE(timestamp) as date,
        COUNT(*) as total_requests,
        AVG(response_time_ms) as avg_response_time,
        SUM(CASE WHEN status_code < 400 THEN 1 ELSE 0 END) as successful_requests,
        SUM(CASE WHEN status_code >= 400 THEN 1 ELSE 0 END) as failed_requests,
        SUM(response_size_bytes) as total_bytes
      FROM api_access_logs 
      WHERE developer_account_id = $1 
      AND timestamp >= $2
      GROUP BY DATE(timestamp)
      ORDER BY date DESC
    `;

    const result = await this.db.query(query, [developerAccountId, startDate]);
    return result.rows;
  }

  /**
   * Update API key usage
   */
  private async updateApiKeyUsage(apiKeyId: string): Promise<void> {
    await this.db.query(
      'UPDATE api_keys SET usage_count = usage_count + 1, last_used_at = NOW() WHERE id = $1',
      [apiKeyId]
    );
  }

  /**
   * Revoke API key
   */
  async revokeApiKey(apiKeyId: string, developerAccountId: string): Promise<void> {
    await this.db.query(
      'UPDATE api_keys SET status = $1, updated_at = NOW() WHERE id = $2',
      ['revoked', apiKeyId]
    );

    await this.audit.log({
      user_id: developerAccountId,
      action: 'api_key_revoked',
      resource_type: 'api_key',
      resource_id: apiKeyId
    });

    await this.webhook.trigger(developerAccountId, 'api_key.revoked', { api_key_id: apiKeyId });
  }

  /**
   * Get developer dashboard data
   */
  async getDeveloperDashboard(developerAccountId: string): Promise<{
    account: DeveloperAccount;
    apiKeys: ApiKey[];
    analytics: any;
    recentActivity: ApiAccessLog[];
  }> {
    const [accountResult, keysResult, analyticsResult, activityResult] = await Promise.all([
      this.db.query('SELECT * FROM developer_accounts WHERE id = $1', [developerAccountId]),
      this.db.query('SELECT * FROM api_keys WHERE developer_account_id = $1 ORDER BY created_at DESC', [developerAccountId]),
      this.getApiAnalytics(developerAccountId, '7d'),
      this.db.query(
        'SELECT * FROM api_access_logs WHERE developer_account_id = $1 ORDER BY timestamp DESC LIMIT 10',
        [developerAccountId]
      )
    ]);

    return {
      account: accountResult.rows[0] as DeveloperAccount,
      apiKeys: keysResult.rows as ApiKey[],
      analytics: analyticsResult,
      recentActivity: activityResult.rows as ApiAccessLog[]
    };
  }

  /**
   * Create API test suite
   */
  async createTestSuite(developerAccountId: string, data: {
    name: string;
    description: string;
    tests: any[];
  }): Promise<any> {
    const query = `
      INSERT INTO api_test_suites 
      (id, developer_account_id, name, description, tests)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await this.db.query(query, [
      uuidv4(), developerAccountId, data.name, data.description, data.tests
    ]);

    return result.rows[0];
  }

  /**
   * Run API test suite
   */
  async runTestSuite(testSuiteId: string): Promise<any> {
    // This would integrate with actual API endpoints to run tests
    // For now, we'll simulate test execution
    const testResult = {
      status: 'completed',
      passed: 8,
      failed: 2,
      total: 10,
      duration: 1250,
      results: []
    };

    await this.db.query(
      'UPDATE api_test_suites SET last_run_at = NOW(), last_run_result = $1 WHERE id = $2',
      [testResult, testSuiteId]
    );

    return testResult;
  }
}

export default ApiService;
