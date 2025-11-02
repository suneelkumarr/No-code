import { v4 as uuidv4 } from 'uuid';
import { Database } from '../config/database';

export interface Workspace {
    id: string;
    name: string;
    description?: string;
    slug: string;
    owner_id: string;
    team_id?: string;
    workspace_type: 'standard' | 'enterprise' | 'sandbox';
    status: 'active' | 'archived' | 'suspended';
    visibility: 'private' | 'team' | 'organization' | 'public';
    settings: Record<string, any>;
    metadata: Record<string, any>;
    logo_url?: string;
    cover_image_url?: string;
    tags: string[];
    max_members: number;
    max_projects: number;
    max_storage_gb: number;
    permissions: Record<string, any>;
    created_at: Date;
    updated_at: Date;
}

export interface WorkspaceMember {
    id: string;
    workspace_id: string;
    user_id: string;
    role: 'owner' | 'admin' | 'editor' | 'viewer';
    status: 'active' | 'pending' | 'suspended' | 'removed';
    permissions: Record<string, any>;
    invited_by?: string;
    joined_at: Date;
    last_accessed_at?: Date;
    created_at: Date;
}

export interface WorkspaceResource {
    id: string;
    workspace_id: string;
    project_id?: string;
    name: string;
    resource_type: 'project' | 'dataset' | 'model' | 'notebook' | 'file' | 'url';
    path?: string;
    url?: string;
    file_size: number;
    mime_type?: string;
    storage_provider: 'local' | 's3' | 'gcs' | 'azure';
    storage_path?: string;
    checksum?: string;
    version: string;
    is_archived: boolean;
    metadata: Record<string, any>;
    tags: string[];
    created_by: string;
    created_at: Date;
    updated_at: Date;
}

export interface WorkspaceShare {
    id: string;
    workspace_id: string;
    resource_id: string;
    shared_by: string;
    shared_with_type: 'user' | 'team' | 'workspace' | 'public';
    shared_with_id?: string;
    permission_level: 'view' | 'comment' | 'edit' | 'admin';
    can_share: boolean;
    can_download: boolean;
    expires_at?: Date;
    password_protected: boolean;
    share_password?: string;
    allowed_ips: string[];
    access_count: number;
    max_access_count?: number;
    last_accessed_at?: Date;
    status: 'active' | 'expired' | 'revoked' | 'suspended';
    metadata: Record<string, any>;
    created_at: Date;
}

