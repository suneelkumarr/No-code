# External Analytics Integration System

A comprehensive external analytics integration system that provides unified tracking, reporting, and analytics across multiple platforms including Google Analytics, Mixpanel, Amplitude, Segment, Facebook Pixel, Twitter Analytics, and LinkedIn Analytics.

## Overview

This system provides a complete solution for:

- **Multi-platform Integration**: Connect to 7+ external analytics platforms
- **Real-time Event Tracking**: Track events across all platforms simultaneously
- **Custom Event Management**: Create and manage custom events with platform-specific mappings
- **Consent Management**: GDPR/CCPA compliant consent tracking and privacy controls
- **Webhook System**: Real-time data export via webhooks for external systems
- **Sync Monitoring**: Monitor data synchronization across all platforms
- **Attribution Analysis**: Cross-platform attribution modeling and customer journey analysis
- **Data Privacy Controls**: Comprehensive privacy and compliance management

## Architecture

### Database Schema

The system uses a comprehensive database schema with the following key tables:

- `external_analytics_platforms` - Platform configurations
- `external_analytics_credentials` - Encrypted credentials for each platform
- `external_analytics_sync_jobs` - Data synchronization job tracking
- `external_analytics_data` - Synchronized data storage
- `external_analytics_events` - Custom event definitions
- `external_analytics_consents` - User consent records
- `external_analytics_webhooks` - Webhook configurations
- `external_analytics_metrics` - Platform-specific metrics
- `external_analytics_attribution` - Cross-platform attribution data
- `external_analytics_streams` - Real-time data streaming
- `external_analytics_validation_rules` - Data quality rules

### Backend Service (`ExternalAnalyticsService`)

The main service provides:

#### Platform Integrations

1. **Google Analytics 4**
   - Enhanced ecommerce tracking
   - Real-time events
   - User behavior analytics
   - Conversion tracking
   - Audience analysis

2. **Mixpanel**
   - Event tracking and user behavior analytics
   - Custom event schema support
   - Real-time data streaming
   - User profile analytics

3. **Amplitude Analytics**
   - Product analytics and user behavior tracking
   - Event-based analytics
   - User journey mapping
   - Retention analysis

4. **Segment Customer Data Platform**
   - Unified customer data platform
   - Event forwarding to multiple destinations
   - Identity resolution
   - Real-time data streaming

5. **Facebook Pixel**
   - Conversion tracking
   - Ecommerce events
   - Audience building
   - Attribution modeling

6. **Twitter Analytics**
   - Social media metrics
   - Engagement tracking
   - Content performance
   - Follower analytics

7. **LinkedIn Analytics**
   - B2B marketing analytics
   - Lead tracking
   - Organization metrics
   - Campaign performance

#### Key Features

- **Credential Encryption**: Sensitive credentials are encrypted at rest
- **Real-time Synchronization**: Data sync with configurable intervals
- **Error Handling**: Comprehensive error handling with retry mechanisms
- **Rate Limiting**: Built-in rate limiting per platform
- **Event Mapping**: Platform-specific event name mapping
- **Data Enrichment**: Automatic data enrichment and validation
- **Webhook Delivery**: Reliable webhook delivery with retry logic

### Frontend Components

#### 1. ExternalAnalyticsDashboard

Main dashboard providing:
- Platform health overview
- Sync statistics
- Key performance metrics
- Recent activity feeds

#### 2. PlatformIntegrationManager

Manage platform integrations:
- Add/remove platform credentials
- Test platform connections
- Configure platform-specific settings
- Monitor platform health

#### 3. EventTrackingManager

Create and manage custom events:
- Event schema builder
- Platform-specific mappings
- Trigger configuration
- Event testing tools
- Implementation code generation

#### 4. ConsentManagement

GDPR/CCPA compliant consent management:
- Consent banner configuration
- User consent tracking
- Consent analytics
- Privacy settings management

#### 5. WebhookManager

Real-time webhook management:
- Create webhook endpoints
- Configure retry logic
- Monitor delivery status
- Test webhook delivery

#### 6. SyncMonitor

Monitor data synchronization:
- Real-time sync status
- Sync job management
- Performance analytics
- Error tracking

#### 7. AttributionAnalysis

Cross-platform attribution modeling:
- Multiple attribution models (First Touch, Last Touch, Linear, Time Decay, Position Based)
- Conversion journey analysis
- Channel performance comparison
- ROI attribution

#### 8. DataPrivacyControls

Comprehensive privacy management:
- Data retention policies
- Privacy rule enforcement
- Compliance reporting
- Data export/deletion requests

## Installation

### Database Setup

1. Apply the migration file:
```sql
-- Run external_analytics_migration.sql
```

2. The migration creates all necessary tables and indexes.

### Backend Setup

