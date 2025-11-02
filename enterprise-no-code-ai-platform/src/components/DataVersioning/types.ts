// Data Versioning System TypeScript Types

export interface DataSnapshot {
  id: string;
  version: string;
  entityType: string;
  entityId: string;
  data: Record<string, any>;
  metadata: Record<string, any>;
  createdAt: Date;
  createdBy: string;
  parentVersion?: string;
  branchName?: string;
  checksum: string;
  size: number;
  compressionRatio?: number;
}

export interface ChangeRecord {
  id: string;
  snapshotId: string;
  entityType: string;
  entityId: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE' | 'MERGE';
  fieldName?: string;
  oldValue?: any;
  newValue?: any;
  timestamp: Date;
  userId: string;
  reason?: string;
  batchId?: string;
}

export interface SchemaEvolution {
  id: string;
  version: string;
  schema: Record<string, any>;
  migrationScript: string;
  changes: Array<{
    field: string;
    type: 'ADD' | 'REMOVE' | 'MODIFY' | 'RENAME';
    oldType?: string;
    newType?: string;
    description: string;
  }>;
  appliedAt: Date;
  appliedBy: string;
  rollbackScript?: string;
}

export interface VersionBranch {
  id: string;
  name: string;
  parentBranchId?: string;
  createdFrom: string; // version or branch
  createdAt: Date;
  createdBy: string;
  isActive: boolean;
  metadata: Record<string, any>;
}

export interface MergeOperation {
  id: string;
  sourceBranch: string;
  targetBranch: string;
  sourceVersion: string;
  targetVersion: string;
  conflictResolution: Record<string, {
    field: string;
    resolution: 'source' | 'target' | 'custom';
    customValue?: any;
  }>;
  status: 'pending' | 'resolving' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  conflicts: Array<{
    entityId: string;
    field: string;
    sourceValue: any;
    targetValue: any;
  }>;
}

export interface ImpactAnalysis {
  affectedTables: string[];
  affectedAPIs: string[];
  affectedComponents: string[];
  affectedReports: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitigationSteps: string[];
  estimatedImpact: Record<string, number>;
}

export interface BackupJob {
  id: string;
  type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  sourceVersion: string;
  backupLocation: string;
  size: number;
  compressionRatio?: number;
  checksum: string;
  retentionDays: number;
  metadata: Record<string, any>;
  progress?: number;
  currentPhase?: string;
  estimatedTimeRemaining?: number;
}

export interface RecoveryPoint {
  id: string;
  timestamp: Date;
  version: string;
  backupJobId: string;
  description: string;
  metadata: Record<string, any>;
}

export interface DataVersion {
  version: string;
  timestamp: Date;
  parentVersion?: string;
  branchName?: string;
  isTagged: boolean;
  tags: string[];
  changes: ChangeRecord[];
  metadata: Record<string, any>;
  isRollbackPoint: boolean;
  rollbackReason?: string;
}

// Frontend Component Props Types
export interface DataVersioningDashboardProps {
  entityType?: string;
  entityId?: string;
  onVersionSelect?: (version: DataVersion) => void;
}

export interface VersionTimelineProps {
  entityType: string;
  entityId?: string;
  onVersionSelect?: (version: DataVersion) => void;
}

export interface ChangeDetectionProps {
  entityType: string;
  entityId?: string;
  onChangesDetected?: (changes: ChangeRecord[]) => void;
}

export interface RollbackManagerProps {
  entityType: string;
  entityId?: string;
  onRollbackComplete?: (result: RollbackResult) => void;
}

export interface BranchVisualizationProps {
  entityType: string;
  entityId?: string;
  onBranchMerge?: (mergeOperation: MergeOperation) => void;
}

export interface ImpactAnalysisProps {
  entityType: string;
  entityId?: string;
  onAnalysisComplete?: (analysis: ImpactAnalysisResult) => void;
}

export interface BackupManagerProps {
  entityType: string;
  entityId?: string;
  onBackupComplete?: (backup: BackupJob) => void;
}

// Additional Frontend Types
export interface ChangeRecordUI {
  id: string;
  field: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE';
  oldValue?: any;
  newValue?: any;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: 'schema' | 'data' | 'metadata';
  description?: string;
}

export interface RollbackResult {
  success: boolean;
  rollbackSnapshot?: DataSnapshot;
  conflicts?: string[];
  warnings?: string[];
  executionTime: number;
}

