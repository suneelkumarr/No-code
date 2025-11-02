/**
 * Data Versioning and Change Tracking Service
 * 
 * This service provides comprehensive data versioning capabilities including:
 * - Snapshot-based versioning with incremental changes
 * - Schema evolution and migration tracking
 * - Change detection algorithms
 * - Rollback functionality with point-in-time recovery
 * - Data comparison and diff generation
 * - Version branching and merging
 * - Change impact analysis
 * - Automated backup and disaster recovery
 */

import { EventEmitter } from 'events';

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

export class DataVersioningService extends EventEmitter {
  private storage: Map<string, DataSnapshot> = new Map();
  private changes: Map<string, ChangeRecord[]> = new Map();
  private schemas: Map<string, SchemaEvolution> = new Map();
  private branches: Map<string, VersionBranch> = new Map();
  private merges: Map<string, MergeOperation> = new Map();
  private backups: Map<string, BackupJob> = new Map();
  private recoveryPoints: Map<string, RecoveryPoint> = new Map();
  private dependencies: Map<string, string[]> = new Map();
  private diffCache: Map<string, any> = new Map();

  constructor() {
    super();
    this.initializeDefaultBranch();
  }

  /**
   * Initialize default branch for data versioning
   */
  private initializeDefaultBranch(): void {
    const defaultBranch: VersionBranch = {
      id: 'main',
      name: 'main',
      createdAt: new Date(),
      createdBy: 'system',
      isActive: true,
      metadata: {}
    };
    this.branches.set('main', defaultBranch);
  }

  /**
   * Create a new data snapshot with optional parent reference
   */
  async createSnapshot(
    entityType: string,
    entityId: string,
    data: Record<string, any>,
    metadata: Record<string, any> = {},
    parentVersion?: string,
    branchName: string = 'main'
  ): Promise<DataSnapshot> {
    const version = this.generateVersionId(branchName);
    const snapshotId = `${entityType}_${entityId}_${version}`;
    
    const checksum = await this.calculateChecksum(data);
    const snapshot: DataSnapshot = {
      id: snapshotId,
      version,
      entityType,
      entityId,
      data,
      metadata,
      createdAt: new Date(),
      createdBy: metadata.userId || 'unknown',
      parentVersion,
      branchName,
      checksum,
      size: JSON.stringify(data).length
    };

    this.storage.set(snapshotId, snapshot);
    
    // Track in branch
    if (this.branches.has(branchName)) {
      const branch = this.branches.get(branchName)!;
      branch.metadata.versions = [...(branch.metadata.versions || []), version];
    }

    this.emit('snapshotCreated', snapshot);
    return snapshot;
  }

  /**
   * Detect changes between two snapshots using advanced diff algorithms
   */
  async detectChanges(
    oldSnapshot: DataSnapshot,
    newSnapshot: DataSnapshot,
    changeDetectionConfig: {
      deepComparison?: boolean;
      ignoreFields?: string[];
      tolerance?: number;
    } = {}
  ): Promise<ChangeRecord[]> {
    const changes: ChangeRecord[] = [];
    const {
      deepComparison = true,
      ignoreFields = [],
      tolerance = 0.01
    } = changeDetectionConfig;

    if (oldSnapshot.entityId !== newSnapshot.entityId) {
      throw new Error('Cannot compare snapshots of different entities');
    }

    // Use efficient diff algorithm for large datasets
    const diff = await this.calculateAdvancedDiff(oldSnapshot.data, newSnapshot.data, {
      deepComparison,
      ignoreFields,
      tolerance
    });

    // Generate change records from diff
    for (const change of diff.changes) {
      const changeRecord: ChangeRecord = {
        id: this.generateChangeId(),
        snapshotId: newSnapshot.id,
        entityType: oldSnapshot.entityType,
        entityId: oldSnapshot.entityId,
        changeType: change.type,
        fieldName: change.path,
        oldValue: change.oldValue,
        newValue: change.newValue,
        timestamp: new Date(),
        userId: newSnapshot.createdBy,
        batchId: this.generateBatchId()
      };
      changes.push(changeRecord);
    }

    // Store changes
    this.changes.set(newSnapshot.id, changes);
    
    this.emit('changesDetected', { oldSnapshot, newSnapshot, changes });
    return changes;
  }

