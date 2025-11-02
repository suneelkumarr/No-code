// ================================================
// MODERATION SYSTEM EXPORTS
// ================================================

export { ModerationDashboard } from './ModerationDashboard';
export { ModerationQueue } from './ModerationQueue';
export { ContentReview } from './ContentReview';
export { FraudDetectionPanel } from './FraudDetectionPanel';
export { ComplianceMonitor } from './ComplianceMonitor';
export { QualityAnalytics } from './QualityAnalytics';
export { ModerationSettings } from './ModerationSettings';

// ================================================
// USAGE EXAMPLE
// ================================================

/*
import React from 'react';
import { 
  ModerationDashboard,
  ModerationQueue,
  ContentReview,
  FraudDetectionPanel,
  ComplianceMonitor,
  QualityAnalytics,
  ModerationSettings
} from '@/components/Moderation';

// Usage Example 1: Main Dashboard
<ModerationDashboard />

// Usage Example 2: Individual Components
<ModerationQueue />
<ContentReview contentId="some-id" onClose={() => {}} />
<FraudDetectionPanel />
<ComplianceMonitor />
<QualityAnalytics />
<ModerationSettings />
*/

// ================================================
// INTEGRATION NOTES
// ================================================

/*
INTEGRATION STEPS:

1. Database Setup:
   - Apply the moderation_migration.sql to your database
   - Ensure all required extensions are enabled (uuid-ossp)

2. Backend Integration:
   - Import and initialize the ModerationService in your backend
   - Set up API routes to handle moderation requests
   - Configure database connection for the service

3. Frontend Integration:
   - Add the Moderation components to your routing
   - Set up API client for moderation endpoints
   - Configure authentication for moderator roles

4. Configuration:
   - Set up moderation rules and policies
   - Configure automation thresholds
   - Set up notification channels
   - Define workflow processes

5. Monitoring:
   - Set up logging for moderation activities
   - Configure alerts for critical issues
   - Monitor system health and performance

EXAMPLE BACKEND SETUP:

import { ModerationService } from './services/moderationService';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const moderationService = new ModerationService(pool);

// Create content with automated moderation
const contentId = await moderationService.createContentItem({
  title: 'Sample Content',
  content_body: 'Content body...',
  content_type_id: 'tutorial',
  author_id: 'user-123',
  team_id: 'team-456',
  metadata: { source: 'api' }
});

// Get moderation queue
const queueItems = await moderationService.getModerationQueue({
  status: 'pending',
  priority: 'high',
  limit: 50
});

// Make moderation decision
await moderationService.makeModerationDecision(
  contentId,
  moderatorId,
  'approve',
  'Content meets quality standards',
  0.95,
  300
);

EXAMPLE FRONTEND SETUP:

// Add to your App.tsx or main component
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ModerationDashboard } from '@/components/Moderation';

// In your component:
<BrowserRouter>
  <Routes>
    <Route path="/moderation/*" element={<ModerationDashboard />} />
    <Route path="..." element={<OtherComponent />} />
  </Routes>
</BrowserRouter>

FEATURES INCLUDED:

✅ Content Management
- Create and track content items
- Status management and versioning
- Metadata and tagging system

✅ Automated Content Scanning
- Profanity detection
- Spam identification
- Harassment detection
- Hate speech filtering
- Misinformation detection
- Custom rule engine

✅ Manual Review Workflow
- Moderation queue management
- Reviewer assignment system
- Decision tracking and history
- Escalation workflows

✅ Quality Scoring System
- Multi-dimensional quality metrics
- User rating and feedback
- Trend analysis and reporting
- Benchmark comparisons

✅ Fraud Detection
- Suspicious pattern detection
- Risk scoring algorithm
- Investigation workflow
- User behavior monitoring

✅ Compliance Monitoring
- Policy violation tracking
- Regulatory compliance checking
- Automated enforcement
- Audit trail management

✅ User Reporting System
- Report submission interface
- Investigation workflow
- Resolution tracking
- Feedback collection

✅ Analytics and Reporting
- Quality trends and metrics
- Performance monitoring
- Compliance reporting
- Custom dashboard views

✅ Workflow Automation
- Automated content processing
- Escalation rules
- Custom workflow templates
- Integration capabilities

✅ Notification System
- Multi-channel notifications
- Customizable templates
- Escalation alerts
- User feedback notifications

✅ System Configuration
- Rule management interface
- Moderator permissions
- Workflow customization
- System health monitoring
*/