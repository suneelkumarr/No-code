// Data Quality Monitoring Components
// Comprehensive data quality management system with rule engine, anomaly detection,
// data profiling, lineage tracking, cleansing suggestions, and quality trends

export { default as DataQualityDashboard } from './DataQualityDashboard';
export { default as DataQualityRules } from './DataQualityRules';
export { default as DataProfiler } from './DataProfiler';
export { default as AnomalyDetection } from './AnomalyDetection';
export { default as DataLineage } from './DataLineage';
export { default as DataCleansing } from './DataCleansing';
export { default as QualityTrends } from './QualityTrends';

// Component interfaces for TypeScript support
export interface QualityRule {
  id: number;
  name: string;
  description: string;
  rule_type: 'completeness' | 'uniqueness' | 'format' | 'range' | 'consistency' | 'accuracy' | 'timeliness';
  source_name: string;
  table_name: string;
  column_name: string;
  rule_config: any;
  is_active: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
  last_execution_date?: string;
  total_executions: number;
  passed_executions: number;
  failed_executions: number;
  avg_pass_rate: number;
}

export interface DataProfile {
  id: number;
  source_name: string;
  table_name: string;
  profile_type: 'summary' | 'column' | 'statistical' | 'pattern';
  profile_data: any;
  execution_date: string;
  status: 'completed' | 'running' | 'failed';
  record_count: number;
  column_count: number;
}

export interface AnomalyDetectionModel {
  id: number;
  name: string;
  algorithm: 'z_score' | 'isolation_forest' | 'lstm_autoencoder' | 'one_class_svm';
  source_name: string;
  table_name: string;
  column_name: string;
  model_config: any;
  is_active: boolean;
  sensitivity: number;
  detection_frequency: string;
  created_at: string;
  updated_at: string;
  last_detection_date?: string;
  total_detections: number;
  recent_accuracy: number;
}

export interface DataLineageNode {
  id: string;
  name: string;
  type: 'source' | 'table' | 'view' | 'report' | 'pipeline';
  source_name: string;
  table_name?: string;
  description?: string;
  record_count?: number;
  last_updated?: string;
  data_quality_score?: number;
  parent_nodes?: string[];
  child_nodes?: string[];
}

export interface DataLineageEdge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  transformation_type: 'copy' | 'filter' | 'aggregate' | 'join' | 'transform';
  description?: string;
  is_active: boolean;
}

export interface DataCleansingSuggestion {
  id: number;
  source_name: string;
  table_name: string;
  column_name: string;
  issue_type: string;
  issue_description: string;
  suggested_action: string;
  confidence_score: number;
  estimated_effort: 'low' | 'medium' | 'high';
  affected_records: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'approved' | 'applied' | 'rejected' | 'scheduled';
  created_at: string;
  updated_at: string;
  applied_at?: string;
  applied_by?: string;
  validation_results?: {
    before_quality_score: number;
    after_quality_score: number;
    records_corrected: number;
  };
}

export interface QualityTrend {
  date: string;
  overall_score: number;
  completeness_score: number;
  accuracy_score: number;
  consistency_score: number;
  timeliness_score: number;
  uniqueness_score: number;
  validity_score: number;
  total_records: number;
  issues_detected: number;
  rules_passed: number;
  rules_failed: number;
}

export interface QualityMetric {
  dimension: string;
  current_value: number;
  previous_value: number;
  trend: 'up' | 'down' | 'stable';
  target: number;
  weight: number;
  color: string;
  description: string;
}

export interface DataSourceTrend {
  source_name: string;
  table_name: string;
  current_score: number;
  previous_score: number;
  trend: 'up' | 'down' | 'stable';
  issues_count: number;
  last_updated: string;
}

export interface AlertTrend {
  date: string;
  critical_alerts: number;
  high_alerts: number;
  medium_alerts: number;
  low_alerts: number;
  resolved_alerts: number;
}

