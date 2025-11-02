# Real-Time Data Streaming Infrastructure

## Overview

This comprehensive real-time data streaming infrastructure provides enterprise-grade streaming capabilities with support for multiple protocols, message queues, data processing, analytics windows, and real-time monitoring.

## Architecture Components

### 1. Database Schema (`backend/database/streaming_migration.sql`)

**Tables Created:**
- `streaming_configs` - Configuration for different streaming protocols and data sources
- `message_queues` - Message queues for streaming data processing with BullMQ integration
- `stream_processors` - Data processing pipelines for streaming transformations
- `analytics_windows` - Windowed analytics for real-time aggregations
- `streaming_subscriptions` - Consumer subscriptions to streaming data feeds
- `data_validation_rules` - Real-time data validation and quality checks
- `stream_metrics` - Performance metrics for streaming components
- `message_audit` - Audit trail for message processing and troubleshooting

### 2. Backend Service (`backend/src/services/streamingService.ts`)

**Core Features:**
- WebSocket-based real-time data streaming
- Redis and BullMQ message queue integration
- Multiple streaming protocol support (WebSocket, SSE, HTTP Stream, MQTT)
- Data validation and quality checks
- Backpressure handling and flow control
- Real-time analytics with windowing and aggregations
- Subscription management for multiple consumers
- Comprehensive error handling and logging

**Key Classes:**
- `StreamingService` - Main service orchestrator
- `DataValidator` - Real-time data validation
- `DataProcessor` - Stream processing pipeline
- `BackpressureManager` - Flow control management
- `StreamAnalytics` - Windowed analytics engine

### 3. Frontend Components (`frontend/src/components/Streaming/`)

**Component Hierarchy:**
- `StreamingDashboard.tsx` - Main dashboard with real-time metrics
- `StreamingManager.tsx` - Configuration and subscription management
- `QueueMonitor.tsx` - Message queue monitoring and management
- `AnalyticsWindow.tsx` - Windowed analytics configuration
- `MetricsPanel.tsx` - Detailed performance metrics
- `RealTimeChart.tsx` - Live data visualization
- `ConnectionStatus.tsx` - Connection health monitoring
- `DataProcessor.tsx` - Processing pipeline management
- `ValidationRules.tsx` - Data validation rule management
- `BackpressureControls.tsx` - Flow control configuration

## Key Features Implemented

### 1. Multi-Protocol Streaming Support
- **WebSocket** - Real-time bidirectional communication
- **Server-Sent Events (SSE)** - Unidirectional real-time updates
- **HTTP Streaming** - Chunked HTTP responses
- **MQTT** - IoT device messaging protocol

### 2. Message Queue System
- Redis-backed BullMQ integration
- Priority-based queue processing
- Automatic retry mechanisms
- Dead letter queue handling
- Configurable rate limiting

### 3. Data Processing Pipeline
- **Filter** - Remove unwanted data
- **Transform** - Modify data structure/format
- **Aggregate** - Combine multiple data points
- **Validate** - Check data quality
- **Enrich** - Add additional context

### 4. Backpressure Management
- Buffer size controls
- Automatic throttling
- Drop strategies (oldest/newest)
- Recovery mechanisms
- Configurable thresholds

### 5. Analytics Windows
- **Tumbling Windows** - Fixed-size non-overlapping windows
- **Sliding Windows** - Overlapping windows with slide interval
- **Session Windows** - Activity-based windowing
- Real-time aggregations (avg, sum, count, max, min, stddev)

### 6. Data Validation
- Schema validation
- Range validation
- Pattern matching
- Custom validation rules
- Multiple error handling strategies

## API Endpoints

### Configuration Management
```
GET    /api/streaming/configs              # Get all streaming configs
POST   /api/streaming/configs              # Create new config
GET    /api/streaming/configs/:id          # Get specific config
PATCH  /api/streaming/configs/:id          # Update config
DELETE /api/streaming/configs/:id          # Delete config
```

