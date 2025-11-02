// Multi-tenant types for the frontend components

export interface TenantConfig {
  id: string;
  name: string;
  subdomain: string;
  status: 'active' | 'suspended' | 'pending' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
  settings: TenantSettings;
  limits: TenantLimits;
  customizations: TenantCustomizations;
}

export interface TenantSettings {
  databaseSchema: string;
  timezone: string;
  language: string;
  currency: string;
  branding: TenantBranding;
  features: string[];
  integrations: string[];
  security: TenantSecurity;
  authenticationMethods: string[];
  dataRetention: number;
  customDomains: number;
}

export interface TenantBranding {
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  customCSS?: string;
}

export interface TenantSecurity {
  authenticationMethods: string[];
  sessionTimeout: number;
  passwordPolicy: PasswordPolicy;
  twoFactorRequired: boolean;
  ipWhitelist?: string[];
  auditLogging: boolean;
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSymbols: boolean;
  preventReuse: number;
}

export interface TenantLimits {
  storageGB: number;
  users: number;
  apiCalls: number;
  dataRetention: number; // days
  customDomains: number;
  workflows: number;
  models: number;
}

export interface TenantCustomizations {
  customFields: Record<string, string>;
  workflows: Record<string, any>;
  reports: Record<string, any>;
  dashboards: Record<string, any>;
}

export interface TenantUsage {
  tenantId: string;
  timestamp: Date;
  storage: UsageMetrics;
  apiCalls: UsageMetrics;
  users: UsageMetrics;
  billing: BillingMetrics;
}

export interface UsageMetrics {
  current: number;
  limit: number;
  percentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface BillingMetrics {
  amount: number;
  currency: string;
  period: string;
  lastCharge: Date;
}

export interface TenantAnalytics {
  tenantId: string;
  period: string;
  metrics: {
    activeUsers: number;
    apiUsage: number;
    storageUsed: number;
    workflows: number;
    models: number;
    revenue: number;
  };
  trends: Record<string, number[]>;
  growth: {
    userGrowth: number;
    usageGrowth: number;
    revenueGrowth: number;
  };
}

export interface MigrationPlan {
  id: string;
  tenantId: string;
  sourceEnvironment: string;
  targetEnvironment: string;
  status: 'planned' | 'in-progress' | 'completed' | 'failed';
  createdAt: Date;
  estimatedCompletion: Date;
  actualCompletion?: Date;
  dataSize: number;
  records: number;
  operations: MigrationOperation[];
}

export interface MigrationOperation {
  type: 'schema' | 'data' | 'config' | 'users';
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  details: any;
}

export interface BackupInfo {
  tenantId: string;
  backupId: string;
  createdAt: Date;
  size: number;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'in-progress' | 'failed';
  retention: number; // days
  location: string;
  checksum: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'skipped';
  required: boolean;
  dependencies: string[];
  automationScript?: string;
}

export interface OnboardingPlan {
  tenantId: string;
  status: 'pending' | 'in-progress' | 'completed';
  steps: OnboardingStep[];
  createdAt: Date;
  estimatedCompletion: Date;
  actualCompletion?: Date;
}

// API Response types
export interface TenantListResponse {
  tenants: TenantConfig[];
  total: number;
  page: number;
  limit: number;
}

export interface TenantUsageResponse {
  usage: TenantUsage;
  period: string;
  generatedAt: Date;
}

export interface TenantAnalyticsResponse {
  analytics: TenantAnalytics;
  generatedAt: Date;
}

export interface MigrationPlansResponse {
  plans: MigrationPlan[];
  total: number;
}

export interface BackupListResponse {
  backups: BackupInfo[];
  total: number;
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  userName: string;
  action: string;
  ip: string;
  userAgent: string;
  status: 'success' | 'failure' | 'warning';
  details: string;
}

export interface SecurityEvent {
  id: string;
  type: 'failed_login' | 'suspicious_activity' | 'policy_violation' | 'security_breach';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: Date;
  resolved: boolean;
  userId?: string;
}

export interface SecurityEventsResponse {
  events: SecurityEvent[];
  total: number;
}

// Form types
export interface CreateTenantForm {
  name: string;
  subdomain: string;
  adminEmail: string;
  adminName: string;
  description: string;
  timezone: string;
  language: string;
  currency: string;
  plan: 'basic' | 'professional' | 'enterprise';
  features: string[];
  integrations: string[];
  security: {
    twoFactorRequired: boolean;
    auditLogging: boolean;
    sessionTimeout: number;
    passwordPolicy: {
      minLength: number;
      requireUppercase: boolean;
      requireLowercase: boolean;
      requireNumbers: boolean;
      requireSymbols: boolean;
      preventReuse: number;
    };
  };
  customBranding: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
  };
  limits: {
    storageGB: number;
    users: number;
    apiCalls: number;
    workflows: number;
    models: number;
  };
}

