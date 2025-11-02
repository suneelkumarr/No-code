-- Comments and Annotations System Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (assuming it doesn't exist, or extend existing users table)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    is_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    thread_id UUID NOT NULL,
    context_type VARCHAR(50) NOT NULL, -- 'document', 'design', 'canvas', 'element'
    context_id UUID NOT NULL, -- ID of the document/design/canvas element
    position_x FLOAT,
    position_y FLOAT,
    position_data JSONB, -- For more complex position data
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'resolved', 'archived', 'hidden'
    priority VARCHAR(10) DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    is_pinned BOOLEAN DEFAULT false,
    is_private BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Comment threads table
CREATE TABLE comment_threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255),
    context_type VARCHAR(50) NOT NULL,
    context_id UUID NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'open', -- 'open', 'resolved', 'archived'
    assigned_to UUID REFERENCES users(id),
    due_date TIMESTAMP WITH TIME ZONE,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comment mentions table
CREATE TABLE comment_mentions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    mentioned_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mention_position INTEGER NOT NULL, -- Position in the comment text
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comment reactions table
CREATE TABLE comment_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction_type VARCHAR(20) NOT NULL, -- 'like', 'love', 'laugh', 'confused', 'thumbs_up', 'thumbs_down', 'celebrate'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(comment_id, user_id, reaction_type)
);

-- Comment notifications table
CREATE TABLE comment_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL, -- 'mention', 'reply', 'thread_assignment', 'comment_created'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Comment moderation actions table
CREATE TABLE comment_moderation_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    comment_id UUID NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    moderator_id UUID NOT NULL REFERENCES users(id),
    action_type VARCHAR(50) NOT NULL, -- 'hide', 'unhide', 'delete', 'restore', 'pin', 'unpin'
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comment analytics table
CREATE TABLE comment_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    context_type VARCHAR(50) NOT NULL,
    context_id UUID NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_comments INTEGER DEFAULT 0,
    unique_authors INTEGER DEFAULT 0,
    resolved_comments INTEGER DEFAULT 0,
    avg_response_time_minutes FLOAT,
    engagement_score FLOAT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(context_type, context_id, date)
);

-- Annotations table (for document/design annotations)
CREATE TABLE annotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT,
    annotation_type VARCHAR(20) DEFAULT 'note', -- 'note', 'highlight', 'strikethrough', 'underline', 'drawing'
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type VARCHAR(50) NOT NULL, -- 'document', 'image', 'design_element'
    target_id UUID NOT NULL,
    selection_data JSONB NOT NULL, -- Data about what was selected (text range, coordinates, etc.)
    style_data JSONB DEFAULT '{}', -- Color, styling, etc.
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX idx_comments_author ON comments(author_id);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id);
CREATE INDEX idx_comments_thread ON comments(thread_id);
CREATE INDEX idx_comments_context ON comments(context_type, context_id);
CREATE INDEX idx_comments_status ON comments(status);
CREATE INDEX idx_comments_created ON comments(created_at);

CREATE INDEX idx_comment_threads_context ON comment_threads(context_type, context_id);
CREATE INDEX idx_comment_threads_created_by ON comment_threads(created_by);
CREATE INDEX idx_comment_threads_assigned ON comment_threads(assigned_to);

CREATE INDEX idx_comment_mentions_user ON comment_mentions(mentioned_user_id);
CREATE INDEX idx_comment_mentions_comment ON comment_mentions(comment_id);
CREATE INDEX idx_comment_mentions_read ON comment_mentions(is_read);

CREATE INDEX idx_comment_reactions_comment ON comment_reactions(comment_id);
CREATE INDEX idx_comment_reactions_user ON comment_reactions(user_id);

CREATE INDEX idx_comment_notifications_user ON comment_notifications(user_id);
CREATE INDEX idx_comment_notifications_read ON comment_notifications(is_read);
CREATE INDEX idx_comment_notifications_type ON comment_notifications(notification_type);

CREATE INDEX idx_annotations_author ON annotations(author_id);
CREATE INDEX idx_annotations_target ON annotations(target_type, target_id);
CREATE INDEX idx_annotations_type ON annotations(annotation_type);

CREATE INDEX idx_comment_analytics_context ON comment_analytics(context_type, context_id);
CREATE INDEX idx_comment_analytics_date ON comment_analytics(date);

-- Functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at columns
CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comment_threads_updated_at BEFORE UPDATE ON comment_threads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_annotations_updated_at BEFORE UPDATE ON annotations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to get comment thread with replies
CREATE OR REPLACE FUNCTION get_comment_thread_with_replies(thread_id UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'thread', (SELECT json_build_object(
            'id', ct.id,
            'title', ct.title,
            'context_type', ct.context_type,
            'context_id', ct.context_id,
            'status', ct.status,
            'created_at', ct.created_at
        ) FROM comment_threads ct WHERE ct.id = thread_id),
        'comments', (SELECT json_agg(
            json_build_object(
                'id', c.id,
                'content', c.content,
                'author', (SELECT json_build_object(
                    'id', u.id,
                    'username', u.username,
                    'first_name', u.first_name,
                    'last_name', u.last_name,
                    'avatar_url', u.avatar_url
                ) FROM users u WHERE u.id = c.author_id),
                'parent_comment_id', c.parent_comment_id,
                'status', c.status,
                'priority', c.priority,
                'is_pinned', c.is_pinned,
                'position_x', c.position_x,
                'position_y', c.position_y,
                'reactions', (SELECT json_agg(
                    json_build_object(
                        'reaction_type', cr.reaction_type,
                        'count', 1
                    )
                ) FROM comment_reactions cr WHERE cr.comment_id = c.id),
                'reply_count', (SELECT COUNT(*) FROM comments c2 WHERE c2.parent_comment_id = c.id AND c2.deleted_at IS NULL),
                'created_at', c.created_at
            )
        ) FROM comments c WHERE c.thread_id = thread_id AND c.deleted_at IS NULL ORDER BY c.created_at ASC)
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Function to get user mentions
CREATE OR REPLACE FUNCTION get_user_mentions(user_id UUID, limit_count INTEGER DEFAULT 50)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'mentions', (SELECT json_agg(
            json_build_object(
                'id', cm.id,
                'comment_id', cm.comment_id,
                'comment_content', c.content,
                'comment_author', (SELECT json_build_object(
                    'username', u.username,
                    'first_name', u.first_name,
                    'last_name', u.last_name
                ) FROM users u WHERE u.id = c.author_id),
                'context_type', c.context_type,
                'context_id', c.context_id,
                'created_at', cm.created_at
            ) ORDER BY cm.created_at DESC
        ) FROM comment_mentions cm
        JOIN comments c ON c.id = cm.comment_id
        WHERE cm.mentioned_user_id = user_id AND cm.is_read = false
        LIMIT limit_count)
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;