### Subscription Management
```
GET    /api/streaming/subscriptions        # Get all subscriptions
POST   /api/streaming/subscriptions        # Create subscription
GET    /api/streaming/subscriptions/:id    # Get specific subscription
PATCH  /api/streaming/subscriptions/:id    # Update subscription
DELETE /api/streaming/subscriptions/:id    # Delete subscription
```

### Message Queues
```
GET    /api/streaming/queues               # Get all queue stats
GET    /api/streaming/queues/:id/jobs      # Get jobs for queue
POST   /api/streaming/queues/:id/pause     # Pause queue
POST   /api/streaming/queues/:id/resume    # Resume queue
POST   /api/streaming/queues/:id/clear     # Clear queue
```

### Analytics Windows
```
GET    /api/streaming/analytics/windows    # Get all windows
POST   /api/streaming/analytics/windows    # Create window
GET    /api/streaming/analytics/results    # Get aggregation results
```

### Validation Rules
```
GET    /api/streaming/validation-rules     # Get all rules
POST   /api/streaming/validation-rules     # Create rule
PATCH  /api/streaming/validation-rules/:id # Update rule
DELETE /api/streaming/validation-rules/:id # Delete rule
```

### Metrics and Monitoring
```
GET    /api/streaming/metrics              # Get basic metrics
GET    /api/streaming/metrics/detailed     # Get detailed metrics
GET    /api/streaming/health               # Get system health
GET    /api/streaming/connections          # Get connection status
GET    /api/streaming/server-status        # Get server status
```

### Backpressure Control
```
GET    /api/streaming/backpressure/configs     # Get configurations
POST   /api/streaming/backpressure/configs     # Create config
PATCH  /api/streaming/backpressure/configs/:id # Update config
GET    /api/streaming/backpressure/metrics     # Get metrics
GET    /api/streaming/backpressure/buffer-status # Get buffer status
```

## WebSocket Events

### Client to Server
```javascript
socket.emit('subscribe', {
    subscriptionId: 'sub-123',
    filters: [{ type: 'field', field: 'status', operator: 'equals', value: 'active' }]
});

socket.emit('unsubscribe', 'sub-123');

socket.emit('request-stream-data', {
    streamConfigId: 'config-123',
    filters: [{ type: 'range', field: 'timestamp', min: Date.now() - 3600000 }]
});
```

### Server to Client
```javascript
socket.on('subscription-success', (data) => {
    console.log('Subscribed:', data.subscriptionId);
});

socket.on('stream-data', (data) => {
    console.log('Received data:', data.data);
    console.log('Timestamp:', data.timestamp);
});

socket.on('analytics-data', (data) => {
    console.log('Window results:', data.results);
});

socket.on('stream-error', (error) => {
    console.error('Stream error:', error);
});
```

## Usage Examples

### 1. Setting Up a New Stream
```typescript
const streamingService = new StreamingService(db, logger);

// Create streaming configuration
const configId = await streamingService.createStreamingConfig({
    name: "User Analytics Stream",
    description: "Real-time user behavior analytics",
    protocol_type: "websocket",
    source_type: "database",
    source_config: {
        table: "user_events",
        polling_interval: "1s",
        incremental: true
    },
    destination_type: "web",
    destination_config: {
        channels: ["analytics", "metrics"],
        compression: true
    },
    filters: [],
    transformations: [],
    data_validation: {
        required_fields: ["user_id", "timestamp", "event_type"]
    },
    rate_limits: {
        max_messages_per_second: 1000
    },
    backpressure_config: {
        max_buffer_size: 5000,
        flush_interval: 100
    },
    is_active: true
});

// Create subscription
const subscriptionId = await streamingService.createSubscription({
    subscription_name: "Dashboard Analytics",
    stream_config_id: configId,
    consumer_id: "dashboard-1",
    consumer_type: "web",
    connection_details: {
        socketId: "socket-123",
        channels: ["analytics"]
    },
    subscription_filters: [
        { type: 'field', field: 'event_type', operator: 'in', value: ['click', 'view', 'purchase'] }
    ],
    delivery_guarantee: "at-least-once",
    rate_limiting: {
        max_messages_per_minute: 600
    },
    quality_requirements: {
        min_data_quality_score: 0.8
    },
    subscription_metadata: {
        dashboard_type: "analytics"
    },
    is_active: true
});
```

