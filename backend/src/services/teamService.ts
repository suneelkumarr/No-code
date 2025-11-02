import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export interface Team {
  id: string;
  name: string;
  description?: string;
  slug: string;
  owner_id: string;
  plan: string;
  max_projects: number;
  max_team_members: number;
  settings: any;
  created_at: Date;
  updated_at: Date;
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: string;
  permissions: any;
  invited_by?: string;
  joined_at: Date;
}

export interface TeamRole {
  name: string;
  description: string;
  permissions: string[];
}

export interface TeamInvitation {
  id: string;
  team_id: string;
  email: string;
  role: string;
  permissions: any;
  invited_by: string;
  token: string;
  expires_at: Date;
  accepted_at?: Date;
  created_at: Date;
}

export interface TeamActivity {
  id: string;
  team_id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  metadata: any;
  created_at: Date;
}

export interface TeamWorkspace {
  id: string;
  team_id: string;
  name: string;
  type: string;
  description?: string;
  settings: any;
  created_at: Date;
  updated_at: Date;
}

export interface TeamCommunication {
  id: string;
  team_id: string;
  channel_name: string;
  channel_type: string;
  description?: string;
  is_private: boolean;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface TeamMessage {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  message_type: string;
  metadata: any;
  created_at: Date;
  updated_at: Date;
}

export interface TeamMetrics {
  id: string;
  team_id: string;
  metric_type: string;
  metric_name: string;
  value: number;
  period_start: Date;
  period_end: Date;
  metadata: any;
  created_at: Date;
}

export interface TeamBilling {
  id: string;
  team_id: string;
  subscription_id: string;
  plan_id: string;
  status: string;
  current_period_start: Date;
  current_period_end: Date;
  cancel_at_period_end: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface TeamSecurity {
  id: string;
  team_id: string;
  setting_name: string;
  setting_value: any;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export class TeamService {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  // Core Team Management
  async createTeam(data: {
    name: string;
    description?: string;
    owner_id: string;
    plan?: string;
    settings?: any;
  }): Promise<Team> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const teamSlug = this.generateSlug(data.name);
      
      const result = await client.query(
        `INSERT INTO teams (name, description, slug, owner_id, plan, settings) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING *`,
        [data.name, data.description, teamSlug, data.owner_id, data.plan || 'free', data.settings || {}]
      );
      
      const team = result.rows[0];
      
      // Add owner as team admin
      await client.query(
        `INSERT INTO team_members (team_id, user_id, role, permissions) 
         VALUES ($1, $2, $3, $4)`,
        [team.id, data.owner_id, 'admin', {
          admin: true,
          manage_team: true,
          manage_members: true,
          manage_billing: true,
          manage_security: true
        }]
      );
      
      // Log activity
      await this.logActivity(client, team.id, data.owner_id, 'team_created', 'team', team.id, {
        name: data.name,
        plan: data.plan || 'free'
      });
      
      await client.query('COMMIT');
      return team;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getTeam(teamId: string): Promise<Team | null> {
    const result = await this.pool.query(
      'SELECT * FROM teams WHERE id = $1',
      [teamId]
    );
    return result.rows[0] || null;
  }

  async updateTeam(teamId: string, data: {
    name?: string;
    description?: string;
    settings?: any;
  }): Promise<Team> {
    const updates = [];
    const values = [];
    let paramCount = 1;
    
    if (data.name !== undefined) {
      updates.push(`name = $${paramCount}`);
      values.push(data.name);
      paramCount++;
      
      // Update slug if name changes
      updates.push(`slug = $${paramCount}`);
      values.push(this.generateSlug(data.name));
      paramCount++;
    }
    
    if (data.description !== undefined) {
      updates.push(`description = $${paramCount}`);
      values.push(data.description);
      paramCount++;
    }
    
    if (data.settings !== undefined) {
      updates.push(`settings = $${paramCount}`);
      values.push(data.settings);
      paramCount++;
    }
    
    updates.push(`updated_at = NOW()`);
    
    const query = `
      UPDATE teams 
      SET ${updates.join(', ')} 
      WHERE id = $${paramCount}
      RETURNING *
    `;
    values.push(teamId);
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async deleteTeam(teamId: string, userId: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Verify user has permission to delete team
      const permissionCheck = await client.query(
        `SELECT tm.permissions FROM team_members tm 
         WHERE tm.team_id = $1 AND tm.user_id = $2`,
        [teamId, userId]
      );
      
      if (!permissionCheck.rows[0]?.permissions?.admin && !permissionCheck.rows[0]?.permissions?.manage_team) {
        throw new Error('Insufficient permissions to delete team');
      }
      
      // Log activity before deletion
      await this.logActivity(client, teamId, userId, 'team_deleted', 'team', teamId, {});
      
      // Delete team (cascade will handle related records)
      await client.query('DELETE FROM teams WHERE id = $1', [teamId]);
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Team Members Management
  async getTeamMembers(teamId: string): Promise<(TeamMember & { user: any })[]> {
    const result = await this.pool.query(
      `SELECT tm.*, u.id as user_id, u.username, u.email, u.first_name, u.last_name, u.avatar_url
       FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY tm.joined_at ASC`,
      [teamId]
    );
    
    return result.rows.map(row => ({
      id: row.id,
      team_id: row.team_id,
      user_id: row.user_id,
      role: row.role,
      permissions: row.permissions,
      invited_by: row.invited_by,
      joined_at: row.joined_at,
      user: {
        id: row.user_id,
        username: row.username,
        email: row.email,
        first_name: row.first_name,
        last_name: row.last_name,
        avatar_url: row.avatar_url
      }
    }));
  }

  async addTeamMember(data: {
    team_id: string;
    user_id: string;
    role: string;
    permissions: any;
    invited_by: string;
  }): Promise<TeamMember> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const result = await client.query(
        `INSERT INTO team_members (team_id, user_id, role, permissions, invited_by) 
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [data.team_id, data.user_id, data.role, data.permissions, data.invited_by]
      );
      
      // Log activity
      await this.logActivity(client, data.team_id, data.invited_by, 'member_added', 'team_member', result.rows[0].id, {
        user_id: data.user_id,
        role: data.role
      });
      
      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateTeamMember(teamId: string, memberId: string, data: {
    role?: string;
    permissions?: any;
  }): Promise<TeamMember> {
    const updates = [];
    const values = [];
    let paramCount = 1;
    
    if (data.role !== undefined) {
      updates.push(`role = $${paramCount}`);
      values.push(data.role);
      paramCount++;
    }
    
    if (data.permissions !== undefined) {
      updates.push(`permissions = $${paramCount}`);
      values.push(data.permissions);
      paramCount++;
    }
    
    const query = `
      UPDATE team_members 
      SET ${updates.join(', ')} 
      WHERE id = $${paramCount} AND team_id = $${paramCount + 1}
      RETURNING *
    `;
    values.push(memberId, teamId);
    
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Team member not found');
    }
    
    return result.rows[0];
  }

  async removeTeamMember(teamId: string, memberId: string, removedBy: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get member info for logging
      const memberResult = await client.query(
        'SELECT user_id, role FROM team_members WHERE id = $1 AND team_id = $2',
        [memberId, teamId]
      );
      
      if (memberResult.rows.length === 0) {
        throw new Error('Team member not found');
      }
      
      const member = memberResult.rows[0];
      
      await client.query('DELETE FROM team_members WHERE id = $1', [memberId]);
      
      // Log activity
      await this.logActivity(client, teamId, removedBy, 'member_removed', 'team_member', memberId, {
        user_id: member.user_id,
        role: member.role
      });
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Team Invitations
  async createInvitation(data: {
    team_id: string;
    email: string;
    role: string;
    permissions: any;
    invited_by: string;
    expires_in_days?: number;
  }): Promise<TeamInvitation> {
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + (data.expires_in_days || 7));
    
    const result = await this.pool.query(
      `INSERT INTO team_invitations (team_id, email, role, permissions, invited_by, token, expires_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [data.team_id, data.email, data.role, data.permissions, data.invited_by, token, expiresAt]
    );
    
    // Log activity
    await this.logActivity(this.pool, data.team_id, data.invited_by, 'invitation_sent', 'invitation', result.rows[0].id, {
      email: data.email,
      role: data.role
    });
    
    return result.rows[0];
  }

  async acceptInvitation(token: string, userId: string): Promise<TeamMember> {
    const client = await this.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get invitation
      const invitationResult = await client.query(
        'SELECT * FROM team_invitations WHERE token = $1 AND expires_at > NOW() AND accepted_at IS NULL',
        [token]
      );
      
      if (invitationResult.rows.length === 0) {
        throw new Error('Invalid or expired invitation');
      }
      
      const invitation = invitationResult.rows[0];
      
      // Check if user already exists in team
      const existingMember = await client.query(
        'SELECT id FROM team_members WHERE team_id = $1 AND user_id = $2',
        [invitation.team_id, userId]
      );
      
      if (existingMember.rows.length > 0) {
        throw new Error('User is already a member of this team');
      }
      
      // Add user to team
      const memberResult = await client.query(
        `INSERT INTO team_members (team_id, user_id, role, permissions, invited_by) 
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [invitation.team_id, userId, invitation.role, invitation.permissions, invitation.invited_by]
      );
      
      // Mark invitation as accepted
      await client.query(
        'UPDATE team_invitations SET accepted_at = NOW() WHERE id = $1',
        [invitation.id]
      );
      
      // Log activity
      await this.logActivity(client, invitation.team_id, userId, 'invitation_accepted', 'team_member', memberResult.rows[0].id, {
        email: invitation.email
      });
      
      await client.query('COMMIT');
      return memberResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Role-Based Access Control
  async checkPermission(teamId: string, userId: string, permission: string): Promise<boolean> {
    const result = await this.pool.query(
      `SELECT tm.permissions, tm.role 
       FROM team_members tm 
       WHERE tm.team_id = $1 AND tm.user_id = $2`,
      [teamId, userId]
    );
    
    if (result.rows.length === 0) return false;
    
    const member = result.rows[0];
    
    // Admin has all permissions
    if (member.permissions?.admin) return true;
    
    // Check specific permission
    return member.permissions?.[permission] === true;
  }

  async getUserTeams(userId: string): Promise<Team[]> {
    const result = await this.pool.query(
      `SELECT t.*, tm.role, tm.permissions
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1
       ORDER BY t.created_at DESC`,
      [userId]
    );
    
    return result.rows.map(row => ({
      ...row,
      role: row.role,
      permissions: row.permissions
    }));
  }

  // Team Activity Tracking
  async logActivity(
    client: any,
    teamId: string,
    userId: string,
    action: string,
    resourceType: string,
    resourceId?: string,
    metadata?: any
  ): Promise<void> {
    await client.query(
      `INSERT INTO team_activities (team_id, user_id, action, resource_type, resource_id, metadata) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [teamId, userId, action, resourceType, resourceId, metadata || {}]
    );
  }

  async getTeamActivities(teamId: string, limit: number = 50): Promise<TeamActivity[]> {
    const result = await this.pool.query(
      `SELECT ta.*, u.username, u.first_name, u.last_name
       FROM team_activities ta
       JOIN users u ON ta.user_id = u.id
       WHERE ta.team_id = $1
       ORDER BY ta.created_at DESC
       LIMIT $2`,
      [teamId, limit]
    );
    
    return result.rows;
  }

  // Team Analytics
  async getTeamMetrics(teamId: string, period: 'day' | 'week' | 'month' = 'month'): Promise<any> {
    const periodCondition = this.getPeriodCondition(period);
    
    const result = await this.pool.query(
      `SELECT 
         COUNT(DISTINCT tm.user_id) as total_members,
         COUNT(DISTINCT CASE WHEN tm.joined_at >= ${periodCondition.start} THEN tm.user_id END) as new_members,
         COUNT(DISTINCT p.id) as total_projects,
         COUNT(DISTINCT CASE WHEN p.created_at >= ${periodCondition.start} THEN p.id END) as new_projects,
         COALESCE(SUM(ai.cost), 0) as total_ai_cost,
         COUNT(ta.id) as total_activities
       FROM teams t
       LEFT JOIN team_members tm ON t.id = tm.team_id
       LEFT JOIN projects p ON t.id = p.team_id
       LEFT JOIN ai_usage ai ON t.id = ai.team_id AND ai.created_at >= ${periodCondition.start}
       LEFT JOIN team_activities ta ON t.id = ta.team_id AND ta.created_at >= ${periodCondition.start}
       WHERE t.id = $1
       GROUP BY t.id`,
      [teamId]
    );
    
    return result.rows[0] || {};
  }

  private getPeriodCondition(period: 'day' | 'week' | 'month') {
    const now = new Date();
    const start = new Date();
    
    switch (period) {
      case 'day':
        start.setDate(now.getDate() - 1);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
    }
    
    return { start: start.toISOString() };
  }

  // Team Workspaces
  async createWorkspace(data: {
    team_id: string;
    name: string;
    type: string;
    description?: string;
    settings?: any;
  }): Promise<TeamWorkspace> {
    const result = await this.pool.query(
      `INSERT INTO team_workspaces (team_id, name, type, description, settings) 
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.team_id, data.name, data.type, data.description, data.settings || {}]
    );
    
    // Log activity
    await this.logActivity(this.pool, data.team_id, data.team_id, 'workspace_created', 'workspace', result.rows[0].id, {
      name: data.name,
      type: data.type
    });
    
    return result.rows[0];
  }

  async getTeamWorkspaces(teamId: string): Promise<TeamWorkspace[]> {
    const result = await this.pool.query(
      'SELECT * FROM team_workspaces WHERE team_id = $1 ORDER BY created_at DESC',
      [teamId]
    );
    
    return result.rows;
  }

  // Communication Channels
  async createChannel(data: {
    team_id: string;
    channel_name: string;
    channel_type: string;
    description?: string;
    is_private: boolean;
    created_by: string;
  }): Promise<TeamCommunication> {
    const result = await this.pool.query(
      `INSERT INTO team_communications (team_id, channel_name, channel_type, description, is_private, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [data.team_id, data.channel_name, data.channel_type, data.description, data.is_private, data.created_by]
    );
    
    // Log activity
    await this.logActivity(this.pool, data.team_id, data.created_by, 'channel_created', 'channel', result.rows[0].id, {
      channel_name: data.channel_name,
      channel_type: data.channel_type
    });
    
    return result.rows[0];
  }

  async getTeamChannels(teamId: string): Promise<TeamCommunication[]> {
    const result = await this.pool.query(
      'SELECT * FROM team_communications WHERE team_id = $1 ORDER BY created_at DESC',
      [teamId]
    );
    
    return result.rows;
  }

  async sendMessage(data: {
    channel_id: string;
    user_id: string;
    content: string;
    message_type?: string;
    metadata?: any;
  }): Promise<TeamMessage> {
    const result = await this.pool.query(
      `INSERT INTO team_messages (channel_id, user_id, content, message_type, metadata) 
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.channel_id, data.user_id, data.content, data.message_type || 'text', data.metadata || {}]
    );
    
    return result.rows[0];
  }

  async getChannelMessages(channelId: string, limit: number = 50): Promise<TeamMessage[]> {
    const result = await this.pool.query(
      `SELECT tm.*, u.username, u.first_name, u.last_name, u.avatar_url
       FROM team_messages tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.channel_id = $1
       ORDER BY tm.created_at DESC
       LIMIT $2`,
      [channelId, limit]
    );
    
    return result.rows;
  }

  // Team Security Settings
  async updateSecuritySetting(teamId: string, settingName: string, settingValue: any, description?: string): Promise<TeamSecurity> {
    const result = await this.pool.query(
      `INSERT INTO team_security (team_id, setting_name, setting_value, description) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (team_id, setting_name) 
       DO UPDATE SET setting_value = $3, description = $4, updated_at = NOW()
       RETURNING *`,
      [teamId, settingName, settingValue, description]
    );
    
    return result.rows[0];
  }

  async getSecuritySettings(teamId: string): Promise<TeamSecurity[]> {
    const result = await this.pool.query(
      'SELECT * FROM team_security WHERE team_id = $1 ORDER BY setting_name',
      [teamId]
    );
    
    return result.rows;
  }

  // Billing Management
  async updateBillingInfo(teamId: string, billingData: {
    subscription_id: string;
    plan_id: string;
    status: string;
    current_period_start: Date;
    current_period_end: Date;
    cancel_at_period_end: boolean;
  }): Promise<TeamBilling> {
    const result = await this.pool.query(
      `INSERT INTO team_billing (team_id, subscription_id, plan_id, status, current_period_start, current_period_end, cancel_at_period_end) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (team_id) 
       DO UPDATE SET subscription_id = $2, plan_id = $3, status = $4, current_period_start = $5, current_period_end = $6, cancel_at_period_end = $7, updated_at = NOW()
       RETURNING *`,
      [
        teamId,
        billingData.subscription_id,
        billingData.plan_id,
        billingData.status,
        billingData.current_period_start,
        billingData.current_period_end,
        billingData.cancel_at_period_end
      ]
    );
    
    return result.rows[0];
  }

  async getBillingInfo(teamId: string): Promise<TeamBilling | null> {
    const result = await this.pool.query(
      'SELECT * FROM team_billing WHERE team_id = $1 ORDER BY created_at DESC LIMIT 1',
      [teamId]
    );
    
    return result.rows[0] || null;
  }

  // Utility Methods
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() + '-' + Math.random().toString(36).substr(2, 6);
  }

  async validateTeamMembership(teamId: string, userId: string): Promise<boolean> {
    const result = await this.pool.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, userId]
    );
    
    return result.rows.length > 0;
  }

  async getTeamBySlug(slug: string): Promise<Team | null> {
    const result = await this.pool.query(
      'SELECT * FROM teams WHERE slug = $1',
      [slug]
    );
    
    return result.rows[0] || null;
  }

  // Search and Filter
  async searchTeams(query: string, userId: string): Promise<Team[]> {
    const result = await this.pool.query(
      `SELECT DISTINCT t.*
       FROM teams t
       JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1 
         AND (t.name ILIKE $2 OR t.description ILIKE $2)
       ORDER BY t.name`,
      [userId, `%${query}%`]
    );
    
    return result.rows;
  }

  async getTeamMembersByRole(teamId: string, role: string): Promise<TeamMember[]> {
    const result = await this.pool.query(
      'SELECT * FROM team_members WHERE team_id = $1 AND role = $2 ORDER BY joined_at',
      [teamId, role]
    );
    
    return result.rows;
  }
}