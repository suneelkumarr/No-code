import { Pool, Client } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import winston from 'winston';
import * as AWS from 'aws-sdk';

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();
const ecr = new AWS.ECR();

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/version-control.log' }),
    new winston.transports.Console()
  ]
});

export interface Project {
  id?: string;
  name: string;
  description?: string;
  ownerId: string;
  teamId: string;
  repositoryPath: string;
  defaultBranchId?: string;
  status: 'active' | 'archived' | 'deleted';
  settings?: any;
  metadata?: any;
}

export interface Branch {
  id?: string;
  projectId: string;
  name: string;
  description?: string;
  isDefault: boolean;
  isProtected: boolean;
  baseBranchId?: string;
  headCommitId?: string;
  createdBy: string;
  lastMergedCommitId?: string;
  mergeConflicts?: any[];
  settings?: any;
  metadata?: any;
}

export interface Commit {
  id?: string;
  projectId: string;
  branchId: string;
  parentCommitId?: string;
  mergeParentCommitId?: string;
  authorId: string;
  authorName: string;
  authorEmail: string;
  message: string;
  hash: string;
  treeHash: string;
  diffSummary?: any;
  fileChanges?: any[];
  parentCommits?: string[];
  mergeType?: 'merge' | 'squash' | 'rebase' | 'cherry-pick';
  isMergeCommit: boolean;
  backupUri?: string;
  rollbackPoint: boolean;
  metadata?: any;
}

export interface MergeOperation {
  id?: string;
  projectId: string;
  sourceBranchId: string;
  targetBranchId: string;
  sourceCommitId?: string;
  targetCommitId?: string;
  mergeCommitId?: string;
  createdBy: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'conflicted';
  conflictCount: number;
  resolvedConflicts: number;
  mergeStrategy: 'auto' | 'manual' | 'ours' | 'theirs';
  conflictFiles?: string[];
  mergeData?: any;
  metadata?: any;
}

export interface ConflictResolution {
  id?: string;
  mergeOperationId: string;
  filePath: string;
  conflictType: 'content' | 'tree' | 'merge_base';
  conflictData: any;
  resolutionStrategy: 'auto' | 'manual' | 'ours' | 'theirs' | 'merge';
  resolvedContent?: string;
  resolutionMetadata?: any;
  resolvedBy: string;
  isAutomated: boolean;
  confidenceScore?: number;
  metadata?: any;
}

export interface ProjectTemplate {
  id?: string;
  name: string;
  description: string;
  category: string;
  version: string;
  templateData: any;
  fileStructure?: any[];
  dependencies?: any[];
  configuration?: any;
  previewImages?: string[];
  createdBy: string;
  isPublic: boolean;
  isFeatured: boolean;
  downloadCount: number;
  rating: number;
  metadata?: any;
}

export interface BackupOperation {
  id?: string;
  projectId: string;
  backupType: 'manual' | 'scheduled' | 'automatic' | 'pre_merge';
  backupUri: string;
  backupSizeBytes?: number;
  compressionType?: string;
  encryptionEnabled: boolean;
  checksum?: string;
  status: 'in_progress' | 'completed' | 'failed';
  retentionPeriod?: number;
  restorePointType?: 'full' | 'incremental' | 'differential';
  backupMetadata?: any;
  createdBy: string;
  scheduledAt?: Date;
  startedAt: Date;
  completedAt?: Date;
  expiresAt?: Date;
  metadata?: any;
}

