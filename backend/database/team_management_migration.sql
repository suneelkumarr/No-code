-- Team Management System Migration
-- Additional tables for comprehensive team management

-- Create team invitations table
CREATE TABLE team_invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    role VARCHAR(100) NOT NULL DEFAULT 'member',
    permissions JSONB DEFAULT '{}'::jsonb,
    invited_by UUID REFERENCES users(id),
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    accepted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team activities table
CREATE TABLE team_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team workspaces table
CREATE TABLE team_workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    description TEXT,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team communications table
CREATE TABLE team_communications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    channel_name VARCHAR(255) NOT NULL,
    channel_type VARCHAR(100) NOT NULL DEFAULT 'general',
    description TEXT,
    is_private BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, channel_name)
);

-- Create team messages table
CREATE TABLE team_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID REFERENCES team_communications(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    message_type VARCHAR(100) DEFAULT 'text',
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team metrics table
CREATE TABLE team_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL,
    metric_name VARCHAR(255) NOT NULL,
    value DECIMAL(15, 4) NOT NULL,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, metric_type, metric_name, period_start, period_end)
);

-- Create team billing table
CREATE TABLE team_billing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE UNIQUE,
    subscription_id VARCHAR(255),
    plan_id VARCHAR(255) NOT NULL,
    status VARCHAR(100) NOT NULL DEFAULT 'active',
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create team security settings table
CREATE TABLE team_security (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    setting_name VARCHAR(255) NOT NULL,
    setting_value JSONB NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, setting_name)
);

-- Create indexes for performance
CREATE INDEX idx_team_invitations_team_id ON team_invitations(team_id);
CREATE INDEX idx_team_invitations_token ON team_invitations(token);
CREATE INDEX idx_team_invitations_email ON team_invitations(email);
CREATE INDEX idx_team_invitations_expires_at ON team_invitations(expires_at);

CREATE INDEX idx_team_activities_team_id ON team_activities(team_id);
CREATE INDEX idx_team_activities_user_id ON team_activities(user_id);
CREATE INDEX idx_team_activities_created_at ON team_activities(created_at);
CREATE INDEX idx_team_activities_action ON team_activities(action);

CREATE INDEX idx_team_workspaces_team_id ON team_workspaces(team_id);
CREATE INDEX idx_team_workspaces_type ON team_workspaces(type);

CREATE INDEX idx_team_communications_team_id ON team_communications(team_id);
CREATE INDEX idx_team_communications_channel_type ON team_communications(channel_type);

CREATE INDEX idx_team_messages_channel_id ON team_messages(channel_id);
CREATE INDEX idx_team_messages_user_id ON team_messages(user_id);
CREATE INDEX idx_team_messages_created_at ON team_messages(created_at);

CREATE INDEX idx_team_metrics_team_id ON team_metrics(team_id);
CREATE INDEX idx_team_metrics_period ON team_metrics(period_start, period_end);
CREATE INDEX idx_team_metrics_type ON team_metrics(metric_type);

CREATE INDEX idx_team_billing_team_id ON team_billing(team_id);
CREATE INDEX idx_team_billing_status ON team_billing(status);

CREATE INDEX idx_team_security_team_id ON team_security(team_id);
CREATE INDEX idx_team_security_setting_name ON team_security(setting_name);

-- Insert default team roles and permissions
INSERT INTO roles (name, description, permissions) VALUES 
('team_owner', 'Owner of the team with full permissions', '{"admin": true, "manage_team": true, "manage_members": true, "manage_billing": true, "manage_security": true, "create_projects": true, "manage_projects": true, "invite_members": true}'),
('team_admin', 'Team administrator with management permissions', '{"admin": false, "manage_team": true, "manage_members": true, "manage_billing": false, "manage_security": false, "create_projects": true, "manage_projects": true, "invite_members": true}'),
('team_manager', 'Team manager with project and member management', '{"admin": false, "manage_team": false, "manage_members": true, "manage_billing": false, "manage_security": false, "create_projects": true, "manage_projects": true, "invite_members": true}'),
('team_member', 'Regular team member', '{"admin": false, "manage_team": false, "manage_members": false, "manage_billing": false, "manage_security": false, "create_projects": true, "manage_projects": false, "invite_members": false}'),
('team_viewer', 'Read-only team member', '{"admin": false, "manage_team": false, "manage_members": false, "manage_billing": false, "manage_security": false, "create_projects": false, "manage_projects": false, "invite_members": false}');

-- Insert default security settings
INSERT INTO team_security (team_id, setting_name, setting_value, description) VALUES
(gen_random_uuid(), 'two_factor_required', 'false', 'Require two-factor authentication for all team members'),
(gen_random_uuid(), 'password_policy', '{"min_length": 8, "require_uppercase": true, "require_lowercase": true, "require_numbers": true, "require_symbols": false}', 'Password complexity requirements'),
(gen_random_uuid(), 'session_timeout', '480', 'Session timeout in minutes (8 hours)'),
(gen_random_uuid(), 'ip_restrictions', '[]', 'Allowed IP addresses for team access'),
(gen_random_uuid(), 'data_retention_days', '365', 'Number of days to retain team data'),
(gen_random_uuid(), 'audit_logging', 'true', 'Enable comprehensive audit logging');