export interface ImpactAnalysisResult {
  overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedComponents: ComponentImpact[];
  dependencyAnalysis: DependencyImpact[];
  performanceImpact: PerformanceImpact;
  securityImpact: SecurityImpact;
  businessImpact: BusinessImpact;
  mitigationPlan: MitigationStep[];
  recommendations: Recommendation[];
  estimatedRecoveryTime: number;
}

export interface ComponentImpact {
  id: string;
  name: string;
  type: 'database' | 'api' | 'frontend' | 'backend' | 'service' | 'report';
  impactLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedRecords: number;
  affectedUsers: number;
  downtimeRisk: number;
  dependencies: string[];
  mitigation: string[];
}

export interface DependencyImpact {
  component: string;
  dependency: string;
  impactType: 'direct' | 'transitive' | 'cascading';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  probability: number;
  description: string;
}

export interface PerformanceImpact {
  queryPerformance: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedQueries: number;
    estimatedSlowdown: number;
  };
  memoryUsage: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    additionalMemory: number; // MB
  };
  throughput: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    throughputChange: number; // percentage
  };
}

export interface SecurityImpact {
  vulnerabilityChanges: Array<{
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
  }>;
  accessControlChanges: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedPermissions: number;
  };
  dataExposure: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    riskLevel: string;
  };
}

export interface BusinessImpact {
  revenueImpact: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    estimatedLoss: number;
    duration: number; // hours
  };
  userExperience: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedUsers: number;
    satisfactionChange: number; // percentage
  };
  operational: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    supportTickets: number;
    maintenanceOverhead: number;
  };
}

export interface MitigationStep {
  id: string;
  phase: 'pre' | 'during' | 'post';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  estimatedTime: number; // minutes
  responsible: string;
  dependencies: string[];
  status: 'pending' | 'in-progress' | 'completed';
}

export interface Recommendation {
  id: string;
  category: 'performance' | 'security' | 'reliability' | 'cost';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  impact: string;
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  roi: number; // return on investment
}

export interface Branch {
  id: string;
  name: string;
  createdFrom: string;
  createdAt: string;
  createdBy: string;
  isActive: boolean;
  metadata: {
    description?: string;
    versions: string[];
    lastMerge?: string;
    status: 'active' | 'merged' | 'archived' | 'development';
    protection: 'none' | 'protected' | 'restricted';
  };
}

export interface MergeConflict {
  entityId: string;
  field: string;
  sourceValue: any;
  targetValue: any;
  resolution: 'source' | 'target' | 'custom';
  customValue?: any;
}

export interface ChangeSummary {
  field: string;
  changeType: 'CREATE' | 'UPDATE' | 'DELETE';
  sourceCount: number;
  targetCount: number;
}

export interface BackupSchedule {
  id: string;
  name: string;
  type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
  frequency: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  time?: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  retention: number;
  enabled: boolean;
  lastRun?: string;
  nextRun: string;
  entities: string[];
  description: string;
}

export interface DisasterRecoveryPlan {
  id: string;
  name: string;
  rto: number; // Recovery Time Objective in hours
  rpo: number; // Recovery Point Objective in hours
  procedures: RecoveryProcedure[];
  testSchedule: {
    frequency: 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY';
    lastTest?: string;
    nextTest: string;
  };
  contacts: string[];
  status: 'ACTIVE' | 'TESTING' | 'OUTDATED';
}

export interface RecoveryProcedure {
  id: string;
  order: number;
  description: string;
  estimatedTime: number;
  dependencies: string[];
  critical: boolean;
  automated: boolean;
}

export interface RecoveryPoint {
  id: string;
  timestamp: string;
  version: string;
  backupJobId: string;
  description: string;
  type: 'MANUAL' | 'AUTOMATIC' | 'PRE_DEPLOYMENT' | 'PRE_ROLLBACK' | 'SCHEMA_CHANGE';
  size: number;
  checksum: string;
  location: string;
  metadata: {
    entityCount: number;
    dataSize: number;
    compressionRatio: number;
    integrity: 'VERIFIED' | 'CORRUPTED' | 'UNKNOWN';
  };
}

export interface VersionStats {
  totalVersions: number;
  totalChanges: number;
  activeBranches: number;
  recentBackups: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  systemHealth: number;
}

