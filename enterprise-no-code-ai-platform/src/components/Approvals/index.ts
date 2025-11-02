// Approval Components Index
// Central export file for all approval workflow components

export { ApprovalDashboard } from './ApprovalDashboard';
export { WorkflowDesigner } from './WorkflowDesigner';
export { ApprovalRequestForm } from './ApprovalRequestForm';
export { ApprovalDecision } from './ApprovalDecision';
export { ApprovalAnalytics } from './ApprovalAnalytics';
export { TemplateLibrary } from './TemplateLibrary';

// Types
export interface ApprovalRequest {
  id: string;
  title: string;
  description?: string;
  requester_id: string;
  requester_name: string;
  workflow_id: string;
  workflow_name: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled' | 'escalated';
  priority: 'low' | 'medium' | 'high' | 'critical';
  submitted_at: string;
  due_date?: string;
  completed_at?: string;
  data: any;
  attachments: any[];
  current_step_name?: string;
  approvals_count: number;
  total_approvals: number;
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'active' | 'paused' | 'archived';
  workflow_type: 'sequential' | 'parallel' | 'conditional' | 'matrix';
  steps: ApprovalStep[];
  rules: ApprovalRule[];
  settings: any;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface ApprovalStep {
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

export interface Reviewer {
  id: string;
  user_id?: string;
  role_id?: string;
  external_reviewer_id?: string;
  approval_type: 'required' | 'optional' | 'final';
  weight: number;
  fallback_approvers?: string[];
  delegated_to?: string;
}

export interface ApprovalRule {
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

export interface ApprovalTemplate {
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

export interface ApprovalMetrics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  overdue: number;
  avg_completion_time: number;
  approval_rate: number;
}

export interface NotificationSettings {
  notify_on_start: boolean;
  notify_on_completion: boolean;
  notify_on_escalation: boolean;
  channels: ('email' | 'in_app' | 'mobile_push')[];
}

export interface EscalationSettings {
  enabled: boolean;
  timeout_hours: number;
  max_levels: number;
  escalation_rules: any;
}

export interface TimeoutSettings {
  deadline_hours: number;
  warning_hours?: number;
  auto_approve?: boolean;
  auto_escalate?: boolean;
}