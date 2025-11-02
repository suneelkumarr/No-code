import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface Comment {
  id: string;
  content: string;
  author_id: string;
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
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export interface CommentThread {
  id: string;
  title?: string;
  context_type: string;
  context_id: string;
  created_by: string;
  status: 'open' | 'resolved' | 'archived';
  assigned_to?: string;
  due_date?: Date;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

export interface Annotation {
  id: string;
  content?: string;
  annotation_type: 'note' | 'highlight' | 'strikethrough' | 'underline' | 'drawing';
  author_id: string;
  target_type: string;
  target_id: string;
  selection_data: any;
  style_data?: any;
  status: 'active' | 'resolved';
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export interface Mention {
  id: string;
  comment_id: string;
  mentioned_user_id: string;
  mention_position: number;
  is_read: boolean;
  created_at: Date;
}

export interface Reaction {
  id: string;
  comment_id: string;
  user_id: string;
  reaction_type: 'like' | 'love' | 'laugh' | 'confused' | 'thumbs_up' | 'thumbs_down' | 'celebrate';
  created_at: Date;
}

export interface CommentWithAuthor extends Comment {
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  reactions: Array<{
    reaction_type: string;
    count: number;
  }>;
  reply_count: number;
}

export class CommentsService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  // Comments Management
  async createComment(commentData: Omit<Comment, 'id' | 'created_at' | 'updated_at'>): Promise<Comment> {
    const query = `
      INSERT INTO comments (
        content, author_id, parent_comment_id, thread_id, context_type, context_id,
        position_x, position_y, position_data, status, priority, is_pinned, is_private, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;
    
    const values = [
      commentData.content,
      commentData.author_id,
      commentData.parent_comment_id || null,
      commentData.thread_id,
      commentData.context_type,
      commentData.context_id,
      commentData.position_x || null,
      commentData.position_y || null,
      commentData.position_data || null,
      commentData.status || 'active',
      commentData.priority || 'normal',
      commentData.is_pinned || false,
      commentData.is_private || false,
      commentData.metadata || {}
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getComment(id: string): Promise<CommentWithAuthor | null> {
    const query = `
      SELECT 
        c.*,
        u.id as user_id,
        u.username,
        u.first_name,
        u.last_name,
        u.avatar_url
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = $1 AND c.deleted_at IS NULL
    `;

    const commentResult = await this.pool.query(query, [id]);
    
    if (commentResult.rows.length === 0) {
      return null;
    }

    const commentData = commentResult.rows[0];
    
    // Get reactions
    const reactionsQuery = `
      SELECT reaction_type, COUNT(*) as count
      FROM comment_reactions
      WHERE comment_id = $1
      GROUP BY reaction_type
    `;
    const reactionsResult = await this.pool.query(reactionsQuery, [id]);
    
    // Get reply count
    const replyCountQuery = `
      SELECT COUNT(*) as count
      FROM comments
      WHERE parent_comment_id = $1 AND deleted_at IS NULL
    `;
    const replyCountResult = await this.pool.query(replyCountQuery, [id]);

    return {
      ...commentData,
      author: {
        id: commentData.user_id,
        username: commentData.username,
        first_name: commentData.first_name,
        last_name: commentData.last_name,
        avatar_url: commentData.avatar_url
      },
      reactions: reactionsResult.rows,
      reply_count: parseInt(replyCountResult.rows[0].count)
    };
  }

  async updateComment(id: string, updateData: Partial<Comment>): Promise<Comment | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add id for WHERE clause

    const query = `
      UPDATE comments 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount} AND deleted_at IS NULL
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0] || null;
  }

  async deleteComment(id: string, hardDelete: boolean = false): Promise<boolean> {
    let query: string;
    let values: any[];

    if (hardDelete) {
      query = 'DELETE FROM comments WHERE id = $1';
      values = [id];
    } else {
      query = 'UPDATE comments SET deleted_at = NOW() WHERE id = $1';
      values = [id];
    }

    const result = await this.pool.query(query, values);
    return result.rowCount > 0;
  }

  // Thread Management
  async createThread(threadData: Omit<CommentThread, 'id' | 'created_at' | 'updated_at'>): Promise<CommentThread> {
    const query = `
      INSERT INTO comment_threads (
        title, context_type, context_id, created_by, status, assigned_to, due_date, tags
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      threadData.title || null,
      threadData.context_type,
      threadData.context_id,
      threadData.created_by,
      threadData.status || 'open',
      threadData.assigned_to || null,
      threadData.due_date || null,
      threadData.tags || []
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getThread(threadId: string): Promise<any> {
    const query = 'SELECT get_comment_thread_with_replies($1)';
    const result = await this.pool.query(query, [threadId]);
    return result.rows[0].get_comment_thread_with_replies;
  }

  async updateThread(id: string, updateData: Partial<CommentThread>): Promise<CommentThread | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);

    const query = `
      UPDATE comment_threads 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0] || null;
  }

  async getThreadsByContext(contextType: string, contextId: string): Promise<CommentThread[]> {
    const query = `
      SELECT ct.*, 
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'avatar_url', u.avatar_url
        ) as creator
      FROM comment_threads ct
      JOIN users u ON ct.created_by = u.id
      WHERE ct.context_type = $1 AND ct.context_id = $2
      ORDER BY ct.updated_at DESC
    `;

    const result = await this.pool.query(query, [contextType, contextId]);
    return result.rows;
  }

  // Mentions Management
  async createMention(mentionData: Omit<Mention, 'id' | 'created_at'>): Promise<Mention> {
    // Check if mention already exists
    const existingQuery = `
      SELECT id FROM comment_mentions 
      WHERE comment_id = $1 AND mentioned_user_id = $2 AND mention_position = $3
    `;
    const existing = await this.pool.query(existingQuery, [
      mentionData.comment_id,
      mentionData.mentioned_user_id,
      mentionData.mention_position
    ]);

    if (existing.rows.length > 0) {
      return existing.rows[0];
    }

    const query = `
      INSERT INTO comment_mentions (comment_id, mentioned_user_id, mention_position)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      mentionData.comment_id,
      mentionData.mentioned_user_id,
      mentionData.mention_position
    ]);

    return result.rows[0];
  }

  async getUserMentions(userId: string, limit: number = 50): Promise<any> {
    const query = 'SELECT get_user_mentions($1, $2)';
    const result = await this.pool.query(query, [userId, limit]);
    return result.rows[0].get_user_mentions;
  }

  async markMentionAsRead(mentionId: string): Promise<boolean> {
    const query = `
      UPDATE comment_mentions 
      SET is_read = true 
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [mentionId]);
    return result.rowCount > 0;
  }

  // Reactions Management
  async addReaction(reactionData: Omit<Reaction, 'id' | 'created_at'>): Promise<Reaction> {
    // Remove existing reaction if it exists
    await this.pool.query(
      'DELETE FROM comment_reactions WHERE comment_id = $1 AND user_id = $2',
      [reactionData.comment_id, reactionData.user_id]
    );

    const query = `
      INSERT INTO comment_reactions (comment_id, user_id, reaction_type)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      reactionData.comment_id,
      reactionData.user_id,
      reactionData.reaction_type
    ]);

    return result.rows[0];
  }

  async removeReaction(commentId: string, userId: string, reactionType: string): Promise<boolean> {
    const query = `
      DELETE FROM comment_reactions 
      WHERE comment_id = $1 AND user_id = $2 AND reaction_type = $3
    `;

    const result = await this.pool.query(query, [commentId, userId, reactionType]);
    return result.rowCount > 0;
  }

  async getCommentReactions(commentId: string): Promise<Reaction[]> {
    const query = `
      SELECT * FROM comment_reactions
      WHERE comment_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.pool.query(query, [commentId]);
    return result.rows;
  }

  // Annotations Management
  async createAnnotation(annotationData: Omit<Annotation, 'id' | 'created_at' | 'updated_at'>): Promise<Annotation> {
    const query = `
      INSERT INTO annotations (
        content, annotation_type, author_id, target_type, target_id,
        selection_data, style_data, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      annotationData.content || null,
      annotationData.annotation_type,
      annotationData.author_id,
      annotationData.target_type,
      annotationData.target_id,
      annotationData.selection_data,
      annotationData.style_data || {},
      annotationData.status || 'active'
    ];

    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getAnnotationsByTarget(targetType: string, targetId: string): Promise<Annotation[]> {
    const query = `
      SELECT a.*, 
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'avatar_url', u.avatar_url
        ) as author
      FROM annotations a
      JOIN users u ON a.author_id = u.id
      WHERE a.target_type = $1 AND a.target_id = $2 AND a.deleted_at IS NULL
      ORDER BY a.created_at ASC
    `;

    const result = await this.pool.query(query, [targetType, targetId]);
    return result.rows;
  }

  async updateAnnotation(id: string, updateData: Partial<Annotation>): Promise<Annotation | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (key !== 'id' && key !== 'created_at') {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);

    const query = `
      UPDATE annotations 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount} AND deleted_at IS NULL
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    return result.rows[0] || null;
  }

  async deleteAnnotation(id: string, hardDelete: boolean = false): Promise<boolean> {
    let query: string;
    let values: any[];

    if (hardDelete) {
      query = 'DELETE FROM annotations WHERE id = $1';
      values = [id];
    } else {
      query = 'UPDATE annotations SET deleted_at = NOW() WHERE id = $1';
      values = [id];
    }

    const result = await this.pool.query(query, values);
    return result.rowCount > 0;
  }

  // Search and Filtering
  async searchComments(query: string, filters: {
    contextType?: string;
    contextId?: string;
    authorId?: string;
    status?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  } = {}): Promise<CommentWithAuthor[]> {
    let sql = `
      SELECT 
        c.*,
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name,
          'avatar_url', u.avatar_url
        ) as author,
        (SELECT json_agg(
          json_build_object(
            'reaction_type', cr.reaction_type,
            'count', 1
          )
        ) FROM comment_reactions cr WHERE cr.comment_id = c.id) as reactions,
        (SELECT COUNT(*) FROM comments c2 WHERE c2.parent_comment_id = c.id AND c2.deleted_at IS NULL) as reply_count
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.deleted_at IS NULL
    `;

    const params: any[] = [];
    let paramCount = 1;

    // Add search query
    if (query) {
      sql += ` AND (c.content ILIKE $${paramCount} OR u.username ILIKE $${paramCount} OR u.first_name ILIKE $${paramCount} OR u.last_name ILIKE $${paramCount})`;
      params.push(`%${query}%`);
      paramCount++;
    }

    // Add filters
    if (filters.contextType) {
      sql += ` AND c.context_type = $${paramCount}`;
      params.push(filters.contextType);
      paramCount++;
    }

    if (filters.contextId) {
      sql += ` AND c.context_id = $${paramCount}`;
      params.push(filters.contextId);
      paramCount++;
    }

    if (filters.authorId) {
      sql += ` AND c.author_id = $${paramCount}`;
      params.push(filters.authorId);
      paramCount++;
    }

    if (filters.status) {
      sql += ` AND c.status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    if (filters.dateFrom) {
      sql += ` AND c.created_at >= $${paramCount}`;
      params.push(filters.dateFrom);
      paramCount++;
    }

    if (filters.dateTo) {
      sql += ` AND c.created_at <= $${paramCount}`;
      params.push(filters.dateTo);
      paramCount++;
    }

    sql += ` ORDER BY c.created_at DESC`;

    if (filters.limit) {
      sql += ` LIMIT $${paramCount}`;
      params.push(filters.limit);
      paramCount++;
    }

    if (filters.offset) {
      sql += ` OFFSET $${paramCount}`;
      params.push(filters.offset);
      paramCount++;
    }

    const result = await this.pool.query(sql, params);
    return result.rows;
  }

  // Notifications
  async createNotification(notificationData: {
    user_id: string;
    comment_id: string;
    notification_type: string;
    title: string;
    message: string;
  }): Promise<any> {
    const query = `
      INSERT INTO comment_notifications (
        user_id, comment_id, notification_type, title, message
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await this.pool.query(query, [
      notificationData.user_id,
      notificationData.comment_id,
      notificationData.notification_type,
      notificationData.title,
      notificationData.message
    ]);

    return result.rows[0];
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false): Promise<any[]> {
    let query = `
      SELECT cn.*, 
        json_build_object(
          'id', c.id,
          'content', c.content,
          'author', json_build_object(
            'username', u.username,
            'first_name', u.first_name,
            'last_name', u.last_name
          )
        ) as comment
      FROM comment_notifications cn
      JOIN comments c ON cn.comment_id = c.id
      JOIN users u ON c.author_id = u.id
      WHERE cn.user_id = $1
    `;

    const params: any[] = [userId];
    
    if (unreadOnly) {
      query += ' AND cn.is_read = false';
    }

    query += ' ORDER BY cn.created_at DESC';

    const result = await this.pool.query(query, params);
    return result.rows;
  }

  async markNotificationAsRead(notificationId: string): Promise<boolean> {
    const query = `
      UPDATE comment_notifications 
      SET is_read = true, read_at = NOW()
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [notificationId]);
    return result.rowCount > 0;
  }

  // Moderation
  async moderateComment(commentId: string, moderatorId: string, action: string, reason?: string): Promise<boolean> {
    let commentUpdate: string;
    
    switch (action) {
      case 'hide':
        commentUpdate = 'UPDATE comments SET status = \'hidden\' WHERE id = $1';
        break;
      case 'unhide':
        commentUpdate = 'UPDATE comments SET status = \'active\' WHERE id = $1';
        break;
      case 'delete':
        commentUpdate = 'UPDATE comments SET deleted_at = NOW() WHERE id = $1';
        break;
      case 'pin':
        commentUpdate = 'UPDATE comments SET is_pinned = true WHERE id = $1';
        break;
      case 'unpin':
        commentUpdate = 'UPDATE comments SET is_pinned = false WHERE id = $1';
        break;
      default:
        throw new Error('Invalid moderation action');
    }

    // Update comment
    await this.pool.query(commentUpdate, [commentId]);

    // Log moderation action
    const moderationQuery = `
      INSERT INTO comment_moderation_actions (comment_id, moderator_id, action_type, reason)
      VALUES ($1, $2, $3, $4)
    `;

    await this.pool.query(moderationQuery, [commentId, moderatorId, action, reason]);
    return true;
  }

  // Analytics
  async getCommentAnalytics(contextType: string, contextId: string, days: number = 30): Promise<any> {
    const query = `
      SELECT 
        ca.*,
        json_build_object(
          'total_comments', ca.total_comments,
          'unique_authors', ca.unique_authors,
          'resolved_comments', ca.resolved_comments,
          'avg_response_time_minutes', ca.avg_response_time_minutes,
          'engagement_score', ca.engagement_score
        ) as metrics
      FROM comment_analytics ca
      WHERE ca.context_type = $1 AND ca.context_id = $2 
        AND ca.date >= CURRENT_DATE - INTERVAL '${days} days'
      ORDER BY ca.date DESC
    `;

    const result = await this.pool.query(query, [contextType, contextId]);
    return result.rows;
  }

  async updateDailyAnalytics(contextType: string, contextId: string): Promise<void> {
    const query = `
      INSERT INTO comment_analytics (context_type, context_id, date, total_comments, unique_authors, resolved_comments)
      SELECT 
        $1, $2, CURRENT_DATE,
        COUNT(DISTINCT c.id),
        COUNT(DISTINCT c.author_id),
        COUNT(DISTINCT c.id) FILTER (WHERE c.status = 'resolved')
      FROM comments c
      WHERE c.context_type = $1 
        AND c.context_id = $2 
        AND c.created_at::date = CURRENT_DATE
      ON CONFLICT (context_type, context_id, date) 
      DO UPDATE SET
        total_comments = EXCLUDED.total_comments,
        unique_authors = EXCLUDED.unique_authors,
        resolved_comments = EXCLUDED.resolved_comments
    `;

    await this.pool.query(query, [contextType, contextId]);
  }

  // User Autocomplete for Mentions
  async searchUsersForMention(query: string, limit: number = 10): Promise<any[]> {
    const searchQuery = `
      SELECT id, username, first_name, last_name, avatar_url
      FROM users
      WHERE is_active = true 
        AND (username ILIKE $1 OR first_name ILIKE $1 OR last_name ILIKE $1)
      ORDER BY 
        CASE 
          WHEN username ILIKE $1 THEN 1
          WHEN first_name ILIKE $1 THEN 2
          WHEN last_name ILIKE $1 THEN 3
          ELSE 4
        END
      LIMIT $2
    `;

    const result = await this.pool.query(searchQuery, [`%${query}%`, limit]);
    return result.rows;
  }

  // Resolve comment thread
  async resolveThread(threadId: string, resolverId: string): Promise<boolean> {
    const query = `
      UPDATE comment_threads 
      SET status = 'resolved', updated_at = NOW()
      WHERE id = $1
    `;

    const result = await this.pool.query(query, [threadId]);
    
    if (result.rowCount > 0) {
      // Update all comments in the thread to resolved
      await this.pool.query(
        'UPDATE comments SET status = \'resolved\' WHERE thread_id = $1',
        [threadId]
      );
      return true;
    }
    
    return false;
  }

  // Get comment statistics
  async getCommentStats(userId?: string, contextType?: string): Promise<any> {
    let query = `
      SELECT 
        COUNT(*) as total_comments,
        COUNT(DISTINCT author_id) as unique_authors,
        COUNT(DISTINCT thread_id) as active_threads,
        COUNT(*) FILTER (WHERE status = 'resolved') as resolved_comments,
        COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours') as comments_last_24h
      FROM comments
      WHERE deleted_at IS NULL
    `;

    const params: any[] = [];
    let paramCount = 1;

    if (userId) {
      query += ` AND author_id = $${paramCount}`;
      params.push(userId);
      paramCount++;
    }

    if (contextType) {
      query += ` AND context_type = $${paramCount}`;
      params.push(contextType);
      paramCount++;
    }

    const result = await this.pool.query(query, params);
    return result.rows[0];
  }
}