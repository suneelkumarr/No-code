// Comments and Annotations System - Component Exports

// Main Components
export { default as CommentsPanel } from './CommentsPanel';
export { default as InlineAnnotations } from './InlineAnnotations';
export { default as MentionsAutocomplete } from './MentionsAutocomplete';
export { default as CommentNotifications } from './CommentNotifications';
export { default as CommentAnalytics } from './CommentAnalytics';
export { default as CommentModeration } from './CommentModeration';

// Sub-components and utilities
export { MentionsDisplay, MentionsNotification } from './MentionsAutocomplete';

// Types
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
  position_data?: any;
  status: 'active' | 'resolved' | 'archived' | 'hidden';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  is_pinned: boolean;
  is_private: boolean;
  metadata?: any;
  reactions: Array<{ reaction_type: string; count: number }>;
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
  };
  style_data?: {
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    fontSize?: number;
    opacity?: number;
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
  };
}

export interface Notification {
  id: string;
  user_id: string;
  comment_id: string;
  notification_type: 'mention' | 'reply' | 'thread_assignment' | 'comment_created' | 'thread_resolved';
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
  };
  thread?: {
    id: string;
    title?: string;
    context_type: string;
    context_id: string;
  };
}

export interface CommentStats {
  total_comments: number;
  unique_authors: number;
  active_threads: number;
  resolved_comments: number;
  comments_last_24h: number;
  avg_response_time_minutes: number;
  engagement_score: number;
  response_rate: number;
  resolution_rate: number;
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
}