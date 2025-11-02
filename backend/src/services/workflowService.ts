/**
 * Workflow Automation Service
 * 
 * Comprehensive workflow automation engine with:
 * - Visual workflow builder support
 * - Node-based workflow execution
 * - Parallel processing capabilities
 * - Error handling and recovery
 * - Real-time monitoring and analytics
 * - Webhook and cron-based triggers
 */

import { Pool } from 'pg';
import { Queue, Worker, Job } from 'bullmq';
import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import winston from 'winston';
import fetch from 'node-fetch';
import * as nodemailer from 'nodemailer';
import { Server as SocketIOServer } from 'socket.io';

interface WorkflowNode {
  id: string;
  workflow_id: string;
  name: string;
  node_type: string;
  category: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  config: any;
  input_schema?: any;
  output_schema?: any;
  timeout_seconds: number;
  retry_count: number;
  retry_delay_seconds: number;
  conditions?: any;
  error_handling: any;
  styles?: any;
  is_active: boolean;
  order_index: number;
}

interface WorkflowConnection {
  id: string;
  workflow_id: string;
  source_node_id: string;
  target_node_id: string;
  connection_type: string;
  condition_expression?: string;
  label?: string;
  styles?: any;
  curved: boolean;
  data_mapping?: any;
}

interface WorkflowExecution {
  id: string;
  workflow_id: string;
  trigger_type: string;
  trigger_config: any;
  triggered_by?: string;
  started_by?: string;
  team_id: string;
  project_id?: string;
  status: string;
  current_step: number;
  started_at?: Date;
  completed_at?: Date;
  duration_seconds?: number;
  input_data: any;
  output_data: any;
  error_message?: string;
  error_details?: any;
  context: any;
  environment: any;
  steps_completed: number;
  total_steps: number;
  success_rate: number;
  scheduled_at?: Date;
  next_execution_at?: Date;
  retry_count: number;
  max_retries: number;
  webhook_payload?: any;
  webhook_headers?: any;
}

interface ExecutionStep {
  id: string;
  execution_id: string;
  node_id: string;
  step_number: number;
  status: string;
  started_at?: Date;
  completed_at?: Date;
  duration_ms?: number;
  input_data: any;
  output_data: any;
  error_message?: string;
  error_stack?: string;
  error_details?: any;
  context: any;
  cpu_time_ms: number;
  memory_used_mb: number;
  retry_count: number;
  max_retries: number;
  next_retry_at?: Date;
  logs: any[];
  debug_info: any;
}

interface WorkflowTrigger {
  id: string;
  workflow_id: string;
  name: string;
  trigger_type: string;
  webhook_method?: string;
  webhook_path?: string;
  webhook_headers?: any;
  webhook_auth_type?: string;
  webhook_auth_config?: any;
  cron_expression?: string;
  cron_timezone?: string;
  is_active: boolean;
  event_type?: string;
  event_filters?: any;
  allow_manual_trigger: boolean;
  config: any;
  conditions?: any;
}

interface WorkflowSchedule {
  id: string;
  workflow_id: string;
  trigger_id?: string;
  name: string;
  cron_expression: string;
  timezone: string;
  is_active: boolean;
  max_concurrent_executions: number;
  timeout_minutes: number;
  next_execution_at?: Date;
  last_execution_at?: Date;
  execution_count: number;
  success_count: number;
  failure_count: number;
  config: any;
}

export class WorkflowService {
  private pool: Pool;
  private logger: winston.Logger;
  private executionQueue: Queue;
  private workers: Map<string, Worker>;
  private cronJobs: Map<string, cron.ScheduledTask>;
  private io?: SocketIOServer;
  private activeExecutions: Map<string, {
    execution: WorkflowExecution;
    steps: Map<number, ExecutionStep>;
    context: any;
    startTime: Date;
  }>;

