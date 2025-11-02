import { Pool, QueryResult } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface UserProfile {
  id: string;
  user_id: string;
  display_name: string;
  bio?: string;
  website_url?: string;
  location?: string;
  company?: string;
  job_title?: string;
  skills: string[];
  interests: string[];
  social_links: Record<string, string>;
  portfolio_projects: any[];
  achievements: any[];
  reputation_score: number;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  verification_type?: string;
  verification_date?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface UserRelationship {
  id: string;
  follower_id: string;
  following_id: string;
  relationship_type: 'follow' | 'block' | 'mute';
  status: 'active' | 'pending' | 'blocked';
  created_at: Date;
}

export interface UserNotification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  action_url?: string;
  created_at: Date;
}

export interface UserContent {
  id: string;
  author_id: string;
  title: string;
  description?: string;
  content_type: 'template' | 'component' | 'post' | 'tutorial';
  content_data: Record<string, any>;
  thumbnail_url?: string;
  tags: string[];
  category?: string;
  status: 'draft' | 'published' | 'archived' | 'featured';
  visibility: 'public' | 'private' | 'unlisted';
  license: string;
  download_count: number;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  is_featured: boolean;
  featured_at?: Date;
  created_at: Date;
  updated_at: Date;
  published_at?: Date;
}

export interface Forum {
  id: string;
  name: string;
  description?: string;
  category: string;
  icon?: string;
  moderator_ids: string[];
  post_count: number;
  subscriber_count: number;
  is_locked: boolean;
  is_private: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ForumPost {
  id: string;
  forum_id: string;
  author_id: string;
  title: string;
  content: string;
  post_type: 'discussion' | 'question' | 'tutorial' | 'announcement';
  tags: string[];
  status: 'active' | 'locked' | 'archived' | 'pinned';
  is_pinned: boolean;
  is_solved: boolean;
  like_count: number;
  reply_count: number;
  view_count: number;
  last_activity_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  category: string;
  points_reward: number;
  badge_url?: string;
  criteria: Record<string, any>;
  is_active: boolean;
  created_at: Date;
}

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  event_type: 'challenge' | 'hackathon' | 'contest' | 'meetup';
  category?: string;
  start_date: Date;
  end_date: Date;
  registration_deadline?: Date;
  max_participants?: number;
  current_participants: number;
  prize_pool: Record<string, any>;
  rules: Record<string, any>;
  status: 'upcoming' | 'registration' | 'active' | 'completed' | 'cancelled';
  organizer_id: string;
  banner_url?: string;
  website_url?: string;
  created_at: Date;
  updated_at: Date;
}

