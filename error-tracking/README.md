# Error Tracking and Debugging System

A comprehensive error tracking and debugging solution for the enterprise no-code AI platform. This system provides real-time error monitoring, stack trace analysis, performance profiling, incident management, and automated resolution suggestions.

## Features

### 🔍 **Error Capture & Analysis**
- Automatic error collection with context
- Stack trace parsing and analysis
- Source map integration for minified code
- Error categorization and severity classification
- Real-time error monitoring

### 📊 **Performance Profiling**
- CPU profiling with flame graphs
- Memory usage tracking
- Timeline-based performance analysis
- Performance bottleneck identification
- Custom metrics collection

### 🎯 **Pattern Recognition**
- ML-based error pattern detection
- Trend analysis and forecasting
- Frequency analysis
- Impact scoring
- Automated pattern configuration

### 👥 **User Impact Analysis**
- Affected user tracking
- Geographic distribution analysis
- Device and browser compatibility
- Feature impact assessment
- Business impact metrics

### 🚨 **Incident Management**
- Team collaboration workflows
- Incident prioritization (P1-P4)
- SLA monitoring and tracking
- Status management and updates
- Team assignment and notifications

### 🔧 **Debugging Tools**
- Interactive debugging sessions
- Breakpoint management
- Variable inspection
- Step-by-step debugging
- Remote debugging capabilities

### 🤖 **Automated Solutions**
- AI-powered resolution suggestions
- Auto-categorization of errors
- Root cause analysis
- Resolution recommendations
- Learning from past solutions

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │     Backend      │    │   Database      │
│   Components    │◄──►│     Services     │◄──►│   PostgreSQL    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       ▼                       │
         │              ┌──────────────────┐             │
         └──────────────►│  Error Tracking  │◄────────────┘
                        │     Service      │
                        └──────────────────┘
```

## Installation & Setup

### 1. Database Migration

Run the error tracking migration to create the necessary tables:

```sql
-- Execute the migration file
\i backend/database/error_tracking_migration.sql
```

### 2. Backend Service

The error tracking service is located at:
```
backend/src/services/errorTrackingService.ts
```

Initialize the service in your main application:

```typescript
import { ErrorTrackingService } from './services/errorTrackingService';

const errorTrackingService = new ErrorTrackingService();
await errorTrackingService.initialize();
```

### 3. API Routes

The error tracking API routes are available at:
```
backend/src/routes/errorTracking.ts
```

Registered endpoints:
```
POST /api/error-tracking/errors/capture
GET  /api/error-tracking/errors
GET  /api/error-tracking/errors/:errorId
PATCH /api/error-tracking/errors/:errorId
DELETE /api/error-tracking/errors/:errorId
POST /api/error-tracking/stack-trace/analyze
GET  /api/error-tracking/stack-trace/:errorId
POST /api/error-tracking/performance/profile
GET  /api/error-tracking/performance/profile/:profileId
GET  /api/error-tracking/performance/metrics
POST /api/error-tracking/categorize
GET  /api/error-tracking/patterns
POST /api/error-tracking/patterns/analyze
GET  /api/error-tracking/impact/:errorId
GET  /api/error-tracking/impact/users/:userId
GET  /api/error-tracking/resolution/suggestions/:errorId
POST /api/error-tracking/resolution/apply
POST /api/error-tracking/debug-session/start
PATCH /api/error-tracking/debug-session/:sessionId
POST /api/error-tracking/debug-session/:sessionId/breakpoint
POST /api/error-tracking/debug-session/:sessionId/variable
POST /api/error-tracking/incidents
GET  /api/error-tracking/incidents
PATCH /api/error-tracking/incidents/:incidentId
POST /api/error-tracking/source-maps
GET  /api/error-tracking/analytics/overview
GET  /api/error-tracking/analytics/trends
GET  /api/error-tracking/monitor/realtime
GET  /api/error-tracking/config
PATCH /api/error-tracking/config
```

### 4. Frontend Components

Import Error Tracking components:

```typescript
import {
  ErrorTrackingDashboard,
  ErrorList,
  StackTraceViewer,
  ErrorPatterns,
  ErrorImpactAnalysis,
  DebuggingWorkspace,
  PerformanceProfiling,
  ErrorAnalytics,
  IncidentManagement
} from '@/components/ErrorTracking';
```

## API Usage Examples

### Capture an Error

```typescript
const errorData = {
  error_message: "TypeError: Cannot read property 'name' of undefined",
  error_type: "JavaScript",
  severity: "high",
  stack_trace: "TypeError: Cannot read property 'name' of undefined\n    at Object.getUser (user.js:15:10)",
  user_id: "user123",
  session_id: "session456",
  url: "https://app.example.com/dashboard",
  browser_info: {
    userAgent: "Mozilla/5.0...",
    platform: "Win32",
    language: "en-US"
  },
  line_number: 15,
  column_number: 10
};

