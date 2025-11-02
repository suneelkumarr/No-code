# Model Monitoring and Analytics System

A comprehensive real-time model monitoring and analytics solution for AI models, featuring performance tracking, data drift detection, cost monitoring, user interaction analytics, and automated retraining triggers.

## 🚀 Features

### Core Monitoring Capabilities
- **Real-time Model Performance Tracking** - Monitor accuracy, precision, recall, F1-score, and custom metrics
- **Data Drift Detection** - Statistical tests (Kolmogorov-Smirnov) to detect distribution changes
- **Model Degradation Alerts** - Automated alerts when performance drops below thresholds
- **User Interaction Analytics** - Track user engagement, satisfaction, and common issues
- **Cost Monitoring** - Track AI usage costs with optimization recommendations
- **Automated Retraining Triggers** - Intelligent triggers based on performance and drift metrics
- **Model Explainability Monitoring** - Track feature importance, bias, and fairness metrics

### Dashboard Features
- **Real-time Analytics Dashboard** - Live updates with customizable widgets
- **Interactive Charts and Reports** - Visual representation of trends and patterns
- **Alert Management** - View, acknowledge, and resolve model alerts
- **Cost Analysis** - Budget tracking with optimization suggestions
- **Performance History** - Historical trends and comparison analysis

## 📁 Project Structure

```
backend/
├── src/
│   ├── services/
│   │   └── modelMonitoringService.ts      # Core monitoring service
│   └── api/
│       └── monitoring.ts                  # REST API endpoints
├── database/
│   ├── migration.sql                      # Main database schema
│   └── monitoring_migration.sql           # Monitoring-specific tables
└── package.json

enterprise-no-code-ai-platform/
├── src/
│   ├── components/
│   │   └── AnalyticsDashboard.tsx         # Main analytics dashboard
│   ├── hooks/
│   │   └── useModelMonitoring.ts          # Real-time monitoring hook
│   └── types/
│       └── index.ts                       # TypeScript definitions
```

## 🛠 Installation & Setup

### 1. Database Setup

Apply the monitoring database migration:

```bash
# Apply the main migration
psql -d your_database -f backend/database/migration.sql

# Apply the monitoring migration
psql -d your_database -f backend/database/monitoring_migration.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Start the server
npm run dev
```

### 3. Frontend Setup

```bash
cd enterprise-no-code-ai-platform
npm install

# Start the development server
npm run dev
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/your_database

# Monitoring Settings
MONITORING_REFRESH_INTERVAL=30000
ENABLE_REAL_TIME_MONITORING=true
MAX_DRIFT_DETECTION_SAMPLE_SIZE=10000

# Alert Thresholds
DEFAULT_ACCURACY_THRESHOLD=0.8
DEFAULT_RESPONSE_TIME_THRESHOLD=1000
DEFAULT_COST_THRESHOLD=0.05

# Retraining Settings
AUTO_RETRAINING_ENABLED=true
RETRAINING_COOLDOWN_HOURS=24
```

### Model-Specific Configuration

Configure monitoring thresholds per model:

```typescript
const modelConfig = {
  modelId: 'model-1',
  thresholds: {
    accuracy: { value: 0.85, direction: 'below', severity: 'high' },
    responseTime: { value: 500, direction: 'above', severity: 'medium' },
    costPerRequest: { value: 0.03, direction: 'above', severity: 'low' }
  },
  driftDetection: {
    enabled: true,
    significanceLevel: 0.05,
    sampleSize: 1000
  },
  retrainingTriggers: {
    enabled: true,
    minDataPoints: 100,
    performanceDegradationThreshold: 0.05
  }
};
```

## 📊 API Endpoints

### Performance Metrics
```
GET /api/monitoring/performance?teamId=xxx&modelId=xxx&timeRange=24h
```

