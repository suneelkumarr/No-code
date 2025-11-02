-- Team Workspaces and Sharing Database Schema
-- PostgreSQL migration for workspace functionality

-- Create workspaces table
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    slug VARCHAR(255) NOT NULL UNIQUE,
    owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    workspace_type VARCHAR(50) DEFAULT 'standard', -- 'standard', 'enterprise', 'sandbox'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'archived', 'suspended'
    visibility VARCHAR(50) DEFAULT 'private', -- 'private', 'team', 'organization', 'public'
    settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    logo_url TEXT,
    cover_image_url TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    max_members INTEGER DEFAULT 10,
    max_projects INTEGER DEFAULT 5,
    max_storage_gb INTEGER DEFAULT 10,
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace members table
CREATE TABLE workspace_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'member', -- 'owner', 'admin', 'editor', 'viewer'
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'pending', 'suspended', 'removed'
    permissions JSONB DEFAULT '{}'::jsonb,
    invited_by UUID REFERENCES users(id),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(workspace_id, user_id)
);

-- Create workspace resources table
CREATE TABLE workspace_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100) NOT NULL, -- 'project', 'dataset', 'model', 'notebook', 'file', 'url'
    path TEXT,
    url TEXT,
    file_size BIGINT DEFAULT 0,
    mime_type VARCHAR(100),
    storage_provider VARCHAR(50), -- 'local', 's3', 'gcs', 'azure'
    storage_path TEXT,
    checksum VARCHAR(255),
    version VARCHAR(100) DEFAULT '1.0.0',
    is_archived BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    tags JSONB DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace shares table for resource sharing
CREATE TABLE workspace_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES workspace_resources(id) ON DELETE CASCADE,
    shared_by UUID REFERENCES users(id) ON DELETE CASCADE,
    shared_with_type VARCHAR(50) NOT NULL, -- 'user', 'team', 'workspace', 'public'
    shared_with_id UUID, -- user_id, team_id, workspace_id
    permission_level VARCHAR(50) NOT NULL, -- 'view', 'comment', 'edit', 'admin'
    can_share BOOLEAN DEFAULT false,
    can_download BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    password_protected BOOLEAN DEFAULT false,
    share_password VARCHAR(255),
    allowed_ips JSONB DEFAULT '[]'::jsonb,
    access_count INTEGER DEFAULT 0,
    max_access_count INTEGER,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'expired', 'revoked', 'suspended'
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace permissions table for granular access control
CREATE TABLE workspace_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    resource_type VARCHAR(100), -- 'project', 'resource', 'member', 'setting'
    resource_id UUID,
    permission VARCHAR(100) NOT NULL, -- 'read', 'write', 'delete', 'share', 'admin'
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    conditions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace templates table
CREATE TABLE workspace_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    template_type VARCHAR(50), -- 'workspace', 'project', 'resource'
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    thumbnail_url TEXT,
    preview_images JSONB DEFAULT '[]'::jsonb,
    template_data JSONB NOT NULL, -- includes resources, configurations, etc.
    tags JSONB DEFAULT '[]'::jsonb,
    difficulty_level VARCHAR(50), -- 'beginner', 'intermediate', 'advanced'
    estimated_time VARCHAR(50),
    requirements JSONB DEFAULT '[]'::jsonb,
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 0.0,
    rating_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace template instances table
CREATE TABLE workspace_template_instances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES workspace_templates(id) ON DELETE CASCADE,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    instance_name VARCHAR(255),
    customizations JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    progress INTEGER DEFAULT 0, -- percentage
    error_message TEXT,
    applied_by UUID REFERENCES users(id),
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace analytics table
CREATE TABLE workspace_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL, -- 'login', 'resource_access', 'project_create', 'member_join'
    event_name VARCHAR(255) NOT NULL,
    resource_type VARCHAR(100),
    resource_id UUID,
    properties JSONB DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    duration_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace usage stats table
CREATE TABLE workspace_usage_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_members INTEGER DEFAULT 0,
    active_members INTEGER DEFAULT 0,
    total_resources INTEGER DEFAULT 0,
    total_projects INTEGER DEFAULT 0,
    storage_used_gb DECIMAL(10, 3) DEFAULT 0.0,
    storage_limit_gb DECIMAL(10, 3) DEFAULT 0.0,
    api_calls INTEGER DEFAULT 0,
    collaboration_sessions INTEGER DEFAULT 0,
    unique_visitors INTEGER DEFAULT 0,
    average_session_duration INTEGER DEFAULT 0,
    top_resources JSONB DEFAULT '[]'::jsonb,
    activity_breakdown JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(workspace_id, date)
);

