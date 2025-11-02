// Error Tracking Components - Barrel Export
// All Error Tracking components exported for easy importing

export { default as ErrorTrackingDashboard } from './ErrorTrackingDashboard';
export { default as ErrorList } from './ErrorList';
export { default as StackTraceViewer } from './StackTraceViewer';
export { default as ErrorPatterns } from './ErrorPatterns';
export { default as ErrorImpactAnalysis } from './ErrorImpactAnalysis';
export { default as DebuggingWorkspace } from './DebuggingWorkspace';
export { default as PerformanceProfiling } from './PerformanceProfiling';
export { default as ErrorAnalytics } from './ErrorAnalytics';
export { default as IncidentManagement } from './IncidentManagement';

// Type definitions for Error Tracking system
export interface ErrorLog {
  id: string;
  error_message: string;
  error_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  stack_trace?: string;
  user_id?: string;
  session_id?: string;
  browser_info?: string;
  url?: string;
  line_number?: number;
  column_number?: number;
  created_at: Date;
  resolved_at?: Date;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
}

export interface StackFrame {
  function_name: string;
  file_name: string;
  line_number: number;
  column_number: number;
  source_map_url?: string;
  original_source?: string;
}

export interface DebuggingSession {
  id: string;
  error_id: string;
  started_by: string;
  status: 'active' | 'paused' | 'completed';
  breakpoints?: number[];
  variables?: Record<string, any>;
  created_at: Date;
}

export interface PerformanceProfile {
  id: string;
  session_id?: string;
  cpu_usage: number[];
  memory_usage: number[];
  timeline_events: TimelineEvent[];
  created_at: Date;
}

export interface TimelineEvent {
  timestamp: number;
  type: 'error' | 'warning' | 'performance' | 'user_action';
  description: string;
  data?: Record<string, any>;
}

export interface ErrorPattern {
  id: string;
  pattern_name: string;
  pattern_type: string;
  frequency: number;
  last_occurrence: Date;
  impact_score: number;
  detection_rules: Record<string, any>;
}

export interface UserImpact {
  id: string;
  error_id: string;
  user_id: string;
  impact_severity: 'minimal' | 'moderate' | 'severe' | 'critical';
  affected_features: string[];
  user_agent?: string;
  created_at: Date;
}

export interface IncidentReport {
  id: string;
  error_id: string;
  incident_title: string;
  incident_description: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  assigned_team?: string;
  assigned_to?: string;
  created_by: string;
  created_at: Date;
  resolved_at?: Date;
  estimated_resolution_time?: number;
}