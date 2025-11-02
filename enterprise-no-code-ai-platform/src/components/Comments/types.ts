// Comments System Types and Interfaces
// Comprehensive type definitions for the comments and annotations system

// Core Data Types
export interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  parent_comment_id?: string;
  thread_id: string;
  context_type: string;
  context_id: string;
  position_x?: number;
  position_y?: number;
  position_data?: {
    pageNumber?: number;
    selection?: {
      start: number;
      end: number;
    };
    element?: {
      id: string;
      type: string;
    };
  };
  status: 'active' | 'resolved' | 'archived' | 'hidden';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  is_pinned: boolean;
  is_private: boolean;
  metadata?: {
    attachments?: Array<{
      id: string;
      filename: string;
      url: string;
      type: string;
      size: number;
    }>;
    mentions?: string[];
    tags?: string[];
    custom_fields?: Record<string, any>;
  };
  reactions: Array<{
    reaction_type: string;
    count: number;
    users?: Array<{
      id: string;
      username: string;
    }>;
  }>;
  reply_count: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface CommentThread {
  id: string;
  title?: string;
  context_type: string;
  context_id: string;
  created_by: string;
  status: 'open' | 'resolved' | 'archived';
  assigned_to?: string;
  due_date?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
  metadata?: {
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    category?: string;
    department?: string;
    custom_fields?: Record<string, any>;
  };
}

