/**
 * Review and Approval Workflow Service
 * 
 * Comprehensive approval workflow management with:
 * - Multi-level approval processes
 * - Conditional approval logic
 * - Notification system (email, in-app, mobile)
 * - Reviewer assignment and escalation
 * - Audit trails and history
 * - Bulk approval operations
 * - Template management
 * - Analytics and reporting
 * - External system integration
 */

import { Pool } from 'pg';
import { Queue, Worker, Job } from 'bullmq';
import cron from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import winston from 'winston';
import fetch from 'node-fetch';
import * as nodemailer from 'nodemailer';
import { Server as SocketIOServer } from 'socket.io';

interface ApprovalWorkflow {
  id: string;
  name: string;
  description?: string;
  team_id: string;
  project_id?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  workflow_type: 'sequential' | 'parallel' | 'conditional' | 'matrix';
  config: any;
  triggers: ApprovalTrigger[];
  steps: ApprovalStep[];
  rules: ApprovalRule[];
  settings: any;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

interface ApprovalTrigger {
  id: string;
  workflow_id: string;
  name: string;
  trigger_type: 'manual' | 'automatic' | 'scheduled' | 'event_based' | 'api';
  conditions: any;
  config: any;
  is_active: boolean;
}

interface ApprovalStep {
  id: string;
  workflow_id: string;
  name: string;
  step_type: 'approval' | 'review' | 'notification' | 'escalation' | 'condition';
  order_index: number;
  config: {
    approvers: Reviewer[];
    approval_criteria: any;
    timeout_settings: any;
    escalation_rules: any;
    notification_settings: any;
  };
  conditions?: any;
  is_active: boolean;
}

interface Reviewer {
  id: string;
  user_id?: string;
  role_id?: string;
  external_reviewer_id?: string;
  approval_type: 'required' | 'optional' | 'final';
  weight: number;
  fallback_approvers?: string[];
  delegated_to?: string;
}

interface ApprovalRequest {
  id: string;
  workflow_id: string;
  title: string;
  description?: string;
  requester_id: string;
  requester_team_id: string;
  project_id?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled' | 'escalated';
  current_step_id?: string;
  submitted_at: Date;
  due_date?: Date;
  completed_at?: Date;
  data: any;
  attachments: any[];
  metadata: any;
}

interface Approval {
  id: string;
  request_id: string;
  step_id: string;
  reviewer_id: string;
  reviewer_type: 'user' | 'role' | 'external';
  status: 'pending' | 'approved' | 'rejected' | 'delegated' | 'escalated';
  decision?: 'approve' | 'reject';
  comments?: string;
  conditions?: any;
  submitted_at?: Date;
  deadline?: Date;
  escalated_at?: Date;
  escalation_level?: number;
  delegation_history: any[];
  metadata: any;
}

interface Notification {
  id: string;
  type: 'email' | 'in_app' | 'mobile_push' | 'webhook' | 'sms';
  recipient_type: 'user' | 'role' | 'team' | 'external';
  recipient_id: string;
  template_id: string;
  subject: string;
  content: any;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'sent' | 'delivered' | 'failed' | 'read';
  scheduled_at?: Date;
  sent_at?: Date;
  delivered_at?: Date;
  read_at?: Date;
  retry_count: number;
  max_retries: number;
  metadata: any;
}

interface ApprovalRule {
  id: string;
  workflow_id: string;
  name: string;
  rule_type: 'routing' | 'escalation' | 'conditional' | 'deadline' | 'notification';
  conditions: any;
  actions: any;
  priority: number;
  is_active: boolean;
  metadata: any;
}

interface ApprovalTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  workflow_config: any;
  steps: any[];
  rules: any[];
  variables: any;
  tags: string[];
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  estimated_time_minutes?: number;
  created_by: string;
  team_id: string;
  is_public: boolean;
  rating: number;
  usage_count: number;
  created_at: Date;
  updated_at: Date;
}

export class ApprovalService {
  private pool: Pool;
  private logger: winston.Logger;
  private notificationQueue: Queue;
  private workers: Map<string, Worker>;
  private cronJobs: Map<string, cron.ScheduledTask>;
  private io?: SocketIOServer;
  private emailTransporter: nodemailer.Transporter;
  private activeRequests: Map<string, {
    request: ApprovalRequest;
    currentStep: number;
    approvers: Map<string, Approval>;
    startTime: Date;
  }>;

