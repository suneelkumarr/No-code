// Revenue System Components Index
// Comprehensive revenue sharing system with analytics, payouts, and management

export { RevenueDashboard } from './RevenueDashboard';
export { PayoutManagement } from './PayoutManagement';
export { TaxReporting } from './TaxReporting';
export { DisputeManagement } from './DisputeManagement';
export { RevenueComparison } from './RevenueComparison';
export { BulkPaymentProcessing } from './BulkPaymentProcessing';

// Re-export types for convenience
export type {
    RevenueAnalytics,
    PaymentMethod,
    PayoutSchedule,
    AnalyticsData,
    TaxReport,
    Dispute,
    CreatorProfile,
    BenchmarkData
} from './RevenueDashboard';

export type {
    PaymentMethod,
    Payout,
    PayoutItem,
    PayoutSchedule
} from './PayoutManagement';

export type {
    TaxReport,
    TaxSummary,
    TaxCategory
} from './TaxReporting';

export type {
    Dispute,
    DisputeEvidence,
    DisputeCommunication,
    DisputeEvent,
    DisputeStats
} from './DisputeManagement';

export type {
    CreatorProfile,
    BenchmarkData,
    ComparisonItem,
    IndustryTrend
} from './RevenueComparison';

export type {
    BulkPayoutBatch,
    CreatorPayout,
    PayoutFilters,
    ProcessingLogEntry,
    AutomationRule
} from './BulkPaymentProcessing';

// Main Revenue System Dashboard Component
export const RevenueSystem: React.FC = () => {
    // This could be a main dashboard that combines all revenue components
    // Or individual components can be imported and used separately
    return null;
};