export interface WorkspaceTemplate {
    id: string;
    name: string;
    description?: string;
    category: string;
    template_type: 'workspace' | 'project' | 'resource';
    is_public: boolean;
    is_featured: boolean;
    created_by: string;
    thumbnail_url?: string;
    preview_images: string[];
    template_data: Record<string, any>;
    tags: string[];
    difficulty_level: 'beginner' | 'intermediate' | 'advanced';
    estimated_time?: string;
    requirements: string[];
    usage_count: number;
    rating: number;
    rating_count: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface SharedLibrary {
    id: string;
    name: string;
    description?: string;
    library_type: 'components' | 'models' | 'datasets' | 'templates' | 'assets';
    workspace_id: string;
    created_by: string;
    is_public: boolean;
    is_featured: boolean;
    thumbnail_url?: string;
    metadata: Record<string, any>;
    tags: string[];
    download_count: number;
    usage_count: number;
    rating: number;
    rating_count: number;
    version: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface CrossWorkspaceCollaboration {
    id: string;
    source_workspace_id: string;
    target_workspace_id: string;
    collaboration_type: 'resource_share' | 'member_access' | 'project_fork';
    resource_id?: string;
    initiated_by: string;
    status: 'pending' | 'active' | 'suspended' | 'terminated';
    permissions: Record<string, any>;
    settings: Record<string, any>;
    expires_at?: Date;
    last_sync_at?: Date;
    sync_settings: Record<string, any>;
    metadata: Record<string, any>;
    created_at: Date;
    updated_at: Date;
}

export interface WorkspaceAnalytics {
    id: string;
    workspace_id: string;
    user_id?: string;
    event_type: string;
    event_name: string;
    resource_type?: string;
    resource_id?: string;
    properties: Record<string, any>;
    ip_address?: string;
    user_agent?: string;
    session_id?: string;
    duration_ms?: number;
    created_at: Date;
}

export interface WorkspaceUsageStats {
    id: string;
    workspace_id: string;
    date: Date;
    total_members: number;
    active_members: number;
    total_resources: number;
    total_projects: number;
    storage_used_gb: number;
    storage_limit_gb: number;
    api_calls: number;
    collaboration_sessions: number;
    unique_visitors: number;
    average_session_duration: number;
    top_resources: any[];
    activity_breakdown: Record<string, any>;
    created_at: Date;
}

export interface WorkspaceNotification {
    id: string;
    workspace_id: string;
    user_id: string;
    notification_type: string;
    title: string;
    message: string;
    data: Record<string, any>;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    status: 'unread' | 'read' | 'archived';
    action_url?: string;
    expires_at?: Date;
    read_at?: Date;
    created_at: Date;
}

class WorkspaceService {
    private db: Database;

    constructor() {
        this.db = new Database();
    }

    // Workspace Management
    async createWorkspace(data: Partial<Workspace>): Promise<Workspace> {
        const workspace: Workspace = {
            id: uuidv4(),
            name: data.name || '',
            description: data.description,
            slug: data.slug || this.generateSlug(data.name || ''),
            owner_id: data.owner_id || '',
            team_id: data.team_id,
            workspace_type: data.workspace_type || 'standard',
            status: 'active',
            visibility: data.visibility || 'private',
            settings: data.settings || {},
            metadata: data.metadata || {},
            logo_url: data.logo_url,
            cover_image_url: data.cover_image_url,
            tags: data.tags || [],
            max_members: data.max_members || 10,
            max_projects: data.max_projects || 5,
            max_storage_gb: data.max_storage_gb || 10,
            permissions: data.permissions || {},
            created_at: new Date(),
            updated_at: new Date()
        };

        const query = `
            INSERT INTO workspaces (
                id, name, description, slug, owner_id, team_id, workspace_type,
                status, visibility, settings, metadata, logo_url, cover_image_url,
                tags, max_members, max_projects, max_storage_gb, permissions,
                created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            workspace.id, workspace.name, workspace.description, workspace.slug,
            workspace.owner_id, workspace.team_id, workspace.workspace_type,
            workspace.status, workspace.visibility, JSON.stringify(workspace.settings),
            JSON.stringify(workspace.metadata), workspace.logo_url, workspace.cover_image_url,
            JSON.stringify(workspace.tags), workspace.max_members, workspace.max_projects,
            workspace.max_storage_gb, JSON.stringify(workspace.permissions),
            workspace.created_at, workspace.updated_at
        ]);

        await this.logAnalytics(workspace.owner_id, workspace.id, 'workspace_create', 'Workspace Created', workspace.id, {});

        return result.rows[0];
    }

    async getWorkspace(id: string, userId: string): Promise<Workspace | null> {
        const query = `
            SELECT w.*, 
                   CASE WHEN w.owner_id = $2 THEN true ELSE false END as is_owner
            FROM workspaces w
            WHERE w.id = $1 AND w.status != 'archived'
        `;

        const result = await this.db.query(query, [id, userId]);
        
        if (result.rows.length === 0) return null;

        const workspace = result.rows[0];
        // Check user permissions
        if (workspace.is_owner || await this.hasWorkspaceAccess(workspace.id, userId, 'read')) {
            return workspace;
        }

        return null;
    }

    async updateWorkspace(id: string, data: Partial<Workspace>, userId: string): Promise<Workspace | null> {
        const existingWorkspace = await this.getWorkspace(id, userId);
        if (!existingWorkspace) return null;

        // Check if user has permission to update
        if (!await this.hasWorkspacePermission(id, userId, 'write')) {
            throw new Error('Insufficient permissions to update workspace');
        }

        const updates: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        const allowedFields = [
            'name', 'description', 'slug', 'visibility', 'settings', 'metadata',
            'logo_url', 'cover_image_url', 'tags', 'max_members', 'max_projects',
            'max_storage_gb', 'permissions'
        ];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = $${paramCount}`);
                values.push(field === 'settings' || field === 'metadata' || field === 'tags' || field === 'permissions' 
                    ? JSON.stringify(data[field]) 
                    : data[field]);
                paramCount++;
            }
        }

        if (updates.length === 0) return existingWorkspace;

        updates.push(`updated_at = NOW()`);
        
        const query = `
            UPDATE workspaces 
            SET ${updates.join(', ')}
            WHERE id = $${paramCount} AND owner_id = $${paramCount + 1}
            RETURNING *
        `;

        values.push(id, userId);

