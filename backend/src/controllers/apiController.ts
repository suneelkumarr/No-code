/**
 * API Controller for Developer Tools and Marketplaces
 * Handles REST API endpoints for all developer operations
 */

import { Request, Response } from 'express';
import ApiService from '../services/apiService';
import { AnalyticsService } from '../services/analyticsService';
import { WebhookService } from '../services/webhookService';
import { AuditService } from '../services/auditService';

export class ApiController {
  private apiService: ApiService;
  private analyticsService: AnalyticsService;
  private webhookService: WebhookService;
  private auditService: AuditService;

  constructor() {
    this.apiService = new ApiService();
    this.analyticsService = new AnalyticsService();
    this.webhookService = new WebhookService();
    this.auditService = new AuditService();
  }

  /**
   * Create a new developer account
   */
  async createDeveloperAccount(req: Request, res: Response): Promise<void> {
    try {
      const { user_id, company_name, website_url, description, logo_url } = req.body;

      if (!user_id) {
        res.status(400).json({ error: 'user_id is required' });
        return;
      }

      const account = await this.apiService.createDeveloperAccount({
        user_id,
        company_name,
        website_url,
        description,
        logo_url
      });

      res.status(201).json({
        success: true,
        data: account,
        message: 'Developer account created successfully'
      });
    } catch (error) {
      console.error('Error creating developer account:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create developer account',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  /**
   * Get developer account details
   */
  async getDeveloperAccount(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const userId = req.user?.id;

      // In a real implementation, verify ownership
      const dashboardData = await this.apiService.getDeveloperDashboard(developerAccountId);

      res.json({
        success: true,
        data: dashboardData
      });
    } catch (error) {
      console.error('Error fetching developer account:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch developer account'
      });
    }
  }

  /**
   * Create a new API key
   */
  async createApiKey(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { name, permissions, rate_limit_hourly, rate_limit_daily, rate_limit_monthly, expires_at } = req.body;

      if (!name) {
        res.status(400).json({ error: 'name is required' });
        return;
      }

      const { apiKey, plainTextKey } = await this.apiService.createApiKey(developerAccountId, {
        name,
        permissions,
        rate_limit_hourly,
        rate_limit_daily,
        rate_limit_monthly,
        expires_at: expires_at ? new Date(expires_at) : undefined
      });

      res.status(201).json({
        success: true,
        data: {
          apiKey: {
            ...apiKey,
            key_hash: undefined // Don't expose the hash
          },
          plainTextKey // Only returned once
        },
        message: 'API key created successfully'
      });
    } catch (error) {
      console.error('Error creating API key:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create API key'
      });
    }
  }

  /**
   * Get all API keys for a developer account
   */
  async getApiKeys(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      
      // In a real implementation, query database
      res.json({
        success: true,
        data: [],
        message: 'API keys retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching API keys:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch API keys'
      });
    }
  }

  /**
   * Revoke an API key
   */
  async revokeApiKey(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId, apiKeyId } = req.params;

      await this.apiService.revokeApiKey(apiKeyId, developerAccountId);

      res.json({
        success: true,
        message: 'API key revoked successfully'
      });
    } catch (error) {
      console.error('Error revoking API key:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to revoke API key'
      });
    }
  }

  /**
   * Get API analytics for a developer
   */
  async getApiAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { timeframe = '30d' } = req.query;

      const analytics = await this.apiService.getApiAnalytics(
        developerAccountId, 
        timeframe as string
      );

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      console.error('Error fetching API analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch API analytics'
      });
    }
  }

  /**
   * Get developer API metrics
   */
  async getDeveloperMetrics(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { timeframe = '24h' } = req.query;

      const metrics = await this.analyticsService.getDeveloperApiMetrics(
        developerAccountId,
        timeframe as '1h' | '24h' | '7d' | '30d' | '90d'
      );

      res.json({
        success: true,
        data: metrics
      });
    } catch (error) {
      console.error('Error fetching developer metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch developer metrics'
      });
    }
  }

  /**
   * Create a webhook
   */
  async createWebhook(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { name, url, events, secret } = req.body;

      if (!name || !url || !events || events.length === 0) {
        res.status(400).json({
          error: 'name, url, and events are required'
        });
        return;
      }

      const webhook = await this.apiService.createWebhook(developerAccountId, {
        name,
        url,
        events,
        secret
      });

      res.status(201).json({
        success: true,
        data: webhook,
        message: 'Webhook created successfully'
      });
    } catch (error) {
      console.error('Error creating webhook:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create webhook'
      });
    }
  }

  /**
   * Get webhooks for a developer account
   */
  async getWebhooks(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;

      // In a real implementation, query database
      res.json({
        success: true,
        data: [],
        message: 'Webhooks retrieved successfully'
      });
    } catch (error) {
      console.error('Error fetching webhooks:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch webhooks'
      });
    }
  }

  /**
   * Generate SDK for a programming language
   */
  async generateSdk(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { language, version = '1.0' } = req.body;

      if (!language) {
        res.status(400).json({
          error: 'language is required'
        });
        return;
      }

      const result = await this.apiService.generateSdk(developerAccountId, language, version);

      res.status(202).json({
        success: true,
        data: result,
        message: 'SDK generation started'
      });
    } catch (error) {
      console.error('Error generating SDK:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate SDK'
      });
    }
  }

  /**
   * Get SDK generation job status
   */
  async getSdkGenerationStatus(req: Request, res: Response): Promise<void> {
    try {
      const { jobId } = req.params;

      // In a real implementation, query database for job status
      res.json({
        success: true,
        data: {
          jobId,
          status: 'completed',
          downloadUrl: `https://api.marketplace.com/sdks/${jobId}.zip`
        }
      });
    } catch (error) {
      console.error('Error fetching SDK generation status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch SDK generation status'
      });
    }
  }

  /**
   * Create an API test suite
   */
  async createTestSuite(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { name, description, tests } = req.body;

      if (!name || !tests) {
        res.status(400).json({
          error: 'name and tests are required'
        });
        return;
      }

      const testSuite = await this.apiService.createTestSuite(developerAccountId, {
        name,
        description,
        tests
      });

      res.status(201).json({
        success: true,
        data: testSuite,
        message: 'Test suite created successfully'
      });
    } catch (error) {
      console.error('Error creating test suite:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create test suite'
      });
    }
  }

  /**
   * Run API test suite
   */
  async runTestSuite(req: Request, res: Response): Promise<void> {
    try {
      const { testSuiteId } = req.params;

      const result = await this.apiService.runTestSuite(testSuiteId);

      res.json({
        success: true,
        data: result,
        message: 'Test suite executed successfully'
      });
    } catch (error) {
      console.error('Error running test suite:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to run test suite'
      });
    }
  }

  /**
   * Get API documentation
   */
  async getApiDocumentation(req: Request, res: Response): Promise<void> {
    try {
      const documentation = await this.apiService.getApiDocumentation();

      res.json({
        success: true,
        data: documentation
      });
    } catch (error) {
      console.error('Error fetching API documentation:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch API documentation'
      });
    }
  }

  /**
   * Get API health metrics
   */
  async getApiHealth(req: Request, res: Response): Promise<void> {
    try {
      const { timeframe = '24h' } = req.query;

      const health = await this.analyticsService.getApiHealthMetrics(
        timeframe as '1h' | '24h' | '7d'
      );

      res.json({
        success: true,
        data: health
      });
    } catch (error) {
      console.error('Error fetching API health:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch API health'
      });
    }
  }

  /**
   * Get real-time API metrics
   */
  async getRealTimeMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await this.analyticsService.getRealTimeApiMetrics();

      res.json({
        success: true,
        data: metrics
      });
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch real-time metrics'
      });
    }
  }

  /**
   * Generate usage report
   */
  async generateUsageReport(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { startDate, endDate } = req.body;

      if (!startDate || !endDate) {
        res.status(400).json({
          error: 'startDate and endDate are required'
        });
        return;
      }

      const report = await this.analyticsService.generateUsageReport(
        developerAccountId,
        new Date(startDate),
        new Date(endDate)
      );

      res.json({
        success: true,
        data: report
      });
    } catch (error) {
      console.error('Error generating usage report:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate usage report'
      });
    }
  }

  /**
   * Export analytics data
   */
  async exportAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const { developerAccountId } = req.params;
      const { format = 'csv', startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        res.status(400).json({
          error: 'startDate and endDate are required'
        });
        return;
      }

      const exportData = await this.analyticsService.exportAnalytics(
        developerAccountId,
        format as 'csv' | 'json' | 'xlsx',
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: exportData
      });
    } catch (error) {
      console.error('Error exporting analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to export analytics'
      });
    }
  }

  /**
   * Log API access (middleware-style endpoint)
   */
  async logApiAccess(req: Request, res: Response): Promise<void> {
    try {
      const apiKey = req.apiKey;
      const startTime = req.startTime || Date.now();
      const responseTime = Date.now() - startTime;

      await this.apiService.logAccess({
        api_key_id: apiKey?.id,
        developer_account_id: apiKey?.developer_account_id || '',
        endpoint_id: '', // Would be determined from route
        method: req.method,
        path: req.path,
        status_code: res.statusCode,
        response_time_ms: responseTime,
        request_size_bytes: parseInt(req.get('content-length') || '0'),
        response_size_bytes: 0, // Would be calculated from response
        user_agent: req.get('user-agent') || '',
        ip_address: req.ip,
        request_headers: req.headers as Record<string, any>,
        response_headers: res.getHeaders() as Record<string, any>,
        correlation_id: req.get('x-correlation-id') || ''
      });

      res.json({
        success: true,
        message: 'Access logged successfully'
      });
    } catch (error) {
      console.error('Error logging API access:', error);
      // Don't fail the request if logging fails
      res.json({
        success: true,
        message: 'Request processed'
      });
    }
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(req: Request, res: Response): void {
    try {
      const signature = req.get('x-marketplace-signature');
      const secret = process.env.WEBHOOK_SECRET || '';

      if (!signature || !secret) {
        res.status(401).json({
          success: false,
          error: 'Missing signature or secret'
        });
        return;
      }

      const payload = JSON.stringify(req.body);
      const isValid = this.webhookService.verifySignature(payload, signature, secret);

      if (!isValid) {
        res.status(401).json({
          success: false,
          error: 'Invalid signature'
        });
        return;
      }

      // Signature is valid, continue to webhook handler
      next();
    } catch (error) {
      console.error('Error verifying webhook signature:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to verify signature'
      });
    }
  }
}

export default ApiController;
