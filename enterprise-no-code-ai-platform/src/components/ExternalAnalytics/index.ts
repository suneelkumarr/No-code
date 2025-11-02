// External Analytics Integration Components
export { ExternalAnalyticsDashboard } from './ExternalAnalyticsDashboard';
export { PlatformIntegrationManager } from './PlatformIntegrationManager';
export { EventTrackingManager } from './EventTrackingManager';
export { ConsentManagement } from './ConsentManagement';
export { WebhookManager } from './WebhookManager';
export { SyncMonitor } from './SyncMonitor';
export { AttributionAnalysis } from './AttributionAnalysis';
export { DataPrivacyControls } from './DataPrivacyControls';

// Types for external analytics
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