// Payment Dashboard Components
export { default as PaymentDashboard } from './PaymentDashboard';
export { default as SubscriptionManager } from './SubscriptionManager';
export { default as PaymentMethods } from './PaymentMethods';
export { default as BillingHistory } from './BillingHistory';
export { default as UsageDashboard } from './UsageDashboard';
export { default as PaymentForm } from './PaymentForm';
export { default as RefundManager } from './RefundManager';
export { default as FraudDetection } from './FraudDetection';

// Component types and interfaces
export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  maxUsers: number;
  maxProjects: number;
  storageGB: number;
  apiCalls: number;
  supportLevel: 'basic' | 'premium' | 'enterprise';
  popular?: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'wallet';
  last4?: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  bankName?: string;
  walletType?: string;
  isDefault: boolean;
  isVerified: boolean;
}

export interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'uncollectible' | 'void' | 'draft';
  dueDate: string;
  createdAt: string;
  paidAt?: string;
  description: string;
  items: Array<{
    description: string;
    amount: number;
    quantity: number;
  }>;
  pdfUrl?: string;
  subscriptionId?: string;
}

export interface UsageMetric {
  id: string;
  name: string;
  description: string;
  current: number;
  limit: number;
  unit: string;
  icon: React.ReactNode;
  trend: number;
  cost: number;
}

export interface RefundRequest {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  reason: 'duplicate' | 'fraudulent' | 'requested_by_customer' | 'subscription_canceled';
  status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'canceled';
  description: string;
  requestedAt: string;
  processedAt?: string;
  refundAmount?: number;
  customerName: string;
  customerEmail: string;
}

export interface FraudAlert {
  id: string;
  type: 'high_risk' | 'suspicious' | 'blocked' | 'review';
  paymentId: string;
  amount: number;
  currency: string;
  riskScore: number;
  factors: string[];
  customerEmail: string;
  customerIp: string;
  timestamp: string;
  status: 'new' | 'reviewing' | 'resolved' | 'dismissed';
  recommendation: 'approve' | 'decline' | 'review' | 'manual_review';
}

export interface FraudRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  conditions: Array<{
    field: string;
    operator: string;
    value: string | number;
  }>;
  actions: Array<'block' | 'review' | 'flag' | 'notify'>;
}