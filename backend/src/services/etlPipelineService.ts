/**
 * ETL Pipeline Service
 * Comprehensive service for building, executing, and monitoring ETL pipelines
 */

import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as EventEmitter from 'events';

interface PipelineConfig {
  steps: PipelineStep[];
  schedule?: ScheduleConfig;
  errorHandling: ErrorHandlingConfig;
  optimization: OptimizationConfig;
}

interface PipelineStep {
  id: string;
  name: string;
  type: string;
  source?: DataSource;
  target?: DataTarget;
  transformations: Transformation[];
  position: { x: number; y: number };
  config: Record<string, any>;
}

interface DataSource {
  id: string;
  type: string;
  connection: Record<string, any>;
  schema?: Record<string, any>;
}

interface DataTarget {
  id: string;
  type: string;
  connection: Record<string, any>;
}

interface Transformation {
  id: string;
  functionName: string;
  parameters: Record<string, any>;
  inputSchema?: Record<string, any>;
  outputSchema?: Record<string, any>;
}

interface ScheduleConfig {
  type: 'cron' | 'interval' | 'manual';
  expression?: string;
  timezone?: string;
}

interface ErrorHandlingConfig {
  maxRetries: number;
  retryDelay: number;
  onError: 'stop' | 'continue' | 'rollback';
  errorNotifications: boolean;
}

interface OptimizationConfig {
  parallelProcessing: boolean;
  batchSize: number;
  memoryLimit: number;
  enableCaching: boolean;
}

interface PipelineExecution {
  id: string;
  pipelineId: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  startTime: Date;
  endTime?: Date;
  progress: number;
  currentStep?: string;
  logs: ExecutionLog[];
  results: Record<string, any>;
  metrics: ExecutionMetrics;
}

interface ExecutionLog {
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  stepId?: string;
  message: string;
  data?: any;
}

interface ExecutionMetrics {
  totalRecords: number;
  processedRecords: number;
  errorRecords: number;
  throughput: number;
  memoryUsage: number;
  cpuUsage: number;
}

class ETLPipelineService extends EventEmitter {
  private pool: Pool;
  private activeExecutions: Map<string, PipelineExecution> = new Map();
  private executionQueue: Array<{ id: string; pipelineId: string; priority: number }> = [];
  private isProcessingQueue = false;

