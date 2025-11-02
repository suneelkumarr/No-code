-- Collaboration System Database Migration
-- Creates tables for real-time collaboration features

-- Collaboration Sessions
CREATE TABLE collaboration_sessions (
    id VARCHAR(255) PRIMARY KEY,
    project_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_by VARCHAR(255) NOT NULL,
    participants JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- User Presence Tracking
CREATE TABLE user_presence (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    session_id VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'away', 'busy')),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    current_activity VARCHAR(255),
    cursor_position JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    UNIQUE(user_id, session_id)
);

-- Collaborative Operations for OT (Operational Transformation)
CREATE TABLE collaborative_operations (
    id VARCHAR(255) PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    operation_type VARCHAR(20) NOT NULL CHECK (operation_type IN ('insert', 'delete', 'retain', 'format')),
    position INTEGER NOT NULL,
    content TEXT,
    length INTEGER,
    attributes JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    applied_at TIMESTAMP WITH TIME ZONE,
    
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Comments and Annotations
CREATE TABLE collaboration_comments (
    id VARCHAR(255) PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    position JSONB,
    thread_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved BOOLEAN DEFAULT false,
    resolved_by VARCHAR(255),
    resolved_at TIMESTAMP WITH TIME ZONE,
    
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (thread_id) REFERENCES collaboration_comments(id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Project Permissions and Sharing
CREATE TABLE project_permissions (
    id SERIAL PRIMARY KEY,
    project_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('owner', 'editor', 'viewer')),
    permissions JSONB DEFAULT '[]'::jsonb,
    granted_by VARCHAR(255) NOT NULL,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (granted_by) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(project_id, user_id)
);

-- Collaboration Activity Log
CREATE TABLE collaboration_activity (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255),
    project_id VARCHAR(255),
    user_id VARCHAR(255),
    activity_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Real-time Notifications
CREATE TABLE collaboration_notifications (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    session_id VARCHAR(255),
    project_id VARCHAR(255),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    metadata JSONB,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP WITH TIME ZONE,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Voice/Video Chat Sessions
CREATE TABLE chat_sessions (
    id VARCHAR(255) PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    started_by VARCHAR(255) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    max_participants INTEGER DEFAULT 10,
    
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (started_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Chat Session Participants
CREATE TABLE chat_participants (
    id SERIAL PRIMARY KEY,
    chat_session_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP WITH TIME ZONE,
    has_audio BOOLEAN DEFAULT true,
    has_video BOOLEAN DEFAULT true,
    is_muted BOOLEAN DEFAULT false,
    is_video_off BOOLEAN DEFAULT false,
    volume INTEGER DEFAULT 80,
    
    FOREIGN KEY (chat_session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(chat_session_id, user_id, COALESCE(left_at, '9999-12-31'::timestamp))
);

-- File Sharing in Collaboration
CREATE TABLE collaboration_files (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    uploader_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT false,
    
    FOREIGN KEY (session_id) REFERENCES collaboration_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (uploader_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create Indexes for Performance
CREATE INDEX idx_collaboration_sessions_project_id ON collaboration_sessions(project_id);
CREATE INDEX idx_collaboration_sessions_created_by ON collaboration_sessions(created_by);
CREATE INDEX idx_collaboration_sessions_active ON collaboration_sessions(is_active);

CREATE INDEX idx_user_presence_session_id ON user_presence(session_id);
CREATE INDEX idx_user_presence_user_id ON user_presence(user_id);
CREATE INDEX idx_user_presence_status ON user_presence(status);

CREATE INDEX idx_collaborative_operations_session_id ON collaborative_operations(session_id);
CREATE INDEX idx_collaborative_operations_user_id ON collaborative_operations(user_id);
CREATE INDEX idx_collaborative_operations_timestamp ON collaborative_operations(timestamp);

CREATE INDEX idx_collaboration_comments_session_id ON collaboration_comments(session_id);
CREATE INDEX idx_collaboration_comments_user_id ON collaboration_comments(user_id);
CREATE INDEX idx_collaboration_comments_thread_id ON collaboration_comments(thread_id);
CREATE INDEX idx_collaboration_comments_resolved ON collaboration_comments(resolved);

CREATE INDEX idx_project_permissions_project_id ON project_permissions(project_id);
CREATE INDEX idx_project_permissions_user_id ON project_permissions(user_id);
CREATE INDEX idx_project_permissions_role ON project_permissions(role);

CREATE INDEX idx_collaboration_activity_session_id ON collaboration_activity(session_id);
CREATE INDEX idx_collaboration_activity_project_id ON collaboration_activity(project_id);
CREATE INDEX idx_collaboration_activity_user_id ON collaboration_activity(user_id);
CREATE INDEX idx_collaboration_activity_type ON collaboration_activity(activity_type);
CREATE INDEX idx_collaboration_activity_timestamp ON collaboration_activity(timestamp);

CREATE INDEX idx_collaboration_notifications_user_id ON collaboration_notifications(user_id);
CREATE INDEX idx_collaboration_notifications_session_id ON collaboration_notifications(session_id);
CREATE INDEX idx_collaboration_notifications_read ON collaboration_notifications(is_read);

CREATE INDEX idx_chat_sessions_session_id ON chat_sessions(session_id);
CREATE INDEX idx_chat_participants_chat_session_id ON chat_participants(chat_session_id);
CREATE INDEX idx_chat_participants_user_id ON chat_participants(user_id);

CREATE INDEX idx_collaboration_files_session_id ON collaboration_files(session_id);
CREATE INDEX idx_collaboration_files_uploader_id ON collaboration_files(uploader_id);

-- Create Updated At Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_collaboration_sessions_updated_at 
    BEFORE UPDATE ON collaboration_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_presence_updated_at 
    BEFORE UPDATE ON user_presence 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collaboration_comments_updated_at 
    BEFORE UPDATE ON collaboration_comments 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO collaboration_sessions (id, project_id, name, created_by, participants) VALUES
('session-1', 'project-1', 'Main Development Session', 'user-1', '[{"id": "user-1", "name": "John Doe", "email": "john@example.com", "color": "#3b82f6"}]'::jsonb),
('session-2', 'project-1', 'Code Review Session', 'user-2', '[{"id": "user-2", "name": "Jane Smith", "email": "jane@example.com", "color": "#ef4444"}]'::jsonb);

-- Create a function to clean up old presence records
CREATE OR REPLACE FUNCTION cleanup_old_presence()
RETURNS void AS $$
BEGIN
    DELETE FROM user_presence 
    WHERE last_seen < CURRENT_TIMESTAMP - INTERVAL '1 hour' 
    AND status = 'offline';
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions (adjust as needed for your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO your_app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO your_app_user;