### 2. Creating a Data Processor
```typescript
await streamingService.addProcessor({
    name: "User Event Filter",
    queue_id: "queue-1",
    processor_type: "filter",
    processor_config: {
        conditions: [
            { field: "user_id", operator: "not_null" },
            { field: "timestamp", operator: "greater_than", value: Date.now() - 86400000 }
        ]
    },
    pipeline_order: 1,
    error_handling: {
        strategy: "skip",
        log_errors: true
    },
    metrics_config: {
        track_processing_time: true,
        track_error_rate: true
    },
    is_active: true
});
```

### 3. Setting Up Analytics Window
```typescript
await streamingService.addAnalyticsWindow({
    name: "5-Minute User Activity",
    window_type: "sliding",
    window_size: 300000, // 5 minutes
    slide_interval: 30000, // 30 seconds
    aggregation_functions: ["count", "avg", "max"],
    metrics_config: {
        retention: "7 days"
    },
    retention_period: 604800000, // 7 days
    is_active: true
});
```

### 4. Creating Validation Rule
```typescript
await streamingService.addValidationRule({
    rule_name: "User ID Validation",
    stream_config_id: configId,
    validation_type: "pattern",
    validation_config: {
        field: "user_id",
        pattern: "^[a-zA-Z0-9]{8,}$"
    },
    error_handling: "reject",
    severity: "high",
    is_active: true
});
```

## Performance Considerations

### 1. Memory Management
- Configurable buffer sizes
- Automatic cleanup of old data
- Memory-efficient data structures

### 2. Scalability
- Horizontal scaling with Redis clustering
- Load balancing across multiple instances
- Connection pooling

### 3. Monitoring
- Real-time metrics collection
- Health check endpoints
- Error logging and tracking

### 4. Reliability
- Automatic retry mechanisms
- Circuit breaker patterns
- Graceful degradation

## Deployment

### 1. Database Setup
```sql
-- Apply the streaming migration
\i backend/database/streaming_migration.sql
```

### 2. Redis Configuration
```bash
# Start Redis server
redis-server

# Or with Docker
docker run -d -p 6379:6379 redis:alpine
```

### 3. Backend Service
```bash
# Install dependencies
cd backend
npm install

# Start the service
npm run dev
```

### 4. Frontend
```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev
```

## Configuration

### Environment Variables
```bash
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=info
```

### WebSocket Configuration
```typescript
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling']
});
```

## Security Considerations

### 1. Authentication
- JWT token validation for WebSocket connections
- API key authentication for HTTP endpoints
- Session management

### 2. Rate Limiting
- Per-connection rate limits
- Global system rate limits
- Configurable thresholds

### 3. Data Privacy
- Field-level encryption
- Anonymization options
- GDPR compliance features

## Troubleshooting

### Common Issues

1. **Connection Timeouts**
   - Check WebSocket configuration
   - Verify network connectivity
   - Review connection limits

2. **High Memory Usage**
   - Adjust buffer sizes
   - Review data retention policies
   - Monitor backpressure settings

3. **Queue Backlogs**
   - Scale up processing workers
   - Review processor pipeline
   - Check database performance

4. **Data Quality Issues**
   - Review validation rules
   - Check transformation logic
   - Monitor error rates

## Future Enhancements

### Planned Features
- GraphQL subscriptions support
- Machine learning-based anomaly detection
- Advanced visualization components
- Multi-tenant support
- Kubernetes deployment manifests
- Prometheus metrics integration
- Distributed tracing support

### Integration Opportunities
- Apache Kafka integration
- Amazon Kinesis support
- Google Cloud Pub/Sub
- Azure Event Hubs
- Real-time ML model serving

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Examine the code comments and examples
4. Open an issue in the repository

This infrastructure provides a solid foundation for enterprise-grade real-time streaming applications with comprehensive monitoring, scalability, and reliability features.