  constructor() {
    super();
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });

    this.initializeDefaultTransformations();
    this.startQueueProcessor();
  }

  /**
   * Create a new ETL pipeline
   */
  async createPipeline(config: {
    name: string;
    description?: string;
    teamId: string;
    pipelineConfig: PipelineConfig;
    createdBy: string;
  }) {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const pipelineId = uuidv4();
      const query = `
        INSERT INTO etl_pipelines (
          id, name, description, team_id, created_by, pipeline_config, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;
      
      const result = await client.query(query, [
        pipelineId,
        config.name,
        config.description || null,
        config.teamId,
        config.createdBy,
        config.pipelineConfig,
        'draft'
      ]);
      
      // Create initial version
      await this.createPipelineVersion(client, pipelineId, config.pipelineConfig, config.createdBy);
      
      await client.query('COMMIT');
      
      this.emit('pipeline:created', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get pipeline by ID
   */
  async getPipeline(pipelineId: string) {
    const query = `
      SELECT p.*, u.username as created_by_username, t.name as team_name
      FROM etl_pipelines p
      LEFT JOIN users u ON p.created_by = u.id
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE p.id = $1
    `;
    
    const result = await this.pool.query(query, [pipelineId]);
    return result.rows[0];
  }

  /**
   * List pipelines with filtering and pagination
   */
  async listPipelines(filters: {
    teamId?: string;
    status?: string;
    createdBy?: string;
    limit?: number;
    offset?: number;
    search?: string;
  }) {
    let query = `
      SELECT p.*, u.username as created_by_username, t.name as team_name,
             COUNT(*) OVER() as total_count
      FROM etl_pipelines p
      LEFT JOIN users u ON p.created_by = u.id
      LEFT JOIN teams t ON p.team_id = t.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    let paramIndex = 1;
    
    if (filters.teamId) {
      query += ` AND p.team_id = $${paramIndex}`;
      params.push(filters.teamId);
      paramIndex++;
    }
    
    if (filters.status) {
      query += ` AND p.status = $${paramIndex}`;
      params.push(filters.status);
      paramIndex++;
    }
    
    if (filters.createdBy) {
      query += ` AND p.created_by = $${paramIndex}`;
      params.push(filters.createdBy);
      paramIndex++;
    }
    
    if (filters.search) {
      query += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      params.push(`%${filters.search}%`);
      paramIndex++;
    }
    
    query += ` ORDER BY p.updated_at DESC`;
    
    if (filters.limit) {
      query += ` LIMIT $${paramIndex}`;
      params.push(filters.limit);
      paramIndex++;
    }
    
    if (filters.offset) {
      query += ` OFFSET $${paramIndex}`;
      params.push(filters.offset);
      paramIndex++;
    }
    
    const result = await this.pool.query(query, params);
    return {
      pipelines: result.rows,
      total: result.rows.length > 0 ? parseInt(result.rows[0].total_count) : 0
    };
  }

  /**
   * Update pipeline configuration
   */
  async updatePipeline(pipelineId: string, updates: {
    name?: string;
    description?: string;
    pipelineConfig?: PipelineConfig;
    status?: string;
    isActive?: boolean;
    scheduleConfig?: ScheduleConfig;
  }, updatedBy: string) {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get current pipeline
      const currentResult = await client.query(
        'SELECT * FROM etl_pipelines WHERE id = $1',
        [pipelineId]
      );
      
      if (currentResult.rows.length === 0) {
        throw new Error('Pipeline not found');
      }
      
      const currentPipeline = currentResult.rows[0];
      
      // Update pipeline
      const updateFields = [];
      const params: any[] = [pipelineId];
      let paramIndex = 2;
      
      if (updates.name !== undefined) {
        updateFields.push(`name = $${paramIndex}`);
        params.push(updates.name);
        paramIndex++;
      }
      
      if (updates.description !== undefined) {
        updateFields.push(`description = $${paramIndex}`);
        params.push(updates.description);
        paramIndex++;
      }
      
      if (updates.pipelineConfig) {
        updateFields.push(`pipeline_config = $${paramIndex}`);
        params.push(updates.pipelineConfig);
        paramIndex++;
        
        // Create new version if config changed
        await this.createPipelineVersion(client, pipelineId, updates.pipelineConfig, updatedBy);
        updateFields.push(`current_version = current_version + 1`);
      }
      
      if (updates.status) {
        updateFields.push(`status = $${paramIndex}`);
        params.push(updates.status);
        paramIndex++;
      }
      
      if (updates.isActive !== undefined) {
        updateFields.push(`is_active = $${paramIndex}`);
        params.push(updates.isActive);
        paramIndex++;
      }
      
      if (updates.scheduleConfig) {
        updateFields.push(`schedule_config = $${paramIndex}`);
        params.push(updates.scheduleConfig);
        paramIndex++;
      }
      
      if (updateFields.length === 0) {
        throw new Error('No fields to update');
      }
      
      const updateQuery = `
        UPDATE etl_pipelines 
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `;
      
      const result = await client.query(updateQuery, params);
      
      await client.query('COMMIT');
      
      this.emit('pipeline:updated', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Delete pipeline
   */
  async deletePipeline(pipelineId: string, deletedBy: string) {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Soft delete - mark as inactive
      await client.query(
        'UPDATE etl_pipelines SET is_active = false, updated_at = NOW() WHERE id = $1',
        [pipelineId]
      );
      
      await client.query('COMMIT');
      
      this.emit('pipeline:deleted', { pipelineId, deletedBy });
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Execute pipeline
   */
  async executePipeline(pipelineId: string, options: {
    forceRestart?: boolean;
    maxRetries?: number;
    executeAsync?: boolean;
  } = {}) {
    // Check if pipeline is already running
    const existingExecution = Array.from(this.activeExecutions.values())
      .find(exec => exec.pipelineId === pipelineId && exec.status === 'running');
    
    if (existingExecution && !options.forceRestart) {
      throw new Error('Pipeline is already running');
    }
    
    const executionId = uuidv4();
    const execution: PipelineExecution = {
      id: executionId,
      pipelineId,
      status: 'pending',
      startTime: new Date(),
      progress: 0,
      logs: [],
      results: {},
      metrics: {
        totalRecords: 0,
        processedRecords: 0,
        errorRecords: 0,
        throughput: 0,
        memoryUsage: 0,
        cpuUsage: 0
      }
    };
    
    this.activeExecutions.set(executionId, execution);
    
    // Log execution start
    await this.logExecution(executionId, 'info', 'Pipeline execution started');
    
    if (options.executeAsync === false) {
      // Synchronous execution
      return await this.runPipelineSync(execution);
    } else {
      // Add to queue for async execution
      this.executionQueue.push({
        id: executionId,
        pipelineId,
        priority: 1
      });
      
      this.processExecutionQueue();
      return executionId;
    }
  }

  /**
   * Get execution status
   */
  async getExecution(executionId: string) {
    // Check active executions first
    const activeExecution = this.activeExecutions.get(executionId);
    if (activeExecution) {
      return activeExecution;
    }
    
    // Check database for completed executions
    const query = `
      SELECT *
      FROM etl_pipeline_executions
      WHERE id = $1
    `;
    
    const result = await this.pool.query(query, [executionId]);
    return result.rows[0];
  }

  /**
   * Cancel pipeline execution
   */
  async cancelExecution(executionId: string) {
    const execution = this.activeExecutions.get(executionId);
    if (execution) {
      execution.status = 'cancelled';
      await this.logExecution(executionId, 'warn', 'Execution cancelled by user');
      this.emit('execution:cancelled', execution);
    }
  }

  /**
   * Get pipeline execution history
   */
  async getExecutionHistory(pipelineId: string, filters: {
    status?: string;
    limit?: number;
    offset?: number;
    startDate?: Date;
    endDate?: Date;
  } = {}) {
    let query = `
      SELECT *
      FROM etl_pipeline_executions
      WHERE pipeline_id = $1
    `;
    
    const params: any[] = [pipelineId];
    let paramIndex = 2;
    
    if (filters.status) {
      query += ` AND status = $${paramIndex}`;
      params.push(filters.status);
      paramIndex++;
    }
    
    if (filters.startDate) {
      query += ` AND started_at >= $${paramIndex}`;
      params.push(filters.startDate);
      paramIndex++;
    }
    
    if (filters.endDate) {
      query += ` AND started_at <= $${paramIndex}`;
      params.push(filters.endDate);
      paramIndex++;
    }
    
    query += ` ORDER BY started_at DESC`;
    
    if (filters.limit) {
      query += ` LIMIT $${paramIndex}`;
      params.push(filters.limit);
      paramIndex++;
    }
    
    if (filters.offset) {
      query += ` OFFSET $${paramIndex}`;
      params.push(filters.offset);
      paramIndex++;
    }
    
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Create pipeline version
   */
  private async createPipelineVersion(client: any, pipelineId: string, config: PipelineConfig, createdBy: string) {
    // Get current version number
    const versionResult = await client.query(
      'SELECT COALESCE(MAX(version_number), 0) + 1 as next_version FROM etl_pipeline_versions WHERE pipeline_id = $1',
      [pipelineId]
    );
    
    const nextVersion = versionResult.rows[0].next_version;
    
    const versionQuery = `
      INSERT INTO etl_pipeline_versions (
        id, pipeline_id, version_number, config, created_by
      ) VALUES ($1, $2, $3, $4, $5)
    `;
    
    await client.query(versionQuery, [
      uuidv4(),
      pipelineId,
      nextVersion,
      config,
      createdBy
    ]);
  }

  /**
   * Rollback to previous version
   */
  async rollbackToVersion(pipelineId: string, versionNumber: number, rolledBackBy: string) {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get the version to rollback to
      const versionResult = await client.query(
        'SELECT * FROM etl_pipeline_versions WHERE pipeline_id = $1 AND version_number = $2',
        [pipelineId, versionNumber]
      );
      
      if (versionResult.rows.length === 0) {
        throw new Error('Version not found');
      }
      
      const targetVersion = versionResult.rows[0];
      
      // Update pipeline configuration
      await client.query(
        'UPDATE etl_pipelines SET pipeline_config = $1, updated_at = NOW() WHERE id = $2',
        [targetVersion.config, pipelineId]
      );
      
      // Create rollback version entry
      await this.createPipelineVersion(client, pipelineId, targetVersion.config, rolledBackBy);
      
      await client.query('COMMIT');
      
      this.emit('pipeline:rolled_back', { pipelineId, versionNumber, rolledBackBy });
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all available transformation functions
   */
  async getTransformationFunctions(filters: {
    category?: string;
    functionType?: string;
    search?: string;
  } = {}) {
    let query = `
      SELECT *
      FROM etl_transformation_functions
      WHERE is_active = true
    `;
    
    const params: any[] = [];
    let paramIndex = 1;
    
    if (filters.category) {
      query += ` AND category = $${paramIndex}`;
      params.push(filters.category);
      paramIndex++;
    }
    
    if (filters.functionType) {
      query += ` AND function_type = $${paramIndex}`;
      params.push(filters.functionType);
      paramIndex++;
    }
    
    if (filters.search) {
      query += ` AND (name ILIKE $${paramIndex} OR display_name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${filters.search}%`);
      paramIndex++;
    }
    
    query += ` ORDER BY category, display_name`;
    
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Create custom transformation function
   */
  async createTransformationFunction(config: {
    name: string;
    displayName: string;
    category: string;
    description: string;
    functionCode: string;
    inputSchema: Record<string, any>;
    outputSchema: Record<string, any>;
    parametersSchema: Record<string, any>;
    createdBy: string;
  }) {
    const query = `
      INSERT INTO etl_transformation_functions (
        id, name, display_name, category, description, function_type,
        implementation_code, input_schema, output_schema, parameters_schema,
        created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const result = await this.pool.query(query, [
      uuidv4(),
      config.name,
      config.displayName,
      config.category,
      config.description,
      'custom',
      config.functionCode,
      config.inputSchema,
      config.outputSchema,
      config.parametersSchema,
      config.createdBy
    ]);
    
    this.emit('transformation:created', result.rows[0]);
    return result.rows[0];
  }

  /**
   * Get data sources
   */
  async getDataSources(teamId: string, filters: {
    sourceType?: string;
    isActive?: boolean;
  } = {}) {
    let query = `
      SELECT *
      FROM etl_data_sources
      WHERE team_id = $1
    `;
    
    const params: any[] = [teamId];
    let paramIndex = 2;
    
    if (filters.sourceType) {
      query += ` AND source_type = $${paramIndex}`;
      params.push(filters.sourceType);
      paramIndex++;
    }
    
    if (filters.isActive !== undefined) {
      query += ` AND is_active = $${paramIndex}`;
      params.push(filters.isActive);
      paramIndex++;
    }
    
    query += ` ORDER BY name`;
    
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get data targets
   */
  async getDataTargets(teamId: string, filters: {
    targetType?: string;
    isActive?: boolean;
  } = {}) {
    let query = `
      SELECT *
      FROM etl_data_targets
      WHERE team_id = $1
    `;
    
    const params: any[] = [teamId];
    let paramIndex = 2;
    
    if (filters.targetType) {
      query += ` AND target_type = $${paramIndex}`;
      params.push(filters.targetType);
      paramIndex++;
    }
    
    if (filters.isActive !== undefined) {
      query += ` AND is_active = $${paramIndex}`;
      params.push(filters.isActive);
      paramIndex++;
    }
    
    query += ` ORDER BY name`;
    
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Get pipeline templates
   */
  async getPipelineTemplates(filters: {
    category?: string;
    isPublic?: boolean;
    isFeatured?: boolean;
    teamId?: string;
  } = {}) {
    let query = `
      SELECT *
      FROM etl_pipeline_templates
      WHERE 1=1
    `;
    
    const params: any[] = [];
    let paramIndex = 1;
    
    if (filters.category) {
      query += ` AND category = $${paramIndex}`;
      params.push(filters.category);
      paramIndex++;
    }
    
    if (filters.isPublic !== undefined) {
      query += ` AND is_public = $${paramIndex}`;
      params.push(filters.isPublic);
      paramIndex++;
    }
    
    if (filters.isFeatured !== undefined) {
      query += ` AND is_featured = $${paramIndex}`;
      params.push(filters.isFeatured);
      paramIndex++;
    }
    
    if (filters.teamId) {
      query += ` AND (team_id = $${paramIndex} OR is_public = true)`;
      params.push(filters.teamId);
      paramIndex++;
    } else {
      query += ` AND is_public = true`;
    }
    
    query += ` ORDER BY is_featured DESC, usage_count DESC, name`;
    
    const result = await this.pool.query(query, params);
    return result.rows;
  }

  /**
   * Create pipeline from template
   */
  async createPipelineFromTemplate(templateId: string, config: {
    name: string;
    description?: string;
    teamId: string;
    createdBy: string;
  }) {
    const templateResult = await this.pool.query(
      'SELECT * FROM etl_pipeline_templates WHERE id = $1',
      [templateId]
    );
    
    if (templateResult.rows.length === 0) {
      throw new Error('Template not found');
    }
    
    const template = templateResult.rows[0];
    
    const pipeline = await this.createPipeline({
      name: config.name,
      description: config.description || template.description,
      teamId: config.teamId,
      pipelineConfig: template.pipeline_config,
      createdBy: config.createdBy
    });
    
    // Update template usage count
    await this.pool.query(
      'UPDATE etl_pipeline_templates SET usage_count = usage_count + 1 WHERE id = $1',
      [templateId]
    );
    
    this.emit('pipeline:created_from_template', { pipeline, templateId });
    return pipeline;
  }

  /**
   * Execute pipeline synchronously
   */
  private async runPipelineSync(execution: PipelineExecution): Promise<PipelineExecution> {
    execution.status = 'running';
    this.emit('execution:started', execution);
    
    try {
      const pipeline = await this.getPipeline(execution.pipelineId);
      if (!pipeline) {
        throw new Error('Pipeline not found');
      }
      
      const config: PipelineConfig = pipeline.pipeline_config;
      let totalSteps = config.steps.length;
      execution.metrics.totalRecords = 0;
      
      for (let i = 0; i < config.steps.length; i++) {
        const step = config.steps[i];
        execution.currentStep = step.id;
        
        await this.logExecution(execution.id, 'info', `Executing step: ${step.name}`, { stepId: step.id });
        
        try {
          const result = await this.executeStep(step, execution);
          execution.progress = ((i + 1) / totalSteps) * 100;
          execution.metrics.processedRecords += result.recordsProcessed || 0;
          
          await this.logExecution(execution.id, 'info', `Step completed: ${step.name}`, {
            stepId: step.id,
            result: result
          });
        } catch (stepError) {
          execution.metrics.errorRecords++;
          await this.logExecution(execution.id, 'error', `Step failed: ${step.name}`, {
            stepId: step.id,
            error: stepError.message
          });
          
          if (config.errorHandling.onError === 'stop') {
            throw stepError;
          }
        }
      }
      
      execution.status = 'completed';
      execution.endTime = new Date();
      execution.metrics.throughput = execution.metrics.totalRecords > 0 
        ? execution.metrics.processedRecords / ((execution.endTime.getTime() - execution.startTime.getTime()) / 1000)
        : 0;
      
      await this.logExecution(execution.id, 'info', 'Pipeline execution completed successfully');
      
      // Update pipeline execution stats
      await this.updatePipelineExecutionStats(execution.pipelineId, true, execution.endTime.getTime() - execution.startTime.getTime());
      
    } catch (error) {
      execution.status = 'failed';
      execution.endTime = new Date();
      execution.error = error.message;
      
      await this.logExecution(execution.id, 'error', 'Pipeline execution failed', { error: error.message });
      
      // Update pipeline execution stats
      await this.updatePipelineExecutionStats(execution.pipelineId, false, execution.endTime.getTime() - execution.startTime.getTime());
    }
    
    this.emit('execution:completed', execution);
    this.activeExecutions.delete(execution.id);
    
    return execution;
  }

  /**
   * Execute individual step
   */
  private async executeStep(step: PipelineStep, execution: PipelineExecution): Promise<any> {
    const startTime = Date.now();
    
    try {
      let data: any[];
      
      // Step 1: Load data from source
      if (step.source) {
        data = await this.loadDataFromSource(step.source);
        execution.metrics.totalRecords += data.length;
      } else {
        data = []; // Assume data comes from previous step
      }
      
      // Step 2: Apply transformations
      for (const transformation of step.transformations) {
        data = await this.applyTransformation(transformation, data);
      }
      
      // Step 3: Save data to target
      if (step.target) {
        await this.saveDataToTarget(step.target, data);
      }
      
      const endTime = Date.now();
      await this.logExecution(execution.id, 'info', `Step ${step.name} processed ${data.length} records in ${endTime - startTime}ms`, {
        stepId: step.id,
        recordsProcessed: data.length,
        executionTime: endTime - startTime
      });
      
      return {
        recordsProcessed: data.length,
        executionTime: endTime - startTime,
        data: data
      };
    } catch (error) {
      await this.logExecution(execution.id, 'error', `Step ${step.name} failed: ${error.message}`, {
        stepId: step.id,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Load data from source
   */
  private async loadDataFromSource(source: DataSource): Promise<any[]> {
    switch (source.type) {
      case 'csv':
        return await this.loadCSVData(source.connection);
      case 'json':
        return await this.loadJSONData(source.connection);
      case 'database':
        return await this.loadDatabaseData(source.connection);
      case 'api':
        return await this.loadAPIData(source.connection);
      default:
        throw new Error(`Unsupported source type: ${source.type}`);
    }
  }

  /**
   * Save data to target
   */
  private async saveDataToTarget(target: DataTarget, data: any[]): Promise<void> {
    switch (target.type) {
      case 'csv':
        await this.saveCSVData(target.connection, data);
        break;
      case 'json':
        await this.saveJSONData(target.connection, data);
        break;
      case 'database':
        await this.saveDatabaseData(target.connection, data);
        break;
      case 'api':
        await this.saveAPIData(target.connection, data);
        break;
      default:
        throw new Error(`Unsupported target type: ${target.type}`);
    }
  }

  /**
   * Apply transformation
   */
  private async applyTransformation(transformation: Transformation, data: any[]): Promise<any[]> {
    const transformationFunction = await this.getTransformationFunction(transformation.functionName);
    
    if (!transformationFunction) {
      throw new Error(`Transformation function not found: ${transformation.functionName}`);
    }
    
    switch (transformation.functionName) {
      case 'filter':
        return this.applyFilter(data, transformation.parameters);
      case 'aggregate':
        return this.applyAggregation(data, transformation.parameters);
      case 'join':
        return this.applyJoin(data, transformation.parameters);
      case 'pivot':
        return this.applyPivot(data, transformation.parameters);
      case 'clean':
        return this.applyClean(data, transformation.parameters);
      case 'validate':
        return this.applyValidation(data, transformation.parameters);
      case 'fuzzy_match':
        return this.applyFuzzyMatch(data, transformation.parameters);
      case 'regex_extract':
        return this.applyRegexExtract(data, transformation.parameters);
      case 'date_parse':
        return this.applyDateParse(data, transformation.parameters);
      case 'number_convert':
        return this.applyNumberConvert(data, transformation.parameters);
      default:
        throw new Error(`Unsupported transformation: ${transformation.functionName}`);
    }
  }

  /**
   * Apply filter transformation
   */
  private applyFilter(data: any[], params: { condition: string; field: string; value: any }): any[] {
    return data.filter(row => {
      const fieldValue = row[params.field];
      switch (params.condition) {
        case 'equals':
          return fieldValue === params.value;
        case 'not_equals':
          return fieldValue !== params.value;
        case 'greater_than':
          return fieldValue > params.value;
        case 'less_than':
          return fieldValue < params.value;
        case 'contains':
          return String(fieldValue).includes(String(params.value));
        case 'not_contains':
          return !String(fieldValue).includes(String(params.value));
        case 'is_null':
          return fieldValue == null;
        case 'is_not_null':
          return fieldValue != null;
        default:
          return true;
      }
    });
  }

  /**
   * Apply aggregation transformation
   */
  private applyAggregation(data: any[], params: { groupBy: string[]; aggregations: { field: string; operation: string; alias: string }[] }): any[] {
    const grouped = new Map<string, any[]>();
    
    // Group data
    data.forEach(row => {
      const key = params.groupBy.map(field => row[field]).join('|');
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(row);
    });
    
    // Apply aggregations
    const results: any[] = [];
    grouped.forEach((rows, key) => {
      const result: any = {};
      const keyValues = key.split('|');
      
      // Add group by fields
      params.groupBy.forEach((field, index) => {
        result[field] = keyValues[index];
      });
      
      // Add aggregations
      params.aggregations.forEach(agg => {
        const values = rows.map(row => row[agg.field]);
        switch (agg.operation) {
          case 'sum':
            result[agg.alias || `${agg.field}_sum`] = values.reduce((a, b) => a + (Number(b) || 0), 0);
            break;
          case 'avg':
            result[agg.alias || `${agg.field}_avg`] = values.reduce((a, b) => a + (Number(b) || 0), 0) / values.length;
            break;
          case 'count':
            result[agg.alias || `${agg.field}_count`] = values.length;
            break;
          case 'min':
            result[agg.alias || `${agg.field}_min`] = Math.min(...values.map(Number));
            break;
          case 'max':
            result[agg.alias || `${agg.field}_max`] = Math.max(...values.map(Number));
            break;
          default:
            break;
        }
      });
      
      results.push(result);
    });
    
    return results;
  }

  /**
   * Apply join transformation
   */
  private applyJoin(data: any[], params: { 
    joinType: 'inner' | 'left' | 'right' | 'full';
    rightData: any[];
    leftKey: string;
    rightKey: string;
    selectFields?: string[];
  }): any[] {
    const result: any[] = [];
    
    if (params.joinType === 'inner') {
      data.forEach(leftRow => {
        const matchingRightRows = params.rightData.filter(rightRow => 
          rightRow[params.rightKey] === leftRow[params.leftKey]
        );
        
        if (matchingRightRows.length > 0) {
          matchingRightRows.forEach(rightRow => {
            result.push({ ...leftRow, ...rightRow });
          });
        }
      });
    } else if (params.joinType === 'left') {
      data.forEach(leftRow => {
        const matchingRightRows = params.rightData.filter(rightRow => 
          rightRow[params.rightKey] === leftRow[params.leftKey]
        );
        
        if (matchingRightRows.length > 0) {
          matchingRightRows.forEach(rightRow => {
            result.push({ ...leftRow, ...rightRow });
          });
        } else {
          result.push({ ...leftRow });
        }
      });
    }
    
    return result;
  }

  /**
   * Apply pivot transformation
   */
  private applyPivot(data: any[], params: { 
    rows: string[];
    columns: string;
    values: string;
    aggregation: string;
  }): any[] {
    const pivoted = new Map<string, any>();
    
    data.forEach(row => {
      const rowKey = params.rows.map(r => row[r]).join('|');
      const columnKey = row[params.columns];
      const value = row[params.values];
      const mapKey = `${rowKey}|${columnKey}`;
      
      if (!pivoted.has(rowKey)) {
        pivoted.set(rowKey, { ...Object.fromEntries(params.rows.map(r => [r, row[r]])) });
      }
      
      if (params.aggregation === 'sum') {
        pivoted.get(rowKey)[columnKey] = (pivoted.get(rowKey)[columnKey] || 0) + Number(value);
      } else if (params.aggregation === 'count') {
        pivoted.get(rowKey)[columnKey] = (pivoted.get(rowKey)[columnKey] || 0) + 1;
      }
    });
    
    return Array.from(pivoted.values());
  }

  /**
   * Apply data cleaning transformation
   */
  private applyClean(data: any[], params: { 
    operations: ('trim' | 'uppercase' | 'lowercase' | 'remove_nulls' | 'remove_duplicates')[];
    fields?: string[];
  }): any[] {
    let result = [...data];
    
    params.operations.forEach(operation => {
      switch (operation) {
        case 'trim':
          result = result.map(row => {
            const cleaned = { ...row };
            const fieldsToClean = params.fields || Object.keys(row);
            fieldsToClean.forEach(field => {
              if (typeof cleaned[field] === 'string') {
                cleaned[field] = cleaned[field].trim();
              }
            });
            return cleaned;
          });
          break;
          
        case 'uppercase':
          result = result.map(row => {
            const cleaned = { ...row };
            const fieldsToClean = params.fields || Object.keys(row);
            fieldsToClean.forEach(field => {
              if (typeof cleaned[field] === 'string') {
                cleaned[field] = cleaned[field].toUpperCase();
              }
            });
            return cleaned;
          });
          break;
          
        case 'lowercase':
          result = result.map(row => {
            const cleaned = { ...row };
            const fieldsToClean = params.fields || Object.keys(row);
            fieldsToClean.forEach(field => {
              if (typeof cleaned[field] === 'string') {
                cleaned[field] = cleaned[field].toLowerCase();
              }
            });
            return cleaned;
          });
          break;
          
        case 'remove_nulls':
          result = result.filter(row => {
            const fieldsToCheck = params.fields || Object.keys(row);
            return fieldsToCheck.some(field => row[field] != null && row[field] !== '');
          });
          break;
          
        case 'remove_duplicates':
          result = result.filter((row, index, self) => 
            index === self.findIndex(r => JSON.stringify(r) === JSON.stringify(row))
          );
          break;
          
        default:
          break;
      }
    });
    
    return result;
  }

  /**
   * Apply validation transformation
   */
  private applyValidation(data: any[], params: { 
    rules: { field: string; type: string; required?: boolean; pattern?: string }[];
  }): { valid: any[]; invalid: any[] } {
    const valid: any[] = [];
    const invalid: any[] = [];
    
    data.forEach(row => {
      let isValid = true;
      
      params.rules.forEach(rule => {
        const value = row[rule.field];
        
        // Check required
        if (rule.required && (value == null || value === '')) {
          isValid = false;
          return;
        }
        
        if (value != null && value !== '') {
          // Type validation
          switch (rule.type) {
            case 'number':
              if (isNaN(Number(value))) {
                isValid = false;
              }
              break;
            case 'email':
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(String(value))) {
                isValid = false;
              }
              break;
            case 'date':
              if (isNaN(Date.parse(String(value)))) {
                isValid = false;
              }
              break;
            case 'boolean':
              if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
                isValid = false;
              }
              break;
          }
          
          // Pattern validation
          if (rule.pattern && !new RegExp(rule.pattern).test(String(value))) {
            isValid = false;
          }
        }
      });
      
      if (isValid) {
        valid.push(row);
      } else {
        invalid.push(row);
      }
    });
    
    return { valid, invalid };
  }

  /**
   * Apply fuzzy match transformation
   */
  private applyFuzzyMatch(data: any[], params: { 
    sourceField: string;
    targetField: string;
    threshold: number;
  }): any[] {
    return data.map(row => {
      const source = String(row[params.sourceField] || '').toLowerCase();
      const target = String(row[params.targetField] || '').toLowerCase();
      
      const similarity = this.calculateSimilarity(source, target);
      row[`${params.targetField}_similarity`] = similarity;
      row[`${params.targetField}_match`] = similarity >= params.threshold;
      
      return row;
    });
  }

  /**
   * Apply regex extract transformation
   */
  private applyRegexExtract(data: any[], params: { 
    sourceField: string;
    targetField: string;
    pattern: string;
    groupIndex?: number;
  }): any[] {
    const regex = new RegExp(params.pattern);
    
    return data.map(row => {
      const source = String(row[params.sourceField] || '');
      const match = source.match(regex);
      
      if (match) {
        const extractedValue = params.groupIndex !== undefined ? match[params.groupIndex] : match[0];
        row[params.targetField] = extractedValue;
      } else {
        row[params.targetField] = null;
      }
      
      return row;
    });
  }

  /**
   * Apply date parse transformation
   */
  private applyDateParse(data: any[], params: { 
    sourceField: string;
    targetField: string;
    inputFormat?: string;
    outputFormat?: string;
  }): any[] {
    return data.map(row => {
      const source = String(row[params.sourceField] || '');
      const date = new Date(source);
      
      if (!isNaN(date.getTime())) {
        let formatted = date.toISOString();
        
        if (params.outputFormat) {
          // Simple date formatting - can be enhanced
          switch (params.outputFormat) {
            case 'yyyy-mm-dd':
              formatted = date.toISOString().split('T')[0];
              break;
            case 'mm/dd/yyyy':
              formatted = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}/${date.getFullYear()}`;
              break;
            case 'dd/mm/yyyy':
              formatted = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
              break;
          }
        }
        
        row[params.targetField] = formatted;
      } else {
        row[params.targetField] = null;
      }
      
      return row;
    });
  }

  /**
   * Apply number conversion transformation
   */
  private applyNumberConvert(data: any[], params: { 
    sourceField: string;
    targetField: string;
    operation: 'round' | 'floor' | 'ceil' | 'toFixed';
    precision?: number;
  }): any[] {
    return data.map(row => {
      const source = Number(row[params.sourceField]);
      
      if (!isNaN(source)) {
        let converted: number;
        
        switch (params.operation) {
          case 'round':
            converted = Math.round(source);
            break;
          case 'floor':
            converted = Math.floor(source);
            break;
          case 'ceil':
            converted = Math.ceil(source);
            break;
          case 'toFixed':
            converted = parseFloat(source.toFixed(params.precision || 2));
            break;
          default:
            converted = source;
        }
        
        row[params.targetField] = converted;
      } else {
        row[params.targetField] = null;
      }
      
      return row;
    });
  }

  /**
   * Calculate string similarity (Levenshtein distance based)
   */
  private calculateSimilarity(str1: string, str2: string): number {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    const distance = matrix[str2.length][str1.length];
    const maxLength = Math.max(str1.length, str2.length);
    
    return maxLength === 0 ? 1 : (maxLength - distance) / maxLength;
  }

  /**
   * Load CSV data
   */
  private async loadCSVData(config: { filePath: string; delimiter?: string; headers?: boolean }): Promise<any[]> {
    const fs = require('fs');
    const csv = require('csv-parser');
    
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      const stream = fs.createReadStream(config.filePath)
        .pipe(csv({
          separator: config.delimiter || ',',
          headers: config.headers !== false
        }));
      
      stream.on('data', (data: any) => results.push(data));
      stream.on('end', () => resolve(results));
      stream.on('error', reject);
    });
  }

  /**
   * Load JSON data
   */
  private async loadJSONData(config: { filePath: string }): Promise<any[]> {
    const fs = require('fs');
    const content = fs.readFileSync(config.filePath, 'utf8');
    const data = JSON.parse(content);
    
    return Array.isArray(data) ? data : [data];
  }

  /**
   * Load database data
   */
  private async loadDatabaseData(config: { connection: any; query: string }): Promise<any[]> {
    // This would use the appropriate database client
    // For now, return empty array as placeholder
    return [];
  }

  /**
   * Load API data
   */
  private async loadAPIData(config: { url: string; method?: string; headers?: Record<string, string> }): Promise<any[]> {
    const fetch = require('node-fetch');
    
    const response = await fetch(config.url, {
      method: config.method || 'GET',
      headers: config.headers || {}
    });
    
    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  }

  /**
   * Save CSV data
   */
  private async saveCSVData(config: { filePath: string; delimiter?: string }, data: any[]): Promise<void> {
    const fs = require('fs');
    const { stringify } = require('csv-stringify');
    
    return new Promise((resolve, reject) => {
      const stringifyStream = stringify({
        header: true,
        delimiter: config.delimiter || ','
      });
      
      const writeStream = fs.createWriteStream(config.filePath);
      
      stringifyStream.pipe(writeStream);
      
      data.forEach(row => stringifyStream.write(row));
      stringifyStream.end();
      
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });
  }

  /**
   * Save JSON data
   */
  private async saveJSONData(config: { filePath: string; format?: 'array' | 'object' }, data: any[]): Promise<void> {
    const fs = require('fs');
    const content = config.format === 'object' ? data[0] : data;
    fs.writeFileSync(config.filePath, JSON.stringify(content, null, 2));
  }

  /**
   * Save database data
   */
  private async saveDatabaseData(config: { connection: any; table: string }, data: any[]): Promise<void> {
    // Placeholder for database save operation
    console.log(`Saving ${data.length} records to table ${config.table}`);
  }

  /**
   * Save API data
   */
  private async saveAPIData(config: { url: string; method?: string; headers?: Record<string, string> }, data: any[]): Promise<void> {
    const fetch = require('node-fetch');
    
    await fetch(config.url, {
      method: config.method || 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...config.headers
      },
      body: JSON.stringify(data)
    });
  }

  /**
   * Get transformation function metadata
   */
  private async getTransformationFunction(functionName: string): Promise<any> {
    const result = await this.pool.query(
      'SELECT * FROM etl_transformation_functions WHERE name = $1 AND is_active = true',
      [functionName]
    );
    
    return result.rows[0];
  }

  /**
   * Log execution event
   */
  private async logExecution(executionId: string, level: 'info' | 'warn' | 'error', message: string, data?: any) {
    const execution = this.activeExecutions.get(executionId);
    if (execution) {
      execution.logs.push({
        timestamp: new Date(),
        level,
        message,
        data
      });
      
      this.emit('execution:log', { executionId, level, message, data });
    }
  }

  /**
   * Update pipeline execution statistics
   */
  private async updatePipelineExecutionStats(pipelineId: string, success: boolean, executionTime: number) {
    const statsUpdate = success 
      ? `execution_count = execution_count + 1, success_count = success_count + 1`
      : `execution_count = execution_count + 1, failure_count = failure_count + 1`;
    
    await this.pool.query(`
      UPDATE etl_pipelines 
      SET ${statsUpdate}, 
          last_executed_at = NOW(),
          avg_execution_time_ms = (avg_execution_time_ms * execution_count + $2) / (execution_count + 1)
      WHERE id = $1
    `, [pipelineId, executionTime]);
  }

  /**
   * Process execution queue
   */
  private async processExecutionQueue() {
    if (this.isProcessingQueue || this.executionQueue.length === 0) {
      return;
    }
    
    this.isProcessingQueue = true;
    
    while (this.executionQueue.length > 0) {
      const job = this.executionQueue.shift()!;
      const execution = this.activeExecutions.get(job.id);
      
      if (execution) {
        try {
          await this.runPipelineSync(execution);
        } catch (error) {
          console.error(`Pipeline execution failed for ${job.pipelineId}:`, error);
        }
      }
    }
    
    this.isProcessingQueue = false;
  }

  /**
   * Start queue processor
   */
  private startQueueProcessor() {
    setInterval(() => {
      this.processExecutionQueue();
    }, 1000); // Check queue every second
  }

  /**
   * Initialize default transformation functions
   */
  private async initializeDefaultTransformations() {
    const defaultTransformations = [
      {
        name: 'filter',
        displayName: 'Filter Rows',
        category: 'Data Quality',
        description: 'Filter rows based on conditions',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            condition: { type: 'string', enum: ['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'not_contains', 'is_null', 'is_not_null'] },
            field: { type: 'string' },
            value: { type: 'any' }
          },
          required: ['condition', 'field']
        }
      },
      {
        name: 'aggregate',
        displayName: 'Aggregate Data',
        category: 'Analytics',
        description: 'Group and aggregate data',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            groupBy: { type: 'array', items: { type: 'string' } },
            aggregations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  operation: { type: 'string', enum: ['sum', 'avg', 'count', 'min', 'max'] },
                  alias: { type: 'string' }
                },
                required: ['field', 'operation']
              }
            }
          },
          required: ['groupBy', 'aggregations']
        }
      },
      {
        name: 'join',
        displayName: 'Join Data',
        category: 'Data Combining',
        description: 'Join two datasets',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            joinType: { type: 'string', enum: ['inner', 'left', 'right', 'full'] },
            rightData: { type: 'array', items: { type: 'object' } },
            leftKey: { type: 'string' },
            rightKey: { type: 'string' },
            selectFields: { type: 'array', items: { type: 'string' } }
          },
          required: ['joinType', 'rightData', 'leftKey', 'rightKey']
        }
      },
      {
        name: 'pivot',
        displayName: 'Pivot Table',
        category: 'Analytics',
        description: 'Pivot data from rows to columns',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            rows: { type: 'array', items: { type: 'string' } },
            columns: { type: 'string' },
            values: { type: 'string' },
            aggregation: { type: 'string', enum: ['sum', 'count'] }
          },
          required: ['rows', 'columns', 'values', 'aggregation']
        }
      },
      {
        name: 'clean',
        displayName: 'Data Cleaning',
        category: 'Data Quality',
        description: 'Clean and normalize data',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            operations: {
              type: 'array',
              items: { type: 'string', enum: ['trim', 'uppercase', 'lowercase', 'remove_nulls', 'remove_duplicates'] }
            },
            fields: { type: 'array', items: { type: 'string' } }
          },
          required: ['operations']
        }
      },
      {
        name: 'validate',
        displayName: 'Data Validation',
        category: 'Data Quality',
        description: 'Validate data against rules',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: {
          type: 'object',
          properties: {
            valid: { type: 'array', items: { type: 'object' } },
            invalid: { type: 'array', items: { type: 'object' } }
          }
        },
        parameters_schema: {
          type: 'object',
          properties: {
            rules: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  type: { type: 'string', enum: ['string', 'number', 'email', 'date', 'boolean'] },
                  required: { type: 'boolean' },
                  pattern: { type: 'string' }
                },
                required: ['field', 'type']
              }
            }
          },
          required: ['rules']
        }
      },
      {
        name: 'fuzzy_match',
        displayName: 'Fuzzy Matching',
        category: 'Data Quality',
        description: 'Perform fuzzy string matching',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            sourceField: { type: 'string' },
            targetField: { type: 'string' },
            threshold: { type: 'number', minimum: 0, maximum: 1 }
          },
          required: ['sourceField', 'targetField', 'threshold']
        }
      },
      {
        name: 'regex_extract',
        displayName: 'Regex Extract',
        category: 'Text Processing',
        description: 'Extract text using regular expressions',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            sourceField: { type: 'string' },
            targetField: { type: 'string' },
            pattern: { type: 'string' },
            groupIndex: { type: 'number' }
          },
          required: ['sourceField', 'targetField', 'pattern']
        }
      },
      {
        name: 'date_parse',
        displayName: 'Date Parsing',
        category: 'Text Processing',
        description: 'Parse and format dates',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            sourceField: { type: 'string' },
            targetField: { type: 'string' },
            inputFormat: { type: 'string' },
            outputFormat: { type: 'string', enum: ['iso', 'yyyy-mm-dd', 'mm/dd/yyyy', 'dd/mm/yyyy'] }
          },
          required: ['sourceField', 'targetField']
        }
      },
      {
        name: 'number_convert',
        displayName: 'Number Conversion',
        category: 'Text Processing',
        description: 'Convert and format numbers',
        input_schema: { type: 'array', items: { type: 'object' } },
        output_schema: { type: 'array', items: { type: 'object' } },
        parameters_schema: {
          type: 'object',
          properties: {
            sourceField: { type: 'string' },
            targetField: { type: 'string' },
            operation: { type: 'string', enum: ['round', 'floor', 'ceil', 'toFixed'] },
            precision: { type: 'number' }
          },
          required: ['sourceField', 'targetField', 'operation']
        }
      }
    ];
    
    for (const transformation of defaultTransformations) {
      try {
        await this.pool.query(`
          INSERT INTO etl_transformation_functions (
            id, name, display_name, category, description, 
            input_schema, output_schema, parameters_schema, function_type
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (name) DO NOTHING
        `, [
          uuidv4(),
          transformation.name,
          transformation.displayName,
          transformation.category,
          transformation.description,
          transformation.input_schema,
          transformation.output_schema,
          transformation.parameters_schema,
          'built-in'
        ]);
      } catch (error) {
        console.error(`Failed to insert transformation ${transformation.name}:`, error);
      }
    }
  }

  /**
   * Get pipeline metrics and analytics
   */
  async getPipelineMetrics(pipelineId: string, timeRange: { start: Date; end: Date }) {
    const query = `
      SELECT 
        COUNT(*) as total_executions,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as successful_executions,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_executions,
        AVG(execution_time_ms) as avg_execution_time,
        MIN(execution_time_ms) as min_execution_time,
        MAX(execution_time_ms) as max_execution_time,
        SUM(input_records) as total_input_records,
        SUM(output_records) as total_output_records,
        SUM(error_records) as total_error_records
      FROM etl_pipeline_executions
      WHERE pipeline_id = $1 
        AND started_at >= $2 
        AND started_at <= $3
    `;
    
    const result = await this.pool.query(query, [pipelineId, timeRange.start, timeRange.end]);
    return result.rows[0];
  }

  /**
   * Get system-wide ETL metrics
   */
  async getSystemMetrics(timeRange: { start: Date; end: Date }) {
    const query = `
      SELECT 
        p.name as pipeline_name,
        COUNT(e.id) as execution_count,
        COUNT(CASE WHEN e.status = 'completed' THEN 1 END) as success_count,
        COUNT(CASE WHEN e.status = 'failed' THEN 1 END) as failure_count,
        AVG(e.execution_time_ms) as avg_execution_time,
        SUM(e.input_records) as total_input_records,
        SUM(e.output_records) as total_output_records
      FROM etl_pipelines p
      LEFT JOIN etl_pipeline_executions e ON p.id = e.pipeline_id 
        AND e.started_at >= $1 AND e.started_at <= $2
      WHERE p.is_active = true
      GROUP BY p.id, p.name
      ORDER BY execution_count DESC
    `;
    
    const result = await this.pool.query(query, [timeRange.start, timeRange.end]);
    return result.rows;
  }
}

export default ETLPipelineService;
export { 
  PipelineConfig, 
  PipelineStep, 
  Transformation, 
  DataSource, 
  DataTarget,
  PipelineExecution,
  ExecutionLog,
  ExecutionMetrics
};