export interface UpdateTenantForm {
  name?: string;
  subdomain?: string;
  status?: 'active' | 'suspended' | 'pending';
  settings?: Partial<TenantSettings>;
  limits?: Partial<TenantLimits>;
  customizations?: Partial<TenantCustomizations>;
}

export interface ExportRequest {
  format: 'json' | 'csv' | 'sql';
  includeUsers: boolean;
  includeWorkflows: boolean;
  includeModels: boolean;
  includeSettings: boolean;
  includeAuditLogs: boolean;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

// Utility types
export type TenantStatus = TenantConfig['status'];
export type MigrationStatus = MigrationPlan['status'];
export type BackupType = BackupInfo['type'];
export type BackupStatus = BackupInfo['status'];
export type SecurityEventType = SecurityEvent['type'];
export type SecurityEventSeverity = SecurityEvent['severity'];
export type UsageTrend = UsageMetrics['trend'];

// Constants
export const TENANT_PLANS = ['basic', 'professional', 'enterprise'] as const;
export const TENANT_STATUSES = ['active', 'suspended', 'pending', 'deleted'] as const;
export const MIGRATION_STATUSES = ['planned', 'in-progress', 'completed', 'failed'] as const;
export const BACKUP_TYPES = ['full', 'incremental', 'differential'] as const;
export const SECURITY_EVENT_TYPES = ['failed_login', 'suspicious_activity', 'policy_violation', 'security_breach'] as const;
export const SECURITY_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

// Helper functions
export const getTenantStatusColor = (status: TenantStatus): string => {
  switch (status) {
    case 'active': return 'bg-green-100 text-green-800 border-green-200';
    case 'suspended': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'pending': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'deleted': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getMigrationStatusColor = (status: MigrationStatus): string => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800 border-green-200';
    case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'planned': return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'failed': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getBackupStatusColor = (status: BackupStatus): string => {
  switch (status) {
    case 'completed': return 'bg-green-100 text-green-800 border-green-200';
    case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'failed': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getSecurityEventSeverityColor = (severity: SecurityEventSeverity): string => {
  switch (severity) {
    case 'critical': return 'bg-red-100 text-red-800 border-red-200';
    case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const calculatePasswordStrength = (policy: PasswordPolicy): { score: number; label: string; color: string } => {
  let score = 0;
  
  if (policy.minLength >= 8) score += 20;
  if (policy.minLength >= 12) score += 20;
  if (policy.requireUppercase) score += 15;
  if (policy.requireLowercase) score += 15;
  if (policy.requireNumbers) score += 15;
  if (policy.requireSymbols) score += 15;
  if (policy.preventReuse >= 3) score += 10;

  if (score >= 90) return { score, label: 'Very Strong', color: 'bg-green-500' };
  if (score >= 75) return { score, label: 'Strong', color: 'bg-blue-500' };
  if (score >= 60) return { score, label: 'Medium', color: 'bg-yellow-500' };
  return { score, label: 'Weak', color: 'bg-red-500' };
};

export const getUsageColor = (percentage: number): string => {
  if (percentage >= 90) return '#ef4444'; // Red
  if (percentage >= 75) return '#f59e0b'; // Orange
  if (percentage >= 50) return '#3b82f6'; // Blue
  return '#10b981'; // Green
};