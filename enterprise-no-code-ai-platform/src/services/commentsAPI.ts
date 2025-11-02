// Comments API Service
// Frontend service for interacting with the comments backend API

import { 
  Comment, 
  CommentThread, 
  Annotation, 
  User, 
  Mention, 
  Notification, 
  CommentStats,
  ModerationSettings 
} from '@/components/Comments';

const API_BASE = process.env.REACT_APP_API_BASE_URL || '/api';

class CommentsAPI {
  private async fetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Comments CRUD Operations
  async createComment(commentData: Omit<Comment, 'id' | 'created_at' | 'updated_at' | 'author'>): Promise<Comment> {
    return this.fetch<Comment>('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  }

  async getComment(id: string): Promise<Comment> {
    return this.fetch<Comment>(`/comments/${id}`);
  }

  async updateComment(id: string, updateData: Partial<Comment>): Promise<Comment> {
    return this.fetch<Comment>(`/comments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteComment(id: string, hardDelete: boolean = false): Promise<boolean> {
    return this.fetch(`/comments/${id}?hard_delete=${hardDelete}`, {
      method: 'DELETE',
    });
  }

  // Thread Management
  async createThread(threadData: Omit<CommentThread, 'id' | 'created_at' | 'updated_at'>): Promise<CommentThread> {
    return this.fetch<CommentThread>('/comment-threads', {
      method: 'POST',
      body: JSON.stringify(threadData),
    });
  }

  async getThread(id: string): Promise<any> {
    return this.fetch(`/comment-threads/${id}`);
  }

  async updateThread(id: string, updateData: Partial<CommentThread>): Promise<CommentThread> {
    return this.fetch<CommentThread>(`/comment-threads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async getThreadsByContext(contextType: string, contextId: string): Promise<CommentThread[]> {
    return this.fetch<CommentThread[]>(`/comment-threads?context_type=${contextType}&context_id=${contextId}`);
  }

  async resolveThread(threadId: string, resolverId: string): Promise<boolean> {
    return this.fetch(`/comment-threads/${threadId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ resolver_id: resolverId }),
    });
  }

  // Search and Filtering
  async searchComments(query: string, filters: {
    contextType?: string;
    contextId?: string;
    authorId?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<Comment[]> {
    const params = new URLSearchParams({
      query,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, value?.toString() || ''])
      ),
    });

    return this.fetch<Comment[]>(`/comments/search?${params}`);
  }

  // Mentions
  async createMention(mentionData: Omit<Mention, 'id' | 'created_at'>): Promise<Mention> {
    return this.fetch<Mention>('/mentions', {
      method: 'POST',
      body: JSON.stringify(mentionData),
    });
  }

  async getUserMentions(userId: string, limit: number = 50): Promise<any> {
    return this.fetch(`/mentions/users/${userId}?limit=${limit}`);
  }

  async markMentionAsRead(mentionId: string): Promise<boolean> {
    return this.fetch(`/mentions/${mentionId}/read`, {
      method: 'PUT',
    });
  }

  // User Autocomplete for Mentions
  async searchUsersForMention(query: string, limit: number = 10): Promise<User[]> {
    return this.fetch<User[]>(`/users/search?query=${encodeURIComponent(query)}&limit=${limit}`);
  }

  // Reactions
  async addReaction(reactionData: {
    comment_id: string;
    user_id: string;
    reaction_type: string;
  }): Promise<any> {
    return this.fetch('/reactions', {
      method: 'POST',
      body: JSON.stringify(reactionData),
    });
  }

  async removeReaction(commentId: string, userId: string, reactionType: string): Promise<boolean> {
    return this.fetch(`/reactions?comment_id=${commentId}&user_id=${userId}&reaction_type=${reactionType}`, {
      method: 'DELETE',
    });
  }

  async getCommentReactions(commentId: string): Promise<any[]> {
    return this.fetch<any[]>(`/comments/${commentId}/reactions`);
  }

  // Annotations
  async createAnnotation(annotationData: Omit<Annotation, 'id' | 'created_at' | 'updated_at' | 'author'>): Promise<Annotation> {
    return this.fetch<Annotation>('/annotations', {
      method: 'POST',
      body: JSON.stringify(annotationData),
    });
  }

  async getAnnotationsByTarget(targetType: string, targetId: string): Promise<Annotation[]> {
    return this.fetch<Annotation[]>(`/annotations?target_type=${targetType}&target_id=${targetId}`);
  }

  async updateAnnotation(id: string, updateData: Partial<Annotation>): Promise<Annotation> {
    return this.fetch<Annotation>(`/annotations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async deleteAnnotation(id: string, hardDelete: boolean = false): Promise<boolean> {
    return this.fetch(`/annotations/${id}?hard_delete=${hardDelete}`, {
      method: 'DELETE',
    });
  }

  // Notifications
  async createNotification(notificationData: {
    user_id: string;
    comment_id: string;
    notification_type: string;
    title: string;
    message: string;
  }): Promise<Notification> {
    return this.fetch<Notification>('/notifications', {
      method: 'POST',
      body: JSON.stringify(notificationData),
    });
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false): Promise<Notification[]> {
    return this.fetch<Notification[]>(`/notifications/users/${userId}?unread_only=${unreadOnly}`);
  }

  async markNotificationAsRead(notificationId: string): Promise<boolean> {
    return this.fetch(`/notifications/${notificationId}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead(userId: string): Promise<boolean> {
    return this.fetch(`/notifications/users/${userId}/read-all`, {
      method: 'PUT',
    });
  }

  async deleteNotification(notificationId: string): Promise<boolean> {
    return this.fetch(`/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  }

  // Moderation
  async moderateComment(commentId: string, moderatorId: string, action: string, reason?: string): Promise<boolean> {
    return this.fetch(`/comments/${commentId}/moderate`, {
      method: 'POST',
      body: JSON.stringify({
        moderator_id: moderatorId,
        action_type: action,
        reason,
      }),
    });
  }

  async bulkModerateComments(commentIds: string[], action: string, reason?: string): Promise<boolean> {
    return this.fetch('/comments/bulk-moderate', {
      method: 'POST',
      body: JSON.stringify({
        comment_ids: commentIds,
        action_type: action,
        reason,
      }),
    });
  }

  async banUser(userId: string, reason: string, duration: string, moderatorId: string): Promise<boolean> {
    return this.fetch(`/users/${userId}/ban`, {
      method: 'POST',
      body: JSON.stringify({
        reason,
        duration,
        moderator_id: moderatorId,
      }),
    });
  }

  async unbanUser(userId: string, moderatorId: string): Promise<boolean> {
    return this.fetch(`/users/${userId}/unban`, {
      method: 'POST',
      body: JSON.stringify({ moderator_id: moderatorId }),
    });
  }

  // Moderation Queue
  async getModerationQueue(filters: {
    searchQuery?: string;
    statusFilter?: string;
    priorityFilter?: string;
  } = {}): Promise<Comment[]> {
    const params = new URLSearchParams(
      Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<Comment[]>(`/moderation/queue?${params}`);
  }

  // Moderation Rules
  async getModerationRules(): Promise<any[]> {
    return this.fetch<any[]>('/moderation/rules');
  }

  async createModerationRule(ruleData: any): Promise<any> {
    return this.fetch<any>('/moderation/rules', {
      method: 'POST',
      body: JSON.stringify(ruleData),
    });
  }

  async updateModerationRule(ruleId: string, updates: any): Promise<any> {
    return this.fetch<any>(`/moderation/rules/${ruleId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteModerationRule(ruleId: string): Promise<boolean> {
    return this.fetch(`/moderation/rules/${ruleId}`, {
      method: 'DELETE',
    });
  }

  // Moderation Settings
  async getModerationSettings(): Promise<ModerationSettings> {
    return this.fetch<ModerationSettings>('/moderation/settings');
  }

  async updateModerationSettings(settings: ModerationSettings): Promise<ModerationSettings> {
    return this.fetch<ModerationSettings>('/moderation/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Analytics
  async getCommentStats(params: {
    userId?: string;
    contextType?: string;
    timeRange?: string;
  } = {}): Promise<CommentStats> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<CommentStats>(`/analytics/comments?${queryParams}`);
  }

  async getCommentAnalytics(params: {
    contextType?: string;
    contextId?: string;
    timeRange?: string;
  } = {}): Promise<any[]> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<any[]>(`/analytics/comments/detail?${queryParams}`);
  }

  async getTopThreads(params: {
    contextType?: string;
    contextId?: string;
    timeRange?: string;
    limit?: number;
  } = {}): Promise<any[]> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<any[]>(`/analytics/threads/top?${queryParams}`);
  }

  async getTopUsers(params: {
    contextType?: string;
    contextId?: string;
    timeRange?: string;
    limit?: number;
  } = {}): Promise<any[]> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<any[]>(`/analytics/users/top?${queryParams}`);
  }

  async getReactionDistribution(params: {
    contextType?: string;
    contextId?: string;
    timeRange?: string;
  } = {}): Promise<Array<{ name: string; value: number; color: string }>> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    return this.fetch<Array<{ name: string; value: number; color: string }>>(
      `/analytics/reactions/distribution?${queryParams}`
    );
  }

  async exportAnalytics(data: any, format: 'csv' | 'pdf', params: any = {}): Promise<Blob> {
    const queryParams = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params).map(([key, value]) => [key, value?.toString() || ''])
      )
    );

    const response = await fetch(`${API_BASE}/analytics/export?format=${format}&${queryParams}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }

  // Real-time subscriptions (WebSocket/SSE)
  subscribeToComments(contextType: string, contextId: string, callback: (data: any) => void): () => void {
    // This would establish a WebSocket connection or Server-Sent Events
    // For demonstration, we'll use a mock implementation
    
    const eventSource = new EventSource(
      `${API_BASE}/comments/stream?context_type=${contextType}&context_id=${contextId}`
    );

    const messageHandler = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        callback(data);
      } catch (error) {
        console.error('Failed to parse SSE data:', error);
      }
    };

    eventSource.addEventListener('comment_created', messageHandler);
    eventSource.addEventListener('comment_updated', messageHandler);
    eventSource.addEventListener('comment_deleted', messageHandler);
    eventSource.addEventListener('mention_created', messageHandler);
    eventSource.addEventListener('reaction_added', messageHandler);

    return () => {
      eventSource.close();
    };
  }

  subscribeToNotifications(userId: string, callback: (notification: Notification) => void): () => void {
    // WebSocket subscription for real-time notifications
    const ws = new WebSocket(`${API_BASE.replace('http', 'ws')}/notifications/stream?user_id=${userId}`);

    const messageHandler = (event: MessageEvent) => {
      try {
        const notification = JSON.parse(event.data);
        callback(notification);
      } catch (error) {
        console.error('Failed to parse notification data:', error);
      }
    };

    ws.onmessage = messageHandler;

    return () => {
      ws.close();
    };
  }

  // File uploads for comment attachments
  async uploadCommentAttachment(file: File, commentId: string): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('comment_id', commentId);

    const response = await fetch(`${API_BASE}/comments/attachments`, {
      method: 'POST',
      headers: {
        // Don't set Content-Type for FormData
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result.url;
  }

  // Content filtering and sanitization
  async sanitizeComment(content: string): Promise<string> {
    return this.fetch<string>('/comments/sanitize', {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  async detectSpam(content: string, userId: string): Promise<{
    is_spam: boolean;
    confidence: number;
    reasons: string[];
  }> {
    return this.fetch('/comments/spam-detect', {
      method: 'POST',
      body: JSON.stringify({ content, user_id: userId }),
    });
  }
}

// Create and export a singleton instance
export const commentsAPI = new CommentsAPI();
export default commentsAPI;