export interface Annotation {
  id: string;
  content?: string;
  annotation_type: 'note' | 'highlight' | 'strikethrough' | 'underline' | 'drawing';
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  target_type: string;
  target_id: string;
  selection_data: {
    startOffset?: number;
    endOffset?: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    pageNumber?: number;
    elementPath?: string;
  };
  style_data?: {
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderStyle?: 'solid' | 'dashed' | 'dotted';
    fontSize?: number;
    fontWeight?: string;
    opacity?: number;
    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
  };
  status: 'active' | 'resolved';
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface User {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  email?: string;
  is_active?: boolean;
  is_admin?: boolean;
  is_moderator?: boolean;
  reputation_score?: number;
  last_seen?: string;
  joined_at?: string;
  metadata?: {
    department?: string;
    role?: string;
    permissions?: string[];
    preferences?: {
      notifications?: {
        email: boolean;
        push: boolean;
        sound: boolean;
      };
      theme?: string;
      language?: string;
    };
  };
}

export interface Mention {
  id: string;
  comment_id: string;
  mentioned_user_id: string;
  mention_position: number;
  is_read: boolean;
  created_at: string;
  comment?: {
    id: string;
    content: string;
    author: {
      username: string;
      first_name?: string;
      last_name?: string;
    };
    thread_id: string;
    thread_title?: string;
  };
}

export interface Notification {
  id: string;
  user_id: string;
  comment_id: string;
  notification_type: 'mention' | 'reply' | 'thread_assignment' | 'comment_created' | 'thread_resolved' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  read_at?: string;
  comment?: {
    id: string;
    content: string;
    author: {
      id: string;
      username: string;
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
    thread_id: string;
    thread_title?: string;
    context_type?: string;
    context_id?: string;
  };
  thread?: {
    id: string;
    title?: string;
    context_type: string;
    context_id: string;
  };
  metadata?: {
    action_url?: string;
    priority?: 'low' | 'normal' | 'high';
    expires_at?: string;
    custom_data?: Record<string, any>;
  };
}

export interface CommentStats {
  total_comments: number;
  unique_authors: number;
  active_threads: number;
  resolved_comments: number;
  comments_last_24h: number;
  comments_last_7d: number;
  comments_last_30d: number;
  avg_response_time_minutes: number;
  engagement_score: number;
  response_rate: number;
  resolution_rate: number;
  mentions_count: number;
  reactions_count: number;
  user_reputation_avg: number;
}

// Moderation Types
export interface ModerationRule {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  conditions: Array<{
    field: string;
    operator: 'contains' | 'equals' | 'regex' | 'starts_with' | 'ends_with' | 'greater_than' | 'less_than';
    value: string | number;
    case_sensitive?: boolean;
  }>;
  actions: Array<{
    type: 'auto_hide' | 'auto_flag' | 'auto_delete' | 'notify_moderator' | 'auto_ban' | 'custom_webhook';
    parameters?: {
      notification_recipients?: string[];
      webhook_url?: string;
      ban_duration?: string;
      message_template?: string;
      [key: string]: any;
    };
  }>;
  created_by: string;
  created_at: string;
  updated_at: string;
  execution_count?: number;
  last_executed_at?: string;
}

export interface ModerationSettings {
  auto_moderation_enabled: boolean;
  require_approval_for_new_users: boolean;
  max_links_per_comment: number;
  max_mentions_per_comment: number;
  spam_detection_enabled: boolean;
  profanity_filter_enabled: boolean;
  auto_hide_threshold: number;
  notify_moderators_on_flags: boolean;
  retention_period_days: number;
  rate_limiting: {
    comments_per_hour: number;
    comments_per_day: number;
    enabled: boolean;
  };
  content_filters: {
    blocked_urls: string[];
    blocked_words: string[];
    allowed_file_types: string[];
    max_file_size: number;
  };
}

export interface ModerationAction {
  id: string;
  comment_id: string;
  moderator_id: string;
  moderator_username: string;
  action_type: 'hide' | 'unhide' | 'delete' | 'restore' | 'pin' | 'unpin' | 'flag' | 'approve';
  reason?: string;
  created_at: string;
  metadata?: {
    previous_status?: string;
    new_status?: string;
    escalation_level?: number;
    auto_generated?: boolean;
  };
}

export interface BannedUser {
  user_id: string;
  banned_by: string;
  reason: string;
  ban_type: 'temporary' | 'permanent';
  duration?: string;
  created_at: string;
  expires_at?: string;
  is_active: boolean;
  metadata?: {
    previous_violations?: number;
    severity_level?: 'low' | 'medium' | 'high';
    appeal_allowed?: boolean;
  };
}

// Analytics Types
export interface CommentAnalyticsData {
  date: string;
  total_comments: number;
  unique_authors: number;
  resolved_comments: number;
  avg_response_time: number;
  engagement_score: number;
  mentions: number;
  reactions: number;
  replies: number;
  new_threads: number;
  resolved_threads: number;
  user_activity: number;
}

export interface ThreadAnalytics {
  thread_id: string;
  title: string;
  context_type: string;
  context_id: string;
  comment_count: number;
  unique_authors: number;
  resolution_time_hours: number;
  engagement_score: number;
  status: 'open' | 'resolved' | 'archived';
  created_at: string;
  resolved_at?: string;
  last_activity_at?: string;
  metadata?: {
    priority?: string;
    category?: string;
    assigned_to?: string;
  };
}

export interface UserEngagement {
  user_id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  comment_count: number;
  mention_count: number;
  reaction_count: number;
  avg_response_time_minutes: number;
  engagement_score: number;
  last_activity: string;
  reputation_score: number;
  rank?: number;
  badges?: string[];
  metadata?: {
    department?: string;
    role?: string;
    joined_date?: string;
  };
}

export interface ReactionData {
  name: string;
  value: number;
  color: string;
  percentage?: number;
  trend?: 'up' | 'down' | 'stable';
}

// API Request/Response Types
export interface CreateCommentRequest {
  content: string;
  author_id: string;
  thread_id: string;
  context_type: string;
  context_id: string;
  parent_comment_id?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  status?: 'active' | 'resolved' | 'archived' | 'hidden';
  is_pinned?: boolean;
  is_private?: boolean;
  metadata?: Record<string, any>;
}

export interface UpdateCommentRequest {
  content?: string;
  status?: 'active' | 'resolved' | 'archived' | 'hidden';
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  is_pinned?: boolean;
  is_private?: boolean;
  metadata?: Record<string, any>;
}

export interface CreateThreadRequest {
  title?: string;
  context_type: string;
  context_id: string;
  created_by: string;
  status?: 'open' | 'resolved' | 'archived';
  assigned_to?: string;
  due_date?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface SearchCommentsRequest {
  query?: string;
  contextType?: string;
  contextId?: string;
  authorId?: string;
  status?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'updated_at' | 'priority' | 'engagement_score';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateAnnotationRequest {
  content?: string;
  annotation_type: 'note' | 'highlight' | 'strikethrough' | 'underline' | 'drawing';
  author_id: string;
  target_type: string;
  target_id: string;
  selection_data: {
    startOffset?: number;
    endOffset?: number;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    pageNumber?: number;
    elementPath?: string;
  };
  style_data?: Record<string, any>;
  status?: 'active' | 'resolved';
}

export interface ModerationActionRequest {
  action_type: 'hide' | 'unhide' | 'delete' | 'restore' | 'pin' | 'unpin' | 'flag' | 'approve';
  reason?: string;
  metadata?: Record<string, any>;
}

// Component Props Types
export interface CommentsPanelProps {
  contextType: string;
  contextId: string;
  currentUser: User;
  onCommentCreate?: (comment: Comment) => void;
  onCommentUpdate?: (comment: Comment) => void;
  onCommentDelete?: (commentId: string) => void;
  onThreadResolve?: (threadId: string) => void;
  onUserMention?: (user: User) => void;
  onReactionAdd?: (commentId: string, reactionType: string) => void;
  onReactionRemove?: (commentId: string, reactionType: string) => void;
  showResolved?: boolean;
  allowPrivateComments?: boolean;
  maxThreadDepth?: number;
  enableNotifications?: boolean;
}

export interface InlineAnnotationsProps {
  targetType: string;
  targetId: string;
  currentUser: User;
  onAnnotationCreate?: (annotation: Annotation) => void;
  onAnnotationUpdate?: (id: string, data: Partial<Annotation>) => void;
  onAnnotationDelete?: (id: string) => void;
  renderAnnotations?: (annotations: Annotation[]) => React.ReactNode;
  isReadOnly?: boolean;
  enableDrawing?: boolean;
  enableHighlighting?: boolean;
  enableNotes?: boolean;
  supportedAnnotationTypes?: Array<Annotation['annotation_type']>;
}

export interface MentionsAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onMentionsChange?: (mentions: Array<{ user: User; position: number; length: number }>) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxMentions?: number;
  excludeUsers?: string[];
  users?: User[];
  onUserSelect?: (user: User) => void;
  showDisplayNames?: boolean;
  highlightMentions?: boolean;
}

export interface CommentNotificationsProps {
  userId: string;
  onNotificationClick?: (notification: Notification) => void;
  onMarkAsRead?: (notificationId: string) => void;
  onMarkAllAsRead?: () => void;
  onDeleteNotification?: (notificationId: string) => void;
  onClearAll?: () => void;
  onSettingsChange?: (settings: any) => void;
  maxNotifications?: number;
  showSettings?: boolean;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export interface CommentAnalyticsProps {
  contextType?: string;
  contextId?: string;
  timeRange?: '7d' | '30d' | '90d' | '1y' | 'custom';
  customDateRange?: {
    from: string;
    to: string;
  };
  onExport?: (data: any, format: 'csv' | 'pdf' | 'json') => void;
  showDetailed?: boolean;
  showComparisons?: boolean;
  showUserRankings?: boolean;
  showReactionBreakdown?: boolean;
  showResolutionMetrics?: boolean;
  refreshInterval?: number;
}

export interface CommentModerationProps {
  currentUser: User;
  onModerateComment?: (commentId: string, action: string, reason?: string) => void;
  onBanUser?: (userId: string, reason: string, duration?: string) => void;
  onUnbanUser?: (userId: string) => void;
  onUpdateSettings?: (settings: ModerationSettings) => void;
  onCreateRule?: (rule: Omit<ModerationRule, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => void;
  onUpdateRule?: (ruleId: string, updates: Partial<ModerationRule>) => void;
  onDeleteRule?: (ruleId: string) => void;
  className?: string;
  allowedActions?: string[];
  showAdvanced?: boolean;
}

// WebSocket/SSE Event Types
export interface CommentEvent {
  type: 'comment_created' | 'comment_updated' | 'comment_deleted' | 'comment_resolved';
  data: {
    comment: Comment;
    thread?: CommentThread;
    context?: {
      type: string;
      id: string;
    };
  };
  timestamp: string;
  user_id?: string;
}

export interface MentionEvent {
  type: 'mention_created' | 'mention_read' | 'mention_deleted';
  data: {
    mention: Mention;
    comment: Comment;
    mentioned_user: User;
  };
  timestamp: string;
}

export interface ReactionEvent {
  type: 'reaction_added' | 'reaction_removed';
  data: {
    reaction: {
      id: string;
      comment_id: string;
      user_id: string;
      reaction_type: string;
      created_at: string;
    };
    comment: Comment;
    user: User;
  };
  timestamp: string;
}

export interface NotificationEvent {
  type: 'notification_created' | 'notification_read' | 'notification_deleted';
  data: {
    notification: Notification;
  };
  timestamp: string;
}

export type WebSocketEvent = CommentEvent | MentionEvent | ReactionEvent | NotificationEvent;

// Error Types
export interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
  request_id?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: any;
}

// Utility Types
export type CommentStatus = Comment['status'];
export type CommentPriority = Comment['priority'];
export type AnnotationType = Annotation['annotation_type'];
export type NotificationType = Notification['notification_type'];
export type ModerationActionType = ModerationAction['action_type'];
export type ThreadStatus = CommentThread['status'];

export type CreateCommentPayload = Omit<Comment, 'id' | 'created_at' | 'updated_at' | 'author' | 'reactions' | 'reply_count'>;
export type UpdateCommentPayload = Partial<Omit<Comment, 'id' | 'author' | 'created_at' | 'reactions' | 'reply_count'>>;
export type CreateThreadPayload = Omit<CommentThread, 'id' | 'created_at' | 'updated_at'>;
export type CreateAnnotationPayload = Omit<Annotation, 'id' | 'created_at' | 'updated_at' | 'author'>;

export interface PaginationParams {
  limit?: number;
  offset?: number;
  cursor?: string;
}

export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  status?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
  authorId?: string;
  contextType?: string;
  contextId?: string;
}

export type SearchParams = PaginationParams & SortParams & FilterParams & {
  query?: string;
};

// Export utility type for component state
export interface ComponentState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  pagination: {
    limit: number;
    offset: number;
    total: number;
    hasMore: boolean;
  };
}

// Default export for convenience
export default {};