        const result = await this.db.query(query, values);
        return result.rows[0] || null;
    }

    async deleteWorkspace(id: string, userId: string): Promise<boolean> {
        const workspace = await this.getWorkspace(id, userId);
        if (!workspace) return false;

        // Only owner can delete workspace
        if (workspace.owner_id !== userId) {
            throw new Error('Only workspace owner can delete the workspace');
        }

        const query = 'UPDATE workspaces SET status = $1, updated_at = NOW() WHERE id = $2';
        await this.db.query(query, ['archived', id]);

        await this.logAnalytics(userId, id, 'workspace_delete', 'Workspace Deleted', id, {});
        return true;
    }

    async listWorkspaces(userId: string, options: {
        status?: string;
        visibility?: string;
        limit?: number;
        offset?: number;
    } = {}): Promise<Workspace[]> {
        const conditions: string[] = ['(w.owner_id = $1 OR w.id IN (SELECT workspace_id FROM workspace_members WHERE user_id = $1 AND status = \'active\'))'];
        const values: any[] = [userId];
        let paramCount = 2;

        if (options.status) {
            conditions.push(`w.status = $${paramCount}`);
            values.push(options.status);
            paramCount++;
        }

        if (options.visibility) {
            conditions.push(`w.visibility = $${paramCount}`);
            values.push(options.visibility);
            paramCount++;
        }

        const query = `
            SELECT w.*, 
                   COALESCE(
                       (SELECT json_agg(json_build_object(
                           'id', wm.id,
                           'user_id', wm.user_id,
                           'role', wm.role,
                           'status', wm.status,
                           'joined_at', wm.joined_at
                       )) FROM workspace_members wm WHERE wm.workspace_id = w.id AND wm.status = 'active'),
                       '[]'::json
                   ) as members
            FROM workspaces w
            WHERE ${conditions.join(' AND ')}
            ORDER BY w.updated_at DESC
        `;

        if (options.limit) {
            query += ` LIMIT $${paramCount}`;
            values.push(options.limit);
        }

        if (options.offset) {
            query += ` OFFSET $${paramCount + 1}`;
            values.push(options.offset);
        }

        const result = await this.db.query(query, values);
        return result.rows;
    }

    // Workspace Members Management
    async inviteMember(workspaceId: string, userId: string, targetUserId: string, role: string = 'viewer'): Promise<WorkspaceMember> {
        // Check if user has permission to invite members
        if (!await this.hasWorkspacePermission(workspaceId, userId, 'admin')) {
            throw new Error('Insufficient permissions to invite members');
        }

        const member: WorkspaceMember = {
            id: uuidv4(),
            workspace_id: workspaceId,
            user_id: targetUserId,
            role: role as any,
            status: 'pending',
            permissions: {},
            invited_by: userId,
            joined_at: new Date(),
            created_at: new Date()
        };

        const query = `
            INSERT INTO workspace_members (
                id, workspace_id, user_id, role, status, permissions, invited_by, joined_at, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            member.id, member.workspace_id, member.user_id, member.role, member.status,
            JSON.stringify(member.permissions), member.invited_by, member.joined_at, member.created_at
        ]);

        await this.createNotification(
            workspaceId,
            targetUserId,
            'member_invited',
            'Workspace Invitation',
            `You have been invited to join workspace as ${role}`,
            { workspace_id: workspaceId, inviter_id: userId }
        );

        await this.logAnalytics(userId, workspaceId, 'member_invite', 'Member Invited', workspaceId, { target_user_id: targetUserId });

        return result.rows[0];
    }

    async updateMemberRole(workspaceId: string, adminUserId: string, targetUserId: string, newRole: string): Promise<WorkspaceMember | null> {
        if (!await this.hasWorkspacePermission(workspaceId, adminUserId, 'admin')) {
            throw new Error('Insufficient permissions to update member roles');
        }

        const query = `
            UPDATE workspace_members 
            SET role = $1, updated_at = NOW()
            WHERE workspace_id = $2 AND user_id = $3 AND status = 'active'
            RETURNING *
        `;

        const result = await this.db.query(query, [newRole, workspaceId, targetUserId]);
        return result.rows[0] || null;
    }

    async removeMember(workspaceId: string, adminUserId: string, targetUserId: string): Promise<boolean> {
        if (!await this.hasWorkspacePermission(workspaceId, adminUserId, 'admin')) {
            throw new Error('Insufficient permissions to remove members');
        }

        const query = `
            UPDATE workspace_members 
            SET status = 'removed', updated_at = NOW()
            WHERE workspace_id = $1 AND user_id = $2
        `;

        const result = await this.db.query(query, [workspaceId, targetUserId]);
        return result.rowCount > 0;
    }

    async getWorkspaceMembers(workspaceId: string, userId: string): Promise<WorkspaceMember[]> {
        // Check access permission
        if (!await this.hasWorkspaceAccess(workspaceId, userId, 'read')) {
            throw new Error('Access denied');
        }

        const query = `
            SELECT wm.*, u.first_name, u.last_name, u.email, u.avatar_url
            FROM workspace_members wm
            JOIN users u ON wm.user_id = u.id
            WHERE wm.workspace_id = $1 AND wm.status = 'active'
            ORDER BY 
                CASE wm.role 
                    WHEN 'owner' THEN 1 
                    WHEN 'admin' THEN 2 
                    WHEN 'editor' THEN 3 
                    WHEN 'viewer' THEN 4 
                END,
                wm.joined_at
        `;

        const result = await this.db.query(query, [workspaceId]);
        return result.rows;
    }

    // Resource Management
    async addResource(workspaceId: string, data: Partial<WorkspaceResource>, userId: string): Promise<WorkspaceResource> {
        if (!await this.hasWorkspacePermission(workspaceId, userId, 'write')) {
            throw new Error('Insufficient permissions to add resources');
        }

        const resource: WorkspaceResource = {
            id: uuidv4(),
            workspace_id: workspaceId,
            project_id: data.project_id,
            name: data.name || '',
            resource_type: data.resource_type || 'file',
            path: data.path,
            url: data.url,
            file_size: data.file_size || 0,
            mime_type: data.mime_type,
            storage_provider: data.storage_provider || 'local',
            storage_path: data.storage_path,
            checksum: data.checksum,
            version: data.version || '1.0.0',
            is_archived: false,
            metadata: data.metadata || {},
            tags: data.tags || [],
            created_by: userId,
            created_at: new Date(),
            updated_at: new Date()
        };

        const query = `
            INSERT INTO workspace_resources (
                id, workspace_id, project_id, name, resource_type, path, url, file_size,
                mime_type, storage_provider, storage_path, checksum, version, is_archived,
                metadata, tags, created_by, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            resource.id, resource.workspace_id, resource.project_id, resource.name, resource.resource_type,
            resource.path, resource.url, resource.file_size, resource.mime_type, resource.storage_provider,
            resource.storage_path, resource.checksum, resource.version, resource.is_archived,
            JSON.stringify(resource.metadata), JSON.stringify(resource.tags), resource.created_by,
            resource.created_at, resource.updated_at
        ]);

        await this.logAnalytics(userId, workspaceId, 'resource_add', 'Resource Added', resource.id, { resource_type: resource.resource_type });

        return result.rows[0];
    }

    async shareResource(workspaceId: string, resourceId: string, data: {
        shared_with_type: 'user' | 'team' | 'workspace' | 'public';
        shared_with_id?: string;
        permission_level: 'view' | 'comment' | 'edit' | 'admin';
        can_share?: boolean;
        can_download?: boolean;
        expires_at?: Date;
        password_protected?: boolean;
        share_password?: string;
        allowed_ips?: string[];
        max_access_count?: number;
    }, userId: string): Promise<WorkspaceShare> {
        if (!await this.hasWorkspacePermission(workspaceId, userId, 'write')) {
            throw new Error('Insufficient permissions to share resources');
        }

        const share: WorkspaceShare = {
            id: uuidv4(),
            workspace_id: workspaceId,
            resource_id: resourceId,
            shared_by: userId,
            shared_with_type: data.shared_with_type,
            shared_with_id: data.shared_with_id,
            permission_level: data.permission_level,
            can_share: data.can_share || false,
            can_download: data.can_download !== false,
            expires_at: data.expires_at,
            password_protected: data.password_protected || false,
            share_password: data.share_password,
            allowed_ips: data.allowed_ips || [],
            access_count: 0,
            max_access_count: data.max_access_count,
            last_accessed_at: undefined,
            status: 'active',
            metadata: {},
            created_at: new Date()
        };

        const query = `
            INSERT INTO workspace_shares (
                id, workspace_id, resource_id, shared_by, shared_with_type, shared_with_id,
                permission_level, can_share, can_download, expires_at, password_protected,
                share_password, allowed_ips, access_count, max_access_count, status, metadata, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            share.id, share.workspace_id, share.resource_id, share.shared_by, share.shared_with_type,
            share.shared_with_id, share.permission_level, share.can_share, share.can_download,
            share.expires_at, share.password_protected, share.share_password, JSON.stringify(share.allowed_ips),
            share.access_count, share.max_access_count, share.status, JSON.stringify(share.metadata), share.created_at
        ]);

        await this.logAnalytics(userId, workspaceId, 'resource_share', 'Resource Shared', resourceId, {
            shared_with_type: data.shared_with_type,
            permission_level: data.permission_level
        });

        return result.rows[0];
    }

    async getSharedResources(workspaceId: string, userId: string): Promise<(WorkspaceResource & { shares: WorkspaceShare[] })[]> {
        if (!await this.hasWorkspaceAccess(workspaceId, userId, 'read')) {
            throw new Error('Access denied');
        }

        const query = `
            SELECT wr.*, 
                   json_agg(
                       json_build_object(
                           'id', ws.id,
                           'permission_level', ws.permission_level,
                           'can_share', ws.can_share,
                           'can_download', ws.can_download,
                           'expires_at', ws.expires_at,
                           'status', ws.status,
                           'created_at', ws.created_at
                       ) ORDER BY ws.created_at DESC
                   ) as shares
            FROM workspace_resources wr
            LEFT JOIN workspace_shares ws ON wr.id = ws.resource_id
            WHERE wr.workspace_id = $1 AND wr.is_archived = false
            GROUP BY wr.id
            ORDER BY wr.updated_at DESC
        `;

        const result = await this.db.query(query, [workspaceId]);
        return result.rows;
    }

    // Templates
    async createTemplate(data: Partial<WorkspaceTemplate>, userId: string): Promise<WorkspaceTemplate> {
        const template: WorkspaceTemplate = {
            id: uuidv4(),
            name: data.name || '',
            description: data.description,
            category: data.category || 'General',
            template_type: data.template_type || 'workspace',
            is_public: data.is_public || false,
            is_featured: data.is_featured || false,
            created_by: userId,
            thumbnail_url: data.thumbnail_url,
            preview_images: data.preview_images || [],
            template_data: data.template_data || {},
            tags: data.tags || [],
            difficulty_level: data.difficulty_level || 'beginner',
            estimated_time: data.estimated_time,
            requirements: data.requirements || [],
            usage_count: 0,
            rating: 0,
            rating_count: 0,
            is_active: data.is_active !== false,
            created_at: new Date(),
            updated_at: new Date()
        };

        const query = `
            INSERT INTO workspace_templates (
                id, name, description, category, template_type, is_public, is_featured,
                created_by, thumbnail_url, preview_images, template_data, tags,
                difficulty_level, estimated_time, requirements, usage_count, rating,
                rating_count, is_active, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            template.id, template.name, template.description, template.category, template.template_type,
            template.is_public, template.is_featured, template.created_by, template.thumbnail_url,
            JSON.stringify(template.preview_images), JSON.stringify(template.template_data),
            JSON.stringify(template.tags), template.difficulty_level, template.estimated_time,
            JSON.stringify(template.requirements), template.usage_count, template.rating,
            template.rating_count, template.is_active, template.created_at, template.updated_at
        ]);

        return result.rows[0];
    }

    async applyTemplate(templateId: string, workspaceId: string, customizations: Record<string, any> = {}, userId: string): Promise<any> {
        const template = await this.db.query('SELECT * FROM workspace_templates WHERE id = $1 AND is_active = true', [templateId]);
        
        if (template.rows.length === 0) {
            throw new Error('Template not found or inactive');
        }

        const templateData = template.rows[0];
        
        // Create template instance
        const instanceQuery = `
            INSERT INTO workspace_template_instances (
                id, template_id, workspace_id, instance_name, customizations, status, progress, applied_by, applied_at
            ) VALUES ($1, $2, $3, $4, $5, 'processing', 0, $6, NOW())
            RETURNING *
        `;

        const instanceResult = await this.db.query(instanceQuery, [
            uuidv4(), templateId, workspaceId, templateData.name, JSON.stringify(customizations), userId
        ]);

        const instance = instanceResult.rows[0];

        try {
            // Apply template logic here (create projects, resources, etc.)
            await this.applyTemplateData(templateData.template_data, workspaceId, customizations, userId);
            
            // Update instance status
            await this.db.query(
                'UPDATE workspace_template_instances SET status = $1, progress = $2, completed_at = NOW() WHERE id = $3',
                ['completed', 100, instance.id]
            );

            // Update template usage count
            await this.db.query(
                'UPDATE workspace_templates SET usage_count = usage_count + 1 WHERE id = $1',
                [templateId]
            );

            await this.logAnalytics(userId, workspaceId, 'template_apply', 'Template Applied', workspaceId, { template_id: templateId });

            return instance;
        } catch (error) {
            await this.db.query(
                'UPDATE workspace_template_instances SET status = $1, error_message = $2 WHERE id = $3',
                ['failed', error.message, instance.id]
            );
            throw error;
        }
    }

    async listTemplates(options: {
        category?: string;
        type?: string;
        difficulty?: string;
        featured?: boolean;
        public?: boolean;
        limit?: number;
        offset?: number;
    } = {}): Promise<WorkspaceTemplate[]> {
        const conditions: string[] = ['wt.is_active = true'];
        const values: any[] = [];
        let paramCount = 1;

        if (options.category) {
            conditions.push(`wt.category = $${paramCount}`);
            values.push(options.category);
            paramCount++;
        }

        if (options.type) {
            conditions.push(`wt.template_type = $${paramCount}`);
            values.push(options.type);
            paramCount++;
        }

        if (options.difficulty) {
            conditions.push(`wt.difficulty_level = $${paramCount}`);
            values.push(options.difficulty);
            paramCount++;
        }

        if (options.featured !== undefined) {
            conditions.push(`wt.is_featured = $${paramCount}`);
            values.push(options.featured);
            paramCount++;
        }

        if (options.public !== undefined) {
            conditions.push(`wt.is_public = $${paramCount}`);
            values.push(options.public);
            paramCount++;
        }

        const query = `
            SELECT wt.*, 
                   u.first_name, u.last_name,
                   ROUND(wt.rating::numeric, 2) as average_rating
            FROM workspace_templates wt
            JOIN users u ON wt.created_by = u.id
            WHERE ${conditions.join(' AND ')}
            ORDER BY wt.is_featured DESC, wt.usage_count DESC, wt.rating DESC
        `;

        if (options.limit) {
            query += ` LIMIT $${paramCount}`;
            values.push(options.limit);
        }

        if (options.offset) {
            query += ` OFFSET $${paramCount + 1}`;
            values.push(options.offset);
        }

        const result = await this.db.query(query, values);
        return result.rows;
    }

    // Cross-workspace Collaboration
    async createCollaboration(data: {
        source_workspace_id: string;
        target_workspace_id: string;
        collaboration_type: 'resource_share' | 'member_access' | 'project_fork';
        resource_id?: string;
        permissions: Record<string, any>;
        settings: Record<string, any>;
        expires_at?: Date;
    }, userId: string): Promise<CrossWorkspaceCollaboration> {
        // Check if user has permission in source workspace
        if (!await this.hasWorkspacePermission(data.source_workspace_id, userId, 'write')) {
            throw new Error('Insufficient permissions to create collaboration');
        }

        const collaboration: CrossWorkspaceCollaboration = {
            id: uuidv4(),
            source_workspace_id: data.source_workspace_id,
            target_workspace_id: data.target_workspace_id,
            collaboration_type: data.collaboration_type,
            resource_id: data.resource_id,
            initiated_by: userId,
            status: 'pending',
            permissions: data.permissions,
            settings: data.settings,
            expires_at: data.expires_at,
            last_sync_at: undefined,
            sync_settings: {},
            metadata: {},
            created_at: new Date(),
            updated_at: new Date()
        };

        const query = `
            INSERT INTO cross_workspace_collaborations (
                id, source_workspace_id, target_workspace_id, collaboration_type, resource_id,
                initiated_by, status, permissions, settings, expires_at, sync_settings,
                metadata, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            collaboration.id, collaboration.source_workspace_id, collaboration.target_workspace_id,
            collaboration.collaboration_type, collaboration.resource_id, collaboration.initiated_by,
            collaboration.status, JSON.stringify(collaboration.permissions), JSON.stringify(collaboration.settings),
            collaboration.expires_at, JSON.stringify(collaboration.sync_settings),
            JSON.stringify(collaboration.metadata), collaboration.created_at, collaboration.updated_at
        ]);

        await this.logAnalytics(userId, data.source_workspace_id, 'collaboration_create', 'Collaboration Created', data.source_workspace_id, {
            target_workspace_id: data.target_workspace_id,
            collaboration_type: data.collaboration_type
        });

        return result.rows[0];
    }

    async getCollaborations(workspaceId: string, userId: string): Promise<CrossWorkspaceCollaboration[]> {
        if (!await this.hasWorkspaceAccess(workspaceId, userId, 'read')) {
            throw new Error('Access denied');
        }

        const query = `
            SELECT cwc.*, 
                   sw.name as source_workspace_name,
                   tw.name as target_workspace_name
            FROM cross_workspace_collaborations cwc
            JOIN workspaces sw ON cwc.source_workspace_id = sw.id
            JOIN workspaces tw ON cwc.target_workspace_id = tw.id
            WHERE (cwc.source_workspace_id = $1 OR cwc.target_workspace_id = $1)
            ORDER BY cwc.updated_at DESC
        `;

        const result = await this.db.query(query, [workspaceId]);
        return result.rows;
    }

    // Analytics and Monitoring
    async logAnalytics(userId: string, workspaceId: string, eventType: string, eventName: string, resourceId?: string, properties: Record<string, any> = {}): Promise<void> {
        const query = `
            INSERT INTO workspace_analytics (
                id, workspace_id, user_id, event_type, event_name, resource_type, resource_id,
                properties, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        `;

        const resourceType = resourceId ? await this.getResourceType(resourceId) : null;

        await this.db.query(query, [
            uuidv4(), workspaceId, userId, eventType, eventName, resourceType, resourceId, JSON.stringify(properties)
        ]);
    }

    async getWorkspaceAnalytics(workspaceId: string, userId: string, dateRange: { from: Date; to: Date }): Promise<WorkspaceAnalytics[]> {
        if (!await this.hasWorkspacePermission(workspaceId, userId, 'read')) {
            throw new Error('Insufficient permissions to view analytics');
        }

        const query = `
            SELECT wa.*, u.first_name, u.last_name
            FROM workspace_analytics wa
            LEFT JOIN users u ON wa.user_id = u.id
            WHERE wa.workspace_id = $1 
            AND wa.created_at >= $2 AND wa.created_at <= $3
            ORDER BY wa.created_at DESC
        `;

        const result = await this.db.query(query, [workspaceId, dateRange.from, dateRange.to]);
        return result.rows;
    }

    async updateUsageStats(workspaceId: string, date: Date = new Date()): Promise<WorkspaceUsageStats> {
        // Calculate current stats
        const stats = await this.calculateWorkspaceStats(workspaceId, date);
        
        const query = `
            INSERT INTO workspace_usage_stats (
                id, workspace_id, date, total_members, active_members, total_resources,
                total_projects, storage_used_gb, storage_limit_gb, api_calls,
                collaboration_sessions, unique_visitors, average_session_duration,
                top_resources, activity_breakdown, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW())
            ON CONFLICT (workspace_id, date) 
            DO UPDATE SET
                total_members = EXCLUDED.total_members,
                active_members = EXCLUDED.active_members,
                total_resources = EXCLUDED.total_resources,
                total_projects = EXCLUDED.total_projects,
                storage_used_gb = EXCLUDED.storage_used_gb,
                api_calls = EXCLUDED.api_calls,
                collaboration_sessions = EXCLUDED.collaboration_sessions,
                unique_visitors = EXCLUDED.unique_visitors,
                average_session_duration = EXCLUDED.average_session_duration,
                top_resources = EXCLUDED.top_resources,
                activity_breakdown = EXCLUDED.activity_breakdown
            RETURNING *
        `;

        const result = await this.db.query(query, [
            uuidv4(), workspaceId, date, stats.total_members, stats.active_members,
            stats.total_resources, stats.total_projects, stats.storage_used_gb,
            stats.storage_limit_gb, stats.api_calls, stats.collaboration_sessions,
            stats.unique_visitors, stats.average_session_duration,
            JSON.stringify(stats.top_resources), JSON.stringify(stats.activity_breakdown)
        ]);

        return result.rows[0];
    }

    // Notifications
    async createNotification(
        workspaceId: string,
        userId: string,
        type: string,
        title: string,
        message: string,
        data: Record<string, any> = {},
        priority: 'low' | 'normal' | 'high' | 'urgent' = 'normal'
    ): Promise<WorkspaceNotification> {
        const notification: WorkspaceNotification = {
            id: uuidv4(),
            workspace_id: workspaceId,
            user_id: userId,
            notification_type: type,
            title,
            message,
            data,
            priority,
            status: 'unread',
            action_url: data.action_url,
            expires_at: data.expires_at,
            read_at: undefined,
            created_at: new Date()
        };

        const query = `
            INSERT INTO workspace_notifications (
                id, workspace_id, user_id, notification_type, title, message, data,
                priority, status, action_url, expires_at, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            notification.id, notification.workspace_id, notification.user_id, notification.notification_type,
            notification.title, notification.message, JSON.stringify(notification.data),
            notification.priority, notification.status, notification.action_url,
            notification.expires_at, notification.created_at
        ]);

        return result.rows[0];
    }

    async getNotifications(userId: string, workspaceId?: string, limit: number = 50): Promise<WorkspaceNotification[]> {
        const conditions: string[] = ['wn.user_id = $1'];
        const values: any[] = [userId];
        let paramCount = 2;

        if (workspaceId) {
            conditions.push(`wn.workspace_id = $${paramCount}`);
            values.push(workspaceId);
            paramCount++;
        }

        const query = `
            SELECT wn.*, w.name as workspace_name
            FROM workspace_notifications wn
            JOIN workspaces w ON wn.workspace_id = w.id
            WHERE ${conditions.join(' AND ')}
            ORDER BY 
                CASE wn.priority 
                    WHEN 'urgent' THEN 1 
                    WHEN 'high' THEN 2 
                    WHEN 'normal' THEN 3 
                    WHEN 'low' THEN 4 
                END,
                wn.created_at DESC
            LIMIT $${paramCount}
        `;

        values.push(limit);

        const result = await this.db.query(query, values);
        return result.rows;
    }

    // Shared Libraries
    async createSharedLibrary(data: {
        name: string;
        description?: string;
        library_type: 'components' | 'models' | 'datasets' | 'templates' | 'assets';
        workspace_id: string;
        is_public?: boolean;
        thumbnail_url?: string;
        metadata?: Record<string, any>;
        tags?: string[];
    }, userId: string): Promise<SharedLibrary> {
        if (!await this.hasWorkspacePermission(data.workspace_id, userId, 'write')) {
            throw new Error('Insufficient permissions to create shared library');
        }

        const library: SharedLibrary = {
            id: uuidv4(),
            name: data.name,
            description: data.description,
            library_type: data.library_type,
            workspace_id: data.workspace_id,
            created_by: userId,
            is_public: data.is_public || false,
            is_featured: false,
            thumbnail_url: data.thumbnail_url,
            metadata: data.metadata || {},
            tags: data.tags || [],
            download_count: 0,
            usage_count: 0,
            rating: 0,
            rating_count: 0,
            version: '1.0.0',
            is_active: true,
            created_at: new Date(),
            updated_at: new Date()
        };

        const query = `
            INSERT INTO shared_libraries (
                id, name, description, library_type, workspace_id, created_by,
                is_public, is_featured, thumbnail_url, metadata, tags, download_count,
                usage_count, rating, rating_count, version, is_active, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            library.id, library.name, library.description, library.library_type,
            library.workspace_id, library.created_by, library.is_public, library.is_featured,
            library.thumbnail_url, JSON.stringify(library.metadata), JSON.stringify(library.tags),
            library.download_count, library.usage_count, library.rating, library.rating_count,
            library.version, library.is_active, library.created_at, library.updated_at
        ]);

        return result.rows[0];
    }

    async listSharedLibraries(options: {
        library_type?: string;
        workspace_id?: string;
        public?: boolean;
        featured?: boolean;
        limit?: number;
        offset?: number;
    } = {}): Promise<SharedLibrary[]> {
        const conditions: string[] = ['sl.is_active = true'];
        const values: any[] = [];
        let paramCount = 1;

        if (options.library_type) {
            conditions.push(`sl.library_type = $${paramCount}`);
            values.push(options.library_type);
            paramCount++;
        }

        if (options.workspace_id) {
            conditions.push(`sl.workspace_id = $${paramCount}`);
            values.push(options.workspace_id);
            paramCount++;
        }

        if (options.public !== undefined) {
            conditions.push(`sl.is_public = $${paramCount}`);
            values.push(options.public);
            paramCount++;
        }

        if (options.featured !== undefined) {
            conditions.push(`sl.is_featured = $${paramCount}`);
            values.push(options.featured);
            paramCount++;
        }

        const query = `
            SELECT sl.*, 
                   u.first_name, u.last_name,
                   w.name as workspace_name,
                   ROUND(sl.rating::numeric, 2) as average_rating,
                   (SELECT COUNT(*) FROM shared_library_items sli WHERE sli.library_id = sl.id) as item_count
            FROM shared_libraries sl
            JOIN users u ON sl.created_by = u.id
            JOIN workspaces w ON sl.workspace_id = w.id
            WHERE ${conditions.join(' AND ')}
            ORDER BY sl.is_featured DESC, sl.download_count DESC, sl.rating DESC
        `;

        if (options.limit) {
            query += ` LIMIT $${paramCount}`;
            values.push(options.limit);
        }

        if (options.offset) {
            query += ` OFFSET $${paramCount + 1}`;
            values.push(options.offset);
        }

        const result = await this.db.query(query, values);
        return result.rows;
    }

    // Backup and Migration
    async createBackup(workspaceId: string, type: 'manual' | 'scheduled' | 'auto', userId?: string, options: {
        includes_resources?: string[];
        includes_members?: boolean;
        includes_settings?: boolean;
        compression_type?: string;
        encryption_enabled?: boolean;
    } = {}): Promise<any> {
        if (!await this.hasWorkspacePermission(workspaceId, userId!, 'admin')) {
            throw new Error('Insufficient permissions to create backup');
        }

        const backup = {
            id: uuidv4(),
            workspace_id: workspaceId,
            backup_type: type,
            backup_status: 'pending',
            includes_resources: options.includes_resources || [],
            includes_members: options.includes_members !== false,
            includes_settings: options.includes_settings !== false,
            compression_type: options.compression_type || 'gzip',
            encryption_enabled: options.encryption_enabled || false,
            backup_metadata: {},
            error_message: null,
            created_by: userId,
            started_at: new Date(),
            completed_at: null,
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            created_at: new Date()
        };

        const query = `
            INSERT INTO workspace_backups (
                id, workspace_id, backup_type, backup_status, includes_resources,
                includes_members, includes_settings, compression_type, encryption_enabled,
                backup_metadata, error_message, created_by, started_at, expires_at, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *
        `;

        const result = await this.db.query(query, [
            backup.id, backup.workspace_id, backup.backup_type, backup.backup_status,
            JSON.stringify(backup.includes_resources), backup.includes_members, backup.includes_settings,
            backup.compression_type, backup.encryption_enabled, JSON.stringify(backup.backup_metadata),
            backup.error_message, backup.created_by, backup.started_at, backup.expires_at, backup.created_at
        ]);

        // Start backup process asynchronously
        this.performBackup(backup.id).catch(error => {
            console.error('Backup failed:', error);
        });

        return result.rows[0];
    }

    // Helper Methods
    private generateSlug(name: string): string {
        return name.toLowerCase()
            .replace(/[^a-z0-9 -]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim() + '-' + Math.random().toString(36).substring(2, 8);
    }

    private async hasWorkspaceAccess(workspaceId: string, userId: string, level: 'read' | 'write' | 'admin'): Promise<boolean> {
        // Check if user is workspace owner
        const ownerQuery = await this.db.query('SELECT id FROM workspaces WHERE id = $1 AND owner_id = $2', [workspaceId, userId]);
        if (ownerQuery.rows.length > 0) return true;

        // Check workspace member permissions
        const memberQuery = await this.db.query(
            'SELECT role, permissions FROM workspace_members WHERE workspace_id = $1 AND user_id = $2 AND status = $3',
            [workspaceId, userId, 'active']
        );

        if (memberQuery.rows.length === 0) return false;

        const member = memberQuery.rows[0];
        const roleHierarchy = { viewer: 1, editor: 2, admin: 3, owner: 4 };
        const requiredLevel = level === 'read' ? 1 : level === 'write' ? 2 : 3;

        return roleHierarchy[member.role] >= requiredLevel;
    }

    private async hasWorkspacePermission(workspaceId: string, userId: string, permission: string): Promise<boolean> {
        return await this.hasWorkspaceAccess(workspaceId, userId, permission === 'read' ? 'read' : permission === 'admin' ? 'admin' : 'write');
    }

    private async getResourceType(resourceId: string): Promise<string | null> {
        const query = 'SELECT resource_type FROM workspace_resources WHERE id = $1';
        const result = await this.db.query(query, [resourceId]);
        return result.rows.length > 0 ? result.rows[0].resource_type : null;
    }

    private async calculateWorkspaceStats(workspaceId: string, date: Date): Promise<any> {
        // This would calculate actual stats from various tables
        // For now, return mock data
        return {
            total_members: 10,
            active_members: 8,
            total_resources: 25,
            total_projects: 5,
            storage_used_gb: 2.5,
            storage_limit_gb: 10.0,
            api_calls: 150,
            collaboration_sessions: 12,
            unique_visitors: 20,
            average_session_duration: 1800,
            top_resources: [],
            activity_breakdown: {}
        };
    }

    private async applyTemplateData(templateData: any, workspaceId: string, customizations: any, userId: string): Promise<void> {
        // Apply template data to workspace (create projects, resources, etc.)
        // This is a simplified implementation
        console.log('Applying template data:', templateData);
    }

    private async performBackup(backupId: string): Promise<void> {
        try {
            await this.db.query(
                'UPDATE workspace_backups SET backup_status = $1 WHERE id = $2',
                ['running', backupId]
            );

            // Simulate backup process
            await new Promise(resolve => setTimeout(resolve, 2000));

            await this.db.query(
                'UPDATE workspace_backups SET backup_status = $1, completed_at = NOW(), file_path = $2, file_size = $3 WHERE id = $4',
                ['completed', `/backups/${backupId}.tar.gz`, 1024000, backupId]
            );
        } catch (error) {
            await this.db.query(
                'UPDATE workspace_backups SET backup_status = $1, error_message = $2 WHERE id = $3',
                ['failed', error.message, backupId]
            );
        }
    }
}

export default WorkspaceService;