-- Create shared libraries table
CREATE TABLE shared_libraries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    library_type VARCHAR(50) NOT NULL, -- 'components', 'models', 'datasets', 'templates', 'assets'
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    thumbnail_url TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    tags JSONB DEFAULT '[]'::jsonb,
    download_count INTEGER DEFAULT 0,
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 0.0,
    rating_count INTEGER DEFAULT 0,
    version VARCHAR(100) DEFAULT '1.0.0',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create shared library items table
CREATE TABLE shared_library_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    library_id UUID REFERENCES shared_libraries(id) ON DELETE CASCADE,
    resource_id UUID REFERENCES workspace_resources(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    resource_type VARCHAR(100) NOT NULL,
    file_path TEXT,
    file_size BIGINT,
    preview_url TEXT,
    download_url TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    tags JSONB DEFAULT '[]'::jsonb,
    sort_order INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    download_count INTEGER DEFAULT 0,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cross-workspace collaborations table
CREATE TABLE cross_workspace_collaborations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    target_workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    collaboration_type VARCHAR(50) NOT NULL, -- 'resource_share', 'member_access', 'project_fork'
    resource_id UUID REFERENCES workspace_resources(id) ON DELETE CASCADE,
    initiated_by UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'active', 'suspended', 'terminated'
    permissions JSONB DEFAULT '{}'::jsonb,
    settings JSONB DEFAULT '{}'::jsonb,
    expires_at TIMESTAMP WITH TIME ZONE,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(source_workspace_id, target_workspace_id, collaboration_type, resource_id)
);

-- Create workspace backups table
CREATE TABLE workspace_backups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    backup_type VARCHAR(50) NOT NULL, -- 'manual', 'scheduled', 'auto'
    backup_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'running', 'completed', 'failed'
    backup_format VARCHAR(50), -- 'json', 'zip', 'tar.gz'
    file_path TEXT,
    file_size BIGINT,
    checksum VARCHAR(255),
    includes_resources JSONB DEFAULT '[]'::jsonb,
    includes_members BOOLEAN DEFAULT true,
    includes_settings BOOLEAN DEFAULT true,
    compression_type VARCHAR(50),
    encryption_enabled BOOLEAN DEFAULT false,
    encrypted_by UUID REFERENCES users(id),
    backup_metadata JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    created_by UUID REFERENCES users(id),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create workspace notifications table
CREATE TABLE workspace_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(100) NOT NULL, -- 'member_invited', 'resource_shared', 'permission_changed'
    title VARCHAR(255) NOT NULL,
    message TEXT,
    data JSONB DEFAULT '{}'::jsonb,
    priority VARCHAR(50) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    status VARCHAR(50) DEFAULT 'unread', -- 'unread', 'read', 'archived'
    action_url TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_workspaces_owner_id ON workspaces(owner_id);
CREATE INDEX idx_workspaces_team_id ON workspaces(team_id);
CREATE INDEX idx_workspaces_status ON workspaces(status);
CREATE INDEX idx_workspaces_visibility ON workspaces(visibility);
CREATE INDEX idx_workspaces_slug ON workspaces(slug);
CREATE INDEX idx_workspaces_tags ON workspaces USING GIN(tags);

CREATE INDEX idx_workspace_members_workspace_id ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user_id ON workspace_members(user_id);
CREATE INDEX idx_workspace_members_status ON workspace_members(status);
CREATE INDEX idx_workspace_members_role ON workspace_members(role);

CREATE INDEX idx_workspace_resources_workspace_id ON workspace_resources(workspace_id);
CREATE INDEX idx_workspace_resources_project_id ON workspace_resources(project_id);
CREATE INDEX idx_workspace_resources_type ON workspace_resources(resource_type);
CREATE INDEX idx_workspace_resources_created_by ON workspace_resources(created_by);
CREATE INDEX idx_workspace_resources_tags ON workspace_resources USING GIN(tags);

