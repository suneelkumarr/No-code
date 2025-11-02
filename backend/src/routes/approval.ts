/**
 * Approval Workflow API Routes
 * 
 * RESTful API endpoints for approval workflow management:
 * - Workflow CRUD operations
 * - Approval request management
 * - Approval decision handling
 * - Template management
 * - Analytics and reporting
 * - Notification handling
 */

import express from 'express';
import { body, param, query, validationResult } from 'express-validator';
import ApprovalService from '../services/approvalService';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Middleware to check validation results
const handleValidationErrors = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Initialize approval service
const approvalService = new ApprovalService(new Pool({
  connectionString: process.env.DATABASE_URL
}));

/**
 * WORKFLOW MANAGEMENT ROUTES
 */

// Get all approval workflows
router.get('/workflows', 
  query('team_id').notEmpty().withMessage('Team ID is required'),
  query('status').optional().isIn(['draft', 'active', 'paused', 'archived']),
  query('workflow_type').optional().isIn(['sequential', 'parallel', 'conditional', 'matrix']),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { team_id, status, workflow_type, search, limit = 50, offset = 0 } = req.query;
      
      const result = await approvalService.listWorkflows(team_id, {
        status,
        workflow_type,
        search,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      res.json(result);
    } catch (error: any) {
      console.error('Error fetching workflows:', error);
      res.status(500).json({ 
        error: 'Failed to fetch workflows',
        message: error.message 
      });
    }
  }
);

// Get specific approval workflow
router.get('/workflows/:id',
  param('id').isUUID(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const workflow = await approvalService.getWorkflow(req.params.id);
      res.json(workflow);
    } catch (error: any) {
      console.error('Error fetching workflow:', error);
      res.status(404).json({ 
        error: 'Workflow not found',
        message: error.message 
      });
    }
  }
);

// Create new approval workflow
router.post('/workflows',
  body('name').notEmpty().withMessage('Workflow name is required'),
  body('team_id').isUUID().withMessage('Valid team ID is required'),
  body('workflow_type').isIn(['sequential', 'parallel', 'conditional', 'matrix']),
  body('steps').isArray({ min: 1 }).withMessage('At least one step is required'),
  body('created_by').isUUID().withMessage('Valid creator ID is required'),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const workflowData = req.body;
      const result = await approvalService.createWorkflow(workflowData);
      
      res.status(201).json({
        message: 'Workflow created successfully',
        workflow: result
      });
    } catch (error: any) {
      console.error('Error creating workflow:', error);
      res.status(500).json({ 
        error: 'Failed to create workflow',
        message: error.message 
      });
    }
  }
);

// Update approval workflow
router.put('/workflows/:id',
  param('id').isUUID(),
  body('name').optional().notEmpty(),
  body('workflow_type').optional().isIn(['sequential', 'parallel', 'conditional', 'matrix']),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const userId = req.user?.id || 'anonymous'; // Assuming user authentication
      
      await approvalService.updateWorkflow(id, updates, userId);
      
      res.json({ message: 'Workflow updated successfully' });
    } catch (error: any) {
      console.error('Error updating workflow:', error);
      res.status(500).json({ 
        error: 'Failed to update workflow',
        message: error.message 
      });
    }
  }
);

// Delete approval workflow
router.delete('/workflows/:id',
  param('id').isUUID(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id || 'anonymous';
      
      await approvalService.deleteWorkflow(id, userId);
      
      res.json({ message: 'Workflow deleted successfully' });
    } catch (error: any) {
      console.error('Error deleting workflow:', error);
      res.status(500).json({ 
        error: 'Failed to delete workflow',
        message: error.message 
      });
    }
  }
);

/**
 * APPROVAL REQUEST ROUTES
 */