  constructor(pool: Pool, io?: SocketIOServer) {
    this.pool = pool;
    this.io = io;
    this.workers = new Map();
    this.cronJobs = new Map();
    this.activeRequests = new Map();

    // Initialize logger
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      transports: [
        new winston.transports.File({ filename: 'logs/approvals.log' }),
        new winston.transports.Console()
      ]
    });

    // Initialize notification queue
    this.notificationQueue = new Queue('approval-notifications', {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });

    // Initialize email transporter
    this.emailTransporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'localhost',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    // Start workers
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
    workflow_type: string;
    config?: any;
    steps: any[];
    rules?: any[];
    settings?: any;
    created_by: string;
  }): Promise<{ id: string; version: number }> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const result = await client.query(`
        INSERT INTO approval_workflows (
          name, description, team_id, project_id, workflow_type, 
          config, settings, status, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id, version
      `, [
        workflowData.name,
        workflowData.description,
        workflowData.team_id,
        workflowData.project_id,
        workflowData.workflow_type,
        workflowData.config || {},
        workflowData.settings || {},
        'draft',
        workflowData.created_by
      ]);

      const workflow = result.rows[0];
      const workflowId = workflow.id;

      // Create approval steps
      for (const [index, step] of workflowData.steps.entries()) {
        await client.query(`
          INSERT INTO approval_steps (
            workflow_id, name, step_type, order_index, config, is_active
          ) VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          workflowId,
          step.name,
          step.step_type,
          index,
          step.config || {},
          step.is_active !== false
        ]);
      }

      // Create approval rules if provided
      if (workflowData.rules) {
        for (const rule of workflowData.rules) {
          await client.query(`
            INSERT INTO approval_rules (
              workflow_id, name, rule_type, conditions, actions, priority, is_active
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          `, [
            workflowId,
            rule.name,
            rule.rule_type,
            rule.conditions || {},
            rule.actions || {},
            rule.priority || 0,
            rule.is_active !== false
          ]);
        }
      }

      // Create audit log
      await this.logApprovalAudit(client, workflowId, workflowData.created_by, 'create', 'workflow', workflowId, null, workflowData);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval workflow created', { workflowId, name: workflowData.name });
      
      return { id: workflowId, version: workflow.version };
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to create approval workflow', { error, name: workflowData.name });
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
      const currentResult = await client.query('SELECT * FROM approval_workflows WHERE id = $1', [workflowId]);
      const currentWorkflow = currentResult.rows[0];
      
      if (!currentWorkflow) {
        throw new Error('Workflow not found');
      }

      // Update workflow
      const updateFields = Object.keys(updates);
      const setClause = updateFields.map((field, index) => `${field} = $${index + 2}`).join(', ');
      const values = [workflowId, ...updateFields.map(field => updates[field])];

      await client.query(`
        UPDATE approval_workflows SET ${setClause}, updated_at = NOW() 
        WHERE id = $1
      `, values);
      
      // Log audit
      await this.logApprovalAudit(client, workflowId, userId, 'update', 'workflow', workflowId, currentWorkflow, updates);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval workflow updated', { workflowId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to update approval workflow', { workflowId, error });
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
      const workflowResult = await client.query('SELECT * FROM approval_workflows WHERE id = $1', [workflowId]);
      const workflow = workflowResult.rows[0];
      
      if (!workflow) {
        throw new Error('Workflow not found');
      }

      await this.logApprovalAudit(client, workflowId, userId, 'delete', 'workflow', workflowId, workflow, null);
      
      // Delete workflow (cascade will delete related records)
      await client.query('DELETE FROM approval_workflows WHERE id = $1', [workflowId]);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval workflow deleted', { workflowId, userId });
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to delete approval workflow', { workflowId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  async getWorkflow(workflowId: string): Promise<ApprovalWorkflow> {
    const result = await this.pool.query(`
      SELECT 
        aw.*,
        json_agg(
          json_build_object(
            'id', ast.id,
            'name', ast.name,
            'step_type', ast.step_type,
            'order_index', ast.order_index,
            'config', ast.config,
            'conditions', ast.conditions,
            'is_active', ast.is_active
          )
          ORDER BY ast.order_index
        ) as steps,
        json_agg(
          json_build_object(
            'id', ar.id,
            'name', ar.name,
            'rule_type', ar.rule_type,
            'conditions', ar.conditions,
            'actions', ar.actions,
            'priority', ar.priority,
            'is_active', ar.is_active
          )
        ) as rules
      FROM approval_workflows aw
      LEFT JOIN approval_steps ast ON aw.id = ast.workflow_id AND ast.is_active = true
      LEFT JOIN approval_rules ar ON aw.id = ar.workflow_id AND ar.is_active = true
      WHERE aw.id = $1
      GROUP BY aw.id
    `, [workflowId]);

    if (result.rows.length === 0) {
      throw new Error('Workflow not found');
    }

    const workflow = result.rows[0];
    
    // Parse JSON fields
    workflow.steps = workflow.steps?.filter(step => step.id) || [];
    workflow.rules = workflow.rules?.filter(rule => rule.id) || [];
    
    return workflow as ApprovalWorkflow;
  }

  async listWorkflows(teamId: string, options: {
    status?: string;
    workflow_type?: string;
    search?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ workflows: ApprovalWorkflow[]; total: number }> {
    let query = `
      SELECT 
        aw.*,
        u.username as creator_username,
        COUNT(DISTINCT ar.id) as request_count,
        COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'approved') as approved_count,
        COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'rejected') as rejected_count
      FROM approval_workflows aw
      LEFT JOIN users u ON aw.created_by = u.id
      LEFT JOIN approval_requests ar ON aw.id = ar.workflow_id
      WHERE aw.team_id = $1
    `;
    
    const params: any[] = [teamId];
    let paramIndex = 2;

    if (options.status) {
      query += ` AND aw.status = $${paramIndex++}`;
      params.push(options.status);
    }

    if (options.workflow_type) {
      query += ` AND aw.workflow_type = $${paramIndex++}`;
      params.push(options.workflow_type);
    }

    if (options.search) {
      query += ` AND (aw.name ILIKE $${paramIndex} OR aw.description ILIKE $${paramIndex})`;
      params.push(`%${options.search}%`);
    }

    query += `
      GROUP BY aw.id, u.username
      ORDER BY aw.updated_at DESC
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
   * Approval Request Management
   */

  async createApprovalRequest(requestData: {
    workflow_id: string;
    title: string;
    description?: string;
    requester_id: string;
    priority?: string;
    due_date?: Date;
    data?: any;
    attachments?: any[];
    metadata?: any;
  }): Promise<string> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get workflow to determine requester team
      const workflowResult = await client.query(`
        SELECT team_id, project_id FROM approval_workflows WHERE id = $1 AND status = 'active'
      `, [requestData.workflow_id]);
      
      const workflow = workflowResult.rows[0];
      
      if (!workflow) {
        throw new Error('Active workflow not found');
      }

      // Create approval request
      const result = await client.query(`
        INSERT INTO approval_requests (
          workflow_id, title, description, requester_id, requester_team_id,
          project_id, priority, due_date, data, attachments, metadata, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING id
      `, [
        requestData.workflow_id,
        requestData.title,
        requestData.description,
        requestData.requester_id,
        workflow.team_id,
        workflow.project_id || requestData.project_id,
        requestData.priority || 'medium',
        requestData.due_date,
        requestData.data || {},
        requestData.attachments || [],
        requestData.metadata || {},
        'pending'
      ]);

      const requestId = result.rows[0].id;
      
      // Initialize approval process
      await this.initializeApprovalProcess(requestId);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval request created', { requestId, workflowId: requestData.workflow_id });
      
      return requestId;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to create approval request', { error, workflowId: requestData.workflow_id });
      throw error;
    } finally {
      client.release();
    }
  }

  private async initializeApprovalProcess(requestId: string): Promise<void> {
    // Get approval request with workflow steps
    const result = await this.pool.query(`
      SELECT 
        ar.*,
        aw.steps,
        aw.workflow_type
      FROM approval_requests ar
      JOIN approval_workflows aw ON ar.workflow_id = aw.id
      WHERE ar.id = $1
    `, [requestId]);

    const request = result.rows[0];
    const steps = request.steps || [];

    if (steps.length === 0) {
      throw new Error('Workflow has no active steps');
    }

    // Create approval records for first step
    const firstStep = steps[0];
    await this.createApprovalsForStep(requestId, firstStep.id, firstStep.config);

    // Update request status and current step
    await this.pool.query(`
      UPDATE approval_requests 
      SET status = 'in_review', current_step_id = $2, submitted_at = NOW()
      WHERE id = $1
    `, [requestId, firstStep.id]);

    // Send notifications
    await this.sendStepNotifications(requestId, firstStep.id, 'started');
  }

  private async createApprovalsForStep(requestId: string, stepId: string, stepConfig: any): Promise<void> {
    const approvers = stepConfig.approvers || [];

    for (const approver of approvers) {
      await this.pool.query(`
        INSERT INTO approvals (
          request_id, step_id, reviewer_id, reviewer_type, 
          status, deadline, metadata
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        requestId,
        stepId,
        approver.user_id || approver.role_id || approver.external_reviewer_id,
        approver.user_id ? 'user' : approver.role_id ? 'role' : 'external',
        'pending',
        this.calculateDeadline(stepConfig.timeout_settings),
        { weight: approver.weight, approval_type: approver.approval_type }
      ]);
    }
  }

  private calculateDeadline(timeoutSettings: any): Date | null {
    if (!timeoutSettings?.deadline_hours) return null;
    
    const deadline = new Date();
    deadline.setHours(deadline.getHours() + timeoutSettings.deadline_hours);
    return deadline;
  }

  /**
   * Approval Decision Making
   */

  async makeApprovalDecision(approvalId: string, decision: 'approve' | 'reject', userId: string, comments?: string, conditions?: any): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get approval record
      const approvalResult = await this.pool.query(`
        SELECT 
          a.*,
          ar.workflow_id,
          ar.current_step_id,
          ar.status as request_status
        FROM approvals a
        JOIN approval_requests ar ON a.request_id = ar.id
        WHERE a.id = $1 AND a.status = 'pending'
      `, [approvalId]);
      
      const approval = approvalResult.rows[0];
      
      if (!approval) {
        throw new Error('Pending approval not found');
      }

      // Verify user has permission to make this decision
      const hasPermission = await this.verifyApprovalPermission(approvalId, userId);
      if (!hasPermission) {
        throw new Error('User does not have permission to make this approval decision');
      }

      // Update approval record
      await this.pool.query(`
        UPDATE approvals 
        SET status = $2, decision = $3, comments = $4, conditions = $5, 
            submitted_at = NOW(), metadata = metadata || $6
        WHERE id = $1
      `, [
        approvalId,
        decision === 'approve' ? 'approved' : 'rejected',
        decision,
        comments,
        conditions || {},
        JSON.stringify({ decided_by: userId, decided_at: new Date().toISOString() })
      ]);

      // Check if step is complete
      await this.evaluateStepCompletion(approval.request_id, approval.current_step_id);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval decision made', { 
        approvalId, 
        decision, 
        userId, 
        requestId: approval.request_id 
      });

      // Send notifications
      await this.sendApprovalNotifications(approvalId, decision);
      
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to make approval decision', { approvalId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  private async verifyApprovalPermission(approvalId: string, userId: string): Promise<boolean> {
    const result = await this.pool.query(`
      SELECT 
        a.reviewer_id,
        a.reviewer_type,
        ur.user_id as role_user_id
      FROM approvals a
      LEFT JOIN user_roles ur ON a.reviewer_id = ur.role_id
      WHERE a.id = $1 AND (
        (a.reviewer_type = 'user' AND a.reviewer_id = $2) OR
        (a.reviewer_type = 'role' AND ur.user_id = $2) OR
        (a.reviewer_type = 'external' AND false) -- External approvers would need separate logic
      )
    `, [approvalId, userId]);

    return result.rows.length > 0;
  }

  private async evaluateStepCompletion(requestId: string, stepId: string): Promise<void> {
    // Get all approvals for this step
    const approvalsResult = await this.pool.query(`
      SELECT 
        a.*,
        a.metadata->>'approval_type' as approval_type,
        a.metadata->>'weight' as weight
      FROM approvals a
      WHERE a.request_id = $1 AND a.step_id = $2
    `, [requestId, stepId]);

    const approvals = approvalsResult.rows;
    const pendingApprovals = approvals.filter(a => a.status === 'pending');
    const approvedApprovals = approvals.filter(a => a.status === 'approved');
    const rejectedApprovals = approvals.filter(a => a.status === 'rejected');

    // Check if any rejection occurred
    if (rejectedApprovals.length > 0) {
      await this.completeStepAsRejected(requestId, stepId, rejectedApprovals);
      return;
    }

    // Check if all required approvals are obtained
    const requiredApprovals = approvals.filter(a => a.approval_type === 'required');
    const optionalApprovals = approvals.filter(a => a.approval_type === 'optional');
    const finalApprovals = approvals.filter(a => a.approval_type === 'final');

    let stepComplete = false;
    let allApproved = false;

    if (finalApprovals.length > 0) {
      // Final approval required
      stepComplete = finalApprovals.every(a => a.status === 'approved');
      allApproved = stepComplete;
    } else if (requiredApprovals.length > 0) {
      // All required approvals needed
      stepComplete = requiredApprovals.every(a => a.status === 'approved') && pendingApprovals.length === 0;
      allApproved = stepComplete;
    } else {
      // At least one approval needed
      stepComplete = approvedApprovals.length > 0 && pendingApprovals.length === 0;
      allApproved = approvedApprovals.length === approvals.length;
    }

    if (stepComplete) {
      if (allApproved) {
        await this.completeStepAsApproved(requestId, stepId);
      } else {
        await this.completeStepAsPartial(requestId, stepId);
      }
    }
  }

  private async completeStepAsApproved(requestId: string, stepId: string): Promise<void> {
    // Check if this is the last step
    const nextStepResult = await this.pool.query(`
      SELECT id FROM approval_steps 
      WHERE workflow_id = (SELECT workflow_id FROM approval_requests WHERE id = $1)
        AND order_index > (SELECT order_index FROM approval_steps WHERE id = $2)
        AND is_active = true
      ORDER BY order_index
      LIMIT 1
    `, [requestId, stepId]);

    if (nextStepResult.rows.length > 0) {
      // Move to next step
      const nextStep = nextStepResult.rows[0];
      
      // Create approvals for next step
      const stepConfigResult = await this.pool.query(`
        SELECT config FROM approval_steps WHERE id = $1
      `, [nextStep.id]);
      
      await this.createApprovalsForStep(requestId, nextStep.id, stepConfigResult.rows[0].config);
      
      // Update request current step
      await this.pool.query(`
        UPDATE approval_requests SET current_step_id = $2 WHERE id = $1
      `, [requestId, nextStep.id]);

      // Send notifications for next step
      await this.sendStepNotifications(requestId, nextStep.id, 'started');
      
    } else {
      // This was the last step - complete the request
      await this.completeRequestAsApproved(requestId);
    }
  }

  private async completeStepAsRejected(requestId: string, stepId: string, rejectedApprovals: any[]): Promise<void> {
    await this.pool.query(`
      UPDATE approval_requests 
      SET status = 'rejected', completed_at = NOW()
      WHERE id = $1
    `, [requestId]);

    // Send rejection notifications
    await this.sendRequestNotifications(requestId, 'rejected', {
      rejected_by: rejectedApprovals.map(a => a.metadata?.decided_by).filter(Boolean),
      step_id: stepId
    });
  }

  private async completeStepAsPartial(requestId: string, stepId: string): Promise<void> {
    // Handle partial approval scenario (e.g., some optional approvers didn't respond)
    await this.completeStepAsApproved(requestId, stepId);
  }

  private async completeRequestAsApproved(requestId: string): Promise<void> {
    await this.pool.query(`
      UPDATE approval_requests 
      SET status = 'approved', completed_at = NOW()
      WHERE id = $1
    `, [requestId]);

    // Send completion notifications
    await this.sendRequestNotifications(requestId, 'approved', {});
  }

  /**
   * Bulk Operations
   */

  async bulkApprovalDecision(requestIds: string[], decision: 'approve' | 'reject', userId: string, comments?: string): Promise<any> {
    const results = {
      successful: [],
      failed: []
    };

    for (const requestId of requestIds) {
      try {
        // Get pending approvals for this user
        const approvalResult = await this.pool.query(`
          SELECT id FROM approvals 
          WHERE request_id = $1 AND status = 'pending' 
            AND reviewer_id = $2 AND reviewer_type = 'user'
          LIMIT 1
        `, [requestId, userId]);

        if (approvalResult.rows.length > 0) {
          const approvalId = approvalResult.rows[0].id;
          await this.makeApprovalDecision(approvalId, decision, userId, comments);
          results.successful.push(requestId);
        } else {
          results.failed.push({ requestId, reason: 'No pending approval found for user' });
        }
      } catch (error) {
        results.failed.push({ requestId, reason: error.message });
      }
    }

    this.logger.info('Bulk approval decision completed', { 
      userId, 
      decision, 
      successful: results.successful.length, 
      failed: results.failed.length 
    });

    return results;
  }

  /**
   * Escalation Management
   */

  async escalateApproval(approvalId: string, escalatedBy: string, reason: string, escalationLevel: number = 1): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get approval record
      const approvalResult = await this.pool.query(`
        SELECT * FROM approvals WHERE id = $1 AND status = 'pending'
      `, [approvalId]);
      
      const approval = approvalResult.rows[0];
      
      if (!approval) {
        throw new Error('Pending approval not found');
      }

      // Get escalation rules for this step
      const escalationResult = await this.pool.query(`
        SELECT config FROM approval_steps WHERE id = $1
      `, [approval.step_id]);
      
      const stepConfig = escalationResult.rows[0].config;
      const escalationRules = stepConfig.escalation_rules || {};

      // Create escalation record
      const escalationResult = await this.pool.query(`
        INSERT INTO approval_escalations (
          approval_id, original_reviewer_id, escalated_by, reason, 
          escalation_level, escalated_at, new_deadline
        ) VALUES ($1, $2, $3, $4, $5, NOW(), $6)
        RETURNING id
      `, [
        approvalId,
        approval.reviewer_id,
        escalatedBy,
        reason,
        escalationLevel,
        this.calculateEscalationDeadline(escalationRules, escalationLevel)
      ]);

      // Update approval with escalation info
      await this.pool.query(`
        UPDATE approvals 
        SET status = 'escalated', 
            escalated_at = NOW(), 
            escalation_level = $2,
            metadata = metadata || $3
        WHERE id = $1
      `, [
        approvalId,
        escalationLevel,
        JSON.stringify({
          escalated_by: escalatedBy,
          escalation_reason: reason,
          escalation_id: escalationResult.rows[0].id
        })
      ]);

      // Assign to new reviewer(s) based on escalation rules
      await this.assignEscalatedApprovers(approvalId, escalationRules, escalationLevel);
      
      await client.query('COMMIT');
      
      this.logger.info('Approval escalated', { 
        approvalId, 
        escalatedBy, 
        escalationLevel, 
        reason 
      });

      // Send escalation notifications
      await this.sendEscalationNotifications(approvalId);
      
    } catch (error) {
      await client.query('ROLLBACK');
      this.logger.error('Failed to escalate approval', { approvalId, error });
      throw error;
    } finally {
      client.release();
    }
  }

  private calculateEscalationDeadline(escalationRules: any, escalationLevel: number): Date | null {
    if (!escalationRules?.escalation_timeout_hours) return null;
    
    const deadline = new Date();
    const hours = escalationRules.escalation_timeout_hours * Math.pow(2, escalationLevel - 1); // Exponential backoff
    deadline.setHours(deadline.getHours() + hours);
    return deadline;
  }

  private async assignEscalatedApprovers(approvalId: string, escalationRules: any, escalationLevel: number): Promise<void> {
    // Implementation would assign approvers based on escalation rules
    // This could involve role-based escalation, manager escalation, etc.
  }

  /**
   * Notification System
   */

  async sendStepNotifications(requestId: string, stepId: string, eventType: string): Promise<void> {
    // Implementation for sending notifications when step events occur
    const stepResult = await this.pool.query(`
      SELECT config FROM approval_steps WHERE id = $1
    `, [stepId]);
    
    const stepConfig = stepResult.rows[0].config;
    const notificationSettings = stepConfig.notification_settings || {};

    // Send notifications based on settings
    if (notificationSettings.notify_on_start && eventType === 'started') {
      await this.createNotificationsForStep(requestId, stepId, 'step_started');
    }
    
    if (notificationSettings.notify_on_completion && (eventType === 'completed' || eventType === 'rejected')) {
      await this.createNotificationsForStep(requestId, stepId, eventType === 'completed' ? 'step_completed' : 'step_rejected');
    }
  }

  private async createNotificationsForStep(requestId: string, stepId: string, templateType: string): Promise<void> {
    // Implementation would create notification records
    // This is a simplified version
  }

  async sendApprovalNotifications(approvalId: string, decision: string): Promise<void> {
    // Send notifications about approval decisions
    const approvalResult = await this.pool.query(`
      SELECT 
        a.*,
        ar.title,
        ar.requester_id,
        u.username as requester_username,
        u.email as requester_email
      FROM approvals a
      JOIN approval_requests ar ON a.request_id = ar.id
      JOIN users u ON ar.requester_id = u.id
      WHERE a.id = $1
    `, [approvalId]);

    const approval = approvalResult.rows[0];
    
    // Notify requester
    await this.createNotification({
      type: 'email',
      recipient_type: 'user',
      recipient_id: approval.requester_id,
      template_id: `approval_${decision}`,
      subject: `Your approval request "${approval.title}" has been ${decision}`,
      content: { decision, approval_id: approvalId },
      priority: decision === 'rejected' ? 'high' : 'medium'
    });

    // Notify other pending approvers
    await this.pool.query(`
      SELECT DISTINCT reviewer_id FROM approvals 
      WHERE request_id = $1 AND status = 'pending' AND reviewer_id != $2
    `, [approval.request_id, approval.reviewer_id]);
  }

  async sendRequestNotifications(requestId: string, eventType: string, data: any): Promise<void> {
    // Send notifications about request status changes
  }

  async sendEscalationNotifications(approvalId: string): Promise<void> {
    // Send notifications about escalations
  }

  private async createNotification(notificationData: {
    type: string;
    recipient_type: string;
    recipient_id: string;
    template_id: string;
    subject: string;
    content: any;
    priority: string;
  }): Promise<void> {
    await this.pool.query(`
      INSERT INTO notifications (
        type, recipient_type, recipient_id, template_id, 
        subject, content, priority, status, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      notificationData.type,
      notificationData.recipient_type,
      notificationData.recipient_id,
      notificationData.template_id,
      notificationData.subject,
      notificationData.content,
      notificationData.priority,
      'pending',
      {}
    ]);

    // Queue for processing
    await this.notificationQueue.add('send-notification', notificationData);
  }

  /**
   * Template Management
   */

  async createTemplate(templateData: {
    name: string;
    description: string;
    category: string;
    workflow_config: any;
    steps: any[];
    rules?: any[];
    variables?: any;
    tags?: string[];
    difficulty_level?: string;
    estimated_time_minutes?: number;
    created_by: string;
    team_id: string;
    is_public?: boolean;
  }): Promise<string> {
    const result = await this.pool.query(`
      INSERT INTO approval_templates (
        name, description, category, workflow_config, steps, rules,
        variables, tags, difficulty_level, estimated_time_minutes,
        created_by, team_id, is_public
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id
    `, [
      templateData.name,
      templateData.description,
      templateData.category,
      templateData.workflow_config,
      templateData.steps,
      templateData.rules || [],
      templateData.variables || {},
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
  } = {}): Promise<{ templates: ApprovalTemplate[]; total: number }> {
    let query = `
      SELECT 
        at.*,
        u.username as creator_username
      FROM approval_templates at
      LEFT JOIN users u ON at.created_by = u.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    let paramIndex = 1;

    if (options.category) {
      query += ` AND at.category = $${paramIndex++}`;
      params.push(options.category);
    }

    if (options.difficulty_level) {
      query += ` AND at.difficulty_level = $${paramIndex++}`;
      params.push(options.difficulty_level);
    }

    if (options.search) {
      query += ` AND (at.name ILIKE $${paramIndex} OR at.description ILIKE $${paramIndex})`;
      params.push(`%${options.search}%`);
    }

    if (options.public_only) {
      query += ` AND at.is_public = true`;
    }

    query += ` ORDER BY at.rating DESC, at.usage_count DESC`;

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
   * Analytics and Reporting
   */

  async getApprovalAnalytics(workflowId: string, days: number = 30): Promise<any> {
    const result = await this.pool.query(`
      SELECT 
        DATE_TRUNC('day', submitted_at) as date,
        COUNT(*) as total_requests,
        COUNT(*) FILTER (WHERE status = 'approved') as approved_requests,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected_requests,
        COUNT(*) FILTER (WHERE status = 'in_review') as pending_requests,
        AVG(CASE WHEN completed_at IS NOT NULL THEN EXTRACT(EPOCH FROM completed_at - submitted_at) / 3600 END) as avg_completion_hours,
        MIN(CASE WHEN completed_at IS NOT NULL THEN EXTRACT(EPOCH FROM completed_at - submitted_at) / 3600 END) as min_completion_hours,
        MAX(CASE WHEN completed_at IS NOT NULL THEN EXTRACT(EPOCH FROM completed_at - submitted_at) / 3600 END) as max_completion_hours
      FROM approval_requests
      WHERE workflow_id = $1 
        AND submitted_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE_TRUNC('day', submitted_at)
      ORDER BY date DESC
    `, [workflowId]);

    // Get approval statistics by reviewer
    const reviewerStats = await this.pool.query(`
      SELECT 
        u.username,
        COUNT(*) as total_decisions,
        COUNT(*) FILTER (WHERE a.status = 'approved') as approvals,
        COUNT(*) FILTER (WHERE a.status = 'rejected') as rejections,
        AVG(CASE WHEN a.submitted_at IS NOT NULL THEN EXTRACT(EPOCH FROM a.submitted_at - a.created_at) / 3600 END) as avg_response_hours
      FROM approvals a
      JOIN approval_requests ar ON a.request_id = ar.id
      JOIN users u ON a.reviewer_id = u.id
      WHERE ar.workflow_id = $1 
        AND a.submitted_at >= NOW() - INTERVAL '${days} days'
        AND a.reviewer_type = 'user'
      GROUP BY u.id, u.username
      ORDER BY total_decisions DESC
      LIMIT 10
    `, [workflowId]);

    // Get step performance metrics
    const stepStats = await this.pool.query(`
      SELECT 
        ast.name as step_name,
        COUNT(DISTINCT ar.id) as request_count,
        COUNT(DISTINCT ar.id) FILTER (WHERE ar.status = 'approved') as approved_count,
        AVG(CASE WHEN ar.completed_at IS NOT NULL THEN EXTRACT(EPOCH FROM ar.completed_at - ar.submitted_at) / 3600 END) as avg_step_hours
      FROM approval_steps ast
      LEFT JOIN approval_requests ar ON ar.current_step_id = ast.id OR ar.workflow_id = ast.workflow_id
      WHERE ast.workflow_id = $1 AND ast.is_active = true
        AND ar.submitted_at >= NOW() - INTERVAL '${days} days'
      GROUP BY ast.id, ast.name
      ORDER BY ast.order_index
    `, [workflowId]);

    return {
      timeSeriesData: result.rows,
      reviewerStats: reviewerStats.rows,
      stepStats: stepStats.rows,
      summary: {
        totalRequests: result.rows.reduce((sum, row) => sum + parseInt(row.total_requests), 0),
        approvalRate: result.rows.length > 0 ? 
          result.rows.reduce((sum, row) => sum + parseInt(row.approved_requests), 0) / 
          result.rows.reduce((sum, row) => sum + parseInt(row.total_requests), 0) : 0,
        avgCompletionTime: result.rows.length > 0 ?
          result.rows.reduce((sum, row) => sum + (parseFloat(row.avg_completion_hours) || 0), 0) / result.rows.length : 0
      }
    };
  }

  /**
   * External Integration
   */

  async integrateWithExternalSystem(integrationData: {
    system_type: string;
    config: any;
    team_id: string;
    created_by: string;
  }): Promise<string> {
    const result = await this.pool.query(`
      INSERT INTO external_integrations (
        system_type, config, team_id, created_by, is_active
      ) VALUES ($1, $2, $3, $4, true)
      RETURNING id
    `, [
      integrationData.system_type,
      integrationData.config,
      integrationData.team_id,
      integrationData.created_by
    ]);

    return result.rows[0].id;
  }

  async syncWithExternalSystem(integrationId: string, direction: 'import' | 'export' | 'bidirectional'): Promise<any> {
    // Implementation would sync approval data with external systems
    // This could involve webhook calls, API integrations, etc.
  }

  /**
   * Worker Initialization
   */

  private initializeWorkers(): void {
    // Notification worker
    const notificationWorker = new Worker('approval-notifications', async (job: Job) => {
      if (job.name === 'send-notification') {
        return await this.processNotification(job.data);
      }
      return null;
    }, {
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
      },
    });

    notificationWorker.on('completed', (job) => {
      this.logger.info('Notification sent', { jobId: job.id });
    });

    notificationWorker.on('failed', (job, err) => {
      this.logger.error('Notification failed', { jobId: job?.id, error: err.message });
    });

    this.workers.set('notifications', notificationWorker);
  }

  private async processNotification(notificationData: any): Promise<void> {
    // Implementation would send notifications via email, push, etc.
    switch (notificationData.type) {
      case 'email':
        await this.sendEmailNotification(notificationData);
        break;
      case 'in_app':
        await this.sendInAppNotification(notificationData);
        break;
      case 'mobile_push':
        await this.sendPushNotification(notificationData);
        break;
    }
  }

  private async sendEmailNotification(notificationData: any): Promise<void> {
    try {
      const info = await this.emailTransporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@company.com',
        to: notificationData.recipient_email, // Would need to fetch email from user ID
        subject: notificationData.subject,
        html: this.generateEmailTemplate(notificationData)
      });

      await this.pool.query(`
        UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE template_id = $1
      `, [notificationData.template_id]);

    } catch (error) {
      await this.pool.query(`
        UPDATE notifications SET status = 'failed' WHERE template_id = $1
      `, [notificationData.template_id]);
      throw error;
    }
  }

  private async sendInAppNotification(notificationData: any): Promise<void> {
    // Implementation would send in-app notifications
    if (this.io) {
      this.io.to(`user_${notificationData.recipient_id}`).emit('approval_notification', notificationData);
    }
  }

  private async sendPushNotification(notificationData: any): Promise<void> {
    // Implementation would send mobile push notifications
  }

  private generateEmailTemplate(notificationData: any): string {
    // Generate HTML email template based on notification data
    return `
      <html>
        <body>
          <h2>${notificationData.subject}</h2>
          <p>${JSON.stringify(notificationData.content)}</p>
        </body>
      </html>
    `;
  }

  /**
   * Cron Job Management
   */

  private async loadCronJobs(): Promise<void> {
    // Load and schedule cron jobs for timeouts and escalations
  }

  /**
   * Audit Logging
   */

  private async logApprovalAudit(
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
      INSERT INTO approval_audit_logs (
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
   * Query Methods
   */

  async getApprovalRequest(requestId: string): Promise<ApprovalRequest> {
    const result = await this.pool.query('SELECT * FROM approval_requests WHERE id = $1', [requestId]);
    
    if (result.rows.length === 0) {
      throw new Error('Approval request not found');
    }
    
    return result.rows[0] as ApprovalRequest;
  }

  async getUserApprovals(userId: string, options: {
    status?: string;
    workflow_id?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ approvals: Approval[]; total: number }> {
    let query = `
      SELECT 
        a.*,
        ar.title as request_title,
        ar.description as request_description,
        ar.priority,
        ar.submitted_at,
        aw.name as workflow_name
      FROM approvals a
      JOIN approval_requests ar ON a.request_id = ar.id
      JOIN approval_workflows aw ON ar.workflow_id = aw.id
      WHERE a.reviewer_id = $1 AND a.reviewer_type = 'user'
    `;
    
    const params: any[] = [userId];
    let paramIndex = 2;

    if (options.status) {
      query += ` AND a.status = $${paramIndex++}`;
      params.push(options.status);
    }

    if (options.workflow_id) {
      query += ` AND ar.workflow_id = $${paramIndex++}`;
      params.push(options.workflow_id);
    }

    query += ` ORDER BY ar.submitted_at DESC`;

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
      approvals: result.rows,
      total: result.rows.length
    };
  }

  async getRequestHistory(requestId: string): Promise<any[]> {
    const result = await this.pool.query(`
      SELECT 
        a.*,
        u.username as reviewer_username,
        u.email as reviewer_email
      FROM approvals a
      LEFT JOIN users u ON a.reviewer_id = u.id
      WHERE a.request_id = $1
      ORDER BY a.created_at
    `, [requestId]);

    return result.rows;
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
    await this.notificationQueue.close();
    
    this.logger.info('Approval service shutdown complete');
  }
}

export default ApprovalService;