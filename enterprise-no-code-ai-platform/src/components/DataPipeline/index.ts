/**
 * Data Pipeline Components Index
 * Exports all data pipeline and ETL components
 */

export { default as DataPipelineDashboard } from './DataPipelineDashboard';
export { default as PipelineBuilder } from './PipelineBuilder';
export { default as ExecutionMonitor } from './ExecutionMonitor';
export { default as DataSourceManager } from './DataSourceManager';
export { default as TransformationEngine } from './TransformationEngine';
export { default as ValidationEngine } from './ValidationEngine';
export { default as DataLineageTracker } from './DataLineageTracker';
export { default as ChangeDataCapture } from './ChangeDataCapture';
export { default as DataWarehouseIntegration } from './DataWarehouseIntegration';
export { default as BackupManager } from './BackupManager';
export { default as PipelineScheduler } from './PipelineScheduler';
export { default as PerformanceMonitor } from './PerformanceMonitor';
export { default as AlertManager } from './AlertManager';
export { default as QualityDashboard } from './QualityDashboard';
export { default as PipelineTemplates } from './PipelineTemplates';

// Type definitions
export interface PipelineNode {
  id: string;
  type: 'source' | 'transformation' | 'target' | 'validation' | 'condition';
  subtype?: string;
  name: string;
  config: Record<string, any>;
  position: { x: number; y: number };
  inputs: string[];
  outputs: string[];
  status?: 'active' | 'inactive' | 'error' | 'warning';
}

export interface PipelineConnection {
  id: string;
  sourceNodeId: string;
  sourcePort: string;
  targetNodeId: string;
  targetPort: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'database' | 'api' | 'kafka' | 's3' | 'redis' | 'mongodb';
  connection: Record<string, any>;
  schema?: Record<string, any>;
  realtime?: boolean;
  cdc?: boolean;
  filters?: any[];
}

export interface DataTarget {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'database' | 'api' | 'data_warehouse' | 'elasticsearch' | 's3';
  connection: Record<string, any>;
  writeMode: 'insert' | 'upsert' | 'update' | 'append';
  batchSize?: number;
}

export interface Transformation {
  id: string;
  name: string;
  type: 'filter' | 'aggregate' | 'join' | 'pivot' | 'clean' | 'validate' | 
        'ml_transform' | 'custom' | 'geospatial' | 'text_processing';
  config: Record<string, any>;
  inputSchema?: Record<string, any>;
  outputSchema?: Record<string, any>;
}

export interface ValidationRule {
  id: string;
  name: string;
  type: 'schema' | 'data_quality' | 'business_logic' | 'custom';
  config: Record<string, any>;
  severity: 'info' | 'warning' | 'error' | 'critical';
}

export interface DataLineageRecord {
  sourceField: string;
  targetField: string;
  transformation: string;
  confidence: number;
  timestamp: Date;
}

export interface ExecutionStep {
  id: string;
  name: string;
  type: 'ingestion' | 'transformation' | 'validation' | 'loading' | 'custom';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  progress: number;
  startTime?: string;
  endTime?: string;
  duration?: number;
  recordsProcessed: number;
  recordsFailed: number;
  outputRecords?: number;
  errorMessage?: string;
  warnings?: string[];
  metrics: {
    throughput: number;
    memoryUsage: number;
    cpuUsage: number;
  };
}

export interface PipelineExecution {
  id: string;
  pipelineId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'retrying';
  startedAt: Date;
  completedAt?: Date;
  executionTime: number;
  progress: number;
  currentStep?: string;
  steps: ExecutionStep[];
  metrics: {
    recordsProcessed: number;
    recordsFailed: number;
    throughput: number;
    memoryUsage: number;
    cpuUsage: number;
  };
}

export interface PerformanceMetrics {
  timestamp: Date;
  executionCount: number;
  successRate: number;
  avgExecutionTime: number;
  totalRecordsProcessed: number;
  cpuUsage: number;
  memoryUsage: number;
  throughput: number;
}

export interface AlertConfig {
  id: string;
  name: string;
  condition: string;
  threshold: number;
  recipients: string[];
  channels: ('email' | 'slack' | 'webhook')[];
}

// Constants
export const PIPELINE_TYPES = {
  BATCH: 'batch',
  REALTIME: 'realtime',
  INCREMENTAL: 'incremental'
} as const;

export const PIPELINE_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  FAILED: 'failed'
} as const;

export const EXECUTION_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  RETRYING: 'retrying'
} as const;

export const TRANSFORMATION_CATEGORIES = {
  DATA_QUALITY: 'Data Quality',
  ANALYTICS: 'Analytics',
  DATA_COMBINING: 'Data Combining',
  TEXT_PROCESSING: 'Text Processing',
  GEOSPATIAL: 'Geospatial',
  ML_TRANSFORM: 'Machine Learning',
  CUSTOM: 'Custom'
} as const;

export const VALIDATION_SEVERITY = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical'
} as const;

export const DATA_SOURCE_TYPES = {
  CSV: 'csv',
  JSON: 'json',
  DATABASE: 'database',
  API: 'api',
  KAFKA: 'kafka',
  S3: 's3',
  REDIS: 'redis',
  MONGODB: 'mongodb'
} as const;

export const DATA_TARGET_TYPES = {
  CSV: 'csv',
  JSON: 'json',
  DATABASE: 'database',
  DATA_WAREHOUSE: 'data_warehouse',
  ELASTICSEARCH: 'elasticsearch',
  S3: 's3'
} as const;