const response = await fetch('/api/error-tracking/errors/capture', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(errorData)
});

const result = await response.json();
```

### Get Error List with Filters

```typescript
const params = new URLSearchParams({
  page: '1',
  limit: '20',
  severity: 'high',
  status: 'open',
  start_date: '2024-01-01',
  end_date: '2024-01-31'
});

const response = await fetch(`/api/error-tracking/errors?${params}`);
const { data: errors } = await response.json();
```

### Analyze Stack Trace

```typescript
const analysisRequest = {
  stack_trace: "TypeError: Cannot read property 'name' of undefined\n    at Object.getUser (user.js:15:10)",
  source_map: {
    version: 3,
    sources: ['user.js'],
    mappings: '...'
  }
};

const response = await fetch('/api/error-tracking/stack-trace/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(analysisRequest)
});

const { data: analysis } = await response.json();
```

### Start Performance Profiling

```typescript
const profileRequest = {
  session_id: 'session123',
  cpu_usage: [10, 15, 20, 25, 30],
  memory_usage: [100, 120, 140, 160, 180],
  timeline_events: [
    {
      timestamp: Date.now(),
      type: 'performance',
      description: 'Component render',
      data: { component: 'UserList' }
    }
  ]
};

const response = await fetch('/api/error-tracking/performance/profile', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(profileRequest)
});

const { data: profile } = await response.json();
```

### Create Incident

```typescript
const incidentData = {
  error_id: 'err123',
  incident_title: 'Critical user data loading failure',
  incident_description: 'Users unable to access profile data',
  priority: 'P1',
  assigned_team: 'backend-team',
  estimated_resolution_time: 3600 // 1 hour
};

const response = await fetch('/api/error-tracking/incidents', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(incidentData)
});

const { data: incident } = await response.json();
```

## Frontend Component Usage

### Error Tracking Dashboard

```typescript
import { ErrorTrackingDashboard } from '@/components/ErrorTracking';

function App() {
  return (
    <div className="app">
      <ErrorTrackingDashboard 
        refreshInterval={30000} // 30 seconds
        showRealtime={true}
        dateRange={{ start: new Date('2024-01-01'), end: new Date() }}
      />
    </div>
  );
}
```

### Error List with Filters

```typescript
import { ErrorList } from '@/components/ErrorTracking';

function ErrorManagement() {
  const [filters, setFilters] = useState({
    severity: 'high',
    status: 'open',
    error_type: 'JavaScript'
  });

  return (
    <ErrorList 
      filters={filters}
      onFiltersChange={setFilters}
      enableBulkActions={true}
      enableRealTimeUpdates={true}
      pageSize={50}
    />
  );
}
```

### Stack Trace Viewer

```typescript
import { StackTraceViewer } from '@/components/ErrorTracking';

function ErrorDetails({ errorId }) {
  return (
    <div className="error-details">
      <StackTraceViewer 
        errorId={errorId}
        enableSourceMap={true}
        enableCopy={true}
        theme="dark"
      />
    </div>
  );
}
```

### Performance Profiling

```typescript
import { PerformanceProfiling } from '@/components/ErrorTracking';

function PerformanceMonitor() {
  return (
    <div className="performance-monitor">
      <PerformanceProfiling 
        profileId={profileId}
        showFlameGraph={true}
        showTimeline={true}
        enableComparison={true}
      />
    </div>
  );
}
```

### Debugging Workspace

```typescript
import { DebuggingWorkspace } from '@/components/ErrorTracking';