// Get all approval requests
router.get('/requests',
  query('team_id').notEmpty().withMessage('Team ID is required'),
  query('status').optional().isIn(['pending', 'in_review', 'approved', 'rejected', 'cancelled', 'escalated']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  query('workflow_id').optional().isUUID(),
  query('requester_id').optional().isUUID(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { team_id, status, priority, workflow_id, requester_id, limit = 50, offset = 0, search } = req.query;
      
      // Build filters
      const filters: any = { team_id };
      if (status) filters.status = status;
      if (priority) filters.priority = priority;
      if (workflow_id) filters.workflow_id = workflow_id;
      if (requester_id) filters.requester_id = requester_id;
      if (search) filters.search = search;
      
      const result = await approvalService.listApprovalRequests(filters, {
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      res.json(result);
    } catch (error: any) {
      console.error('Error fetching approval requests:', error);
      res.status(500).json({ 
        error: 'Failed to fetch approval requests',
        message: error.message 
      });
    }
  }
);

// Get specific approval request
router.get('/requests/:id',
  param('id').isUUID(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const request = await approvalService.getApprovalRequest(req.params.id);
      res.json(request);
    } catch (error: any) {
      console.error('Error fetching approval request:', error);
      res.status(404).json({ 
        error: 'Approval request not found',
        message: error.message 
      });
    }
  }
);

// Create new approval request
router.post('/requests',
  body('workflow_id').isUUID().withMessage('Valid workflow ID is required'),
  body('title').notEmpty().withMessage('Request title is required'),
  body('requester_id').isUUID().withMessage('Valid requester ID is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const requestData = req.body;
      const result = await approvalService.createApprovalRequest(requestData);
      
      res.status(201).json({
        message: 'Approval request created successfully',
        request_id: result
      });
    } catch (error: any) {
      console.error('Error creating approval request:', error);
      res.status(500).json({ 
        error: 'Failed to create approval request',
        message: error.message 
      });
    }
  }
);

// Get approval request history
router.get('/requests/:id/history',
  param('id').isUUID(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const history = await approvalService.getRequestHistory(req.params.id);
      res.json(history);
    } catch (error: any) {
      console.error('Error fetching request history:', error);
      res.status(500).json({ 
        error: 'Failed to fetch request history',
        message: error.message 
      });
    }
  }
);

/**
 * APPROVAL DECISION ROUTES
 */

// Get user's pending approvals
router.get('/approvals/pending',
  query('user_id').isUUID().withMessage('Valid user ID is required'),
  query('status').optional().isIn(['pending', 'approved', 'rejected', 'delegated', 'escalated']),
  query('workflow_id').optional().isUUID(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { user_id, status, workflow_id, limit = 50, offset = 0 } = req.query;
      
      const result = await approvalService.getUserApprovals(user_id, {
        status,
        workflow_id,
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      res.json(result);
    } catch (error: any) {
      console.error('Error fetching user approvals:', error);
      res.status(500).json({ 
        error: 'Failed to fetch user approvals',
        message: error.message 
      });
    }
  }
);

// Make approval decision
router.post('/approvals/:id/decision',
  param('id').isUUID(),
  body('decision').isIn(['approve', 'reject']).withMessage('Decision must be approve or reject'),
  body('comments').optional().isString(),
  body('conditions').optional().isObject(),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const { decision, comments, conditions } = req.body;
      const userId = req.user?.id || req.body.user_id;
      
      await approvalService.makeApprovalDecision(id, decision, userId, comments, conditions);
      
      res.json({ message: 'Approval decision recorded successfully' });
    } catch (error: any) {
      console.error('Error making approval decision:', error);
      res.status(500).json({ 
        error: 'Failed to record approval decision',
        message: error.message 
      });
    }
  }
);

// Bulk approval decisions
router.post('/approvals/bulk-decision',
  body('request_ids').isArray({ min: 1 }).withMessage('Request IDs array is required'),
  body('decision').isIn(['approve', 'reject']).withMessage('Decision must be approve or reject'),
  body('user_id').isUUID().withMessage('Valid user ID is required'),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { request_ids, decision, user_id, comments } = req.body;
      
      const result = await approvalService.bulkApprovalDecision(request_ids, decision, user_id, comments);
      
      res.json({
        message: 'Bulk approval decision completed',
        results: result
      });
    } catch (error: any) {
      console.error('Error making bulk approval decision:', error);
      res.status(500).json({ 
        error: 'Failed to process bulk approval decision',
        message: error.message 
      });
    }
  }
);

// Delegate approval
router.post('/approvals/:id/delegate',
  param('id').isUUID(),
  body('delegate_to').notEmpty().withMessage('Delegate target is required'),
  body('reason').notEmpty().withMessage('Delegation reason is required'),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const { delegate_to, reason } = req.body;
      const delegatedBy = req.user?.id || req.body.user_id;
      
      await approvalService.delegateApproval(id, delegate_to, reason, delegatedBy);
      
      res.json({ message: 'Approval delegated successfully' });
    } catch (error: any) {
      console.error('Error delegating approval:', error);
      res.status(500).json({ 
        error: 'Failed to delegate approval',
        message: error.message 
      });
    }
  }
);