**Response:**
```json
{
  "metrics": [
    {
      "id": "1",
      "modelId": "model-1",
      "accuracy": 0.89,
      "precision": 0.87,
      "recall": 0.91,
      "f1Score": 0.89,
      "predictionCount": 1250,
      "measurementWindow": 60,
      "recordedAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

### Data Drift Detection
```
GET /api/monitoring/drift?teamId=xxx&modelId=xxx
```

**Response:**
```json
{
  "metrics": [
    {
      "id": "1",
      "modelId": "model-1",
      "pValue": 0.15,
      "isDrift": false,
      "driftScore": 0.08,
      "featureImportance": {
        "feature1": 0.35,
        "feature2": 0.28
      },
      "sampleSize": 1000,
      "baselineSize": 5000,
      "detectedAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

### Model Alerts
```
GET /api/monitoring/alerts?teamId=xxx&modelId=xxx&resolved=false
POST /api/monitoring/alerts/:alertId/acknowledge
```

### Cost Monitoring
```
GET /api/monitoring/costs?teamId=xxx&timeRange=month
```

### User Interactions
```
GET /api/monitoring/interactions?teamId=xxx&modelId=xxx&timeRange=7d
```

### Retraining Triggers
```
GET /api/monitoring/retraining?teamId=xxx&modelId=xxx&processed=false
POST /api/monitoring/retraining
```

### Data Export
```
GET /api/monitoring/export?teamId=xxx&modelId=xxx&format=json
```

### Real-time Streaming
```
GET /api/monitoring/stream?teamId=xxx&modelId=xxx
```

## 🎯 Usage Examples

### Basic Monitoring Setup

```typescript
import ModelMonitoringService from './services/modelMonitoringService';

const monitoringService = new ModelMonitoringService();

// Monitor model performance in real-time
const predictions = [1, 0, 1, 1, 0];
const actuals = [1, 0, 0, 1, 0];

const metrics = await monitoringService.monitorRealTimePerformance(
  'model-1',
  predictions,
  actuals
);

console.log('Model accuracy:', metrics.accuracy);
```

### Data Drift Detection

```typescript
// Detect data drift in incoming data
const currentData = [
  { feature1: 10.2, feature2: 5.1, feature3: 0.8 },
  { feature1: 11.5, feature2: 4.9, feature3: 0.9 }
];

const driftResults = await monitoringService.detectDataDrift(
  'model-1',
  currentData
);

if (driftResults.isDrift) {
  console.log('Data drift detected! Drift score:', driftResults.driftScore);
}
```

### Frontend Integration

```typescript
import { useModelMonitoring } from '@/hooks/useModelMonitoring';

const ComponentWithMonitoring = () => {
  const {
    performanceMetrics,
    alerts,
    costMetrics,
    refreshData,
    acknowledgeAlert
  } = useModelMonitoring({
    teamId: 'team-1',
    modelId: 'model-1',
    realTime: true,
    refreshInterval: 30000
  });

  return (
    <AnalyticsDashboard
      teamId="team-1"
      modelId="model-1"
    />
  );
};
```

### Setting Up Alerts

```typescript
// Configure custom alert thresholds
await monitoringService.updateThresholds('model-1', {
  accuracy: { threshold: 0.85, direction: 'below', severity: 'high' },
  responseTime: { threshold: 500, direction: 'above', severity: 'medium' }
});

// Listen for alerts
monitoringService.on('modelAlert', (alert) => {
  console.log('Alert triggered:', alert.message);
  // Send notification, update UI, etc.
});
```

## 📈 Dashboard Components

### AnalyticsDashboard Component

The main dashboard component provides:

- **Overview Tab**: Key metrics and recent alerts
- **Performance Tab**: Model accuracy and performance metrics
- **Data Drift Tab**: Drift detection results and feature importance
- **Costs Tab**: Cost tracking and optimization suggestions
- **User Analytics Tab**: User interaction and satisfaction metrics
- **Retraining Tab**: Automated retraining triggers and status

### Key Features:

- Real-time updates with WebSocket support
- Interactive charts and visualizations
- Configurable time ranges and filters
- Alert management and acknowledgment
- Cost optimization recommendations
- Export functionality (JSON, CSV, PDF)

## 🔍 Monitoring Capabilities

### 1. Performance Monitoring

Track key metrics:
- Accuracy, Precision, Recall, F1-Score
- Custom business metrics
- Prediction confidence
- Response time and throughput
- Error rates and success metrics

### 2. Data Drift Detection

Statistical tests for:
- **Kolmogorov-Smirnov Test**: Distribution comparison
- **Feature Importance Changes**: Track key feature shifts
- **P-value Analysis**: Statistical significance testing
- **Drift Scoring**: Quantified drift severity

### 3. Cost Optimization

Monitor and optimize:
- Cost per request and per token
- Budget utilization tracking
- Usage pattern analysis
- Optimization recommendations
- Cost trend analysis

### 4. User Experience Analytics

Track user interactions:
- Success rates and response times
- User satisfaction scores
- Common issues and pain points
- Feedback categorization
- Behavior pattern analysis

### 5. Automated Retraining

Intelligent triggers for:
- Performance degradation detection
- Data drift alerts
- Time-based retraining schedules
- Manual trigger options
- Training progress monitoring

### 6. Model Explainability

Monitor model transparency:
- Feature importance tracking
- Bias detection and measurement
- Fairness metrics evaluation
- Interpretability scoring
- Human-readable explanations

## 🚨 Alert System

### Alert Types

1. **Performance Degradation**: Accuracy drops below threshold
2. **Data Drift**: Significant distribution changes detected
3. **High Error Rate**: Error rate exceeds acceptable limits
4. **Cost Threshold**: Spending exceeds budget limits
5. **Retraining Needed**: Model requires retraining

### Alert Severity Levels

- **Critical**: Immediate attention required
- **High**: Address within 24 hours
- **Medium**: Address within week
- **Low**: Monitor and address as needed

### Alert Actions

- Email notifications
- Webhook integrations
- Dashboard alerts
- Automated responses (e.g., trigger retraining)

## 📊 Database Schema

### Key Tables

- `model_performance_metrics`: Performance tracking
- `data_drift_metrics`: Drift detection results
- `model_alerts`: Alert management
- `cost_monitoring`: Cost tracking
- `user_interaction_analytics`: User behavior analytics
- `retraining_triggers`: Automated retraining management
- `model_explainability`: Explainability metrics

### Indexes

Optimized indexes for:
- Model ID queries
- Time-based filtering
- Alert resolution status
- Cost period analysis
- User interaction tracking

## 🔒 Security & Privacy

### Data Protection

- All monitoring data is encrypted in transit and at rest
- User interaction data is anonymized where possible
- Access control through team-based permissions
- Audit logging for all monitoring activities

### Compliance

- GDPR compliance for user interaction tracking
- SOC 2 compliant monitoring practices
- Data retention policies configurable per team
- Right to deletion for user data

## 🔧 Advanced Configuration

### Custom Metrics

Add custom business metrics:

```typescript
const customMetrics = {
  conversionRate: 0.15,
  customerSatisfaction: 0.87,
  revenuePerPrediction: 2.34,
  customBusinessLogic: calculateCustomMetric()
};
```

### Webhook Integration

Receive real-time notifications:

```typescript
// Configure webhook for alerts
const webhookConfig = {
  url: 'https://your-app.com/webhooks/model-alerts',
  secret: 'your-webhook-secret',
  events: ['alert.created', 'alert.resolved', 'retraining.triggered']
};
```

### Custom Drift Detection

Implement custom drift detection algorithms:

```typescript
class CustomDriftDetector {
  detectDrift(baseline: any[], current: any[]): DriftResult {
    // Your custom drift detection logic
    return { isDrift: false, score: 0.0 };
  }
}
```

## 🚀 Performance Optimization

### Caching Strategy

- Redis caching for frequently accessed metrics
- Database query optimization with proper indexes
- Real-time data aggregation for dashboard queries

### Scalability

- Horizontal scaling with load balancers
- Database sharding for large datasets
- Asynchronous processing for heavy computations
- CDN for static dashboard assets

## 🧪 Testing

### Unit Tests

```bash
cd backend
npm run test -- --testPathPattern=modelMonitoring
```

### Integration Tests

```bash
cd backend
npm run test:integration
```

### E2E Tests

```bash
cd enterprise-no-code-ai-platform
npm run test:e2e
```

## 📚 Additional Resources

- [Monitoring Best Practices](./docs/monitoring-best-practices.md)
- [API Documentation](./docs/api-documentation.md)
- [Dashboard Customization](./docs/dashboard-customization.md)
- [Alert Configuration Guide](./docs/alert-configuration.md)
- [Cost Optimization Strategies](./docs/cost-optimization.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- 📧 Email: support@your-company.com
- 💬 Discord: [Join our community](https://discord.gg/your-invite)
- 📖 Documentation: [Full documentation](https://docs.your-company.com)
- 🐛 Issues: [GitHub Issues](https://github.com/your-org/model-monitoring/issues)

---

Built with ❤️ for reliable AI model monitoring and analytics.