CREATE INDEX idx_workspace_shares_workspace_id ON workspace_shares(workspace_id);
CREATE INDEX idx_workspace_shares_resource_id ON workspace_shares(resource_id);
CREATE INDEX idx_workspace_shares_shared_by ON workspace_shares(shared_by);
CREATE INDEX idx_workspace_shares_permission_level ON workspace_shares(permission_level);
CREATE INDEX idx_workspace_shares_status ON workspace_shares(status);
CREATE INDEX idx_workspace_shares_expires_at ON workspace_shares(expires_at);

CREATE INDEX idx_workspace_permissions_workspace_id ON workspace_permissions(workspace_id);
CREATE INDEX idx_workspace_permissions_user_id ON workspace_permissions(user_id);
CREATE INDEX idx_workspace_permissions_resource ON workspace_permissions(resource_type, resource_id);
CREATE INDEX idx_workspace_permissions_permission ON workspace_permissions(permission);
CREATE INDEX idx_workspace_permissions_expires_at ON workspace_permissions(expires_at);

CREATE INDEX idx_workspace_templates_category ON workspace_templates(category);
CREATE INDEX idx_workspace_templates_type ON workspace_templates(template_type);
CREATE INDEX idx_workspace_templates_public ON workspace_templates(is_public);
CREATE INDEX idx_workspace_templates_featured ON workspace_templates(is_featured);
CREATE INDEX idx_workspace_templates_active ON workspace_templates(is_active);
CREATE INDEX idx_workspace_templates_tags ON workspace_templates USING GIN(tags);

CREATE INDEX idx_workspace_template_instances_template_id ON workspace_template_instances(template_id);
CREATE INDEX idx_workspace_template_instances_workspace_id ON workspace_template_instances(workspace_id);
CREATE INDEX idx_workspace_template_instances_status ON workspace_template_instances(status);

CREATE INDEX idx_workspace_analytics_workspace_id ON workspace_analytics(workspace_id);
CREATE INDEX idx_workspace_analytics_user_id ON workspace_analytics(user_id);
CREATE INDEX idx_workspace_analytics_event_type ON workspace_analytics(event_type);
CREATE INDEX idx_workspace_analytics_created_at ON workspace_analytics(created_at);

CREATE INDEX idx_workspace_usage_stats_workspace_id ON workspace_usage_stats(workspace_id);
CREATE INDEX idx_workspace_usage_stats_date ON workspace_usage_stats(date);

CREATE INDEX idx_shared_libraries_workspace_id ON shared_libraries(workspace_id);
CREATE INDEX idx_shared_libraries_type ON shared_libraries(library_type);
CREATE INDEX idx_shared_libraries_public ON shared_libraries(is_public);
CREATE INDEX idx_shared_libraries_featured ON shared_libraries(is_featured);
CREATE INDEX idx_shared_libraries_tags ON shared_libraries USING GIN(tags);

CREATE INDEX idx_shared_library_items_library_id ON shared_library_items(library_id);
CREATE INDEX idx_shared_library_items_resource_id ON shared_library_items(resource_id);
CREATE INDEX idx_shared_library_items_type ON shared_library_items(resource_type);

CREATE INDEX idx_cross_workspace_collaborations_source ON cross_workspace_collaborations(source_workspace_id);
CREATE INDEX idx_cross_workspace_collaborations_target ON cross_workspace_collaborations(target_workspace_id);
CREATE INDEX idx_cross_workspace_collaborations_type ON cross_workspace_collaborations(collaboration_type);
CREATE INDEX idx_cross_workspace_collaborations_status ON cross_workspace_collaborations(status);

CREATE INDEX idx_workspace_backups_workspace_id ON workspace_backups(workspace_id);
CREATE INDEX idx_workspace_backups_type ON workspace_backups(backup_type);
CREATE INDEX idx_workspace_backups_status ON workspace_backups(backup_status);
CREATE INDEX idx_workspace_backups_created_at ON workspace_backups(created_at);

CREATE INDEX idx_workspace_notifications_workspace_id ON workspace_notifications(workspace_id);
CREATE INDEX idx_workspace_notifications_user_id ON workspace_notifications(user_id);
CREATE INDEX idx_workspace_notifications_type ON workspace_notifications(notification_type);
CREATE INDEX idx_workspace_notifications_status ON workspace_notifications(status);
CREATE INDEX idx_workspace_notifications_created_at ON workspace_notifications(created_at);