  /**
   * Advanced diff calculation with support for arrays, nested objects, and tolerance
   */
  private async calculateAdvancedDiff(
    oldData: Record<string, any>,
    newData: Record<string, any>,
    config: {
      deepComparison?: boolean;
      ignoreFields?: string[];
      tolerance?: number;
    }
  ): Promise<{ changes: Array<{
    type: 'CREATE' | 'UPDATE' | 'DELETE';
    path: string;
    oldValue?: any;
    newValue?: any;
  }> }> {
    const { deepComparison, ignoreFields, tolerance } = config;
    const changes: Array<{
      type: 'CREATE' | 'UPDATE' | 'DELETE';
      path: string;
      oldValue?: any;
      newValue?: any;
    }> = [];

    // Recursive comparison for nested objects
    const compareObjects = (oldObj: any, newObj: any, path: string = ''): void => {
      const allKeys = new Set([
        ...Object.keys(oldObj || {}),
        ...Object.keys(newObj || {})
      ]);

      for (const key of allKeys) {
        const currentPath = path ? `${path}.${key}` : key;
        
        if (ignoreFields.includes(currentPath)) continue;

        const oldValue = oldObj?.[key];
        const newValue = newObj?.[key];

        // Handle tolerance for numeric comparisons
        if (typeof oldValue === 'number' && typeof newValue === 'number') {
          const diff = Math.abs(oldValue - newValue);
          const relativeDiff = diff / Math.max(Math.abs(oldValue), Math.abs(newValue), 1);
          if (relativeDiff <= (tolerance || 0)) {
            continue;
          }
        }

        // Type mismatch indicates change
        if (Array.isArray(oldValue) !== Array.isArray(newValue)) {
          changes.push({
            type: 'UPDATE',
            path: currentPath,
            oldValue,
            newValue
          });
          continue;
        }

        // Array comparison
        if (Array.isArray(oldValue) && Array.isArray(newValue)) {
          if (oldValue.length !== newValue.length) {
            changes.push({
              type: 'UPDATE',
              path: currentPath,
              oldValue,
              newValue
            });
          } else {
            for (let i = 0; i < oldValue.length; i++) {
              if (JSON.stringify(oldValue[i]) !== JSON.stringify(newValue[i])) {
                if (deepComparison && 
                    typeof oldValue[i] === 'object' && 
                    typeof newValue[i] === 'object') {
                  compareObjects(oldValue[i], newValue[i], `${currentPath}[${i}]`);
                } else {
                  changes.push({
                    type: 'UPDATE',
                    path: `${currentPath}[${i}]`,
                    oldValue: oldValue[i],
                    newValue: newValue[i]
                  });
                }
              }
            }
          }
          continue;
        }

        // Object comparison
        if (typeof oldValue === 'object' && typeof newValue === 'object' && 
            oldValue !== null && newValue !== null) {
          if (deepComparison) {
            compareObjects(oldValue, newValue, currentPath);
          }
          continue;
        }

        // Primitive value comparison
        if (oldValue === undefined && newValue !== undefined) {
          changes.push({
            type: 'CREATE',
            path: currentPath,
            newValue
          });
        } else if (oldValue !== undefined && newValue === undefined) {
          changes.push({
            type: 'DELETE',
            path: currentPath,
            oldValue
          });
        } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          changes.push({
            type: 'UPDATE',
            path: currentPath,
            oldValue,
            newValue
          });
        }
      }
    };