-- Create functions for common team operations

-- Function to get team member count
CREATE OR REPLACE FUNCTION get_team_member_count(team_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM team_members WHERE team_id = team_uuid);
END;
$$ LANGUAGE plpgsql;

-- Function to check if user is team admin
CREATE OR REPLACE FUNCTION is_team_admin(team_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM team_members 
        WHERE team_id = team_uuid 
        AND user_id = user_uuid 
        AND (permissions ? 'admin' OR permissions ? 'manage_team')
    );
END;
$$ LANGUAGE plpgsql;

-- Function to get team activity summary
CREATE OR REPLACE FUNCTION get_team_activity_summary(team_uuid UUID, days_back INTEGER DEFAULT 30)
RETURNS TABLE(
    total_activities BIGINT,
    member_activities BIGINT,
    project_activities BIGINT,
    invite_activities BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_activities,
        COUNT(CASE WHEN resource_type = 'team_member' THEN 1 END) as member_activities,
        COUNT(CASE WHEN resource_type = 'project' THEN 1 END) as project_activities,
        COUNT(CASE WHEN resource_type = 'invitation' THEN 1 END) as invite_activities
    FROM team_activities 
    WHERE team_id = team_uuid 
    AND created_at >= NOW() - INTERVAL '1 day' * days_back;
END;
$$ LANGUAGE plpgsql;

-- Function to update team settings
CREATE OR REPLACE FUNCTION update_team_settings(team_uuid UUID, settings_json JSONB)
RETURNS VOID AS $$
BEGIN
    UPDATE teams 
    SET settings = settings_json, updated_at = NOW()
    WHERE id = team_uuid;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic updates

-- Trigger to update updated_at timestamp on team_workspaces
CREATE OR REPLACE FUNCTION update_team_workspaces_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_team_workspaces_updated_at
    BEFORE UPDATE ON team_workspaces
    FOR EACH ROW
    EXECUTE FUNCTION update_team_workspaces_updated_at();

-- Trigger to update updated_at timestamp on team_communications
CREATE OR REPLACE FUNCTION update_team_communications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_team_communications_updated_at
    BEFORE UPDATE ON team_communications
    FOR EACH ROW
    EXECUTE FUNCTION update_team_communications_updated_at();

-- Trigger to update updated_at timestamp on team_messages
CREATE OR REPLACE FUNCTION update_team_messages_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_team_messages_updated_at
    BEFORE UPDATE ON team_messages
    FOR EACH ROW
    EXECUTE FUNCTION update_team_messages_updated_at();

-- Trigger to update updated_at timestamp on team_billing
CREATE OR REPLACE FUNCTION update_team_billing_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_team_billing_updated_at
    BEFORE UPDATE ON team_billing
    FOR EACH ROW
    EXECUTE FUNCTION update_team_billing_updated_at();

-- Trigger to update updated_at timestamp on team_security
CREATE OR REPLACE FUNCTION update_team_security_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_team_security_updated_at
    BEFORE UPDATE ON team_security
    FOR EACH ROW
    EXECUTE FUNCTION update_team_security_updated_at();

-- Create views for common queries

-- View for team overview with member count and latest activity
CREATE VIEW team_overview AS
SELECT 
    t.id,
    t.name,
    t.description,
    t.slug,
    t.plan,
    t.created_at,
    t.updated_at,
    u.username as owner_username,
    u.first_name as owner_first_name,
    u.last_name as owner_last_name,
    COUNT(DISTINCT tm.user_id) as member_count,
    COUNT(DISTINCT p.id) as project_count,
    MAX(ta.created_at) as last_activity
FROM teams t
JOIN users u ON t.owner_id = u.id
LEFT JOIN team_members tm ON t.id = tm.team_id
LEFT JOIN projects p ON t.id = p.team_id
LEFT JOIN team_activities ta ON t.id = ta.team_id
GROUP BY t.id, u.username, u.first_name, u.last_name;

-- View for team member details with user information
CREATE VIEW team_member_details AS
SELECT 
    tm.id,
    tm.team_id,
    tm.user_id,
    tm.role,
    tm.permissions,
    tm.invited_by,
    tm.joined_at,
    u.username,
    u.email,
    u.first_name,
    u.last_name,
    u.avatar_url,
    inviter.username as inviter_username
FROM team_members tm
JOIN users u ON tm.user_id = u.id
LEFT JOIN users inviter ON tm.invited_by = inviter.id;

-- View for team billing overview
CREATE VIEW team_billing_overview AS
SELECT 
    tb.id,
    tb.team_id,
    t.name as team_name,
    tb.subscription_id,
    tb.plan_id,
    tb.status,
    tb.current_period_start,
    tb.current_period_end,
    tb.cancel_at_period_end,
    tb.created_at,
    tb.updated_at
FROM team_billing tb
JOIN teams t ON tb.team_id = t.id;

-- Grant permissions (adjust based on your auth system)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_user;