// ETL Pipeline Builder Types

export interface PipelineConfig {
  steps: PipelineStep[];
  schedule?: ScheduleConfig;
  errorHandling: ErrorHandlingConfig;
  optimization: OptimizationConfig;
  metadata?: {
    name?: string;
    description?: string;
    tags?: string[];
    version?: number;
  };
}

export interface PipelineStep {
  id: string;
  name: string;
  type: 'source' | 'transform' | 'target';
  position: { x: number; y: number };
  source?: DataSource;
  target?: DataTarget;
  transformations: Transformation[];
  config: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'database' | 'api' | 'excel' | 'parquet';
  connection: Record<string, any>;
  schema?: SchemaDefinition;
  preview?: any[];
  isActive?: boolean;
  lastTested?: Date;
}

export interface DataTarget {
  id: string;
  name: string;
  type: 'csv' | 'json' | 'database' | 'api' | 'excel' | 'parquet';
  connection: Record<string, any>;
  isActive?: boolean;
  lastTested?: Date;
}

export interface Transformation {
  id: string;
  functionName: string;
  displayName: string;
  category: string;
  parameters: Record<string, any>;
  inputSchema?: SchemaDefinition;
  outputSchema?: SchemaDefinition;
  icon?: string;
  description?: string;
}

export interface TransformationFunction {
  id: string;
  name: string;
  displayName: string;
  category: string;
  description: string;
  icon?: string;
  inputSchema: SchemaDefinition;
  outputSchema: SchemaDefinition;
  parametersSchema: SchemaDefinition;
  functionType: 'built-in' | 'custom' | 'udf';
  implementationCode?: string;
  dependencies?: string[];
  estimatedComplexity: 'low' | 'medium' | 'high' | 'very_high';
  parallelizable: boolean;
  memoryIntensive: boolean;
  usageCount: number;
  isActive: boolean;
}

export interface SchemaDefinition {
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  items?: SchemaDefinition;
  properties?: Record<string, SchemaDefinition>;
  required?: string[];
  enum?: any[];
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  format?: string;
}

export interface ScheduleConfig {
  type: 'cron' | 'interval' | 'manual' | 'on-demand';
  expression?: string;
  timezone?: string;
  intervalMinutes?: number;
  enabled?: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export interface ErrorHandlingConfig {
  maxRetries: number;
  retryDelay: number;
  onError: 'stop' | 'continue' | 'rollback';
  errorNotifications: boolean;
  errorNotificationChannels?: string[];
  alertThresholds?: {
    failureRate: number;
    executionTime: number;
  };
}

export interface OptimizationConfig {
  parallelProcessing: boolean;
  batchSize: number;
  memoryLimit: number;
  enableCaching: boolean;
  cacheStrategy: 'memory' | 'disk' | 'distributed';
  maxConcurrentTasks: number;
  enableProfiling: boolean;
}

export interface PipelineExecution {
  id: string;
  pipelineId: string;
  versionId?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' | 'timeout';
  startedAt: Date;
  completedAt?: Date;
  executionTimeMs?: number;
  totalSteps: number;
  completedSteps: number;
  currentStepId?: string;
  inputRecords: number;
  outputRecords: number;
  errorRecords: number;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
  executionLogs: ExecutionLog[];
  stepResults: Record<string, StepExecutionResult>;
  metrics: ExecutionMetrics;
  triggeredBy: string;
  triggerType: 'manual' | 'scheduled' | 'api';
}

export interface ExecutionLog {
  timestamp: Date;
  level: 'debug' | 'info' | 'warn' | 'error';
  stepId?: string;
  message: string;
  data?: any;
  duration?: number;
}

export interface StepExecutionResult {
  stepId: string;
  status: 'completed' | 'failed' | 'skipped';
  startTime: Date;
  endTime: Date;
  duration: number;
  inputRecords: number;
  outputRecords: number;
  errorRecords: number;
  errorMessage?: string;
  logs: ExecutionLog[];
  dataPreview?: any[];
  metrics: Record<string, any>;
}

export interface ExecutionMetrics {
  totalRecords: number;
  processedRecords: number;
  errorRecords: number;
  throughput: number;
  memoryUsage: number;
  cpuUsage: number;
  diskUsage: number;
  networkIo: number;
  cacheHitRate?: number;
  averageStepTime?: number;
}

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  teamId: string;
  createdBy: string;
  pipelineConfig: PipelineConfig;
  status: 'draft' | 'active' | 'paused' | 'archived';
  currentVersion: number;
  isActive: boolean;
  executionCount: number;
  successCount: number;
  failureCount: number;
  avgExecutionTimeMs: number;
  scheduleConfig?: ScheduleConfig;
  createdAt: Date;
  updatedAt: Date;
  lastExecutedAt?: Date;
  // Derived fields
  createdByUsername?: string;
  teamName?: string;
}