  constructor(pool: Pool, io?: SocketIOServer) {
    this.pool = pool;
    this.io = io;
    this.workers = new Map();
    this.cronJobs = new Map();
    this.activeExecutions = new Map();

    // Initialize logger
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.File({ filename: 'logs/workflows.log' }),
        new winston.transports.Console()
      ]
    });

    // Initialize execution queue
    this.executionQueue = new Queue('workflow-executions', {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });

    // Start workers for different node types
    this.initializeWorkers();
    
    // Load and schedule existing cron jobs
    this.loadCronJobs();
  }

  /**
   * Workflow Management
   */

  async createWorkflow(workflowData: {
    name: string;
    description?: string;
    team_id: string;
    project_id?: string;
    created_by: string;
    settings?: any;
    variables?: any;
  }): Promise<{ id: string; version: number }> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const result = await client.query(`
        INSERT INTO workflows (
          name, description, team_id, project_id, created_by, 
          settings, variables, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, version
      `, [
        workflowData.name,
        workflowData.description,
        workflowData.team_id,
        workflowData.project_id,
        workflowData.created_by,
        workflowData.settings || {},
        workflowData.variables || {},
        'draft'
      ]);

      const workflow = result.rows[0];
      
      // Create audit log
      await this.logWorkflowAudit(client, workflow.id, workflowData.created_by, 'create', 'workflow', workflow.id, null, workflow);
      
      await client.query('COMMIT');
      
      this.logger.info('Workflow created', { workflowId: workflow.id, name: workflowData.name });
      
      return { id: workflow.id, version: workflow.version };
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to create workflow', { error, name: workflowData.name });
      throw error;
    } finally {
      client.release();
    }
  }

  async updateWorkflow(workflowId: string, updates: any, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get current workflow
      const currentResult = await client.query('SELECT * FROM workflows WHERE id = $1', [workflowId]);
      const currentWorkflow = currentResult.rows[0];
      
      if (!currentWorkflow) {
        throw new Error('Workflow not found');
      }

      // Update workflow
      const updateFields = Object.keys(updates);
      const setClause = updateFields.map((field, index) => `${field} = $${index + 2}`).join(', ');
      const values = [workflowId, ...updateFields.map(field => updates[field])];

      await client.query(`
        UPDATE workflows SET ${setClause}, updated_at = NOW() 
        WHERE id = $1
      `, values);
      
      // Log audit
      await this.logWorkflowAudit(client, workflowId, userId, 'update', 'workflow', workflowId, currentWorkflow, updates);
      
      await client.query('COMMIT');
      
      this.logger.info('Workflow updated', { workflowId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to update workflow', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteWorkflow(workflowId: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Log audit before deletion
      const workflowResult = await client.query('SELECT * FROM workflows WHERE id = $1', [workflowId]);
      const workflow = workflowResult.rows[0];
      
      if (!workflow) {
        throw new Error('Workflow not found');
      }

      await this.logWorkflowAudit(client, workflowId, userId, 'delete', 'workflow', workflowId, workflow, null);
      
      // Delete workflow (cascade will delete nodes, connections, etc.)
      await client.query('DELETE FROM workflows WHERE id = $1', [workflowId]);
      
      await client.query('COMMIT');
      
      this.logger.info('Workflow deleted', { workflowId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to delete workflow', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async getWorkflow(workflowId: string, userId: string): Promise<any> {
    const result = await this.pool.query(`
      SELECT 
        w.*,
        json_agg(
          json_build_object(
            'id', n.id,
            'name', n.name,
            'node_type', n.node_type,
            'category', n.category,
            'position_x', n.position_x,
            'position_y', n.position_y,
            'width', n.width,
            'height', n.height,
            'config', n.config,
            'input_schema', n.input_schema,
            'output_schema', n.output_schema,
            'timeout_seconds', n.timeout_seconds,
            'retry_count', n.retry_count,
            'retry_delay_seconds', n.retry_delay_seconds,
            'conditions', n.conditions,
            'error_handling', n.error_handling,
            'styles', n.styles,
            'is_active', n.is_active,
            'order_index', n.order_index
          )
          ORDER BY n.order_index
        ) as nodes,
        json_agg(
          json_build_object(
            'id', c.id,
            'source_node_id', c.source_node_id,
            'target_node_id', c.target_node_id,
            'connection_type', c.connection_type,
            'condition_expression', c.condition_expression,
            'label', c.label,
            'styles', c.styles,
            'curved', c.curved,
            'data_mapping', c.data_mapping
          )
        ) as connections,
        json_agg(
          json_build_object(
            'id', t.id,
            'name', t.name,
            'trigger_type', t.trigger_type,
            'config', t.config,
            'is_active', t.is_active
          )
        ) as triggers
      FROM workflows w
      LEFT JOIN workflow_nodes n ON w.id = n.workflow_id AND n.is_active = true
      LEFT JOIN workflow_connections c ON w.id = c.workflow_id
      LEFT JOIN workflow_triggers t ON w.id = t.workflow_id
      WHERE w.id = $1
      GROUP BY w.id
    `, [workflowId]);

    if (result.rows.length === 0) {
      throw new Error('Workflow not found');
    }

    const workflow = result.rows[0];
    
    // Parse JSON fields
    workflow.nodes = workflow.nodes.filter(node => node.id);
    workflow.connections = workflow.connections.filter(conn => conn.id);
    workflow.triggers = workflow.triggers.filter(trigger => trigger.id);
    
    return workflow;
  }

  async listWorkflows(teamId: string, options: {
    status?: string;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ workflows: any[]; total: number }> {
    let query = `
      SELECT 
        w.*,
        u.username as creator_username,
        COUNT(DISTINCT we.id) as execution_count,
        COALESCE(AVG(we.success_rate), 0) as avg_success_rate,
        COALESCE(AVG(we.duration_seconds), 0) as avg_duration
      FROM workflows w
      LEFT JOIN users u ON w.created_by = u.id
      LEFT JOIN workflow_executions we ON w.id = we.workflow_id
      WHERE w.team_id = $1
    `;
    
    const params: any[] = [teamId];
    let paramIndex = 2;

    if (options.status) {
      query += ` AND w.status = $${paramIndex++}`;
      params.push(options.status);
    }

    if (options.search) {
      query += ` AND (w.name ILIKE $${paramIndex} OR w.description ILIKE $${paramIndex})`;
      params.push(`%${options.search}%`);
    }

    query += `
      GROUP BY w.id, u.username
      ORDER BY w.updated_at DESC
    `;

    if (options.limit) {
      query += ` LIMIT $${paramIndex++}`;
      params.push(options.limit);
    }

    if (options.offset) {
      query += ` OFFSET $${paramIndex++}`;
      params.push(options.offset);
    }

    const result = await this.pool.query(query, params);

    return {
      workflows: result.rows,
      total: result.rows.length
    };
  }

  /**
   * Node Management
   */

  async addNode(workflowId: string, nodeData: {
    name: string;
    node_type: string;
    category: string;
    position_x: number;
    position_y: number;
    config: any;
  }, userId: string): Promise<WorkflowNode> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get the next order index
      const orderResult = await client.query(`
        SELECT COALESCE(MAX(order_index), 0) + 1 as next_order 
        FROM workflow_nodes WHERE workflow_id = $1
      `, [workflowId]);
      
      const nextOrder = orderResult.rows[0].next_order;

      const result = await client.query(`
        INSERT INTO workflow_nodes (
          workflow_id, name, node_type, category, position_x, position_y, 
          config, order_index
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `, [
        workflowId,
        nodeData.name,
        nodeData.node_type,
        nodeData.category,
        nodeData.position_x,
        nodeData.position_y,
        nodeData.config || {},
        nextOrder
      ]);

      const node = result.rows[0];
      
      // Log audit
      await this.logWorkflowAudit(client, workflowId, userId, 'create', 'node', node.id, null, node);
      
      await client.query('COMMIT');
      
      this.logger.info('Node added to workflow', { workflowId, nodeId: node.id, name: nodeData.name });
      
      return node as WorkflowNode;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to add node', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async updateNode(nodeId: string, updates: any, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get current node
      const currentResult = await client.query(`
        SELECT wn.*, w.id as workflow_id 
        FROM workflow_nodes wn 
        JOIN workflows w ON wn.workflow_id = w.id 
        WHERE wn.id = $1
      `, [nodeId]);
      
      const currentNode = currentResult.rows[0];
      
      if (!currentNode) {
        throw new Error('Node not found');
      }

      // Update node
      const updateFields = Object.keys(updates);
      const setClause = updateFields.map((field, index) => `${field} = $${index + 2}`).join(', ');
      const values = [nodeId, ...updateFields.map(field => updates[field])];

      await client.query(`
        UPDATE workflow_nodes SET ${setClause}, updated_at = NOW() 
        WHERE id = $1
      `, values);
      
      // Log audit
      await this.logWorkflowAudit(client, currentNode.workflow_id, userId, 'update', 'node', nodeId, currentNode, updates);
      
      await client.query('COMMIT');
      
      this.logger.info('Node updated', { nodeId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to update node', { nodeId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteNode(nodeId: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get node info for audit
      const nodeResult = await client.query(`
        SELECT wn.*, w.id as workflow_id 
        FROM workflow_nodes wn 
        JOIN workflows w ON wn.workflow_id = w.id 
        WHERE wn.id = $1
      `, [nodeId]);
      
      const node = nodeResult.rows[0];
      
      if (!node) {
        throw new Error('Node not found');
      }

      // Log audit before deletion
      await this.logWorkflowAudit(client, node.workflow_id, userId, 'delete', 'node', nodeId, node, null);
      
      // Delete connections first
      await client.query(`
        DELETE FROM workflow_connections 
        WHERE source_node_id = $1 OR target_node_id = $1
      `, [nodeId]);
      
      // Delete node
      await client.query('DELETE FROM workflow_nodes WHERE id = $1', [nodeId]);
      
      await client.query('COMMIT');
      
      this.logger.info('Node deleted', { nodeId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to delete node', { nodeId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Connection Management
   */

  async addConnection(workflowId: string, connectionData: {
    source_node_id: string;
    target_node_id: string;
    connection_type?: string;
    condition_expression?: string;
    label?: string;
    data_mapping?: any;
  }, userId: string): Promise<WorkflowConnection> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      const result = await client.query(`
        INSERT INTO workflow_connections (
          workflow_id, source_node_id, target_node_id, connection_type,
          condition_expression, label, data_mapping
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        workflowId,
        connectionData.source_node_id,
        connectionData.target_node_id,
        connectionData.connection_type || 'success',
        connectionData.condition_expression,
        connectionData.label,
        connectionData.data_mapping || {}
      ]);

      const connection = result.rows[0];
      
      // Log audit
      await this.logWorkflowAudit(client, workflowId, userId, 'create', 'connection', connection.id, null, connection);
      
      await client.query('COMMIT');
      
      this.logger.info('Connection added', { workflowId, connectionId: connection.id });
      
      return connection as WorkflowConnection;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to add connection', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async deleteConnection(connectionId: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get connection info for audit
      const connectionResult = await client.query(`
        SELECT wc.*, w.id as workflow_id 
        FROM workflow_connections wc 
        JOIN workflows w ON wc.workflow_id = w.id 
        WHERE wc.id = $1
      `, [connectionId]);
      
      const connection = connectionResult.rows[0];
      
      if (!connection) {
        throw new Error('Connection not found');
      }

      // Log audit before deletion
      await this.logWorkflowAudit(client, connection.workflow_id, userId, 'delete', 'connection', connectionId, connection, null);
      
      // Delete connection
      await client.query('DELETE FROM workflow_connections WHERE id = $1', [connectionId]);
      
      await client.query('COMMIT');
      
      this.logger.info('Connection deleted', { connectionId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to delete connection', { connectionId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Workflow Execution
   */

  async executeWorkflow(workflowId: string, triggerType: string, triggerData: any, userId?: string): Promise<string> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get workflow
      const workflowResult = await client.query(`
        SELECT w.*, t.id as team_id
        FROM workflows w
        JOIN teams t ON w.team_id = t.id
        WHERE w.id = $1 AND w.status IN ('active', 'published')
      `, [workflowId]);
      
      const workflow = workflowResult.rows[0];
      
      if (!workflow) {
        throw new Error('Workflow not found or not active');
      }

      // Check if workflow can be executed (max concurrent executions)
      const activeExecutions = await client.query(`
        SELECT COUNT(*) as count 
        FROM workflow_executions 
        WHERE workflow_id = $1 AND status = 'running'
      `, [workflowId]);
      
      const activeCount = parseInt(activeExecutions.rows[0].count);
      
      if (activeCount >= workflow.max_concurrent_executions) {
        throw new Error(`Maximum concurrent executions (${workflow.max_concurrent_executions}) reached`);
      }

      // Create execution record
      const executionResult = await client.query(`
        INSERT INTO workflow_executions (
          workflow_id, trigger_type, trigger_config, triggered_by, started_by,
          team_id, project_id, status, input_data, environment
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id
      `, [
        workflowId,
        triggerType,
        triggerData,
        userId,
        userId,
        workflow.team_id,
        workflow.project_id,
        'pending',
        triggerData,
        triggerData.environment || {}
      ]);

      const executionId = executionResult.rows[0].id;
      
      // Update workflow statistics
      await client.query(`
        UPDATE workflows 
        SET total_executions = total_executions + 1, updated_at = NOW()
        WHERE id = $1
      `, [workflowId]);
      
      await client.query('COMMIT');
      
      // Queue execution
      await this.executionQueue.add('execute-workflow', {
        executionId,
        workflowId,
        triggerType,
        triggerData
      });
      
      this.logger.info('Workflow execution started', { executionId, workflowId, triggerType });
      
      return executionId;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to start workflow execution', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async getExecution(executionId: string): Promise<WorkflowExecution> {
    const result = await this.pool.query('SELECT * FROM workflow_executions WHERE id = $1', [executionId]);
    
    if (result.rows.length === 0) {
      throw new Error('Execution not found');
    }
    
    return result.rows[0] as WorkflowExecution;
  }

  async getExecutionSteps(executionId: string): Promise<ExecutionStep[]> {
    const result = await this.pool.query(`
      SELECT wes.*, wn.name as node_name, wn.node_type
      FROM workflow_execution_steps wes
      JOIN workflow_nodes wn ON wes.node_id = wn.id
      WHERE wes.execution_id = $1
      ORDER BY wes.step_number
    `, [executionId]);
    
    return result.rows as ExecutionStep[];
  }

  async cancelExecution(executionId: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Update execution status
      await client.query(`
        UPDATE workflow_executions 
        SET status = 'cancelled', completed_at = NOW(), updated_at = NOW()
        WHERE id = $1 AND status IN ('pending', 'running')
      `, [executionId]);
      
      // Cancel any running steps
      await client.query(`
        UPDATE workflow_execution_steps 
        SET status = 'cancelled', completed_at = NOW()
        WHERE execution_id = $1 AND status IN ('pending', 'running')
      `, [executionId]);
      
      // Log audit
      const executionResult = await client.query(`
        SELECT we.workflow_id, we.team_id 
        FROM workflow_executions we 
        WHERE we.id = $1
      `, [executionId]);
      
      if (executionResult.rows.length > 0) {
        const { workflow_id, team_id } = executionResult.rows[0];
        await this.logWorkflowAudit(client, workflow_id, userId, 'cancel', 'execution', executionId, null, { executionId });
      }
      
      await client.query('COMMIT');
      
      this.logger.info('Execution cancelled', { executionId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to cancel execution', { executionId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async retryExecution(executionId: string, userId: string): Promise<string> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get original execution
      const originalResult = await this.getExecution(executionId);
      
      if (originalResult.retry_count >= originalResult.max_retries) {
        throw new Error('Maximum retry attempts reached');
      }
      
      // Create new execution
      const newExecutionResult = await client.query(`
        INSERT INTO workflow_executions (
          workflow_id, trigger_type, trigger_config, triggered_by, started_by,
          team_id, project_id, status, input_data, environment, retry_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
      `, [
        originalResult.workflow_id,
        'retry',
        originalResult.trigger_config,
        originalResult.triggered_by,
        userId,
        originalResult.team_id,
        originalResult.project_id,
        'pending',
        originalResult.input_data,
        originalResult.environment,
        originalResult.retry_count + 1
      ]);

      const newExecutionId = newExecutionResult.rows[0].id;
      
      // Update original execution
      await client.query(`
        UPDATE workflow_executions 
        SET retry_count = retry_count + 1, updated_at = NOW()
        WHERE id = $1
      `, [executionId]);
      
      await client.query('COMMIT');
      
      // Queue execution
      await this.executionQueue.add('execute-workflow', {
        executionId: newExecutionId,
        workflowId: originalResult.workflow_id,
        triggerType: 'retry',
        triggerData: originalResult.trigger_config
      });
      
      this.logger.info('Execution retry started', { originalExecutionId: executionId, newExecutionId });
      
      return newExecutionId;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to retry execution', { executionId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Trigger Management
   */

  async createTrigger(workflowId: string, triggerData: {
    name: string;
    trigger_type: string;
    webhook_method?: string;
    webhook_path?: string;
    webhook_headers?: any;
    webhook_auth_type?: string;
    webhook_auth_config?: any;
    cron_expression?: string;
    cron_timezone?: string;
    is_active?: boolean;
    event_type?: string;
    event_filters?: any;
    allow_manual_trigger?: boolean;
    config?: any;
    conditions?: any;
  }, userId: string): Promise<WorkflowTrigger> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');

      const result = await client.query(`
        INSERT INTO workflow_triggers (
          workflow_id, name, trigger_type, webhook_method, webhook_path,
          webhook_headers, webhook_auth_type, webhook_auth_config,
          cron_expression, cron_timezone, is_active, event_type,
          event_filters, allow_manual_trigger, config, conditions
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
        RETURNING *
      `, [
        workflowId,
        triggerData.name,
        triggerData.trigger_type,
        triggerData.webhook_method,
        triggerData.webhook_path,
        triggerData.webhook_headers || {},
        triggerData.webhook_auth_type,
        triggerData.webhook_auth_config || {},
        triggerData.cron_expression,
        triggerData.cron_timezone || 'UTC',
        triggerData.is_active !== false,
        triggerData.event_type,
        triggerData.event_filters || {},
        triggerData.allow_manual_trigger !== false,
        triggerData.config || {},
        triggerData.conditions || {}
      ]);

      const trigger = result.rows[0];
      
      // Log audit
      await this.logWorkflowAudit(client, workflowId, userId, 'create', 'trigger', trigger.id, null, trigger);
      
      // If cron trigger, schedule it
      if (trigger.trigger_type === 'cron' && trigger.is_active) {
        await this.scheduleCronJob(trigger);
      }
      
      await client.query('COMMIT');
      
      this.logger.info('Trigger created', { triggerId: trigger.id, workflowId });
      
      return trigger as WorkflowTrigger;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to create trigger', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Template Management
   */

  async createTemplate(templateData: {
    name: string;
    description: string;
    category: string;
    subcategory?: string;
    workflow_config: any;
    nodes: any[];
    connections: any[];
    tags?: string[];
    difficulty_level?: string;
    estimated_time_minutes?: number;
    created_by: string;
    team_id: string;
    is_public?: boolean;
  }): Promise<string> {
    const result = await this.pool.query(`
      INSERT INTO workflow_templates (
        name, description, category, subcategory, workflow_config,
        nodes, connections, tags, difficulty_level, estimated_time_minutes,
        created_by, team_id, is_public
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id
    `, [
      templateData.name,
      templateData.description,
      templateData.category,
      templateData.subcategory,
      templateData.workflow_config,
      templateData.nodes,
      templateData.connections,
      templateData.tags || [],
      templateData.difficulty_level || 'beginner',
      templateData.estimated_time_minutes,
      templateData.created_by,
      templateData.team_id,
      templateData.is_public || false
    ]);

    return result.rows[0].id;
  }

  async listTemplates(options: {
    category?: string;
    difficulty_level?: string;
    search?: string;
    public_only?: boolean;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ templates: any[]; total: number }> {
    let query = `
      SELECT 
        wt.*,
        u.username as creator_username
      FROM workflow_templates wt
      LEFT JOIN users u ON wt.created_by = u.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    let paramIndex = 1;

    if (options.category) {
      query += ` AND wt.category = $${paramIndex++}`;
      params.push(options.category);
    }

    if (options.difficulty_level) {
      query += ` AND wt.difficulty_level = $${paramIndex++}`;
      params.push(options.difficulty_level);
    }

    if (options.search) {
      query += ` AND (wt.name ILIKE $${paramIndex} OR wt.description ILIKE $${paramIndex})`;
      params.push(`%${options.search}%`);
    }

    if (options.public_only) {
      query += ` AND wt.is_public = true`;
    }

    query += ` ORDER BY wt.rating DESC, wt.usage_count DESC`;

    if (options.limit) {
      query += ` LIMIT $${paramIndex++}`;
      params.push(options.limit);
    }

    if (options.offset) {
      query += ` OFFSET $${paramIndex++}`;
      params.push(options.offset);
    }

    const result = await this.pool.query(query, params);

    return {
      templates: result.rows,
      total: result.rows.length
    };
  }

  /**
   * Analytics and Monitoring
   */

  async getWorkflowAnalytics(workflowId: string, days: number = 30): Promise<any> {
    const result = await this.pool.query(`
      SELECT 
        DATE_TRUNC('day', created_at) as date,
        COUNT(*) as total_executions,
        COUNT(*) FILTER (WHERE status = 'completed') as successful_executions,
        COUNT(*) FILTER (WHERE status = 'failed') as failed_executions,
        AVG(CASE WHEN duration_seconds IS NOT NULL THEN duration_seconds END) as avg_duration,
        MIN(CASE WHEN duration_seconds IS NOT NULL THEN duration_seconds END) as min_duration,
        MAX(CASE WHEN duration_seconds IS NOT NULL THEN duration_seconds END) as max_duration
      FROM workflow_executions
      WHERE workflow_id = $1 
        AND created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY date DESC
    `, [workflowId]);

    // Get recent executions
    const recentExecutions = await this.pool.query(`
      SELECT 
        id,
        status,
        trigger_type,
        started_at,
        completed_at,
        duration_seconds,
        error_message
      FROM workflow_executions
      WHERE workflow_id = $1
      ORDER BY created_at DESC
      LIMIT 10
    `, [workflowId]);

    // Get most used nodes
    const nodeUsage = await this.pool.query(`
      SELECT 
        wn.name,
        wn.node_type,
        wn.category,
        COUNT(*) as usage_count
      FROM workflow_execution_steps wes
      JOIN workflow_nodes wn ON wes.node_id = wn.id
      JOIN workflow_executions we ON wes.execution_id = we.id
      WHERE we.workflow_id = $1
        AND wes.status = 'completed'
        AND wes.created_at >= NOW() - INTERVAL '${days} days'
      GROUP BY wn.id, wn.name, wn.node_type, wn.category
      ORDER BY usage_count DESC
      LIMIT 10
    `, [workflowId]);

    return {
      timeSeriesData: result.rows,
      recentExecutions: recentExecutions.rows,
      nodeUsage: nodeUsage.rows
    };
  }

  async updateWorkflowStats(workflowId: string): Promise<void> {
    const result = await this.pool.query(`
      SELECT 
        COUNT(*) as total_executions,
        COUNT(*) FILTER (WHERE status = 'completed') as successful_executions,
        AVG(CASE WHEN duration_seconds IS NOT NULL THEN duration_seconds END) as avg_duration
      FROM workflow_executions
      WHERE workflow_id = $1
    `, [workflowId]);

    const stats = result.rows[0];
    const successRate = stats.total_executions > 0 
      ? stats.successful_executions / stats.total_executions 
      : 0;

    await this.pool.query(`
      UPDATE workflows SET 
        total_executions = $2,
        success_rate = $3,
        average_duration = $4,
        updated_at = NOW()
      WHERE id = $1
    `, [
      workflowId,
      stats.total_executions,
      successRate,
      stats.avg_duration || 0
    ]);
  }

  /**
   * Worker Initialization
   */

  private initializeWorkers(): void {
    // HTTP Request Worker
    const httpWorker = new Worker('workflow-executions', async (job: Job) => {
      if (job.name === 'execute-workflow') {
        return await this.executeWorkflowJob(job.data);
      }
      return null;
    }, {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });

    httpWorker.on('completed', (job) => {
      this.logger.info('Job completed', { jobId: job.id, name: job.name });
    });

    httpWorker.on('failed', (job, err) => {
      this.logger.error('Job failed', { jobId: job?.id, name: job?.name, error: err.message });
    });

    this.workers.set('http', httpWorker);
  }

  /**
   * Workflow Execution Core
   */

  private async executeWorkflowJob(data: {
    executionId: string;
    workflowId: string;
    triggerType: string;
    triggerData: any;
  }): Promise<void> {
    const { executionId, workflowId, triggerType, triggerData } = data;
    
    const client = await this.pool.connect();
    
    try {
      // Get workflow with nodes and connections
      const workflow = await this.getWorkflow(workflowId, '');
      
      if (!workflow.nodes || workflow.nodes.length === 0) {
        throw new Error('Workflow has no nodes');
      }

      // Update execution status
      await client.query(`
        UPDATE workflow_executions 
        SET status = 'running', started_at = NOW(), updated_at = NOW()
        WHERE id = $1
      `, [executionId]);

      // Emit real-time status update
      if (this.io) {
        this.io.emit('workflow-execution-started', {
          executionId,
          workflowId,
          triggerType
        });
      }

      // Create execution context
      const context = {
        variables: workflow.variables || {},
        data: triggerData,
        environment: triggerData.environment || {},
        userId: triggerData.userId
      };

      // Find starting nodes (trigger nodes)
      const triggerNodes = workflow.nodes.filter(node => 
        node.node_type.includes('trigger') || node.node_type === 'manual_trigger'
      );

      if (triggerNodes.length === 0) {
        throw new Error('No trigger nodes found in workflow');
      }

      // Execute nodes in sequence/parallel based on connections
      const executionSteps: ExecutionStep[] = [];
      await this.executeNodeSequence(
        workflow,
        triggerNodes,
        executionId,
        context,
        executionSteps,
        0
      );

      // Update execution status
      await client.query(`
        UPDATE workflow_executions 
        SET status = 'completed', completed_at = NOW(), 
            duration_seconds = EXTRACT(EPOCH FROM NOW() - started_at),
            steps_completed = $2,
            success_rate = 1.0,
            updated_at = NOW()
        WHERE id = $1
      `, [executionId, executionSteps.length]);

      // Emit completion event
      if (this.io) {
        this.io.emit('workflow-execution-completed', {
          executionId,
          workflowId,
          stepsCompleted: executionSteps.length
        });
      }

      // Update workflow statistics
      await this.updateWorkflowStats(workflowId);

      this.logger.info('Workflow execution completed successfully', { executionId, workflowId });

    } catch (error) {
      this.logger.error('Workflow execution failed', { executionId, workflowId, error });
      
      // Update execution status
      await client.query(`
        UPDATE workflow_executions 
        SET status = 'failed', completed_at = NOW(), 
            error_message = $3, updated_at = NOW()
        WHERE id = $1
      `, [executionId, error.message]);
      
      // Emit failure event
      if (this.io) {
        this.io.emit('workflow-execution-failed', {
          executionId,
          workflowId,
          error: error.message
        });
      }
      
      throw error;
    } finally {
      client.release();
    }
  }

  private async executeNodeSequence(
    workflow: any,
    nodes: WorkflowNode[],
    executionId: string,
    context: any,
    executionSteps: ExecutionStep[],
    startStep: number
  ): Promise<void> {
    
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      
      try {
        // Create execution step record
        const stepResult = await this.pool.query(`
          INSERT INTO workflow_execution_steps (
            execution_id, node_id, step_number, status
          ) VALUES ($1, $2, $3, $4)
          RETURNING *
        `, [executionId, node.id, startStep + i, 'running']);

        const step = stepResult.rows[0] as ExecutionStep;
        
        const startTime = Date.now();
        
        // Execute node based on type
        let outputData;
        
        switch (node.category) {
          case 'api':
            outputData = await this.executeApiNode(node, context);
            break;
          case 'database':
            outputData = await this.executeDatabaseNode(node, context);
            break;
          case 'communication':
            outputData = await this.executeCommunicationNode(node, context);
            break;
          case 'logic':
            outputData = await this.executeLogicNode(node, context);
            break;
          case 'utility':
            outputData = await this.executeUtilityNode(node, context);
            break;
          default:
            outputData = await this.executeGenericNode(node, context);
        }
        
        const duration = Date.now() - startTime;
        
        // Update step with results
        await this.pool.query(`
          UPDATE workflow_execution_steps 
          SET status = 'completed', completed_at = NOW(), duration_ms = $2,
              input_data = $3, output_data = $4, updated_at = NOW()
          WHERE id = $1
        `, [step.id, duration, context.data, outputData]);
        
        // Update context with output
        context.data = { ...context.data, ...outputData };
        
        executionSteps.push({ ...step, output_data: outputData } as ExecutionStep);
        
        // Check for conditional connections
        const nextNodes = this.getNextNodes(workflow, node.id, outputData);
        
        if (nextNodes.length > 0) {
          await this.executeNodeSequence(workflow, nextNodes, executionId, context, executionSteps, startStep + i + 1);
        }
        
      } catch (error) {
        this.logger.error('Node execution failed', { 
          executionId, 
          nodeId: node.id, 
          nodeName: node.name, 
          error: error.message 
        });
        
        // Update step with error
        await this.pool.query(`
          UPDATE workflow_execution_steps 
          SET status = 'failed', completed_at = NOW(),
              error_message = $2, error_stack = $3, updated_at = NOW()
          WHERE id = $1
        `, [step.id, error.message, error.stack]);
        
        // Handle error based on node configuration
        const shouldRetry = await this.handleNodeError(node, error, context);
        
        if (!shouldRetry) {
          // Check for error connections
          const errorNodes = this.getNextNodes(workflow, node.id, null, 'error');
          
          if (errorNodes.length > 0) {
            await this.executeNodeSequence(workflow, errorNodes, executionId, context, executionSteps, startStep + i + 1);
          } else {
            throw error; // Propagate error if no error handling
          }
        }
      }
    }
  }

  private getNextNodes(workflow: any, currentNodeId: string, outputData?: any, connectionType?: string): WorkflowNode[] {
    const connections = workflow.connections.filter(conn => conn.source_node_id === currentNodeId);
    
    if (connectionType) {
      return connections
        .filter(conn => conn.connection_type === connectionType)
        .map(conn => workflow.nodes.find(node => node.id === conn.target_node_id))
        .filter(node => node);
    }
    
    // Check conditional expressions for success connections
    const successConnections = connections.filter(conn => conn.connection_type === 'success');
    
    for (const conn of successConnections) {
      if (conn.condition_expression) {
        try {
          // Evaluate condition (simple example - you might want to use a proper expression parser)
          if (this.evaluateCondition(conn.condition_expression, outputData)) {
            const targetNode = workflow.nodes.find(node => node.id === conn.target_node_id);
            if (targetNode) return [targetNode];
          }
        } catch (error) {
          this.logger.warn('Failed to evaluate condition', { condition: conn.condition_expression, error });
        }
      } else {
        // No condition means unconditional
        const targetNode = workflow.nodes.find(node => node.id === conn.target_node_id);
        if (targetNode) return [targetNode];
      }
    }
    
    return [];
  }

  private evaluateCondition(condition: string, data: any): boolean {
    try {
      // This is a simple implementation - you might want to use a proper expression parser
      // like expr-eval or similar for production use
      if (condition.includes('==')) {
        const [left, right] = condition.split('==').map(s => s.trim());
        return this.resolveVariable(left, data) == this.resolveVariable(right, data);
      } else if (condition.includes('!=')) {
        const [left, right] = condition.split('!=').map(s => s.trim());
        return this.resolveVariable(left, data) != this.resolveVariable(right, data);
      } else if (condition.includes('>')) {
        const [left, right] = condition.split('>').map(s => s.trim());
        return this.resolveVariable(left, data) > this.resolveVariable(right, data);
      } else if (condition.includes('<')) {
        const [left, right] = condition.split('<').map(s => s.trim());
        return this.resolveVariable(left, data) < this.resolveVariable(right, data);
      }
      
      // Simple boolean check
      return !!this.resolveVariable(condition, data);
    } catch (error) {
      this.logger.warn('Failed to evaluate condition', { condition, error });
      return false;
    }
  }

  private resolveVariable(path: string, data: any): any {
    // Simple variable resolution (e.g., data.user.name -> data.user.name)
    try {
      const parts = path.replace(/[{}]/g, '').split('.');
      let current = data;
      
      for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
          current = current[part];
        } else {
          return undefined;
        }
      }
      
      return current;
    } catch (error) {
      return undefined;
    }
  }

  /**
   * Node Execution Handlers
   */

  private async executeApiNode(node: WorkflowNode, context: any): Promise<any> {
    const config = node.config || {};
    
    if (node.node_type === 'http_request') {
      const {
        method = 'GET',
        url,
        headers = {},
        body,
        auth_type,
        auth_config = {}
      } = config;
      
      // Add authentication headers
      const finalHeaders = { ...headers };
      
      if (auth_type === 'bearer' && auth_config.token) {
        finalHeaders['Authorization'] = `Bearer ${auth_config.token}`;
      } else if (auth_type === 'api_key') {
        const { key_name = 'X-API-Key', key_value } = auth_config;
        finalHeaders[key_name] = key_value;
      }
      
      const fetchOptions: any = {
        method,
        headers: finalHeaders
      };
      
      if (body && method !== 'GET') {
        fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
        finalHeaders['Content-Type'] = 'application/json';
      }
      
      const response = await fetch(url, fetchOptions);
      const responseData = await response.json().catch(() => null);
      
      return {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        success: response.ok
      };
    }
    
    if (node.node_type === 'send_webhook') {
      const { url, method = 'POST', headers = {}, payload } = config;
      
      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload)
      });
      
      return {
        status: response.status,
        statusText: response.statusText,
        success: response.ok
      };
    }
    
    throw new Error(`Unsupported API node type: ${node.node_type}`);
  }

  private async executeDatabaseNode(node: WorkflowNode, context: any): Promise<any> {
    const config = node.config || {};
    
    if (node.node_type === 'database_query') {
      const { query, parameters = [], connection_string } = config;
      
      // Use connection string or default from environment
      const db = new Pool({
        connectionString: connection_string || process.env.DATABASE_URL
      });
      
      try {
        const result = await db.query(query, parameters);
        
        return {
          rows: result.rows,
          rowCount: result.rowCount,
          fields: result.fields
        };
      } finally {
        await db.end();
      }
    }
    
    throw new Error(`Unsupported database node type: ${node.node_type}`);
  }

  private async executeCommunicationNode(node: WorkflowNode, context: any): Promise<any> {
    const config = node.config || {};
    
    if (node.node_type === 'send_email') {
      const {
        to,
        subject,
        body,
        from,
        smtp_config = {}
      } = config;
      
      const transporter = nodemailer.createTransporter({
        host: smtp_config.host,
        port: smtp_config.port,
        secure: smtp_config.secure,
        auth: smtp_config.user ? {
          user: smtp_config.user,
          pass: smtp_config.pass
        } : undefined
      });
      
      const info = await transporter.sendMail({
        from: from || smtp_config.from,
        to,
        subject,
        html: body
      });
      
      return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected
      };
    }
    
    if (node.node_type === 'send_slack') {
      const { webhook_url, channel, text, username, icon_emoji } = config;
      
      const payload = {
        channel,
        text,
        username,
        icon_emoji
      };
      
      const response = await fetch(webhook_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      return {
        success: response.ok,
        status: response.status
      };
    }
    
    throw new Error(`Unsupported communication node type: ${node.node_type}`);
  }

  private async executeLogicNode(node: WorkflowNode, context: any): Promise<any> {
    const config = node.config || {};
    
    if (node.node_type === 'condition') {
      const { condition, true_value, false_value } = config;
      
      const result = this.evaluateCondition(condition, context.data);
      
      return {
        condition_result: result,
        output: result ? true_value : false_value
      };
    }
    
    if (node.node_type === 'delay') {
      const { duration_seconds } = config;
      
      await new Promise(resolve => setTimeout(resolve, duration_seconds * 1000));
      
      return {
        delayed_seconds: duration_seconds,
        message: `Delayed for ${duration_seconds} seconds`
      };
    }
    
    if (node.node_type === 'set_variable') {
      const { variable_name, variable_value, scope = 'workflow' } = config;
      
      context.variables[variable_name] = this.resolveVariable(variable_value, context.data);
      
      return {
        variable_name,
        variable_value: context.variables[variable_name],
        scope
      };
    }
    
    if (node.node_type === 'get_variable') {
      const { variable_name } = config;
      
      return {
        variable_name,
        variable_value: context.variables[variable_name]
      };
    }
    
    throw new Error(`Unsupported logic node type: ${node.node_type}`);
  }

  private async executeUtilityNode(node: WorkflowNode, context: any): Promise<any> {
    const config = node.config || {};
    
    if (node.node_type === 'log_message') {
      const { level = 'info', message, data } = config;
      
      const logData = {
        level,
        message: this.resolveTemplate(message, context.data),
        data: data ? this.resolveTemplate(JSON.stringify(data), context.data) : null,
        nodeId: node.id,
        timestamp: new Date().toISOString()
      };
      
      this.logger.log(level, 'Workflow log message', logData);
      
      return logData;
    }
    
    throw new Error(`Unsupported utility node type: ${node.node_type}`);
  }

  private async executeGenericNode(node: WorkflowNode, context: any): Promise<any> {
    // For node types not specifically handled, return the input data
    return {
      message: `Node '${node.name}' executed successfully`,
      input_data: context.data,
      node_id: node.id,
      node_type: node.node_type
    };
  }

  private async handleNodeError(node: WorkflowNode, error: Error, context: any): Promise<boolean> {
    const errorHandling = node.error_handling || { strategy: 'fail', retry: false };
    
    if (errorHandling.retry && node.retry_count > 0) {
      // Implementation would go here for retry logic
      return true;
    }
    
    return false;
  }

  /**
   * Template Resolution
   */

  private resolveTemplate(template: string, data: any): string {
    if (!template) return '';
    
    return template.replace(/\{([^}]+)\}/g, (match, path) => {
      const value = this.resolveVariable(path, data);
      return value !== undefined ? String(value) : match;
    });
  }

  /**
   * Cron Job Management
   */

  private async loadCronJobs(): Promise<void> {
    const result = await this.pool.query(`
      SELECT * FROM workflow_triggers 
      WHERE trigger_type = 'cron' AND is_active = true
    `);
    
    for (const trigger of result.rows) {
      await this.scheduleCronJob(trigger);
    }
  }

  private async scheduleCronJob(trigger: any): Promise<void> {
    try {
      const task = cron.schedule(trigger.cron_expression, async () => {
        await this.executeWorkflow(
          trigger.workflow_id,
          'cron',
          { trigger_id: trigger.id },
          null
        );
      }, {
        timezone: trigger.cron_timezone || 'UTC'
      });
      
      this.cronJobs.set(trigger.id, task);
      
      this.logger.info('Cron job scheduled', { 
        triggerId: trigger.id, 
        workflowId: trigger.workflow_id,
        expression: trigger.cron_expression 
      });
    } catch (error) {
      this.logger.error('Failed to schedule cron job', { trigger, error });
    }
  }

  private async unscheduleCronJob(triggerId: string): Promise<void> {
    const task = this.cronJobs.get(triggerId);
    
    if (task) {
      task.destroy();
      this.cronJobs.delete(triggerId);
      
      this.logger.info('Cron job unscheduled', { triggerId });
    }
  }

  /**
   * Audit Logging
   */

  private async logWorkflowAudit(
    client: any,
    workflowId: string,
    userId: string,
    action: string,
    resourceType: string,
    resourceId: string,
    oldValues: any,
    newValues: any
  ): Promise<void> {
    await client.query(`
      INSERT INTO workflow_audit_logs (
        workflow_id, user_id, action, resource_type, resource_id,
        old_values, new_values
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      workflowId,
      userId,
      action,
      resourceType,
      resourceId,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null
    ]);
  }

  /**
   * Cleanup and Shutdown
   */

  async shutdown(): Promise<void> {
    // Stop all cron jobs
    for (const [triggerId, task] of this.cronJobs) {
      task.destroy();
    }
    this.cronJobs.clear();
    
    // Close all workers
    for (const [name, worker] of this.workers) {
      await worker.close();
    }
    this.workers.clear();
    
    // Close queue connection
    await this.executionQueue.close();
    
    this.logger.info('Workflow service shutdown complete');
  }
}

export default WorkflowService;