// Export utility functions for data quality operations
export const QualityDimensions = {
  COMPLETENESS: 'completeness',
  ACCURACY: 'accuracy',
  CONSISTENCY: 'consistency',
  TIMELINESS: 'timeliness',
  UNIQUENESS: 'uniqueness',
  VALIDITY: 'validity'
} as const;

export const RuleTypes = {
  COMPLETENESS: 'completeness',
  UNIQUENESS: 'uniqueness',
  FORMAT: 'format',
  RANGE: 'range',
  CONSISTENCY: 'consistency',
  ACCURACY: 'accuracy',
  TIMELINESS: 'timeliness'
} as const;

export const AnomalyAlgorithms = {
  Z_SCORE: 'z_score',
  ISOLATION_FOREST: 'isolation_forest',
  LSTM_AUTOENCODER: 'lstm_autoencoder',
  ONE_CLASS_SVM: 'one_class_svm'
} as const;

export const SeverityLevels = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

export const ProfileTypes = {
  SUMMARY: 'summary',
  COLUMN: 'column',
  STATISTICAL: 'statistical',
  PATTERN: 'pattern'
} as const;

export const NodeTypes = {
  SOURCE: 'source',
  TABLE: 'table',
  VIEW: 'view',
  REPORT: 'report',
  PIPELINE: 'pipeline'
} as const;

export const CleansingStatus = {
  PENDING: 'pending',
  APPROVED: 'approved',
  APPLIED: 'applied',
  REJECTED: 'rejected',
  SCHEDULED: 'scheduled'
} as const;

// Helper functions for data quality calculations
export const calculateQualityScore = (metrics: QualityMetric[]): number => {
  if (metrics.length === 0) return 0;
  
  const totalWeight = metrics.reduce((sum, metric) => sum + metric.weight, 0);
  const weightedScore = metrics.reduce((sum, metric) => 
    sum + (metric.current_value * metric.weight), 0);
  
  return weightedScore / totalWeight;
};

export const getScoreColor = (score: number): string => {
  if (score >= 95) return 'text-green-600';
  if (score >= 90) return 'text-yellow-600';
  if (score >= 80) return 'text-orange-600';
  return 'text-red-600';
};

export const getSeverityColor = (severity: string): string => {
  switch (severity.toLowerCase()) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-blue-500';
    default: return 'bg-gray-500';
  }
};

export const getTrendIcon = (trend: string): string => {
  switch (trend) {
    case 'up': return '↗️';
    case 'down': return '↘️';
    case 'stable': return '→';
    default: return '→';
  }
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString();
};

// Navigation and routing helpers
export const DataQualityRoutes = {
  DASHBOARD: '/data-quality/dashboard',
  RULES: '/data-quality/rules',
  PROFILER: '/data-quality/profiler',
  ANOMALIES: '/data-quality/anomalies',
  LINEAGE: '/data-quality/lineage',
  CLEANSING: '/data-quality/cleansing',
  TRENDS: '/data-quality/trends'
} as const;

// Theme and styling constants
export const QualityColors = {
  SUCCESS: '#22C55E',
  WARNING: '#EAB308',
  ERROR: '#EF4444',
  INFO: '#3B82F6',
  PRIMARY: '#3B82F6',
  SECONDARY: '#8B5CF6',
  ACCENT: '#F59E0B'
} as const;

// Default configuration values
export const DefaultQualityTargets = {
  COMPLETENESS: 95,
  ACCURACY: 92,
  CONSISTENCY: 94,
  TIMELINESS: 90,
  UNIQUENESS: 95,
  VALIDITY: 93,
  OVERALL: 90
} as const;

export const DefaultThresholds = {
  ANOMALY_CONFIDENCE: 0.8,
  CLEANSING_CONFIDENCE: 0.85,
  RULE_PASS_RATE: 0.9,
  ALERT_RESOLUTION_TIME: 24 * 60 * 60 * 1000 // 24 hours in milliseconds
} as const;