export class CommunityService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  // User Profile Methods
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const query = `
      SELECT * FROM user_profiles 
      WHERE user_id = $1
    `;
    const result: QueryResult = await this.pool.query(query, [userId]);
    return result.rows[0] || null;
  }

  async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<UserProfile> {
    const updates = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(profileData)) {
      if (key !== 'id' && key !== 'created_at' && key !== 'user_id') {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    values.push(userId);

    const query = `
      UPDATE user_profiles 
      SET ${updates.join(', ')}, updated_at = NOW()
      WHERE user_id = $${paramCount}
      RETURNING *
    `;

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows[0];
  }

  async createUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<UserProfile> {
    const query = `
      INSERT INTO user_profiles (user_id, display_name, bio, website_url, location, company, job_title, skills, interests, social_links, portfolio_projects, achievements, reputation_score, verification_status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;

    const values = [
      userId,
      profileData.display_name || 'Anonymous User',
      profileData.bio || null,
      profileData.website_url || null,
      profileData.location || null,
      profileData.company || null,
      profileData.job_title || null,
      profileData.skills || [],
      profileData.interests || [],
      JSON.stringify(profileData.social_links || {}),
      JSON.stringify(profileData.portfolio_projects || []),
      JSON.stringify(profileData.achievements || []),
      0,
      'unverified'
    ];

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows[0];
  }

  // Follow/Following Methods
  async followUser(followerId: string, followingId: string): Promise<UserRelationship> {
    const query = `
      INSERT INTO user_relationships (follower_id, following_id)
      VALUES ($1, $2)
      ON CONFLICT (follower_id, following_id) DO UPDATE SET status = 'active'
      RETURNING *
    `;

    const result: QueryResult = await this.pool.query(query, [followerId, followingId]);
    return result.rows[0];
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const query = `
      DELETE FROM user_relationships 
      WHERE follower_id = $1 AND following_id = $2
    `;

    await this.pool.query(query, [followerId, followingId]);
  }

  async getFollowers(userId: string, limit = 20, offset = 0): Promise<UserProfile[]> {
    const query = `
      SELECT up.* FROM user_relationships ur
      JOIN users u ON ur.follower_id = u.id
      JOIN user_profiles up ON u.id = up.user_id
      WHERE ur.following_id = $1 AND ur.status = 'active'
      ORDER BY ur.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result: QueryResult = await this.pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  async getFollowing(userId: string, limit = 20, offset = 0): Promise<UserProfile[]> {
    const query = `
      SELECT up.* FROM user_relationships ur
      JOIN users u ON ur.following_id = u.id
      JOIN user_profiles up ON u.id = up.user_id
      WHERE ur.follower_id = $1 AND ur.status = 'active'
      ORDER BY ur.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result: QueryResult = await this.pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  async getFollowerCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count FROM user_relationships 
      WHERE following_id = $1 AND status = 'active'
    `;

    const result: QueryResult = await this.pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  async getFollowingCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count FROM user_relationships 
      WHERE follower_id = $1 AND status = 'active'
    `;

    const result: QueryResult = await this.pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  // Notification Methods
  async createNotification(notification: Partial<UserNotification>): Promise<UserNotification> {
    const query = `
      INSERT INTO user_notifications (user_id, type, title, message, data, is_read, action_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      notification.user_id,
      notification.type,
      notification.title,
      notification.message,
      JSON.stringify(notification.data || {}),
      notification.is_read || false,
      notification.action_url || null
    ];

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getUserNotifications(userId: string, limit = 20, offset = 0): Promise<UserNotification[]> {
    const query = `
      SELECT * FROM user_notifications 
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result: QueryResult = await this.pool.query(query, [userId, limit, offset]);
    return result.rows;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    const query = `
      UPDATE user_notifications 
      SET is_read = true 
      WHERE id = $1
    `;

    await this.pool.query(query, [notificationId]);
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    const query = `
      UPDATE user_notifications 
      SET is_read = true 
      WHERE user_id = $1 AND is_read = false
    `;

    await this.pool.query(query, [userId]);
  }

  // Content Methods
  async createContent(content: Partial<UserContent>): Promise<UserContent> {
    const query = `
      INSERT INTO user_content (author_id, title, description, content_type, content_data, thumbnail_url, tags, category, status, visibility, license)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const values = [
      content.author_id,
      content.title,
      content.description || null,
      content.content_type,
      JSON.stringify(content.content_data || {}),
      content.thumbnail_url || null,
      content.tags || [],
      content.category || null,
      content.status || 'draft',
      content.visibility || 'public',
      content.license || 'all_rights_reserved'
    ];

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getContent(contentId: string): Promise<UserContent | null> {
    const query = `
      SELECT uc.*, up.display_name as author_name, up.avatar_url as author_avatar
      FROM user_content uc
      LEFT JOIN user_profiles up ON uc.author_id = up.user_id
      WHERE uc.id = $1
    `;

    const result: QueryResult = await this.pool.query(query, [contentId]);
    return result.rows[0] || null;
  }

  async getContentFeed(userId?: string, limit = 20, offset = 0): Promise<UserContent[]> {
    let query = `
      SELECT uc.*, up.display_name as author_name, up.avatar_url as author_avatar
      FROM user_content uc
      LEFT JOIN user_profiles up ON uc.author_id = up.user_id
      WHERE uc.status = 'published' AND uc.visibility = 'public'
    `;

    const values = [];
    let paramCount = 1;

    // If userId provided, prioritize following users' content
    if (userId) {
      query += `
        AND (uc.author_id = $${paramCount} 
             OR uc.author_id IN (
               SELECT following_id FROM user_relationships 
               WHERE follower_id = $${paramCount} AND status = 'active'
             ))
      `;
      values.push(userId);
      paramCount++;
    }

    query += `
      ORDER BY uc.featured_at DESC NULLS LAST, uc.created_at DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;

    values.push(limit, offset);

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows;
  }

  async searchContent(query: string, filters?: {
    content_type?: string;
    tags?: string[];
    author_id?: string;
    category?: string;
  }): Promise<UserContent[]> {
    let sql = `
      SELECT uc.*, up.display_name as author_name, up.avatar_url as author_avatar
      FROM user_content uc
      LEFT JOIN user_profiles up ON uc.author_id = up.user_id
      WHERE uc.status = 'published' AND uc.visibility = 'public'
    `;

    const values = [];
    let paramCount = 1;

    // Text search
    sql += ` AND (uc.title ILIKE $${paramCount} OR uc.description ILIKE $${paramCount})`;
    values.push(`%${query}%`);
    paramCount++;

    // Filters
    if (filters?.content_type) {
      sql += ` AND uc.content_type = $${paramCount}`;
      values.push(filters.content_type);
      paramCount++;
    }

    if (filters?.author_id) {
      sql += ` AND uc.author_id = $${paramCount}`;
      values.push(filters.author_id);
      paramCount++;
    }

    if (filters?.category) {
      sql += ` AND uc.category = $${paramCount}`;
      values.push(filters.category);
      paramCount++;
    }

    if (filters?.tags && filters.tags.length > 0) {
      sql += ` AND uc.tags && $${paramCount}`;
      values.push(filters.tags);
      paramCount++;
    }

    sql += ` ORDER BY uc.featured_at DESC NULLS LAST, uc.created_at DESC LIMIT 50`;

    const result: QueryResult = await this.pool.query(sql, values);
    return result.rows;
  }

  async likeContent(userId: string, contentId: string, reactionType = 'like'): Promise<void> {
    const query = `
      INSERT INTO content_reactions (user_id, content_id, reaction_type)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, content_id, reaction_type) DO NOTHING
    `;

    await this.pool.query(query, [userId, contentId, reactionType]);

    // Update like count
    await this.pool.query(`
      UPDATE user_content 
      SET like_count = (
        SELECT COUNT(*) FROM content_reactions 
        WHERE content_id = $1 AND reaction_type = 'like'
      )
      WHERE id = $1
    `, [contentId]);
  }

  async unlikeContent(userId: string, contentId: string): Promise<void> {
    const query = `
      DELETE FROM content_reactions 
      WHERE user_id = $1 AND content_id = $2 AND reaction_type = 'like'
    `;

    await this.pool.query(query, [userId, contentId]);

    // Update like count
    await this.pool.query(`
      UPDATE user_content 
      SET like_count = (
        SELECT COUNT(*) FROM content_reactions 
        WHERE content_id = $1 AND reaction_type = 'like'
      )
      WHERE id = $1
    `, [contentId]);
  }

  // Forum Methods
  async getForums(): Promise<Forum[]> {
    const query = `
      SELECT * FROM forums 
      WHERE is_private = false
      ORDER BY post_count DESC
    `;

    const result: QueryResult = await this.pool.query(query);
    return result.rows;
  }

  async createForumPost(post: Partial<ForumPost>): Promise<ForumPost> {
    const query = `
      INSERT INTO forum_posts (forum_id, author_id, title, content, post_type, tags, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      post.forum_id,
      post.author_id,
      post.title,
      post.content,
      post.post_type || 'discussion',
      post.tags || [],
      post.status || 'active'
    ];

    const result: QueryResult = await this.pool.query(query, values);

    // Update forum post count
    await this.pool.query(`
      UPDATE forums 
      SET post_count = post_count + 1 
      WHERE id = $1
    `, [post.forum_id]);

    return result.rows[0];
  }

  async getForumPosts(forumId: string, limit = 20, offset = 0): Promise<ForumPost[]> {
    const query = `
      SELECT fp.*, up.display_name as author_name, up.avatar_url as author_avatar
      FROM forum_posts fp
      LEFT JOIN user_profiles up ON fp.author_id = up.user_id
      WHERE fp.forum_id = $1 AND fp.status = 'active'
      ORDER BY fp.is_pinned DESC, fp.last_activity_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result: QueryResult = await this.pool.query(query, [forumId, limit, offset]);
    return result.rows;
  }

  // Gamification Methods
  async awardAchievement(userId: string, achievementId: string): Promise<void> {
    const query = `
      INSERT INTO user_achievements (user_id, achievement_id, is_completed, completed_at)
      VALUES ($1, $2, true, NOW())
      ON CONFLICT (user_id, achievement_id) DO UPDATE SET is_completed = true, completed_at = NOW()
    `;

    await this.pool.query(query, [userId, achievementId]);

    // Award points
    const achievementQuery = `SELECT points_reward FROM achievements WHERE id = $1`;
    const achievementResult = await this.pool.query(achievementQuery, [achievementId]);
    const points = achievementResult.rows[0]?.points_reward || 0;

    if (points > 0) {
      await this.awardPoints(userId, 'achievement_earned', points, achievementId);
    }
  }

  async awardPoints(userId: string, actionType: string, points: number, sourceId?: string, sourceType?: string): Promise<void> {
    const query = `
      INSERT INTO user_points (user_id, action_type, points, source_id, source_type)
      VALUES ($1, $2, $3, $4, $5)
    `;

    await this.pool.query(query, [userId, actionType, points, sourceId || null, sourceType || null]);

    // Update user reputation
    await this.pool.query(`
      UPDATE user_profiles 
      SET reputation_score = reputation_score + $1
      WHERE user_id = $2
    `, [points, userId]);
  }

  async getUserPoints(userId: string): Promise<{ total: number; breakdown: Array<{ action_type: string; points: number }> }> {
    const totalQuery = `
      SELECT SUM(points) as total FROM user_points 
      WHERE user_id = $1
    `;

    const totalResult = await this.pool.query(totalQuery, [userId]);
    const total = parseInt(totalResult.rows[0].total) || 0;

    const breakdownQuery = `
      SELECT action_type, SUM(points) as points 
      FROM user_points 
      WHERE user_id = $1 
      GROUP BY action_type 
      ORDER BY points DESC
    `;

    const breakdownResult = await this.pool.query(breakdownQuery, [userId]);

    return {
      total,
      breakdown: breakdownResult.rows
    };
  }

  async getLeaderboard(limit = 50): Promise<Array<{ user_id: string; display_name: string; avatar_url: string; reputation_score: number }>> {
    const query = `
      SELECT user_id, display_name, avatar_url, reputation_score
      FROM user_profiles
      WHERE reputation_score > 0
      ORDER BY reputation_score DESC
      LIMIT $1
    `;

    const result: QueryResult = await this.pool.query(query, [limit]);
    return result.rows;
  }

  // Event Methods
  async createEvent(event: Partial<CommunityEvent>): Promise<CommunityEvent> {
    const query = `
      INSERT INTO community_events (
        title, description, event_type, category, start_date, end_date, 
        registration_deadline, max_participants, prize_pool, rules, status, organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const values = [
      event.title,
      event.description,
      event.event_type,
      event.category || null,
      event.start_date,
      event.end_date,
      event.registration_deadline || null,
      event.max_participants || null,
      JSON.stringify(event.prize_pool || {}),
      JSON.stringify(event.rules || {}),
      event.status || 'upcoming',
      event.organizer_id
    ];

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows[0];
  }

  async getEvents(status?: string): Promise<CommunityEvent[]> {
    let query = `
      SELECT ce.*, up.display_name as organizer_name
      FROM community_events ce
      LEFT JOIN user_profiles up ON ce.organizer_id = up.user_id
    `;

    const values = [];
    if (status) {
      query += ` WHERE ce.status = $1`;
      values.push(status);
    }

    query += ` ORDER BY ce.start_date DESC`;

    const result: QueryResult = await this.pool.query(query, values);
    return result.rows;
  }

  async joinEvent(eventId: string, userId: string): Promise<void> {
    const query = `
      INSERT INTO event_participants (event_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (event_id, user_id) DO NOTHING
    `;

    await this.pool.query(query, [eventId, userId]);

    // Update participant count
    await this.pool.query(`
      UPDATE community_events 
      SET current_participants = (
        SELECT COUNT(*) FROM event_participants 
        WHERE event_id = $1
      )
      WHERE id = $1
    `, [eventId]);
  }

  // Analytics Methods
  async trackSocialMetric(entityType: string, entityId: string, metricType: string, value: number): Promise<void> {
    const query = `
      INSERT INTO social_analytics (entity_type, entity_id, metric_type, metric_value, period_start, period_end)
      VALUES ($1, $2, $3, $4, NOW(), NOW() + INTERVAL '1 day')
    `;

    await this.pool.query(query, [entityType, entityId, metricType, value]);
  }

  async getUserActivityFeed(userId: string, limit = 20): Promise<any[]> {
    const query = `
      SELECT * FROM user_activity_feed
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;

    const result: QueryResult = await this.pool.query(query, [userId, limit]);
    return result.rows;
  }

  async createActivity(userId: string, actionType: string, targetType?: string, targetId?: string, data?: any): Promise<void> {
    const query = `
      INSERT INTO user_activity_feed (user_id, action_type, target_type, target_id, data)
      VALUES ($1, $2, $3, $4, $5)
    `;

    await this.pool.query(query, [userId, actionType, targetType || null, targetId || null, JSON.stringify(data || {})]);
  }
}