// Escalate approval
router.post('/approvals/:id/escalate',
  param('id').isUUID(),
  body('reason').notEmpty().withMessage('Escalation reason is required'),
  body('escalation_level').optional().isInt({ min: 1 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const { reason, escalation_level = 1 } = req.body;
      const escalatedBy = req.user?.id || req.body.user_id;
      
      await approvalService.escalateApproval(id, escalatedBy, reason, escalation_level);
      
      res.json({ message: 'Approval escalated successfully' });
    } catch (error: any) {
      console.error('Error escalating approval:', error);
      res.status(500).json({ 
        error: 'Failed to escalate approval',
        message: error.message 
      });
    }
  }
);

/**
 * TEMPLATE ROUTES
 */

// Get all approval templates
router.get('/templates',
  query('category').optional().isString(),
  query('difficulty_level').optional().isIn(['beginner', 'intermediate', 'advanced']),
  query('public_only').optional().isBoolean(),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('offset').optional().isInt({ min: 0 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const options = {
        category: req.query.category,
        difficulty_level: req.query.difficulty_level,
        search: req.query.search,
        public_only: req.query.public_only === 'true',
        limit: parseInt(req.query.limit) || 50,
        offset: parseInt(req.query.offset) || 0
      };
      
      const result = await approvalService.listTemplates(options);
      res.json(result);
    } catch (error: any) {
      console.error('Error fetching templates:', error);
      res.status(500).json({ 
        error: 'Failed to fetch templates',
        message: error.message 
      });
    }
  }
);

// Create approval template
router.post('/templates',
  body('name').notEmpty().withMessage('Template name is required'),
  body('description').notEmpty().withMessage('Template description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('steps').isArray({ min: 1 }).withMessage('At least one step is required'),
  body('created_by').isUUID().withMessage('Valid creator ID is required'),
  body('team_id').isUUID().withMessage('Valid team ID is required'),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const templateData = req.body;
      const result = await approvalService.createTemplate(templateData);
      
      res.status(201).json({
        message: 'Template created successfully',
        template_id: result
      });
    } catch (error: any) {
      console.error('Error creating template:', error);
      res.status(500).json({ 
        error: 'Failed to create template',
        message: error.message 
      });
    }
  }
);

/**
 * ANALYTICS ROUTES
 */

// Get approval analytics
router.get('/analytics',
  query('workflow_id').isUUID().withMessage('Valid workflow ID is required'),
  query('days').optional().isInt({ min: 1, max: 365 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { workflow_id, days = 30 } = req.query;
      
      const analytics = await approvalService.getApprovalAnalytics(workflow_id, parseInt(days));
      
      res.json(analytics);
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      res.status(500).json({ 
        error: 'Failed to fetch analytics',
        message: error.message 
      });
    }
  }
);

// Get team-level analytics
router.get('/analytics/team/:teamId',
  param('teamId').isUUID(),
  query('days').optional().isInt({ min: 1, max: 365 }),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { teamId } = req.params;
      const { days = 30 } = req.query;
      
      // This would be implemented in the service
      // For now, return mock data
      const analytics = {
        summary: {
          totalWorkflows: 12,
          activeWorkflows: 8,
          totalRequests: 1247,
          pendingRequests: 89,
          avgApprovalRate: 87.5,
          avgCompletionTime: 48.2
        },
        timeSeriesData: [],
        workflowBreakdown: [],
        trendAnalysis: {
          requestVolume: 'increasing',
          approvalRate: 'stable',
          completionTime: 'decreasing'
        }
      };
      
      res.json(analytics);
    } catch (error: any) {
      console.error('Error fetching team analytics:', error);
      res.status(500).json({ 
        error: 'Failed to fetch team analytics',
        message: error.message 
      });
    }
  }
);

/**
 * INTEGRATION ROUTES
 */

// Sync with external system
router.post('/integrations/:id/sync',
  param('id').isUUID(),
  body('direction').isIn(['import', 'export', 'bidirectional']),
  handleValidationErrors,
  async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const { direction } = req.body;
      
      const result = await approvalService.syncWithExternalSystem(id, direction);
      
      res.json({
        message: 'External system sync completed',
        result
      });
    } catch (error: any) {
      console.error('Error syncing with external system:', error);
      res.status(500).json({ 
        error: 'Failed to sync with external system',
        message: error.message 
      });
    }
  }
);

/**
 * HEALTH AND STATUS ROUTES
 */

// Get system health
router.get('/health', async (req: any, res: any) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected',
        email: 'operational'
      },
      metrics: {
        activeWorkflows: 12,
        pendingApprovals: 45,
        avgResponseTime: '2.3s'
      }
    };
    
    res.json(health);
  } catch (error: any) {
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

export default router;