function DebugSession({ sessionId }) {
  return (
    <div className="debug-workspace">
      <DebuggingWorkspace 
        sessionId={sessionId}
        enableBreakpoints={true}
        enableVariableInspection={true}
        enableStepDebugging={true}
      />
    </div>
  );
}
```

## Database Schema

The error tracking system uses the following main tables:

- **error_logs**: Core error storage
- **stack_traces**: Detailed stack trace information
- **debugging_sessions**: Active debugging sessions
- **performance_profiles**: CPU, memory, and timeline data
- **error_patterns**: Detected error patterns
- **error_resolutions**: Automated resolution suggestions
- **user_impact_tracking**: Affected user information
- **incident_reports**: Incident management
- **source_maps**: Source map storage for debugging
- **error_categories**: Error categorization data

See `backend/database/error_tracking_migration.sql` for complete schema definition.

## Configuration

### Environment Variables

```env
# Error Tracking Configuration
ERROR_TRACKING_ENABLED=true
ERROR_TRACKING_SAMPLE_RATE=0.1
ERROR_TRACKING_MAX_ERRORS_PER_HOUR=1000
ERROR_TRACKING_BUFFER_SIZE=50
ERROR_TRACKING_AUTO_CATEGORIZATION=true
ERROR_TRACKING_PATTERN_DETECTION=true
ERROR_TRACKING_REAL_TIME_ENABLED=true
```

### Service Configuration

```typescript
const config = {
  captureRate: 0.1, // Sample 10% of errors
  maxErrorsPerHour: 1000,
  bufferSize: 50,
  enableAutoCategorization: true,
  enablePatternDetection: true,
  realtimeEnabled: true,
  sourceMapCache: {
    maxSize: 100,
    ttl: 3600 // 1 hour
  },
  performanceProfiling: {
    cpuSamplingInterval: 100, // ms
    memorySamplingInterval: 1000, // ms
    maxProfileDuration: 300000 // 5 minutes
  }
};

await errorTrackingService.updateConfiguration(config);
```

## Best Practices

### 1. Error Capture
- Always include context (user ID, session ID, URL)
- Capture browser information for debugging
- Use meaningful error messages
- Include relevant stack traces

### 2. Performance Profiling
- Profile critical code paths
- Use appropriate sampling rates
- Monitor memory usage patterns
- Track timeline events for analysis

### 3. Pattern Detection
- Configure appropriate detection thresholds
- Review patterns regularly
- Update resolution suggestions based on patterns
- Use pattern data for preventive measures

### 4. Incident Management
- Set clear SLAs for different priority levels
- Assign incidents to appropriate teams
- Track resolution times for optimization
- Document lessons learned

### 5. Security Considerations
- Sanitize sensitive data in error messages
- Implement proper access controls
- Use secure storage for source maps
- Protect debugging endpoints

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check database connection settings
   - Verify database service is running
   - Check network connectivity

2. **Source Map Not Found**
   - Verify source map URLs are accessible
   - Check source map format compatibility
   - Enable source map generation in build process

3. **Performance Impact**
   - Adjust sampling rates
   - Use error sampling for high-volume applications
   - Monitor system resources

4. **Real-time Updates Not Working**
   - Check WebSocket connection
   - Verify authentication tokens
   - Check firewall settings

### Debug Mode

Enable debug mode for detailed logging:

```typescript
// In development environment
process.env.ERROR_TRACKING_DEBUG = 'true';

// Or configure directly
await errorTrackingService.updateConfiguration({
  debugMode: true,
  logLevel: 'debug'
});
```

## Contributing

When contributing to the error tracking system:

1. Follow the existing code patterns
2. Add proper TypeScript types
3. Include comprehensive error handling
4. Add appropriate logging
5. Update documentation
6. Add tests for new features

## License

This error tracking system is part of the enterprise no-code AI platform and follows the same licensing terms.

---

For more information, see the inline documentation in the source files or contact the development team.