export interface PipelineTemplate {
  id: string;
  teamId?: string;
  createdBy?: string;
  name: string;
  description: string;
  category: string;
  pipelineConfig: PipelineConfig;
  metadata: {
    tags: string[];
    useCases: string[];
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    estimatedDuration: number;
    dataVolume: 'small' | 'medium' | 'large' | 'xlarge';
    complexity: number;
  };
  usageCount: number;
  isPublic: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PipelineMetrics {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  avgExecutionTime: number;
  minExecutionTime: number;
  maxExecutionTime: number;
  totalInputRecords: number;
  totalOutputRecords: number;
  totalErrorRecords: number;
  successRate: number;
  errorRate: number;
  throughput: number;
  dataQuality: {
    completeness: number;
    accuracy: number;
    consistency: number;
    timeliness: number;
  };
}

export interface SystemMetrics {
  totalPipelines: number;
  activePipelines: number;
  totalExecutions: number;
  totalDataProcessed: number;
  systemHealth: 'healthy' | 'warning' | 'critical';
  resourceUsage: {
    cpu: number;
    memory: number;
    disk: number;
    network: number;
  };
  topPipelines: Array<{
    pipelineName: string;
    executionCount: number;
    avgExecutionTime: number;
  }>;
}

// Canvas and UI Types
export interface CanvasNode {
  id: string;
  type: 'source' | 'transform' | 'target';
  position: { x: number; y: number };
  data: {
    label: string;
    icon: string;
    config: any;
    status?: 'idle' | 'running' | 'success' | 'error';
  };
  width?: number;
  height?: number;
}

export interface CanvasEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  type?: string;
  animated?: boolean;
  style?: Record<string, any>;
}

export interface CanvasViewport {
  x: number;
  y: number;
  zoom: number;
}

// Data Transformation Specific Types
export interface FilterCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'greater_equal' | 'less_equal' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'is_null' | 'is_not_null' | 'in' | 'not_in' | 'between';
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

export interface AggregationConfig {
  groupBy: string[];
  aggregations: Array<{
    field: string;
    operation: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'stddev' | 'median';
    alias?: string;
  }>;
  having?: FilterCondition[];
}

export interface JoinConfig {
  joinType: 'inner' | 'left' | 'right' | 'full' | 'cross';
  leftTable: string;
  rightTable: string;
  leftKey: string;
  rightKey: string;
  selectFields?: string[];
  isNatural?: boolean;
}

export interface PivotConfig {
  rows: string[];
  columns: string;
  values: string;
  aggregation: 'sum' | 'avg' | 'count' | 'min' | 'max';
  fillMissing?: boolean;
  sortColumns?: boolean;
}

export interface CleanOperation {
  type: 'trim' | 'uppercase' | 'lowercase' | 'remove_duplicates' | 'remove_nulls' | 'normalize_whitespace' | 'remove_special_chars';
  fields?: string[];
  parameters?: Record<string, any>;
}

export interface ValidationRule {
  field: string;
  type: 'required' | 'type' | 'format' | 'range' | 'length' | 'pattern' | 'custom';
  parameters: Record<string, any>;
  errorMessage?: string;
  severity: 'error' | 'warning' | 'info';
}

export interface FuzzyMatchConfig {
  sourceField: string;
  targetField: string;
  threshold: number;
  algorithm: 'levenshtein' | 'jaro_winkler' | 'soundex' | 'metaphone';
  caseSensitive?: boolean;
  includeScore?: boolean;
}

export interface RegexExtractConfig {
  sourceField: string;
  targetField: string;
  pattern: string;
  groupIndex?: number;
  global?: boolean;
  caseInsensitive?: boolean;
  multiline?: boolean;
}

export interface DateParseConfig {
  sourceField: string;
  targetField: string;
  inputFormat?: string;
  outputFormat: 'iso' | 'yyyy-mm-dd' | 'mm/dd/yyyy' | 'dd/mm/yyyy' | 'timestamp' | 'custom';
  customFormat?: string;
  timezone?: string;
  handleInvalid: 'null' | 'error' | 'current_date';
}

export interface NumberConvertConfig {
  sourceField: string;
  targetField: string;
  operation: 'round' | 'floor' | 'ceil' | 'toFixed' | 'multiply' | 'divide' | 'add' | 'subtract';
  precision?: number;
  sourceUnit?: string;
  targetUnit?: string;
  handleInvalid: 'null' | 'zero' | 'error';
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  metadata?: {
    total?: number;
    page?: number;
    limit?: number;
    hasMore?: boolean;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Event Types for Real-time Updates
export interface PipelineEvent {
  type: 'execution_started' | 'execution_completed' | 'execution_failed' | 'step_completed' | 'step_failed' | 'pipeline_saved' | 'pipeline_deleted';
  pipelineId: string;
  executionId?: string;
  timestamp: Date;
  data?: any;
}

export interface SystemEvent {
  type: 'resource_alert' | 'performance_threshold' | 'error_rate_high' | 'system_maintenance';
  timestamp: Date;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  metadata?: Record<string, any>;
}