// Business Analytics Components Index
export { default as BusinessAnalyticsDashboard } from './BusinessAnalyticsDashboard';
export { default as KPIManager } from './KPIManager';
export { default as RevenueAnalytics } from './RevenueAnalytics';
export { default as UserAnalytics } from './UserAnalytics';
export { default as InsightGenerator } from './InsightGenerator';
export { default as GoalTracker } from './GoalTracker';

// Re-export types
export type {
  BusinessMetrics,
  KPIDefinition,
  RevenueMetrics,
  UserAnalytics,
  CustomerCohort,
  TrendAnalysis,
  InsightGeneration,
  CustomerSegmentation,
  GoalTracking
} from '../../../backend/src/services/businessAnalyticsService';