-- Add triggers for updated_at
CREATE TRIGGER update_workspaces_updated_at 
    BEFORE UPDATE ON workspaces 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workspace_resources_updated_at 
    BEFORE UPDATE ON workspace_resources 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workspace_templates_updated_at 
    BEFORE UPDATE ON workspace_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cross_workspace_collaborations_updated_at 
    BEFORE UPDATE ON cross_workspace_collaborations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shared_libraries_updated_at 
    BEFORE UPDATE ON shared_libraries 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default workspace templates
INSERT INTO workspace_templates (name, description, category, template_type, is_public, template_data, tags, difficulty_level, estimated_time) VALUES
('Data Science Workspace', 'Complete data science workspace with Jupyter notebooks, data visualization tools, and ML pipelines', 'Data Science', 'workspace', true, 
'{"workspace": {"name": "Data Science Workspace", "settings": {"default_tools": ["jupyter", "pandas", "matplotlib", "seaborn"]}}, "resources": [{"type": "project", "name": "Exploratory Data Analysis", "template": "eda_template"}, {"type": "project", "name": "Machine Learning Pipeline", "template": "ml_pipeline_template"}], "libraries": ["data-viz", "ml-tools"], "collaboration_settings": {"real_time_editing": true, "comments": true}}'::jsonb,
'["data-science", "machine-learning", "analytics", "jupyter"]', 'intermediate', '2-3 hours'),

('AI Development Workspace', 'AI/ML development environment with model training, evaluation, and deployment tools', 'AI/ML', 'workspace', true,
'{"workspace": {"name": "AI Development Workspace", "settings": {"default_tools": ["tensorflow", "pytorch", "openai-api"]}}, "resources": [{"type": "project", "name": "Model Training", "template": "model_training_template"}, {"type": "project", "name": "Model Evaluation", "template": "model_eval_template"}], "libraries": ["ai-models", "ml-frameworks"], "collaboration_settings": {"gpu_access": true, "distributed_training": true}}'::jsonb,
'["ai", "machine-learning", "deep-learning", "training"]', 'advanced', '4-6 hours'),

('Business Analytics Workspace', 'Business intelligence and analytics workspace with dashboards and reporting tools', 'Business', 'workspace', true,
'{"workspace": {"name": "Business Analytics Workspace", "settings": {"default_tools": ["tableau", "powerbi", "sql"]}}, "resources": [{"type": "project", "name": "Sales Dashboard", "template": "sales_dashboard_template"}, {"type": "project", "name": "Customer Analytics", "template": "customer_analytics_template"}], "libraries": ["business-metrics", "dashboard-templates"], "collaboration_settings": {"report_sharing": true, "export_permissions": true}}'::jsonb,
'["business", "analytics", "dashboard", "reporting"]', 'beginner', '1-2 hours'),

('Research Collaboration Workspace', 'Academic research workspace with文献管理、数据分析和论文写作工具', 'Research', 'workspace', true,
'{"workspace": {"name": "Research Collaboration Workspace", "settings": {"default_tools": ["zotero", "latex", "python"]}}, "resources": [{"type": "project", "name": "Literature Review", "template": "literature_review_template"}, {"type": "project", "name": "Data Analysis", "template": "research_analysis_template"}], "libraries": ["research-tools", "academic-templates"], "collaboration_settings": {"peer_review": true, "citation_tracking": true}}'::jsonb,
'["research", "academic", "collaboration", "literature"]', 'intermediate', '3-4 hours'),

('Startup MVP Workspace', 'Fast-paced startup workspace for building MVPs and validating ideas quickly', 'Startup', 'workspace', true,
'{"workspace": {"name": "Startup MVP Workspace", "settings": {"default_tools": ["figma", "api-builder", "analytics"]}}, "resources": [{"type": "project", "name": "MVP Prototype", "template": "mvp_prototype_template"}, {"type": "project", "name": "User Testing", "template": "user_testing_template"}], "libraries": ["startup-tools", "mvp-templates"], "collaboration_settings": {"rapid_prototyping": true, "feedback_loops": true}}'::jsonb,
'["startup", "mvp", "prototype", "validation"]', 'beginner', '1-2 hours');

COMMIT;