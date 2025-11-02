// Subscription Management Components
// Comprehensive subscription management system for enterprise applications

// Dashboard and Overview
export { SubscriptionDashboard } from './SubscriptionDashboard';
export { SubscriptionAnalytics } from './SubscriptionAnalytics';

// Plan Management
export { PlanSelection } from './PlanSelection';
export { PlanUpgradeModal } from './PlanUpgradeModal';

// Usage and Billing
export { UsageTracker } from './UsageTracker';
export { BillingHistory } from './BillingHistory';

// Feature Access Control
export { FeatureGate, useFeatureAccess, FeatureList } from './FeatureGate';

// Trial Management
export { TrialManager } from './TrialManager';

// Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  limits: Record<string, number>;
  is_active: boolean;
  is_trial_plan: boolean;
  trial_duration_days?: number;
  sort_order: number;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'inactive' | 'trial' | 'active' | 'past_due' | 'canceled' | 'unpaid' | 'in_grace_period';
  current_period_start?: string;
  current_period_end?: string;
  cancel_at_period_end: boolean;
  canceled_at?: string;
  trial_start?: string;
  trial_end?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  plan?: SubscriptionPlan;
}

export interface UsageData {
  metric_name: string;
  current_usage: number;
  limit: number;
  percentage: number;
}

export interface BillingCycle {
  id: string;
  subscription_id: string;
  user_id: string;
  plan_id: string;
  period_start: string;
  period_end: string;
  amount_charged: number;
  currency: string;
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'canceled' | 'refunded';
  invoice_url?: string;
  invoice_id?: string;
  paid_at?: string;
  failed_at?: string;
  retry_count: number;
  proration_amount: number;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionAnalytics {
  total_subscribers: number;
  mrr: number;
  arr: number;
  churn_rate: number;
  ltv: number;
  conversion_rate: number;
  trial_conversion_rate: number;
  plan_distribution: Record<string, number>;
  monthly_growth: number;
  revenue_by_plan: Record<string, number>;
}

// Utility functions for subscription management
export const subscriptionUtils = {
  /**
   * Format currency for display
   */
  formatCurrency: (amount: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency
    }).format(amount);
  },

  /**
   * Calculate days between two dates
   */
  daysBetween: (start: Date, end: Date) => {
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  },

  /**
   * Get trial status
   */
  getTrialStatus: (trialEnd?: string) => {
    if (!trialEnd) return 'none';
    
    const now = new Date();
    const end = new Date(trialEnd);
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft <= 0) return 'expired';
    if (daysLeft <= 1) return 'ending';
    if (daysLeft <= 3) return 'warning';
    return 'active';
  },

  /**
   * Calculate usage percentage
   */
  calculateUsagePercentage: (current: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.min(100, (current / limit) * 100);
  },

  /**
   * Get status color for subscription status
   */
  getStatusColor: (status: string) => {
    const colors = {
      'active': 'text-green-600 bg-green-50 border-green-200',
      'trial': 'text-blue-600 bg-blue-50 border-blue-200',
      'past_due': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'canceled': 'text-red-600 bg-red-50 border-red-200',
      'in_grace_period': 'text-orange-600 bg-orange-50 border-orange-200',
      'unpaid': 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[status] || 'text-gray-600 bg-gray-50 border-gray-200';
  },

  /**
   * Check if feature is included in plan
   */
  hasFeature: (planFeatures: string[], featureKey: string) => {
    return planFeatures.includes(featureKey);
  },

  /**
   * Check if usage is within limits
   */
  isWithinLimits: (usage: number, limit: number) => {
    return limit === -1 || usage <= limit;
  },

  /**
   * Get upgrade recommendation
   */
  getUpgradeRecommendation: (currentUsage: number, limit: number, threshold = 80) => {
    const percentage = subscriptionUtils.calculateUsagePercentage(currentUsage, limit);
    if (percentage >= threshold && limit !== -1) {
      return 'upgrade';
    }
    if (percentage < 30 && limit !== -1) {
      return 'downgrade';
    }
    return 'maintain';
  }
};

// Constants
export const SUBSCRIPTION_CONSTANTS = {
  PLANS: {
    FREE: 'free',
    PRO: 'pro',
    ENTERPRISE: 'enterprise'
  },
  
  STATUS: {
    INACTIVE: 'inactive',
    TRIAL: 'trial',
    ACTIVE: 'active',
    PAST_DUE: 'past_due',
    CANCELED: 'canceled',
    UNPAID: 'unpaid',
    IN_GRACE_PERIOD: 'in_grace_period'
  },
  
  BILLING_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    PAID: 'paid',
    FAILED: 'failed',
    CANCELED: 'canceled',
    REFUNDED: 'refunded'
  },
  
  RISK_LEVELS: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high'
  },
  
  USAGE_METRICS: {
    PROJECTS: 'projects',
    STORAGE: 'storage_gb',
    API_CALLS: 'api_calls_per_month',
    TEAM_MEMBERS: 'team_members'
  },
  
  FEATURES: {
    BASIC_ANALYTICS: 'basic_analytics',
    ADVANCED_ANALYTICS: 'advanced_analytics',
    UNLIMITED_ANALYTICS: 'unlimited_analytics',
    PRIORITY_SUPPORT: 'priority_support',
    COMMUNITY_SUPPORT: 'community_support',
    BASIC_EXPORT: 'basic_export',
    ADVANCED_EXPORT: 'advanced_export',
    TEAM_COLLABORATION: 'team_collaboration',
    UNLIMITED_COLLABORATION: 'unlimited_collaboration',
    API_ACCESS: 'api_access',
    FULL_API_ACCESS: 'full_api_access',
    CUSTOM_INTEGRATIONS: 'custom_integrations',
    SSO: 'sso',
    COMPLIANCE_FEATURES: 'compliance_features'
  }
};

export default {
  SubscriptionDashboard,
  SubscriptionAnalytics,
  PlanSelection,
  PlanUpgradeModal,
  UsageTracker,
  BillingHistory,
  FeatureGate,
  TrialManager
};