export class VersionControlService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'version_control',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password'
    });
  }

  // Project Management
  async createProject(project: Project): Promise<string> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO projects (name, description, owner_id, team_id, repository_path, status, settings, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [project.name, project.description, project.ownerId, project.teamId, 
         project.repositoryPath, project.status, JSON.stringify(project.settings || {}), 
         JSON.stringify(project.metadata || {})]
      );

      const projectId = result.rows[0].id;
      
      // Create default main branch
      await this.createBranch({
        projectId,
        name: 'main',
        description: 'Default main branch',
        isDefault: true,
        isProtected: false,
        createdBy: project.ownerId,
        settings: {},
        metadata: {}
      });

      // Update project's default branch
      await client.query(
        'UPDATE projects SET default_branch_id = $1 WHERE id = $2',
        [projectId, projectId]
      );

      logger.info(`Created project: ${projectId}`);
      return projectId;
    } finally {
      client.release();
    }
  }

  async getProject(projectId: string): Promise<any> {
    const result = await this.pool.query(
      'SELECT * FROM projects WHERE id = $1',
      [projectId]
    );
    return result.rows[0];
  }

  async updateProject(projectId: string, updates: Partial<Project>): Promise<void> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key as keyof Project] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updates[key as keyof Project]);
        paramCount++;
      }
    });

    if (fields.length === 0) return;

    values.push(projectId);
    await this.pool.query(
      `UPDATE projects SET ${fields.join(', ')}, updated_at = NOW() WHERE id = $${paramCount}`,
      values
    );
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.pool.query('UPDATE projects SET status = $1 WHERE id = $2', ['deleted', projectId]);
  }

  // Branch Management
  async createBranch(branch: Branch): Promise<string> {
    const result = await this.pool.query(
      `INSERT INTO branches (project_id, name, description, is_default, is_protected, 
                              base_branch_id, created_by, settings, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [branch.projectId, branch.name, branch.description, branch.isDefault, 
       branch.isProtected, branch.baseBranchId, branch.createdBy, 
       JSON.stringify(branch.settings || {}), JSON.stringify(branch.metadata || {})]
    );

    logger.info(`Created branch: ${branch.name} for project ${branch.projectId}`);
    return result.rows[0].id;
  }

  async getBranches(projectId: string): Promise<any[]> {
    const result = await this.pool.query(
      `SELECT b.*, p.name as project_name, u.name as creator_name
       FROM branches b
       JOIN projects p ON b.project_id = p.id
       LEFT JOIN users u ON b.created_by = u.id
       WHERE b.project_id = $1
       ORDER BY b.is_default DESC, b.created_at DESC`,
      [projectId]
    );
    return result.rows;
  }

  async deleteBranch(branchId: string): Promise<void> {
    const branch = await this.pool.query('SELECT * FROM branches WHERE id = $1', [branchId]);
    if (branch.rows[0]?.is_protected) {
      throw new Error('Cannot delete protected branch');
    }
    
    await this.pool.query('DELETE FROM branches WHERE id = $1', [branchId]);
  }

  async mergeBranch(sourceBranchId: string, targetBranchId: string, authorId: string): Promise<string> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Get branch information
      const sourceBranch = await client.query('SELECT * FROM branches WHERE id = $1', [sourceBranchId]);
      const targetBranch = await client.query('SELECT * FROM branches WHERE id = $1', [targetBranchId]);

      if (sourceBranch.rows.length === 0 || targetBranch.rows.length === 0) {
        throw new Error('Invalid branch IDs');
      }

      const source = sourceBranch.rows[0];
      const target = targetBranch.rows[0];

      // Create merge operation record
      const mergeResult = await client.query(
        `INSERT INTO merge_operations (project_id, source_branch_id, target_branch_id, 
                                      source_commit_id, target_commit_id, created_by, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [source.project_id, sourceBranchId, targetBranchId, 
         source.head_commit_id, target.head_commit_id, authorId, 'in_progress']
      );

      const mergeOperationId = mergeResult.rows[0].id;

      // Perform the merge logic here (simplified)
      // In a real implementation, you would:
      // 1. Find common ancestor
      // 2. Generate diffs
      // 3. Apply changes
      // 4. Handle conflicts
      // 5. Create merge commit

      const mergeCommitId = await this.performMerge(client, source, target, mergeOperationId, authorId);

      await client.query('COMMIT');
      
      logger.info(`Merged branch ${sourceBranchId} into ${targetBranchId}`);
      return mergeCommitId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async performMerge(client: Client, source: any, target: any, mergeOperationId: string, authorId: string): Promise<string> {
    // Simplified merge implementation
    // Create merge commit
    const mergeCommitId = uuidv4();
    
    await client.query(
      `INSERT INTO commits (id, project_id, branch_id, parent_commit_id, merge_parent_commit_id, 
                           author_id, author_name, author_email, message, hash, tree_hash, 
                           is_merge_commit, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [mergeCommitId, target.project_id, target.id, 
       target.head_commit_id, source.head_commit_id, authorId,
       'System User', 'system@version-control.com', 
       `Merge ${source.name} into ${target.name}`, 
       crypto.createHash('sha256').update(mergeCommitId).digest('hex'),
       crypto.createHash('sha256').update(JSON.stringify({})).digest('hex'),
       true, JSON.stringify({ merge_operation_id: mergeOperationId })]
    );

    // Update branch head
    await client.query(
      'UPDATE branches SET head_commit_id = $1, last_merged_commit_id = $2 WHERE id = $3',
      [mergeCommitId, mergeCommitId, target.id]
    );

    // Update merge operation
    await client.query(
      'UPDATE merge_operations SET status = $1, merge_commit_id = $2 WHERE id = $3',
      ['completed', mergeCommitId, mergeOperationId]
    );

    return mergeCommitId;
  }

  // Commit Management
  async createCommit(commit: Commit): Promise<string> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Generate commit hash
      const timestamp = new Date();
      const hashInput = `${commit.projectId}${commit.branchId}${commit.parentCommitId || ''}${commit.authorName}${commit.authorEmail}${commit.message}${timestamp.toISOString()}`;
      const hash = crypto.createHash('sha256').update(hashInput).digest('hex');

      const result = await client.query(
        `INSERT INTO commits (project_id, branch_id, parent_commit_id, merge_parent_commit_id,
                             author_id, author_name, author_email, message, hash, tree_hash,
                             diff_summary, file_changes, parent_commits, merge_type, is_merge_commit,
                             metadata) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING id`,
        [commit.projectId, commit.branchId, commit.parentCommitId, commit.mergeParentCommitId,
         commit.authorId, commit.authorName, commit.authorEmail, commit.message, hash, 
         commit.treeHash, JSON.stringify(commit.diffSummary || {}), 
         JSON.stringify(commit.fileChanges || []), JSON.stringify(commit.parentCommits || []),
         commit.mergeType, commit.isMergeCommit, JSON.stringify(commit.metadata || {})]
      );

      const commitId = result.rows[0].id;

      // Update branch head
      await client.query(
        'UPDATE branches SET head_commit_id = $1 WHERE id = $2',
        [commitId, commit.branchId]
      );

      await client.query('COMMIT');
      
      logger.info(`Created commit ${commitId} on branch ${commit.branchId}`);
      return commitId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getCommitHistory(projectId: string, branchId?: string, limit = 50, offset = 0): Promise<any[]> {
    let query = `
      SELECT c.*, b.name as branch_name, u.name as author_name
      FROM commits c
      LEFT JOIN branches b ON c.branch_id = b.id
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.project_id = $1
    `;
    
    const params: any[] = [projectId];
    
    if (branchId) {
      query += ' AND c.branch_id = $2';
      params.push(branchId);
    }
    
    query += ' ORDER BY c.created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async rollbackToCommit(commitId: string, authorId: string): Promise<string> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Get the commit to rollback to
      const commitResult = await client.query('SELECT * FROM commits WHERE id = $1', [commitId]);
      if (commitResult.rows.length === 0) {
        throw new Error('Commit not found');
      }

      const targetCommit = commitResult.rows[0];

      // Create a new rollback commit
      const rollbackCommitId = uuidv4();
      
      await client.query(
        `INSERT INTO commits (id, project_id, branch_id, author_id, author_name, author_email,
                             message, hash, tree_hash, rollback_point, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [rollbackCommitId, targetCommit.project_id, targetCommit.branch_id, authorId,
         'System User', 'system@version-control.com',
         `Rollback to commit ${commitId}`, 
         crypto.createHash('sha256').update(rollbackCommitId).digest('hex'),
         targetCommit.tree_hash, true, JSON.stringify({ rollback_target: commitId })]
      );

      // Record the rollback operation in history
      await client.query(
        `INSERT INTO commit_history (commit_id, project_id, branch_id, operation_type, operation_data)
         VALUES ($1, $2, $3, $4, $5)`,
        [rollbackCommitId, targetCommit.project_id, targetCommit.branch_id, 'rollback', 
         JSON.stringify({ target_commit_id: commitId })]
      );

      // Update branch head
      await client.query(
        'UPDATE branches SET head_commit_id = $1 WHERE id = $2',
        [rollbackCommitId, targetCommit.branch_id]
      );

      await client.query('COMMIT');
      
      logger.info(`Rolled back to commit ${commitId}, created rollback commit ${rollbackCommitId}`);
      return rollbackCommitId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Conflict Detection and Resolution
  async detectConflicts(sourceBranchId: string, targetBranchId: string): Promise<any[]> {
    // Simplified conflict detection
    const sourceBranch = await this.pool.query('SELECT * FROM branches WHERE id = $1', [sourceBranchId]);
    const targetBranch = await this.pool.query('SELECT * FROM branches WHERE id = $1', [targetBranchId]);

    if (sourceBranch.rows.length === 0 || targetBranch.rows.length === 0) {
      throw new Error('Invalid branch IDs');
    }

    const source = sourceBranch.rows[0];
    const target = targetBranch.rows[0];

    // Get files from both branches
    const sourceFiles = await this.pool.query(
      'SELECT file_path, content_hash FROM project_files WHERE commit_id = $1',
      [source.head_commit_id]
    );

    const targetFiles = await this.pool.query(
      'SELECT file_path, content_hash FROM project_files WHERE commit_id = $1',
      [target.head_commit_id]
    );

    const conflicts = [];
    const sourceFileMap = new Map(sourceFiles.rows.map(f => [f.file_path, f]));
    const targetFileMap = new Map(targetFiles.rows.map(f => [f.file_path, f]));

    // Find conflicts
    for (const [filePath, sourceFile] of sourceFileMap) {
      if (targetFileMap.has(filePath)) {
        const targetFile = targetFileMap.get(filePath);
        if (sourceFile.content_hash !== targetFile.content_hash) {
          conflicts.push({
            filePath,
            conflictType: 'content',
            sourceHash: sourceFile.content_hash,
            targetHash: targetFile.content_hash
          });
        }
      }
    }

    return conflicts;
  }

  async resolveConflict(resolution: ConflictResolution): Promise<string> {
    const result = await this.pool.query(
      `INSERT INTO conflict_resolutions (merge_operation_id, file_path, conflict_type, conflict_data,
                                       resolution_strategy, resolved_content, resolved_by, 
                                       is_automated, confidence_score, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [resolution.mergeOperationId, resolution.filePath, resolution.conflictType,
       JSON.stringify(resolution.conflictData), resolution.resolutionStrategy,
       resolution.resolvedContent, resolution.resolvedBy, resolution.isAutomated,
       resolution.confidenceScore, JSON.stringify(resolution.metadata || {})]
    );

    logger.info(`Resolved conflict in file ${resolution.filePath}`);
    return result.rows[0].id;
  }

  // Operational Transformation for Collaborative Editing
  async applyOperationalTransform(
    projectId: string, 
    branchId: string, 
    filePath: string, 
    operation: any, 
    clientId: string
  ): Promise<string> {
    const transformId = uuidv4();
    
    await this.pool.query(
      `INSERT INTO operational_transforms (id, project_id, branch_id, file_path, operation_type,
                                         operation_data, client_id, transformation_sequence, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [transformId, projectId, branchId, filePath, operation.type,
       JSON.stringify(operation.data), clientId, operation.sequence, JSON.stringify(operation.metadata || {})]
    );

    // Apply the transformation logic here
    await this.applyTransformation(transformId);

    logger.info(`Applied operational transform ${transformId} for file ${filePath}`);
    return transformId;
  }

  private async applyTransformation(transformId: string): Promise<void> {
    // Simplified transformation application
    await this.pool.query(
      'UPDATE operational_transforms SET applied = $1 WHERE id = $2',
      [true, transformId]
    );
  }

  // Project Templates
  async createTemplate(template: ProjectTemplate): Promise<string> {
    const result = await this.pool.query(
      `INSERT INTO project_templates (name, description, category, version, template_data,
                                    file_structure, dependencies, configuration, preview_images,
                                    created_by, is_public, is_featured, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
      [template.name, template.description, template.category, template.version,
       JSON.stringify(template.templateData), JSON.stringify(template.fileStructure || []),
       JSON.stringify(template.dependencies || []), JSON.stringify(template.configuration || {}),
       JSON.stringify(template.previewImages || []), template.createdBy,
       template.isPublic, template.isFeatured, JSON.stringify(template.metadata || {})]
    );

    logger.info(`Created template: ${template.name} v${template.version}`);
    return result.rows[0].id;
  }

  async getTemplates(category?: string, isPublic = true): Promise<any[]> {
    let query = 'SELECT * FROM project_templates WHERE is_public = $1';
    const params: any[] = [isPublic];

    if (category) {
      query += ' AND category = $2';
      params.push(category);
    }

    query += ' ORDER BY is_featured DESC, rating DESC, created_at DESC';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async instantiateTemplate(templateId: string, projectName: string, authorId: string): Promise<string> {
    const templateResult = await this.pool.query('SELECT * FROM project_templates WHERE id = $1', [templateId]);
    if (templateResult.rows.length === 0) {
      throw new Error('Template not found');
    }

    const template = templateResult.rows[0];

    // Create project from template
    const projectId = await this.createProject({
      name: projectName,
      description: `Project created from template: ${template.name}`,
      ownerId: authorId,
      teamId: template.created_by, // You might want to get user's default team
      repositoryPath: `/projects/${projectName}`,
      status: 'active',
      settings: template.configuration,
      metadata: { template_id: templateId, template_version: template.version }
    });

    // Instantiate template files and structure
    await this.instantiateTemplateFiles(templateId, projectId, template.file_structure);

    logger.info(`Instantiated template ${templateId} as project ${projectId}`);
    return projectId;
  }

  private async instantiateTemplateFiles(templateId: string, projectId: string, fileStructure: any[]): Promise<void> {
    // Simplified file instantiation
    // In a real implementation, you would:
    // 1. Create files based on template structure
    // 2. Populate file content
    // 3. Create initial commit
    // 4. Handle template variables and placeholders

    // For now, just create a basic structure
    const branchResult = await this.pool.query('SELECT id FROM branches WHERE project_id = $1 AND is_default = true', [projectId]);
    const branchId = branchResult.rows[0].id;

    // Create initial commit
    await this.createCommit({
      projectId,
      branchId,
      authorId: projectId, // Using project ID as author for now
      authorName: 'Template System',
      authorEmail: 'template@version-control.com',
      message: `Initial commit from template ${templateId}`,
      treeHash: crypto.createHash('sha256').update(JSON.stringify(fileStructure)).digest('hex'),
      isMergeCommit: false,
      rollbackPoint: false
    });
  }

  // Backup and Disaster Recovery
  async createBackup(backup: BackupOperation): Promise<string> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Create backup record
      const result = await client.query(
        `INSERT INTO backup_operations (project_id, backup_type, backup_uri, backup_size_bytes,
                                       compression_type, encryption_enabled, status, retention_period,
                                       restore_point_type, backup_metadata, created_by, scheduled_at, started_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
        [backup.projectId, backup.backupType, backup.backupUri, backup.backupSizeBytes,
         backup.compressionType, backup.encryptionEnabled, backup.status, backup.retentionPeriod,
         backup.restorePointType, JSON.stringify(backup.backupMetadata || {}), backup.createdBy,
         backup.scheduledAt, backup.startedAt]
      );

      const backupId = result.rows[0].id;

      // Perform actual backup operation
      await this.performBackup(backupId, backup.projectId, backup.backupUri);

      await client.query('COMMIT');
      
      logger.info(`Created backup ${backupId} for project ${backup.projectId}`);
      return backupId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async performBackup(backupId: string, projectId: string, backupUri: string): Promise<void> {
    try {
      // Get project data
      const projectData = await this.getProject(projectId);
      
      // Create backup data structure
      const backupData = {
        project: projectData,
        branches: await this.getBranches(projectId),
        commits: await this.getCommitHistory(projectId),
        timestamp: new Date().toISOString()
      };

      // Upload to storage (simplified - could be S3, local file, etc.)
      if (backupUri.startsWith('s3://')) {
        const bucketName = backupUri.replace('s3://', '').split('/')[0];
        const key = backupUri.replace(`s3://${bucketName}/`, '');
        
        await s3.upload({
          Bucket: bucketName,
          Key: key,
          Body: JSON.stringify(backupData),
          ServerSideEncryption: 'AES256'
        }).promise();
      } else {
        // Local file backup
        const backupDir = path.dirname(backupUri);
        if (!fs.existsSync(backupDir)) {
          fs.mkdirSync(backupDir, { recursive: true });
        }
        fs.writeFileSync(backupUri, JSON.stringify(backupData, null, 2));
      }

      // Update backup status
      await this.pool.query(
        'UPDATE backup_operations SET status = $1, completed_at = NOW() WHERE id = $2',
        ['completed', backupId]
      );
    } catch (error) {
      await this.pool.query(
        'UPDATE backup_operations SET status = $1 WHERE id = $2',
        ['failed', backupId]
      );
      throw error;
    }
  }

  async restoreFromBackup(backupId: string, authorId: string): Promise<string> {
    const backupResult = await this.pool.query('SELECT * FROM backup_operations WHERE id = $1', [backupId]);
    if (backupResult.rows.length === 0) {
      throw new Error('Backup not found');
    }

    const backup = backupResult.rows[0];

    // Download and restore backup data
    const backupData = await this.downloadBackupData(backup.backup_uri);

    // Restore project structure
    await this.restoreProjectData(backup.project_id, backupData, authorId);

    logger.info(`Restored project ${backup.project_id} from backup ${backupId}`);
    return backup.project_id;
  }

  private async downloadBackupData(backupUri: string): Promise<any> {
    try {
      if (backupUri.startsWith('s3://')) {
        const bucketName = backupUri.replace('s3://', '').split('/')[0];
        const key = backupUri.replace(`s3://${bucketName}/`, '');
        
        const result = await s3.getObject({
          Bucket: bucketName,
          Key: key
        }).promise();

        return JSON.parse(result.Body?.toString() || '{}');
      } else {
        // Local file backup
        const backupData = fs.readFileSync(backupUri, 'utf8');
        return JSON.parse(backupData);
      }
    } catch (error) {
      throw new Error(`Failed to download backup data: ${error}`);
    }
  }

  private async restoreProjectData(projectId: string, backupData: any, authorId: string): Promise<void> {
    // Simplified restoration logic
    // In a real implementation, you would:
    // 1. Verify backup integrity
    // 2. Restore project structure
    // 3. Recreate branches and commits
    // 4. Update branch heads
    // 5. Create restore point

    // For now, just create a restore commit
    await this.createCommit({
      projectId,
      branchId: projectId, // Would need to get actual default branch
      authorId,
      authorName: 'System',
      authorEmail: 'system@version-control.com',
      message: `Restored project from backup`,
      treeHash: crypto.createHash('sha256').update(JSON.stringify(backupData)).digest('hex'),
      isMergeCommit: false,
      rollbackPoint: false,
      metadata: { restore_type: 'backup_restore', backup_data: backupData.timestamp }
    });
  }

  // Version Comparison
  async getDiff(commit1Id: string, commit2Id: string): Promise<any> {
    const commit1Result = await this.pool.query('SELECT * FROM commits WHERE id = $1', [commit1Id]);
    const commit2Result = await this.pool.query('SELECT * FROM commits WHERE id = $2', [commit2Id]);

    if (commit1Result.rows.length === 0 || commit2Result.rows.length === 0) {
      throw new Error('One or both commits not found');
    }

    const commit1 = commit1Result.rows[0];
    const commit2 = commit2Result.rows[0];

    // Get files from both commits
    const files1 = await this.pool.query(
      'SELECT file_path, content_hash, file_size_bytes FROM project_files WHERE commit_id = $1',
      [commit1Id]
    );

    const files2 = await this.pool.query(
      'SELECT file_path, content_hash, file_size_bytes FROM project_files WHERE commit_id = $1',
      [commit2Id]
    );

    const files1Map = new Map(files1.rows.map(f => [f.file_path, f]));
    const files2Map = new Map(files2.rows.map(f => [f.file_path, f]));

    const changes = {
      added: [],
      modified: [],
      deleted: [],
      renamed: []
    };

    // Find added files
    for (const [filePath, file2] of files2Map) {
      if (!files1Map.has(filePath)) {
        changes.added.push(filePath);
      }
    }

    // Find deleted files
    for (const [filePath, file1] of files1Map) {
      if (!files2Map.has(filePath)) {
        changes.deleted.push(filePath);
      }
    }

    // Find modified files
    for (const [filePath, file1] of files1Map) {
      if (files2Map.has(filePath)) {
        const file2 = files2Map.get(filePath);
        if (file1.content_hash !== file2.content_hash) {
          changes.modified.push({
            filePath,
            oldHash: file1.content_hash,
            newHash: file2.content_hash,
            sizeChange: (file2.file_size_bytes || 0) - (file1.file_size_bytes || 0)
          });
        }
      }
    }

    return {
      commit1: {
        id: commit1Id,
        message: commit1.message,
        author: commit1.author_name,
        timestamp: commit1.created_at
      },
      commit2: {
        id: commit2Id,
        message: commit2.message,
        author: commit2.author_name,
        timestamp: commit2.created_at
      },
      changes
    };
  }

  // Automated Backup Scheduling
  async scheduleAutomaticBackups(projectId: string): Promise<void> {
    // Simplified scheduling - in production, you'd use a job scheduler like Bull or cron
    const backupConfig = {
      daily: { enabled: true, retention_days: 30 },
      weekly: { enabled: true, retention_days: 90 },
      monthly: { enabled: true, retention_days: 365 }
    };

    logger.info(`Scheduled automatic backups for project ${projectId}`);
  }

  // Cleanup old backup files
  async cleanupExpiredBackups(): Promise<void> {
    const expiredBackups = await this.pool.query(
      'SELECT * FROM backup_operations WHERE expires_at < NOW() AND status = $1',
      ['completed']
    );

    for (const backup of expiredBackups.rows) {
      try {
        // Remove from storage
        if (backup.backup_uri.startsWith('s3://')) {
          const bucketName = backup.backup_uri.replace('s3://', '').split('/')[0];
          const key = backup.backup_uri.replace(`s3://${bucketName}/`, '');
          
          await s3.deleteObject({
            Bucket: bucketName,
            Key: key
          }).promise();
        } else {
          // Local file cleanup
          if (fs.existsSync(backup.backup_uri)) {
            fs.unlinkSync(backup.backup_uri);
          }
        }

        // Mark as expired
        await this.pool.query('UPDATE backup_operations SET status = $1 WHERE id = $2', ['expired', backup.id]);
        
        logger.info(`Cleaned up expired backup: ${backup.id}`);
      } catch (error) {
        logger.error(`Failed to cleanup backup ${backup.id}: ${error}`);
      }
    }
  }

  // Utility methods
  async close(): Promise<void> {
    await this.pool.end();
  }
}

export default VersionControlService;