1. Install dependencies:
```bash
npm install axios crypto
```

2. Set environment variables:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=analytics_db
DB_USERNAME=postgres
DB_PASSWORD=your_password
ENCRYPTION_KEY=your_32_char_encryption_key
```

3. Use the service:
```typescript
import { ExternalAnalyticsService } from './services/externalAnalyticsService';

const analyticsService = new ExternalAnalyticsService();

// Create platform
const platform = await analyticsService.createPlatform({
  platform_name: 'google_analytics',
  display_name: 'Google Analytics 4',
  description: 'Web analytics platform',
  configuration_schema: { /* schema */ },
  is_enabled: true,
  supports_real_time: true,
  supports_ecommerce: true,
  supports_user_behavior: true,
  supports_customer_data: true
});

// Add credentials
const credential = await analyticsService.createCredential({
  platform_id: platform.id,
  environment: 'production',
  credentials: {
    measurement_id: 'G-XXXXXXXXXX',
    api_secret: 'your_api_secret'
  },
  configuration: {
    enhanced_ecommerce_enabled: true
  },
  is_active: true
});

// Track event
await analyticsService.trackCustomEvent(event, eventData);
```

### Frontend Setup

1. Install UI dependencies:
```bash
npm install recharts lucide-react
```

2. Use the components:
```typescript
import { ExternalAnalyticsDashboard } from '@/components/ExternalAnalytics';

function App() {
  return (
    <ExternalAnalyticsDashboard />
  );
}
```

## Usage Examples

### Platform Integration

```typescript
// Google Analytics Integration
const gaCredential = await analyticsService.createCredential({
  platform_id: 1,
  environment: 'production',
  credentials: {
    measurement_id: 'G-XXXXXXXXXX',
    api_secret: 'your_api_secret',
    enhanced_ecommerce_enabled: true
  }
});

// Sync Google Analytics data
const syncJob = await analyticsService.syncGoogleAnalytics(gaCredential.id, {
  sync_ecommerce: true,
  sync_user_events: true,
  sync_audience: true,
  startDate: '2025-10-01',
  endDate: '2025-11-01'
});
```

### Custom Event Tracking

```typescript
// Create a custom event
const customEvent = {
  platform_id: 1,
  event_name: 'user_signup',
  event_type: 'conversion',
  event_schema: {
    user_id: { type: 'string', required: true },
    signup_method: { type: 'string', required: false },
    timestamp: { type: 'number', required: true }
  },
  trigger_config: {
    trigger_on: 'user_interaction',
    conditions: [
      { field: 'action_type', operator: 'equals', value: 'signup_completed' }
    ]
  },
  fire_frequency: 'once_per_user',
  platform_mapping: {
    google_analytics: 'signup',
    mixpanel: 'User Signed Up',
    amplitude: 'Sign Up',
    segment: 'User Signed Up'
  },
  is_active: true
};

await analyticsService.trackCustomEvent(customEvent, {
  user_id: 'user_123',
  signup_method: 'email',
  timestamp: Date.now(),
  properties: {
    source: 'website',
    campaign: 'summer_promo'
  }
});
```

### Consent Management

```typescript
// Record user consent
const consent = await analyticsService.recordConsent({
  user_id: 123,
  platform_id: 1,
  consent_type: 'analytics',
  consent_given: true,
  consent_scope: {
    tracking: true,
    marketing: false,
    personalization: true
  },
  consent_source: 'banner',
  ip_address: '192.168.1.1',
  user_agent: navigator.userAgent,
  is_active: true,
  expires_at: new Date('2026-11-01')
});
```

### Webhook Configuration

```typescript
// Create webhook
const webhook = await analyticsService.createWebhook({
  webhook_name: 'Purchase Webhook',
  endpoint_url: 'https://api.example.com/webhooks/purchase',
  events: ['purchase_completed', 'order_completed'],
  secret_key: 'your_webhook_secret',
  is_active: true,
  retry_config: {
    max_retries: 3,
    retry_delay: 60,
    backoff_multiplier: 2
  }
});
```

### Attribution Analysis

```typescript
// Configure attribution model
const attributionModel = {
  name: 'Time Decay Model',
  model_type: 'time_decay',
  description: 'Recent touchpoints get more credit',
  weight_config: {
    'Google Analytics': 0.4,
    'Mixpanel': 0.3,
    'Amplitude': 0.2,
    'Segment': 0.1
  },
  lookback_window: 14,
  is_active: true
};