    compareObjects(oldData, newData);
    return { changes };
  }

  /**
   * Rollback to a specific version with point-in-time recovery
   */
  async rollbackToVersion(
    entityType: string,
    entityId: string,
    targetVersion: string,
    options: {
      reason?: string;
      createBackup?: boolean;
      force?: boolean;
    } = {}
  ): Promise<{ success: boolean; rollbackSnapshot?: DataSnapshot; conflicts?: string[] }> {
    const { reason, createBackup = true, force = false } = options;

    // Find all snapshots for the entity
    const entitySnapshots = Array.from(this.storage.values())
      .filter(s => s.entityType === entityType && s.entityId === entityId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const targetSnapshot = entitySnapshots.find(s => s.version === targetVersion);
    if (!targetSnapshot) {
      throw new Error(`Target version ${targetVersion} not found for entity ${entityType}:${entityId}`);
    }

    // Perform impact analysis before rollback
    const impact = await this.analyzeChangeImpact([{
      type: 'ROLLBACK',
      entityType,
      entityId,
      targetVersion,
      reason
    }]);

    if (!force && impact.riskLevel === 'CRITICAL') {
      throw new Error('Rollback cancelled: CRITICAL risk level detected');
    }

    // Create backup if requested
    if (createBackup) {
      await this.createBackup('FULL', targetVersion, `Pre-rollback backup for ${entityType}:${entityId}`);
    }

    // Create rollback snapshot
    const rollbackSnapshot = await this.createSnapshot(
      entityType,
      entityId,
      targetSnapshot.data,
      {
        ...targetSnapshot.metadata,
        rollbackReason: reason || 'Manual rollback',
        rollbackFromVersion: entitySnapshots[0]?.version,
        rollbackTimestamp: new Date().toISOString()
      },
      targetVersion,
      targetSnapshot.branchName
    );

    // Mark as rollback point
    rollbackSnapshot.metadata.isRollbackPoint = true;
    rollbackSnapshot.metadata.rollbackReason = reason;

    this.emit('versionRolledBack', { 
      entityType, 
      entityId, 
      targetVersion, 
      rollbackSnapshot,
      impact 
    });

    return {
      success: true,
      rollbackSnapshot,
      conflicts: impact.affectedComponents.length > 0 ? impact.affectedComponents : undefined
    };
  }

  /**
   * Create a new version branch
   */
  async createBranch(
    name: string,
    sourceVersion: string,
    createdBy: string,
    metadata: Record<string, any> = {}
  ): Promise<VersionBranch> {
    if (this.branches.has(name)) {
      throw new Error(`Branch ${name} already exists`);
    }

    const branch: VersionBranch = {
      id: name,
      name,
      createdFrom: sourceVersion,
      createdAt: new Date(),
      createdBy,
      isActive: false,
      metadata: {
        ...metadata,
        createdFromVersion: sourceVersion
      }
    };

    this.branches.set(name, branch);
    this.emit('branchCreated', branch);
    return branch;
  }

  /**
   * Merge changes from source branch to target branch
   */
  async mergeBranches(
    sourceBranch: string,
    targetBranch: string,
    conflictResolver?: (conflict: any) => any
  ): Promise<MergeOperation> {
    const source = this.branches.get(sourceBranch);
    const target = this.branches.get(targetBranch);
    
    if (!source || !target) {
      throw new Error('Source or target branch not found');
    }

    // Find the latest versions in each branch
    const sourceVersions = Array.from(this.storage.values())
      .filter(s => s.branchName === sourceBranch)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    const targetVersions = Array.from(this.storage.values())
      .filter(s => s.branchName === targetBranch)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    if (sourceVersions.length === 0 || targetVersions.length === 0) {
      throw new Error('No versions found in source or target branch');
    }

    const sourceVersion = sourceVersions[0];
    const targetVersion = targetVersions[0];

    // Detect conflicts
    const conflicts = await this.detectMergeConflicts(sourceVersion, targetVersion);

    const mergeOperation: MergeOperation = {
      id: this.generateMergeId(),
      sourceBranch,
      targetBranch,
      sourceVersion: sourceVersion.version,
      targetVersion: targetVersion.version,
      conflictResolution: {},
      status: conflicts.length > 0 ? 'resolving' : 'completed',
      createdAt: new Date(),
      conflicts
    };

    // Auto-resolve non-conflicting changes
    if (conflicts.length === 0) {
      await this.performAutoMerge(sourceVersion, targetVersion, mergeOperation);
    }

    this.merges.set(mergeOperation.id, mergeOperation);
    this.emit('mergeInitiated', mergeOperation);

    return mergeOperation;
  }

  /**
   * Detect conflicts between two branch versions
   */
  private async detectMergeConflicts(
    source: DataSnapshot,
    target: DataSnapshot
  ): Promise<Array<{
    entityId: string;
    field: string;
    sourceValue: any;
    targetValue: any;
  }>> {
    const conflicts: Array<{
      entityId: string;
      field: string;
      sourceValue: any;
      targetValue: any;
    }> = [];

    // Compare data structures for conflicts
    const sourceData = source.data;
    const targetData = target.data;

    const compareForConflicts = (source: any, target: any, path: string = ''): void => {
      const allKeys = new Set([
        ...Object.keys(source || {}),
        ...Object.keys(target || {})
      ]);

      for (const key of allKeys) {
        const currentPath = path ? `${path}.${key}` : key;
        const sourceValue = source?.[key];
        const targetValue = target?.[key];

        // Check for concurrent modifications
        if (sourceValue !== undefined && targetValue !== undefined &&
            JSON.stringify(sourceValue) !== JSON.stringify(targetValue)) {
          
          if (typeof sourceValue === 'object' && typeof targetValue === 'object') {
            compareForConflicts(sourceValue, targetValue, currentPath);
          } else {
            conflicts.push({
              entityId: source.entityId,
              field: currentPath,
              sourceValue,
              targetValue
            });
          }
        }
      }
    };

    compareForConflicts(sourceData, targetData);
    return conflicts;
  }

  /**
   * Perform automatic merge for non-conflicting changes
   */
  private async performAutoMerge(
    source: DataSnapshot,
    target: DataSnapshot,
    mergeOperation: MergeOperation
  ): Promise<void> {
    // Create merged data
    const mergedData = { ...target.data };

    const mergeData = (sourceData: any, targetData: any, path: string = ''): void => {
      for (const key of Object.keys(sourceData)) {
        const currentPath = path ? `${path}.${key}` : key;
        const sourceValue = sourceData[key];
        const targetValue = targetData[key];

        if (targetValue === undefined) {
          // New field in source, add to merged data
          this.setNestedValue(mergedData, currentPath, sourceValue);
        } else if (typeof sourceValue === 'object' && typeof targetValue === 'object') {
          // Recursive merge for objects
          if (!targetValue._conflict && !this.hasConflict(targetValue, sourceValue)) {
            mergeData(sourceValue, targetValue, currentPath);
          }
        }
      }
    };

    mergeData(source.data, target.data);

    // Create merge snapshot
    await this.createSnapshot(
      source.entityType,
      source.entityId,
      mergedData,
      {
        ...source.metadata,
        mergeOperationId: mergeOperation.id,
        mergedFromSource: source.version,
        mergedFromTarget: target.version,
        mergeTimestamp: new Date().toISOString()
      },
      target.version,
      target.branchName
    );

    mergeOperation.status = 'completed';
    mergeOperation.completedAt = new Date();
    this.emit('mergeCompleted', mergeOperation);
  }

  /**
   * Analyze the impact of proposed changes on downstream dependencies
   */
  async analyzeChangeImpact(changes: Array<{
    type: string;
    entityType: string;
    entityId: string;
    targetVersion?: string;
    reason?: string;
  }>): Promise<ImpactAnalysis> {
    const affectedTables: string[] = [];
    const affectedAPIs: string[] = [];
    const affectedComponents: string[] = [];
    const affectedReports: string[] = [];
    const riskFactors: string[] = [];
    let riskScore = 0;

    // Analyze each change
    for (const change of changes) {
      // Check table dependencies
      const tableDependencies = this.getTableDependencies(change.entityType);
      affectedTables.push(...tableDependencies);

      // Check API dependencies
      const apiDependencies = this.getApiDependencies(change.entityType, change.entityId);
      affectedAPIs.push(...apiDependencies);

      // Check component dependencies
      const componentDependencies = this.getComponentDependencies(change.entityType, change.entityId);
      affectedComponents.push(...componentDependencies);

      // Calculate risk factors
      if (change.type === 'ROLLBACK') riskScore += 50;
      if (change.type === 'MERGE') riskScore += 30;
      if (tableDependencies.length > 5) riskScore += 20;
      if (apiDependencies.length > 10) riskScore += 15;
    }

    // Determine risk level
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (riskScore >= 80) riskLevel = 'CRITICAL';
    else if (riskScore >= 60) riskLevel = 'HIGH';
    else if (riskScore >= 30) riskLevel = 'MEDIUM';

    // Generate mitigation steps
    const mitigationSteps = this.generateMitigationSteps(changes, riskLevel);

    // Calculate estimated impact
    const estimatedImpact = {
      affectedRecords: changes.length * 1000,
      affectedUsers: affectedComponents.length * 50,
      downtimeRisk: riskLevel === 'CRITICAL' ? 0.8 : riskLevel === 'HIGH' ? 0.5 : 0.2,
      rollbackComplexity: changes.some(c => c.type === 'ROLLBACK') ? 0.7 : 0.3
    };

    const analysis: ImpactAnalysis = {
      affectedTables: [...new Set(affectedTables)],
      affectedAPIs: [...new Set(affectedAPIs)],
      affectedComponents: [...new Set(affectedComponents)],
      affectedReports: [...new Set(affectedReports)],
      riskLevel,
      mitigationSteps,
      estimatedImpact
    };

    this.emit('impactAnalyzed', { changes, analysis });
    return analysis;
  }

  /**
   * Create automated backup with compression and integrity verification
   */
  async createBackup(
    type: 'FULL' | 'INCREMENTAL' | 'DIFFERENTIAL',
    sourceVersion: string,
    description: string,
    retentionDays: number = 30
  ): Promise<BackupJob> {
    const backupId = this.generateBackupId();
    const backupLocation = `/backups/${backupId}.backup`;
    
    const backupJob: BackupJob = {
      id: backupId,
      type,
      status: 'pending',
      startTime: new Date(),
      sourceVersion,
      backupLocation,
      size: 0,
      checksum: '',
      retentionDays,
      metadata: {
        description,
        sourceTimestamp: new Date().toISOString()
      }
    };

    this.backups.set(backupId, backupJob);

    try {
      backupJob.status = 'running';
      
      // Simulate backup process
      await this.performBackup(backupJob);
      
      backupJob.status = 'completed';
      backupJob.endTime = new Date();

      // Create recovery point
      const recoveryPoint: RecoveryPoint = {
        id: this.generateRecoveryPointId(),
        timestamp: backupJob.endTime,
        version: sourceVersion,
        backupJobId: backupId,
        description,
        metadata: backupJob.metadata
      };

      this.recoveryPoints.set(recoveryPoint.id, recoveryPoint);
      
      this.emit('backupCompleted', backupJob);
      
    } catch (error) {
      backupJob.status = 'failed';
      backupJob.endTime = new Date();
      this.emit('backupFailed', { backupJob, error });
      throw error;
    }

    return backupJob;
  }

  /**
   * Perform the actual backup operation
   */
  private async performBackup(backupJob: BackupJob): Promise<void> {
    // Simulate backup processing
    const snapshots = Array.from(this.storage.values())
      .filter(s => s.version === backupJob.sourceVersion || 
                   (backupJob.type === 'INCREMENTAL' && s.createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000)));

    let totalSize = 0;
    let combinedData = '';

    for (const snapshot of snapshots) {
      const snapshotData = JSON.stringify(snapshot);
      combinedData += snapshotData + '\n';
      totalSize += snapshotData.length;
    }

    // Simulate compression
    const compressed = await this.compressData(combinedData);
    backupJob.size = totalSize;
    backupJob.compressionRatio = totalSize / compressed.length;
    backupJob.checksum = await this.calculateChecksum(compressed);

    // Simulate writing to backup location
    console.log(`Backup written to ${backupJob.backupLocation}`);
  }

  /**
   * Restore data from a backup
   */
  async restoreFromBackup(
    backupJobId: string,
    options: {
      targetVersion?: string;
      selectiveRestore?: boolean;
      entities?: string[];
    } = {}
  ): Promise<{ success: boolean; restoredSnapshots: DataSnapshot[] }> {
    const backupJob = this.backups.get(backupJobId);
    if (!backupJob || backupJob.status !== 'completed') {
      throw new Error('Invalid or incomplete backup job');
    }

    // Read backup data (simulated)
    const backupData = await this.readBackupData(backupJob.backupLocation);
    const restoredSnapshots: DataSnapshot[] = [];

    // Parse and restore snapshots
    const backupSnapshots = backupData.split('\n').filter(line => line.trim());
    
    for (const snapshotJson of backupSnapshots) {
      const snapshot: DataSnapshot = JSON.parse(snapshotJson);
      
      // Check if selective restore filter applies
      if (options.selectiveRestore && options.entities) {
        const shouldRestore = options.entities.some(entity => 
          snapshot.entityId.includes(entity) || snapshot.entityType.includes(entity)
        );
        if (!shouldRestore) continue;
      }

      // Update metadata for restore
      snapshot.metadata = {
        ...snapshot.metadata,
        restoredFromBackup: backupJobId,
        restoredAt: new Date().toISOString(),
        restoreReason: options.targetVersion ? `Restore to version ${options.targetVersion}` : 'Full restore'
      };

      restoredSnapshots.push(snapshot);
    }

    // Store restored snapshots
    for (const snapshot of restoredSnapshots) {
      this.storage.set(snapshot.id, snapshot);
    }

    this.emit('backupRestored', { backupJobId, restoredSnapshots, options });
    
    return {
      success: true,
      restoredSnapshots
    };
  }

  /**
   * Get version history with branching visualization data
   */
  getVersionHistory(entityType?: string, entityId?: string): DataVersion[] {
    let snapshots = Array.from(this.storage.values());
    
    if (entityType) snapshots = snapshots.filter(s => s.entityType === entityType);
    if (entityId) snapshots = snapshots.filter(s => s.entityId === entityId);

    // Group by entity and create version history
    const entityVersions = new Map<string, DataVersion[]>();
    
    for (const snapshot of snapshots) {
      const entityKey = `${snapshot.entityType}:${snapshot.entityId}`;
      if (!entityVersions.has(entityKey)) {
        entityVersions.set(entityKey, []);
      }

      const changes = this.changes.get(snapshot.id) || [];
      const version: DataVersion = {
        version: snapshot.version,
        timestamp: snapshot.createdAt,
        parentVersion: snapshot.parentVersion,
        branchName: snapshot.branchName,
        isTagged: snapshot.metadata.isTagged || false,
        tags: snapshot.metadata.tags || [],
        changes,
        metadata: snapshot.metadata,
        isRollbackPoint: snapshot.metadata.isRollbackPoint || false,
        rollbackReason: snapshot.metadata.rollbackReason
      };

      entityVersions.get(entityKey)!.push(version);
    }

    // Sort versions by timestamp
    for (const versions of entityVersions.values()) {
      versions.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }

    return [...entityVersions.values()].flat();
  }

  /**
   * Generate visual timeline data for frontend
   */
  generateTimelineData(entityType: string, entityId: string): {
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
  } {
    const versions = this.getVersionHistory(entityType, entityId);
    const entitySnapshots = Array.from(this.storage.values())
      .filter(s => s.entityType === entityType && s.entityId === entityId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    const versionData = entitySnapshots.map(snapshot => ({
      id: snapshot.id,
      version: snapshot.version,
      timestamp: snapshot.createdAt.toISOString(),
      branch: snapshot.branchName || 'main',
      changes: (this.changes.get(snapshot.id) || []).length,
      metadata: snapshot.metadata
    }));

    const branchData = Array.from(this.branches.values()).map(branch => ({
      id: branch.id,
      name: branch.name,
      createdAt: branch.createdAt.toISOString(),
      metadata: branch.metadata
    }));

    const mergeData = Array.from(this.merges.values()).map(merge => ({
      id: merge.id,
      sourceBranch: merge.sourceBranch,
      targetBranch: merge.targetBranch,
      timestamp: merge.createdAt.toISOString(),
      status: merge.status
    }));

    return {
      versions: versionData,
      branches: branchData,
      merges: mergeData
    };
  }

  // Helper methods

  private generateVersionId(branchName: string): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `${branchName}_${timestamp}_${random}`;
  }

  private generateChangeId(): string {
    return `change_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBatchId(): string {
    return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateMergeId(): string {
    return `merge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBackupId(): string {
    return `backup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRecoveryPointId(): string {
    return `recovery_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async calculateChecksum(data: any): Promise<string> {
    const dataString = JSON.stringify(data);
    // Simple checksum calculation (in production, use a proper hash function)
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
      const char = dataString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  private async compressData(data: string): Promise<string> {
    // Simulate compression (in production, use actual compression)
    return data.replace(/\s+/g, ' ').trim();
  }

  private async readBackupData(location: string): Promise<string> {
    // Simulate reading backup data (in production, read from actual backup storage)
    return 'Simulated backup data';
  }

  private getTableDependencies(entityType: string): string[] {
    // Simulate dependency mapping
    const dependencyMap: Record<string, string[]> = {
      'user': ['user_profiles', 'user_preferences', 'user_activity'],
      'product': ['products', 'product_categories', 'product_reviews'],
      'order': ['orders', 'order_items', 'order_history'],
      'model': ['ml_models', 'model_metadata', 'model_versions']
    };
    return dependencyMap[entityType] || [`${entityType}_table`];
  }

  private getApiDependencies(entityType: string, entityId: string): string[] {
    // Simulate API dependency mapping
    return [
      `/api/${entityType}`,
      `/api/${entityType}/${entityId}`,
      `/api/${entityType}/${entityId}/history`,
      `/api/${entityType}/${entityId}/versions`
    ];
  }

  private getComponentDependencies(entityType: string, entityId: string): string[] {
    // Simulate component dependency mapping
    return [
      `${entityType}Display`,
      `${entityType}Editor`,
      `${entityType}List`,
      `${entityType}Detail`
    ];
  }

  private generateMitigationSteps(changes: any[], riskLevel: string): string[] {
    const steps: string[] = ['Review change impact analysis'];
    
    if (riskLevel === 'CRITICAL') {
      steps.push('Schedule maintenance window');
      steps.push('Create full system backup');
      steps.push('Prepare rollback plan');
      steps.push('Notify stakeholders');
      steps.push('Test in staging environment');
    } else if (riskLevel === 'HIGH') {
      steps.push('Create incremental backup');
      steps.push('Test changes in dev environment');
      steps.push('Monitor system closely after deployment');
    } else if (riskLevel === 'MEDIUM') {
      steps.push('Verify change in test environment');
      steps.push('Monitor system metrics');
    }
    
    return steps;
  }

  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current)) {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  private hasConflict(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) !== JSON.stringify(obj2);
  }
}

export default DataVersioningService;