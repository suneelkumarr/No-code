import { Pool, QueryResult } from 'pg';
import { EventEmitter } from 'events';
import crypto from 'crypto';
import axios, { AxiosInstance } from 'axios';

// Types for external analytics system
export interface ExternalAnalyticsPlatform {
  id?: number;
  platform_name: string;
  display_name: string;
  description?: string;
  configuration_schema: Record<string, any>;
  is_enabled: boolean;
  supports_real_time: boolean;
  supports_ecommerce: boolean;
  supports_user_behavior: boolean;
  supports_customer_data: boolean;
  rate_limit_per_hour: number;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ExternalAnalyticsCredential {
  id?: number;
  platform_id: number;
  environment: 'production' | 'development' | 'testing';
  credentials: Record<string, any>;
  configuration: Record<string, any>;
  is_active: boolean;
  last_sync_at?: Date;
  sync_status: 'never' | 'success' | 'failed' | 'partial';
  sync_error_message?: string;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface SyncJob {
  id?: number;
  platform_id: number;
  credential_id?: number;
  job_type: 'full_sync' | 'incremental_sync' | 'real_time' | 'batch_export';
  data_type: 'users' | 'events' | 'conversions' | 'ecommerce' | 'social_metrics';
  sync_config: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  records_processed: number;
  records_total: number;
  start_time?: Date;
  end_time?: Date;
  error_message?: string;
  retry_count: number;
  max_retries: number;
  next_retry_at?: Date;
  created_at?: Date;
}

export interface AnalyticsEvent {
  id?: number;
  platform_id: number;
  event_name: string;
  event_type: 'page_view' | 'user_action' | 'ecommerce' | 'conversion' | 'custom';
  event_schema: Record<string, any>;
  trigger_config: Record<string, any>;
  is_active: boolean;
  fire_frequency: 'always' | 'once_per_session' | 'once_per_user' | 'daily';
  platform_mapping: Record<string, any>;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface ConsentRecord {
  id?: number;
  user_id: number;
  platform_id: number;
  consent_type: 'tracking' | 'analytics' | 'marketing' | 'personalization';
  consent_given: boolean;
  consent_scope: Record<string, any>;
  consent_timestamp: Date;
  consent_source?: string;
  ip_address?: string;
  user_agent?: string;
  is_active: boolean;
  expires_at?: Date;
  created_at?: Date;
}

export interface WebhookConfig {
  id?: number;
  platform_id?: number;
  webhook_name: string;
  endpoint_url: string;
  events: string[];
  secret_key?: string;
  is_active: boolean;
  retry_config: Record<string, any>;
  success_count: number;
  failure_count: number;
  last_triggered_at?: Date;
  last_success_at?: Date;
  last_failure_at?: Date;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface AnalyticsData {
  id?: number;
  platform_id: number;
  data_type: 'user' | 'event' | 'conversion' | 'ecommerce_item' | 'social_metric';
  external_id: string;
  local_id?: number;
  platform_data: Record<string, any>;
  processed_data?: Record<string, any>;
  sync_status: 'pending' | 'synced' | 'failed' | 'outdated';
  first_seen_at?: Date;
  last_updated_at?: Date;
  created_at?: Date;
}

export class ExternalAnalyticsService {
  private pool: Pool;
  private eventEmitter: EventEmitter;
  private axiosInstances: Map<string, AxiosInstance> = new Map();

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'analytics_db',
      user: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production'
    });
    this.eventEmitter = new EventEmitter();
    this.initializePlatformConnections();
  }

  // Platform Management
  async createPlatform(platform: ExternalAnalyticsPlatform): Promise<ExternalAnalyticsPlatform> {
    const query = `
      INSERT INTO external_analytics_platforms (
        platform_name, display_name, description, configuration_schema, 
        is_enabled, supports_real_time, supports_ecommerce, supports_user_behavior, 
        supports_customer_data, rate_limit_per_hour, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const values = [
      platform.platform_name,
      platform.display_name,
      platform.description || null,
      platform.configuration_schema,
      platform.is_enabled || false,
      platform.supports_real_time || false,
      platform.supports_ecommerce || false,
      platform.supports_user_behavior || false,
      platform.supports_customer_data || false,
      platform.rate_limit_per_hour || 1000,
      platform.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create external analytics platform: ${error.message}`);
    }
  }

  async getPlatforms(): Promise<ExternalAnalyticsPlatform[]> {
    try {
      const result = await this.pool.query(`
        SELECT * FROM external_analytics_platforms 
        ORDER BY display_name
      `);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to fetch platforms: ${error.message}`);
    }
  }

  async updatePlatform(id: number, updates: Partial<ExternalAnalyticsPlatform>): Promise<ExternalAnalyticsPlatform> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);

    const query = `
      UPDATE external_analytics_platforms 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    try {
      const result = await this.pool.query(query, values);
      if (result.rows.length === 0) {
        throw new Error('Platform not found');
      }
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to update platform: ${error.message}`);
    }
  }

  // Credentials Management
  async createCredential(credential: ExternalAnalyticsCredential): Promise<ExternalAnalyticsCredential> {
    // Encrypt sensitive data
    const encryptedCredentials = this.encryptSensitiveData(credential.credentials);

    const query = `
      INSERT INTO external_analytics_credentials (
        platform_id, environment, credentials, configuration, is_active, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      credential.platform_id,
      credential.environment,
      encryptedCredentials,
      credential.configuration || {},
      credential.is_active || true,
      credential.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create credential: ${error.message}`);
    }
  }

  async getCredentials(platformId?: number): Promise<ExternalAnalyticsCredential[]> {
    let query = 'SELECT * FROM external_analytics_credentials WHERE is_active = true';
    const values: any[] = [];

    if (platformId) {
      query += ' AND platform_id = $1';
      values.push(platformId);
    }

    try {
      const result = await this.pool.query(query, values);
      // Decrypt sensitive data
      return result.rows.map(row => ({
        ...row,
        credentials: this.decryptSensitiveData(row.credentials)
      }));
    } catch (error) {
      throw new Error(`Failed to fetch credentials: ${error.message}`);
    }
  }

  // Google Analytics Integration
  async syncGoogleAnalytics(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const ga = this.getGoogleAnalyticsClient(credential);

      // Create sync job
      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'events',
        sync_config: syncConfig,
        status: 'pending'
      });

      // Start sync process
      this.processGoogleAnalyticsSync(syncJob.id!, ga, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Google Analytics: ${error.message}`);
    }
  }

  private getGoogleAnalyticsClient(credential: ExternalAnalyticsCredential): any {
    const { measurement_id, api_secret, enhanced_ecommerce_enabled } = credential.credentials;

    return {
      async trackEvent(event: any) {
        const payload = {
          client_id: event.client_id,
          events: [{
            name: event.event_name,
            parameters: event.parameters || {}
          }]
        };

        if (enhanced_ecommerce_enabled) {
          payload.events[0].parameters = {
            ...payload.events[0].parameters,
            ...this.formatEcommerceData(event.ecommerce_data)
          };
        }

        return await axios.post(
          `https://www.google-analytics.com/mp/collect?measurement_id=${measurement_id}&api_secret=${api_secret}`,
          payload
        );
      },

      async getReport(reportConfig: any) {
        // Use GA4 Reporting API
        const response = await axios.post(
          'https://analyticsdata.googleapis.com/v1beta/properties:runReport',
          {
            dateRanges: reportConfig.dateRanges,
            dimensions: reportConfig.dimensions,
            metrics: reportConfig.metrics,
            dimensionFilter: reportConfig.dimensionFilter,
            metricFilter: reportConfig.metricFilter
          },
          {
            headers: {
              'Authorization': `Bearer ${await this.getAccessToken(credential)}`,
              'Content-Type': 'application/json'
            }
          }
        );

        return response.data;
      },

      async getUserData(userId: string) {
        // Retrieve user data from GA4
        const response = await axios.get(
          `https://analyticsdata.googleapis.com/v1beta/properties/${measurement_id}/userDataSets`,
          {
            headers: {
              'Authorization': `Bearer ${await this.getAccessToken(credential)}`
            }
          }
        );

        return response.data;
      },

      formatEcommerceData(data: any) {
        return {
          transaction_id: data.transaction_id,
          value: data.value,
          currency: data.currency,
          items: data.items?.map((item: any) => ({
            item_id: item.id,
            item_name: item.name,
            item_category: item.category,
            quantity: item.quantity,
            price: item.price
          })),
          promotion_id: data.promotion_id,
          promotion_name: data.promotion_name
        };
      }
    };
  }

  private async getAccessToken(credential: ExternalAnalyticsCredential): Promise<string> {
    // Implementation for Google OAuth2 token exchange
    // This would typically involve refreshing the access token
    return 'access_token_placeholder';
  }

  private async processGoogleAnalyticsSync(syncJobId: number, gaClient: any, config: Record<string, any>): Promise<void> {
    try {
      await this.updateSyncJob(syncJobId, { status: 'running', start_time: new Date() });

      // Sync different data types based on configuration
      if (config.sync_ecommerce) {
        await this.syncGoogleAnalyticsEcommerce(syncJobId, gaClient, config);
      }

      if (config.sync_user_events) {
        await this.syncGoogleAnalyticsEvents(syncJobId, gaClient, config);
      }

      if (config.sync_audience) {
        await this.syncGoogleAnalyticsAudience(syncJobId, gaClient, config);
      }

      await this.updateSyncJob(syncJobId, {
        status: 'completed',
        end_time: new Date(),
        records_processed: config.total_records || 0
      });

      this.eventEmitter.emit('syncCompleted', syncJobId);
    } catch (error) {
      await this.updateSyncJob(syncJobId, {
        status: 'failed',
        end_time: new Date(),
        error_message: error.message,
        retry_count: 1
      });
      this.eventEmitter.emit('syncFailed', syncJobId, error);
    }
  }

  private async syncGoogleAnalyticsEcommerce(syncJobId: number, gaClient: any, config: any): Promise<void> {
    // Implementation for ecommerce data sync
    const ecommerceData = await gaClient.getReport({
      dateRanges: [{ startDate: config.startDate, endDate: config.endDate }],
      dimensions: [{ name: 'transactionId' }],
      metrics: [
        { name: 'transactions' },
        { name: 'ecommercePurchases' },
        { name: 'itemRevenue' }
      ]
    });

    for (const row of ecommerceData.rows || []) {
      const data = this.processAnalyticsData(
        'google_analytics',
        'ecommerce',
        row.dimensionValues[0].value,
        row
      );

      await this.saveAnalyticsData(data);
    }
  }

  // Mixpanel Integration
  async syncMixpanel(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const mixpanel = this.getMixpanelClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'events',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processMixpanelSync(syncJob.id!, mixpanel, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Mixpanel: ${error.message}`);
    }
  }

  private getMixpanelClient(credential: ExternalAnalyticsCredential): any {
    const { project_token, api_secret, data_region } = credential.credentials;

    return {
      async trackEvent(event: any) {
        const payload = {
          event: event.event_name,
          properties: {
            token: project_token,
            distinct_id: event.user_id,
            time: Math.floor(event.timestamp.getTime() / 1000),
            ...event.properties
          }
        };

        const endpoint = data_region === 'EU' 
          ? 'https://eu.mixpanel.com/track'
          : 'https://api.mixpanel.com/track';

        return await axios.post(endpoint, payload, {
          headers: { 'Authorization': `Basic ${Buffer.from(api_secret + ':').toString('base64')}` }
        });
      },

      async getEvents(query: any) {
        const endpoint = data_region === 'EU'
          ? 'https://eu.mixpanel.com/api/2.0/events'
          : `https://api.mixpanel.com/api/2.0/events`;

        const response = await axios.get(endpoint, {
          params: {
            event: query.events,
            type: query.type || 'general',
            unit: query.unit || 'day',
            from_date: query.from_date,
            to_date: query.to_date
          },
          headers: { 'Authorization': `Basic ${Buffer.from(api_secret + ':').toString('base64')}` }
        });

        return response.data;
      },

      async getUserProfile(userId: string) {
        const endpoint = data_region === 'EU'
          ? 'https://eu.mixpanel.com/api/2.0/profiles'
          : `https://api.mixpanel.com/api/2.0/profiles`;

        const response = await axios.get(endpoint, {
          params: {
            distinct_id: userId,
            call: 'get'
          },
          headers: { 'Authorization': `Basic ${Buffer.from(api_secret + ':').toString('base64')}` }
        });

        return response.data;
      }
    };
  }

  // Amplitude Integration
  async syncAmplitude(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const amplitude = this.getAmplitudeClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'events',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processAmplitudeSync(syncJob.id!, amplitude, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Amplitude: ${error.message}`);
    }
  }

  private getAmplitudeClient(credential: ExternalAnalyticsCredential): any {
    const { api_key, secret_key, server_zone } = credential.credentials;

    const baseURL = server_zone === 'EU' 
      ? 'https://analytics.eu.amplitude.com/api/2'
      : 'https://analytics.amplitude.com/api/2';

    return {
      async trackEvent(event: any) {
        const payload = {
          api_key,
          events: [{
            event_type: event.event_type,
            user_id: event.user_id,
            device_id: event.device_id,
            time: event.timestamp,
            event_properties: event.properties || {},
            user_properties: event.user_properties || {}
          }]
        };

        const response = await axios.post(
          `${baseURL}/httpapi`,
          payload,
          { headers: { 'Content-Type': 'application/json' } }
        );

        return response.data;
      },

      async getEvents(query: any) {
        const response = await axios.get(`${baseURL}/events`, {
          params: {
            start: query.start,
            end: query.end,
            event_type: query.event_type
          },
          headers: {
            'Authorization': `Basic ${Buffer.from(api_key + ':' + secret_key).toString('base64')}`
          }
        });

        return response.data;
      },

      async getUserProperties(userId: string) {
        const response = await axios.get(`${baseURL}/userproperties`, {
          params: { user_id: userId },
          headers: {
            'Authorization': `Basic ${Buffer.from(api_key + ':' + secret_key).toString('base64')}`
          }
        });

        return response.data;
      }
    };
  }

  // Segment Integration
  async syncSegment(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const segment = this.getSegmentClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'users',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processSegmentSync(syncJob.id!, segment, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Segment: ${error.message}`);
    }
  }

  private getSegmentClient(credential: ExternalAnalyticsCredential): any {
    const { write_key, regional_host } = credential.credentials;
    const baseURL = regional_host || 'https://api.segment.io';

    return {
      async identify(user: any) {
        const payload = {
          userId: user.user_id,
          traits: user.traits || {},
          context: user.context || {},
          timestamp: user.timestamp || new Date()
        };

        return await axios.post(`${baseURL}/identify`, payload, {
          headers: { 'Authorization': `Basic ${Buffer.from(write_key + ':').toString('base64')}` }
        });
      },

      async track(event: any) {
        const payload = {
          userId: event.user_id,
          event: event.event,
          properties: event.properties || {},
          context: event.context || {},
          timestamp: event.timestamp || new Date()
        };

        return await axios.post(`${baseURL}/track`, payload, {
          headers: { 'Authorization': `Basic ${Buffer.from(write_key + ':').toString('base64')}` }
        });
      },

      async getUserProfile(userId: string) {
        // Note: This would require Segment's Profiles API which requires specific setup
        const response = await axios.get(`${baseURL}/profiles/users/${userId}`, {
          headers: { 'Authorization': `Basic ${Buffer.from(write_key + ':').toString('base64')}` }
        });

        return response.data;
      }
    };
  }

  // Facebook Pixel Integration
  async syncFacebookPixel(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const fbPixel = this.getFacebookPixelClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'conversions',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processFacebookPixelSync(syncJob.id!, fbPixel, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Facebook Pixel: ${error.message}`);
    }
  }

  private getFacebookPixelClient(credential: ExternalAnalyticsCredential): any {
    const { pixel_id, access_token } = credential.credentials;

    return {
      async trackEvent(event: any) {
        const payload = {
          data: [{
            event_name: event.event_name,
            event_time: Math.floor(event.timestamp.getTime() / 1000),
            action_source: event.action_source || 'website',
            user_data: {
              em: this.hashEmail(event.email),
              ph: this.hashPhone(event.phone),
              client_ip_address: event.ip_address,
              client_user_agent: event.user_agent
            },
            custom_data: event.custom_data || {}
          }],
          test_event_code: event.test_event_code
        };

        const endpoint = `https://graph.facebook.com/v18.0/${pixel_id}/events`;

        return await axios.post(endpoint, payload, {
          params: { access_token }
        });
      },

      async getConversions(params: any) {
        const endpoint = `https://graph.facebook.com/v18.0/${pixel_id}/stats`;

        const response = await axios.get(endpoint, {
          params: {
            ...params,
            access_token
          }
        });

        return response.data;
      },

      hashEmail(email: string): string {
        return crypto.createHash('sha256').update(email.toLowerCase()).digest('hex');
      },

      hashPhone(phone: string): string {
        return crypto.createHash('sha256').update(phone).digest('hex');
      }
    };
  }

  // Twitter Analytics Integration
  async syncTwitterAnalytics(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const twitter = this.getTwitterClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'social_metrics',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processTwitterSync(syncJob.id!, twitter, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync Twitter Analytics: ${error.message}`);
    }
  }

  private getTwitterClient(credential: ExternalAnalyticsCredential): any {
    const { api_key, api_secret, access_token, access_token_secret, bearer_token } = credential.credentials;

    const getAuthHeaders = () => {
      if (bearer_token) {
        return { 'Authorization': `Bearer ${bearer_token}` };
      }
      // OAuth 1.0a implementation would go here
      return {};
    };

    return {
      async getTweetMetrics(tweetId: string) {
        const response = await axios.get(
          `https://api.twitter.com/2/tweets/${tweetId}`, 
          {
            params: {
              'tweet.fields': 'public_metrics,created_at,author_id',
              'expansions': 'author_id'
            },
            headers: getAuthHeaders()
          }
        );

        return response.data;
      },

      async getUserMetrics(userId: string) {
        const response = await axios.get(
          `https://api.twitter.com/2/users/${userId}`, 
          {
            params: {
              'user.fields': 'public_metrics,created_at'
            },
            headers: getAuthHeaders()
          }
        );

        return response.data;
      },

      async getEngagementMetrics(params: any) {
        const response = await axios.get(
          `https://analytics.twitter.com/2/stats/accounts/${params.accountId}`, 
          {
            headers: getAuthHeaders()
          }
        );

        return response.data;
      }
    };
  }

  // LinkedIn Analytics Integration
  async syncLinkedInAnalytics(credentialId: number, syncConfig: Record<string, any>): Promise<SyncJob> {
    try {
      const credential = await this.getCredential(credentialId);
      const linkedin = this.getLinkedInClient(credential);

      const syncJob = await this.createSyncJob({
        platform_id: credential.platform_id,
        credential_id: credentialId,
        job_type: 'full_sync',
        data_type: 'social_metrics',
        sync_config: syncConfig,
        status: 'pending'
      });

      this.processLinkedInSync(syncJob.id!, linkedin, syncConfig);

      return syncJob;
    } catch (error) {
      throw new Error(`Failed to sync LinkedIn Analytics: ${error.message}`);
    }
  }

  private getLinkedInClient(credential: ExternalAnalyticsCredential): any {
    const { client_id, client_secret, organization_id } = credential.credentials;

    return {
      async getOrganizationMetrics(orgId?: string) {
        const targetOrg = orgId || organization_id;
        
        const response = await axios.get(
          `https://api.linkedin.com/v2/organizationStatistics`, 
          {
            params: {
              q: 'organization',
              organization: targetOrg,
              timeGranularity: 'DAILY',
              'dateRange.start.year': new Date().getFullYear(),
              'dateRange.start.month': new Date().getMonth() + 1,
              'dateRange.end.year': new Date().getFullYear(),
              'dateRange.end.month': new Date().getMonth() + 1
            },
            headers: {
              'Authorization': `Bearer ${await this.getAccessToken(credential)}`,
              'Content-Type': 'application/json'
            }
          }
        );

        return response.data;
      },

      async getLeadAnalytics(params: any) {
        const response = await axios.get(
          `https://api.linkedin.com/v2/adAnalyticsV2`, 
          {
            params: {
              q: 'analytics',
              pivot: 'LEAD',
              timeGranularity: 'DAILY',
              ...params
            },
            headers: {
              'Authorization': `Bearer ${await this.getAccessToken(credential)}`,
              'Content-Type': 'application/json'
            }
          }
        );

        return response.data;
      },

      async getAccessToken(credential: ExternalAnalyticsCredential): Promise<string> {
        // Implementation for LinkedIn OAuth2 token exchange
        return 'access_token_placeholder';
      }
    };
  }

  // Custom Event Tracking
  async trackCustomEvent(event: AnalyticsEvent, eventData: Record<string, any>): Promise<void> {
    try {
      // Get all active platforms that support this event type
      const platforms = await this.getActivePlatformsForEvent(event.event_type);

      for (const platform of platforms) {
        const credential = await this.getActiveCredential(platform.id!);
        if (!credential) continue;

        // Format event for specific platform
        const platformEvent = this.formatEventForPlatform(platform.platform_name, event, eventData);

        // Send to platform
        await this.sendEventToPlatform(platform.platform_name, credential, platformEvent);

        // Store event locally if needed
        if (eventData.store_locally) {
          await this.storeEventLocally(platform.id!, event, eventData);
        }

        // Trigger webhooks
        await this.triggerWebhooks(platform.id!, event.event_name, platformEvent);
      }
    } catch (error) {
      console.error('Failed to track custom event:', error);
      throw error;
    }
  }

  private async getActivePlatformsForEvent(eventType: string): Promise<ExternalAnalyticsPlatform[]> {
    const query = `
      SELECT p.* FROM external_analytics_platforms p
      JOIN external_analytics_credentials c ON p.id = c.platform_id
      WHERE p.is_enabled = true 
      AND c.is_active = true
      AND (
        (p.supports_user_behavior = true AND $1 IN ('page_view', 'user_action')) OR
        (p.supports_ecommerce = true AND $1 IN ('ecommerce', 'conversion')) OR
        (p.supports_customer_data = true AND $1 = 'custom')
      )
    `;

    try {
      const result = await this.pool.query(query, [eventType]);
      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get active platforms: ${error.message}`);
    }
  }

  private formatEventForPlatform(platformName: string, event: AnalyticsEvent, eventData: Record<string, any>): any {
    switch (platformName) {
      case 'google_analytics':
        return {
          event_name: event.event_name,
          parameters: {
            ...eventData.properties,
            event_category: eventData.category,
            event_label: eventData.label,
            value: eventData.value
          }
        };

      case 'mixpanel':
        return {
          event: event.event_name,
          properties: eventData.properties,
          distinct_id: eventData.user_id,
          time: eventData.timestamp
        };

      case 'amplitude':
        return {
          event_type: event.event_name,
          user_id: eventData.user_id,
          device_id: eventData.device_id,
          event_properties: eventData.properties,
          timestamp: eventData.timestamp
        };

      case 'segment':
        return {
          event: event.event_name,
          userId: eventData.user_id,
          properties: eventData.properties,
          context: eventData.context,
          timestamp: eventData.timestamp
        };

      default:
        return {
          event_name: event.event_name,
          data: eventData
        };
    }
  }

  // Consent Management
  async recordConsent(consent: ConsentRecord): Promise<ConsentRecord> {
    const query = `
      INSERT INTO external_analytics_consents (
        user_id, platform_id, consent_type, consent_given, consent_scope,
        consent_source, ip_address, user_agent, is_active, expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT (user_id, platform_id, consent_type)
      DO UPDATE SET 
        consent_given = EXCLUDED.consent_given,
        consent_scope = EXCLUDED.consent_scope,
        consent_timestamp = EXCLUDED.consent_timestamp,
        consent_source = EXCLUDED.consent_source,
        ip_address = EXCLUDED.ip_address,
        user_agent = EXCLUDED.user_agent,
        expires_at = EXCLUDED.expires_at
      RETURNING *
    `;

    const values = [
      consent.user_id,
      consent.platform_id,
      consent.consent_type,
      consent.consent_given,
      consent.consent_scope,
      consent.consent_source || 'user_action',
      consent.ip_address,
      consent.user_agent,
      consent.is_active || true,
      consent.expires_at
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to record consent: ${error.message}`);
    }
  }

  async getUserConsent(userId: number, platformId: number): Promise<ConsentRecord[]> {
    try {
      const result = await this.pool.query(`
        SELECT * FROM external_analytics_consents 
        WHERE user_id = $1 AND platform_id = $2 AND is_active = true
        AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
      `, [userId, platformId]);

      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get user consent: ${error.message}`);
    }
  }

  // Webhook Management
  async createWebhook(webhook: WebhookConfig): Promise<WebhookConfig> {
    const query = `
      INSERT INTO external_analytics_webhooks (
        platform_id, webhook_name, endpoint_url, events, secret_key,
        is_active, retry_config, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      webhook.platform_id || null,
      webhook.webhook_name,
      webhook.endpoint_url,
      webhook.events,
      webhook.secret_key ? crypto.createHash('sha256').update(webhook.secret_key).digest('hex') : null,
      webhook.is_active || true,
      webhook.retry_config,
      webhook.created_by
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create webhook: ${error.message}`);
    }
  }

  async triggerWebhooks(platformId: number, eventName: string, eventData: any): Promise<void> {
    try {
      const webhooks = await this.getActiveWebhooks(platformId, eventName);

      for (const webhook of webhooks) {
        await this.deliverWebhook(webhook, eventData);
      }
    } catch (error) {
      console.error('Failed to trigger webhooks:', error);
    }
  }

  private async deliverWebhook(webhook: WebhookConfig, payload: any): Promise<void> {
    const maxRetries = webhook.retry_config.max_retries || 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const signature = webhook.secret_key 
          ? crypto.createHmac('sha256', webhook.secret_key)
              .update(JSON.stringify(payload))
              .digest('hex')
          : null;

        const response = await axios.post(webhook.endpoint_url, payload, {
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Event': 'external_analytics',
            ...(signature && { 'X-Webhook-Signature': signature })
          },
          timeout: 5000
        });

        // Log successful delivery
        await this.logWebhookDelivery(webhook.id!, null, response.status, response.data);

        await this.updateWebhookStats(webhook.id!, true);

        return;
      } catch (error) {
        attempt++;

        if (attempt >= maxRetries) {
          await this.logWebhookDelivery(webhook.id!, null, null, null, error.message);
          await this.updateWebhookStats(webhook.id!, false);
        } else {
          // Wait before retry with exponential backoff
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
  }

  // Utility Methods
  private async createSyncJob(syncJob: Partial<SyncJob>): Promise<SyncJob> {
    const query = `
      INSERT INTO external_analytics_sync_jobs (
        platform_id, credential_id, job_type, data_type, sync_config, status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      syncJob.platform_id,
      syncJob.credential_id || null,
      syncJob.job_type,
      syncJob.data_type,
      syncJob.sync_config || {},
      syncJob.status || 'pending'
    ];

    try {
      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Failed to create sync job: ${error.message}`);
    }
  }

  private async updateSyncJob(id: number, updates: Partial<SyncJob>): Promise<void> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    if (fields.length === 0) return;

    values.push(id);

    const query = `
      UPDATE external_analytics_sync_jobs 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
    `;

    await this.pool.query(query, values);
  }

  private async getCredential(id: number): Promise<ExternalAnalyticsCredential> {
    try {
      const result = await this.pool.query(`
        SELECT * FROM external_analytics_credentials WHERE id = $1 AND is_active = true
      `, [id]);

      if (result.rows.length === 0) {
        throw new Error('Credential not found or inactive');
      }

      return {
        ...result.rows[0],
        credentials: this.decryptSensitiveData(result.rows[0].credentials)
      };
    } catch (error) {
      throw new Error(`Failed to get credential: ${error.message}`);
    }
  }

  private async getActiveCredential(platformId: number): Promise<ExternalAnalyticsCredential | null> {
    try {
      const result = await this.pool.query(`
        SELECT * FROM external_analytics_credentials 
        WHERE platform_id = $1 AND is_active = true
        LIMIT 1
      `, [platformId]);

      if (result.rows.length === 0) return null;

      return {
        ...result.rows[0],
        credentials: this.decryptSensitiveData(result.rows[0].credentials)
      };
    } catch (error) {
      console.error('Failed to get active credential:', error);
      return null;
    }
  }

  private encryptSensitiveData(data: Record<string, any>): Record<string, any> {
    const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    
    const encrypted = { ...data };
    
    // Encrypt sensitive fields
    ['api_secret', 'secret_key', 'access_token', 'client_secret', 'refresh_token'].forEach(field => {
      if (encrypted[field]) {
        const cipher = crypto.createCipher('aes-256-cbc', encryptionKey);
        encrypted[field] = cipher.update(encrypted[field], 'utf8', 'hex') + cipher.final('hex');
      }
    });

    return encrypted;
  }

  private decryptSensitiveData(data: Record<string, any>): Record<string, any> {
    const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    
    const decrypted = { ...data };
    
    // Decrypt sensitive fields
    ['api_secret', 'secret_key', 'access_token', 'client_secret', 'refresh_token'].forEach(field => {
      if (decrypted[field]) {
        try {
          const decipher = crypto.createDecipher('aes-256-cbc', encryptionKey);
          decrypted[field] = decipher.update(decrypted[field], 'hex', 'utf8') + decipher.final('utf8');
        } catch (error) {
          console.warn(`Failed to decrypt field ${field}:`, error.message);
        }
      }
    });

    return decrypted;
  }

  private processAnalyticsData(platform: string, dataType: string, externalId: string, rawData: any): AnalyticsData {
    return {
      platform_id: 0, // Will be set based on platform
      data_type: dataType as any,
      external_id: externalId,
      platform_data: rawData,
      processed_data: this.enrichAnalyticsData(platform, dataType, rawData),
      sync_status: 'synced'
    };
  }

  private enrichAnalyticsData(platform: string, dataType: string, rawData: any): Record<string, any> {
    const enriched = { ...rawData };

    // Add platform-specific enrichments
    switch (platform) {
      case 'google_analytics':
        enriched.session_id = this.generateSessionId(rawData);
        enriched.user_type = this.categorizeUser(rawData);
        break;
      case 'mixpanel':
        enriched.distinct_id = rawData.distinct_id;
        enriched.user_profile = this.buildUserProfile(rawData);
        break;
    }

    return enriched;
  }

  private generateSessionId(data: any): string {
    return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex').substring(0, 16);
  }

  private categorizeUser(data: any): 'new' | 'returning' | 'power' {
    // Simple user categorization logic
    if (data.visit_count < 2) return 'new';
    if (data.visit_count > 10) return 'power';
    return 'returning';
  }

  private buildUserProfile(data: any): Record<string, any> {
    return {
      first_seen: data.first_seen,
      last_seen: data.last_seen,
      total_events: data.total_events,
      sessions: data.sessions,
      device_info: data.device_info,
      location: data.location
    };
  }

  private async saveAnalyticsData(data: AnalyticsData): Promise<void> {
    const query = `
      INSERT INTO external_analytics_data (
        platform_id, data_type, external_id, local_id, platform_data, processed_data, sync_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (platform_id, external_id)
      DO UPDATE SET 
        platform_data = EXCLUDED.platform_data,
        processed_data = EXCLUDED.processed_data,
        sync_status = EXCLUDED.sync_status,
        last_updated_at = CURRENT_TIMESTAMP
    `;

    const values = [
      data.platform_id,
      data.data_type,
      data.external_id,
      data.local_id || null,
      data.platform_data,
      data.processed_data,
      data.sync_status
    ];

    await this.pool.query(query, values);
  }

  private async getActiveWebhooks(platformId: number, eventName: string): Promise<WebhookConfig[]> {
    try {
      const result = await this.pool.query(`
        SELECT * FROM external_analytics_webhooks 
        WHERE (platform_id = $1 OR platform_id IS NULL)
        AND is_active = true
        AND $2 = ANY(events)
      `, [platformId, eventName]);

      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get active webhooks: ${error.message}`);
    }
  }

  private async logWebhookDelivery(webhookId: number, triggerEventId: number | null, responseStatus: number | null, responseBody: string | null, errorMessage?: string): Promise<void> {
    const query = `
      INSERT INTO external_analytics_webhook_logs (
        webhook_id, trigger_event_id, payload, response_status, response_body, error_message
      ) VALUES ($1, $2, $3, $4, $5, $6)
    `;

    await this.pool.query(query, [
      webhookId,
      triggerEventId,
      {},
      responseStatus,
      responseBody,
      errorMessage || null
    ]);
  }

  private async updateWebhookStats(webhookId: number, success: boolean): Promise<void> {
    const field = success ? 'success_count' : 'failure_count';
    const timestampField = success ? 'last_success_at' : 'last_failure_at';

    const query = `
      UPDATE external_analytics_webhooks 
      SET ${field} = ${field} + 1, ${timestampField} = CURRENT_TIMESTAMP
      WHERE id = $1
    `;

    await this.pool.query(query, [webhookId]);
  }

  // Real-time synchronization methods
  private initializePlatformConnections(): void {
    // Initialize connection pools for different platforms
    const platforms = ['google_analytics', 'mixpanel', 'amplitude', 'segment', 'facebook_pixel'];
    
    platforms.forEach(platform => {
      const instance = axios.create({
        timeout: 10000,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      this.axiosInstances.set(platform, instance);
    });
  }

  // Sync processing methods (async implementations)
  private async processGoogleAnalyticsEvents(syncJobId: number, gaClient: any, config: any): Promise<void> {
    // Implementation for Google Analytics events sync
    // This would make API calls to GA and process the results
  }

  private async processGoogleAnalyticsAudience(syncJobId: number, gaClient: any, config: any): Promise<void> {
    // Implementation for Google Analytics audience sync
  }

  private async processMixpanelSync(syncJobId: number, mixpanelClient: any, config: any): Promise<void> {
    // Implementation for Mixpanel sync
  }

  private async processAmplitudeSync(syncJobId: number, amplitudeClient: any, config: any): Promise<void> {
    // Implementation for Amplitude sync
  }

  private async processSegmentSync(syncJobId: number, segmentClient: any, config: any): Promise<void> {
    // Implementation for Segment sync
  }

  private async processFacebookPixelSync(syncJobId: number, fbClient: any, config: any): Promise<void> {
    // Implementation for Facebook Pixel sync
  }

  private async processTwitterSync(syncJobId: number, twitterClient: any, config: any): Promise<void> {
    // Implementation for Twitter Analytics sync
  }

  private async processLinkedInSync(syncJobId: number, linkedinClient: any, config: any): Promise<void> {
    // Implementation for LinkedIn Analytics sync
  }

  // Health check and monitoring
  async getSyncHealth(): Promise<any> {
    try {
      const result = await this.pool.query(`
        SELECT 
          p.platform_name,
          p.display_name,
          COUNT(sj.id) as total_jobs,
          COUNT(CASE WHEN sj.status = 'running' THEN 1 END) as running_jobs,
          COUNT(CASE WHEN sj.status = 'failed' THEN 1 END) as failed_jobs,
          AVG(CASE WHEN sj.end_time IS NOT NULL 
              THEN EXTRACT(EPOCH FROM (sj.end_time - sj.start_time)) 
              ELSE NULL END) as avg_sync_time_seconds,
          MAX(sj.end_time) as last_sync_completion
        FROM external_analytics_platforms p
        LEFT JOIN external_analytics_sync_jobs sj ON p.id = sj.platform_id
        WHERE sj.created_at >= CURRENT_DATE - INTERVAL '7 days'
        GROUP BY p.id, p.platform_name, p.display_name
      `);

      return result.rows;
    } catch (error) {
      throw new Error(`Failed to get sync health: ${error.message}`);
    }
  }

  // Event handlers
  onSyncCompleted(callback: (syncJobId: number) => void) {
    this.eventEmitter.on('syncCompleted', callback);
  }

  onSyncFailed(callback: (syncJobId: number, error: Error) => void) {
    this.eventEmitter.on('syncFailed', callback);
  }

  onWebhookDelivered(callback: (webhookId: number, success: boolean) => void) {
    this.eventEmitter.on('webhookDelivered', callback);
  }

  // Cleanup
  async close(): Promise<void> {
    await this.pool.end();
  }
}