export interface TimelineFilter {
  branch?: string;
  author?: string;
  changeType?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  searchQuery?: string;
}

export interface DiffOptions {
  deepComparison: boolean;
  ignoreFields: string[];
  tolerance: number;
  showOnlyChanges: boolean;
  groupByType: boolean;
}

export interface RollbackPlan {
  id: string;
  targetVersion: string;
  estimatedImpact: {
    affectedRecords: number;
    affectedComponents: number;
    riskLevel: string;
    downtimeRisk: number;
  };
  prerequisites: string[];
  steps: RollbackStep[];
  rollbackTime: number;
  verificationSteps: string[];
}

export interface RollbackStep {
  id: string;
  order: number;
  description: string;
  type: 'BACKUP' | 'VALIDATE' | 'ROLLBACK' | 'VERIFY' | 'CLEANUP';
  estimatedTime: number;
  critical: boolean;
  canSkip: boolean;
}

export interface TimelineData {
  versions: Array<{
    id: string;
    version: string;
    timestamp: string;
    branch: string;
    changes: number;
    metadata: Record<string, any>;
  }>;
  branches: Array<{
    id: string;
    name: string;
    createdAt: string;
    metadata: Record<string, any>;
  }>;
  merges: Array<{
    id: string;
    sourceBranch: string;
    targetBranch: string;
    timestamp: string;
    status: string;
  }>;
}

// Storage and Configuration Types
export interface StorageConfig {
  type: 'memory' | 'file' | 'database';
  compression: boolean;
  encryption: boolean;
  path?: string;
  connectionString?: string;
}

export interface BackupConfig {
  retention: number; // days
  compression: boolean;
  verification: boolean;
  storageLocation: string;
}

export interface MonitoringConfig {
  enableMetrics: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  alertThresholds: {
    storageUsage: number; // percentage
    backupFailure: number; // consecutive failures
    systemHealth: number; // minimum health percentage
  };
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    requestId: string;
    executionTime: number;
  };
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Event Types for Real-time Updates
export interface VersioningEvent {
  type: string;
  timestamp: Date;
  data: any;
  metadata?: Record<string, any>;
}

export interface SnapshotCreatedEvent extends VersioningEvent {
  type: 'snapshotCreated';
  data: {
    snapshot: DataSnapshot;
  };
}

export interface ChangesDetectedEvent extends VersioningEvent {
  type: 'changesDetected';
  data: {
    oldSnapshot: DataSnapshot;
    newSnapshot: DataSnapshot;
    changes: ChangeRecord[];
  };
}

export interface VersionRolledBackEvent extends VersioningEvent {
  type: 'versionRolledBack';
  data: {
    entityType: string;
    entityId: string;
    targetVersion: string;
    rollbackSnapshot: DataSnapshot;
    impact: ImpactAnalysis;
  };
}

export interface BranchCreatedEvent extends VersioningEvent {
  type: 'branchCreated';
  data: {
    branch: VersionBranch;
  };
}

export interface MergeCompletedEvent extends VersioningEvent {
  type: 'mergeCompleted';
  data: {
    mergeOperation: MergeOperation;
  };
}

export interface BackupCompletedEvent extends VersioningEvent {
  type: 'backupCompleted';
  data: {
    backupJob: BackupJob;
  };
}

// Utility Types
export type VersioningEventType = 
  | 'snapshotCreated'
  | 'changesDetected'
  | 'versionRolledBack'
  | 'branchCreated'
  | 'mergeCompleted'
  | 'backupCompleted'
  | 'impactAnalyzed';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ChangeType = 'CREATE' | 'UPDATE' | 'DELETE' | 'MERGE';
export type BackupType = 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL';
export type BranchStatus = 'active' | 'merged' | 'archived' | 'development';
export type MergeStatus = 'pending' | 'resolving' | 'completed' | 'failed';
export type BackupStatus = 'pending' | 'running' | 'completed' | 'failed';

// Configuration Types
export interface DataVersioningConfig {
  storage: StorageConfig;
  backup: BackupConfig;
  monitoring: MonitoringConfig;
  features: {
    autoSnapshot: boolean;
    changeDetection: boolean;
    rollbackEnabled: boolean;
    branchingEnabled: boolean;
    backupEnabled: boolean;
    impactAnalysis: boolean;
  };
}

// Export all types for external use
export * from './index';