// The system automatically calculates attribution based on configured models
```

## Features

### Real-time Synchronization

- **Platform Health Monitoring**: Track sync success rates and performance
- **Incremental Sync**: Efficient data synchronization with change detection
- **Error Recovery**: Automatic retry with exponential backoff
- **Conflict Resolution**: Handle data conflicts during sync

### Privacy & Compliance

- **GDPR Compliance**: Full GDPR compliance with consent management
- **CCPA Support**: California Consumer Privacy Act compliance
- **Data Retention**: Configurable data retention policies
- **Right to be Forgotten**: Automated data deletion workflows
- **Consent Tracking**: Granular consent management per platform

### Custom Event System

- **Schema Builder**: Visual event schema creation
- **Platform Mapping**: Map events to platform-specific names
- **Trigger Configuration**: Flexible event triggering logic
- **Testing Tools**: Event testing and debugging
- **Code Generation**: Automatic implementation code generation

### Webhook System

- **Reliable Delivery**: Guaranteed delivery with retry logic
- **Security**: HMAC signature verification
- **Monitoring**: Comprehensive delivery logging
- **Rate Limiting**: Built-in rate limiting and throttling

### Attribution Modeling

- **Multiple Models**: First Touch, Last Touch, Linear, Time Decay, Position Based
- **Cross-platform**: Multi-touch attribution across platforms
- **Conversion Journeys**: Visual conversion path analysis
- **ROI Analysis**: Revenue attribution and ROI calculation

## API Endpoints

### Platform Management
- `GET /api/external-analytics/platforms` - List platforms
- `POST /api/external-analytics/platforms` - Create platform
- `PUT /api/external-analytics/platforms/:id` - Update platform
- `DELETE /api/external-analytics/platforms/:id` - Delete platform

### Credential Management
- `GET /api/external-analytics/credentials` - List credentials
- `POST /api/external-analytics/credentials` - Create credential
- `PUT /api/external-analytics/credentials/:id` - Update credential
- `DELETE /api/external-analytics/credentials/:id` - Delete credential

### Event Tracking
- `GET /api/external-analytics/events` - List events
- `POST /api/external-analytics/events` - Create event
- `PUT /api/external-analytics/events/:id` - Update event
- `POST /api/external-analytics/events/:id/track` - Track event

### Synchronization
- `GET /api/external-analytics/sync-jobs` - List sync jobs
- `POST /api/external-analytics/sync` - Start sync
- `GET /api/external-analytics/sync-status` - Get sync status

### Consent Management
- `GET /api/external-analytics/consents` - List consents
- `POST /api/external-analytics/consents` - Record consent
- `PUT /api/external-analytics/consents/:id` - Update consent

### Webhooks
- `GET /api/external-analytics/webhooks` - List webhooks
- `POST /api/external-analytics/webhooks` - Create webhook
- `POST /api/external-analytics/webhooks/:id/test` - Test webhook

## Security

- **Credential Encryption**: All credentials are encrypted at rest
- **API Key Rotation**: Support for automatic API key rotation
- **HMAC Verification**: Webhook payload verification
- **Rate Limiting**: Platform-specific rate limiting
- **Audit Logging**: Comprehensive audit logging
- **Access Control**: Role-based access control

## Monitoring

- **Health Checks**: Platform health monitoring
- **Performance Metrics**: Sync performance tracking
- **Error Tracking**: Comprehensive error logging
- **Alerting**: Configurable alerting for issues
- **Dashboards**: Real-time monitoring dashboards

## Best Practices

### Platform Integration
1. Use separate credentials for each environment (dev/staging/prod)
2. Implement proper error handling and retry logic
3. Monitor platform rate limits
4. Test connections regularly

### Event Tracking
1. Use consistent naming conventions across platforms
2. Define clear event schemas
3. Test events before deploying to production
4. Use appropriate sampling rates for high-volume events

### Privacy Compliance
1. Obtain explicit consent before tracking
2. Implement data retention policies
3. Provide easy opt-out mechanisms
4. Regular compliance audits

### Performance
1. Use incremental sync for large datasets
2. Implement proper caching strategies
3. Monitor sync performance
4. Use appropriate batch sizes

## Troubleshooting

### Common Issues

1. **Authentication Failures**
   - Verify credentials are correct
   - Check API key permissions
   - Ensure platform is enabled

2. **Sync Failures**
   - Check platform rate limits
   - Verify network connectivity
   - Review error logs

3. **Event Tracking Issues**
   - Validate event schemas
   - Check platform mappings
   - Test event payloads

4. **Webhook Delivery Failures**
   - Verify endpoint URLs
   - Check SSL certificates
   - Review retry configurations

### Debug Mode

Enable debug logging:
```typescript
// Backend
process.env.DEBUG = 'external-analytics:*';

// Frontend
localStorage.setItem('debug', 'external-analytics:*');
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please contact:
- Email: support@yourcompany.com
- Documentation: https://docs.yourcompany.com/external-analytics
- Issues: https://github.com/yourcompany/external-analytics/issues