/**
 * Workflow Components Index
 * 
 * Comprehensive workflow automation engine components:
 * - Visual workflow builder with drag-and-drop
 * - Node-based workflow execution
 * - Real-time monitoring and analytics
 * - Template management and reuse
 */

export { WorkflowBuilder, type WorkflowBuilderProps } from './WorkflowBuilder';
export { WorkflowCanvas, type WorkflowCanvasProps, type WorkflowCanvasRef } from './WorkflowCanvas';
export { NodeComponent, type NodeComponentProps } from './NodeComponent';
export { ConnectionComponent, type ConnectionComponentProps } from './ConnectionComponent';
export { NodePanel, type NodePanelProps } from './NodePanel';
export { NodePropertiesPanel, type NodePropertiesPanelProps } from './NodePropertiesPanel';
export { WorkflowDashboard, type WorkflowDashboardProps } from './WorkflowDashboard';
export { WorkflowTemplates, type WorkflowTemplatesProps, type WorkflowTemplate } from './WorkflowTemplates';
export { ExecutionMonitoring, type ExecutionMonitoringProps, type WorkflowExecution, type ExecutionStep } from './ExecutionMonitoring';
export { WorkflowAnalytics, type WorkflowAnalyticsProps } from './WorkflowAnalytics';

// Re-export types
export type {
  Workflow,
  WorkflowNode,
  WorkflowConnection
} from './WorkflowBuilder';

// Component metadata for plugin system
export const WORKFLOW_COMPONENTS = {
  WorkflowBuilder: {
    name: 'WorkflowBuilder',
    description: 'Main visual workflow builder with drag-and-drop interface',
    category: 'workflow',
    icon: 'workflow',
    version: '1.0.0'
  },
  WorkflowCanvas: {
    name: 'WorkflowCanvas',
    description: 'Interactive canvas for building and visualizing workflows',
    category: 'workflow',
    icon: 'canvas',
    version: '1.0.0'
  },
  NodePanel: {
    name: 'NodePanel',
    description: 'Panel containing draggable workflow node types',
    category: 'workflow',
    icon: 'nodes',
    version: '1.0.0'
  },
  WorkflowDashboard: {
    name: 'WorkflowDashboard',
    description: 'Dashboard for workflow management and configuration',
    category: 'workflow',
    icon: 'dashboard',
    version: '1.0.0'
  },
  ExecutionMonitoring: {
    name: 'ExecutionMonitoring',
    description: 'Real-time monitoring of workflow executions',
    category: 'workflow',
    icon: 'monitor',
    version: '1.0.0'
  },
  WorkflowAnalytics: {
    name: 'WorkflowAnalytics',
    description: 'Analytics and performance insights for workflows',
    category: 'workflow',
    icon: 'analytics',
    version: '1.0.0'
  }
};

// Default workflow node types
export const DEFAULT_NODE_TYPES = {
  triggers: [
    'webhook_trigger',
    'cron_trigger', 
    'manual_trigger',
    'event_trigger'
  ],
  actions: [
    'http_request',
    'database_query',
    'send_email',
    'send_slack',
    'send_webhook',
    'file_operation',
    'transform_data',
    'ai_completion',
    'image_processing'
  ],
  logic: [
    'condition',
    'switch',
    'loop',
    'delay'
  ],
  utility: [
    'set_variable',
    'get_variable',
    'log_message',
    'notification'
  ],
  integration: [
    'salesforce',
    'stripe',
    'google_sheets',
    'github'
  ]
};

// Workflow execution states
export const EXECUTION_STATES = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  PAUSED: 'paused'
} as const;

// Workflow statuses
export const WORKFLOW_STATUSES = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  PUBLISHED: 'published',
  ARCHIVED: 'archived'
} as const;

// Connection types
export const CONNECTION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  DEFAULT: 'default',
  CONDITIONAL: 'conditional'
} as const;