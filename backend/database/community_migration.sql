-- Community Features and Social Sharing System Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles table (extended from existing users table)
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(100) NOT NULL,
    bio TEXT,
    website_url TEXT,
    location VARCHAR(100),
    company VARCHAR(100),
    job_title VARCHAR(100),
    skills TEXT[],
    interests TEXT[],
    social_links JSONB DEFAULT '{}',
    portfolio_projects JSONB DEFAULT '[]',
    achievements JSONB DEFAULT '[]',
    reputation_score INTEGER DEFAULT 0,
    verification_status VARCHAR(20) DEFAULT 'unverified',
    verification_type VARCHAR(50),
    verification_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Followers/Following table
CREATE TABLE IF NOT EXISTS user_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship_type VARCHAR(20) DEFAULT 'follow', -- 'follow', 'block', 'mute'
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'pending', 'blocked'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(follower_id, following_id)
);

-- User Notifications table
CREATE TABLE IF NOT EXISTS user_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT false,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Content table (templates, components, posts)
CREATE TABLE IF NOT EXISTS user_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) NOT NULL, -- 'template', 'component', 'post', 'tutorial'
    content_data JSONB NOT NULL,
    thumbnail_url TEXT,
    tags TEXT[],
    category VARCHAR(100),
    status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'published', 'archived', 'featured'
    visibility VARCHAR(20) DEFAULT 'public', -- 'public', 'private', 'unlisted'
    license VARCHAR(50) DEFAULT 'all_rights_reserved',
    download_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    comment_count INTEGER DEFAULT 0,
    share_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    featured_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE
);

-- Content Likes/Reactions table
CREATE TABLE IF NOT EXISTS content_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES user_content(id) ON DELETE CASCADE,
    reaction_type VARCHAR(20) NOT NULL, -- 'like', 'love', 'haha', 'wow', 'sad', 'angry', 'bookmark'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, content_id, reaction_type)
);

-- Content Tags table
CREATE TABLE IF NOT EXISTS content_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#6366f1',
    usage_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Forums table
CREATE TABLE IF NOT EXISTS forums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    icon VARCHAR(50),
    moderator_ids UUID[],
    post_count INTEGER DEFAULT 0,
    subscriber_count INTEGER DEFAULT 0,
    is_locked BOOLEAN DEFAULT false,
    is_private BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Forum Posts table
CREATE TABLE IF NOT EXISTS forum_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    forum_id UUID NOT NULL REFERENCES forums(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    post_type VARCHAR(20) DEFAULT 'discussion', -- 'discussion', 'question', 'tutorial', 'announcement'
    tags TEXT[],
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'locked', 'archived', 'pinned'
    is_pinned BOOLEAN DEFAULT false,
    is_solved BOOLEAN DEFAULT false,
    like_count INTEGER DEFAULT 0,
    reply_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Forum Replies table
CREATE TABLE IF NOT EXISTS forum_replies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    parent_reply_id UUID REFERENCES forum_replies(id) ON DELETE CASCADE,
    like_count INTEGER DEFAULT 0,
    is_solution BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gamification - Points/Badges table
CREATE TABLE IF NOT EXISTS achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(50),
    category VARCHAR(50), -- 'social', 'content', 'collaboration', 'streaks'
    points_reward INTEGER DEFAULT 0,
    badge_url TEXT,
    criteria JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    progress JSONB DEFAULT '{}', -- Current progress towards achievement
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

-- User Points/Leaderboard table
CREATE TABLE IF NOT EXISTS user_points (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL, -- 'post_created', 'content_liked', 'achievement_earned', etc.
    points INTEGER NOT NULL,
    source_id UUID, -- References the action that earned points
    source_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Community Events table
CREATE TABLE IF NOT EXISTS community_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'challenge', 'hackathon', 'contest', 'meetup'
    category VARCHAR(50),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    registration_deadline TIMESTAMP WITH TIME ZONE,
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    prize_pool JSONB DEFAULT '{}',
    rules JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'upcoming', -- 'upcoming', 'registration', 'active', 'completed', 'cancelled'
    organizer_id UUID NOT NULL REFERENCES users(id),
    banner_url TEXT,
    website_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Event Participants table
CREATE TABLE IF NOT EXISTS event_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES community_events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'registered', -- 'registered', 'submitted', 'qualified', 'winner'
    submission_url TEXT,
    submission_title VARCHAR(255),
    score DECIMAL(5,2),
    rank INTEGER,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    submitted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(event_id, user_id)
);

-- User Verification Requests table
CREATE TABLE IF NOT EXISTS verification_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_type VARCHAR(50) NOT NULL, -- 'identity', 'business', 'influencer', 'organization'
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    submitted_documents JSONB DEFAULT '[]',
    verification_notes TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Social Analytics table
CREATE TABLE IF NOT EXISTS social_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL, -- 'user', 'content', 'forum_post', 'event'
    entity_id UUID NOT NULL,
    metric_type VARCHAR(50) NOT NULL, -- 'views', 'likes', 'shares', 'comments', 'followers'
    metric_value INTEGER NOT NULL,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Shares table (for tracking social shares)
CREATE TABLE IF NOT EXISTS content_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID NOT NULL REFERENCES user_content(id) ON DELETE CASCADE,
    shared_by UUID REFERENCES users(id),
    platform VARCHAR(50), -- 'twitter', 'facebook', 'linkedin', 'copy_link', etc.
    share_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Activity Feed table
CREATE TABLE IF NOT EXISTS user_activity_feed (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL,
    target_type VARCHAR(50),
    target_id UUID,
    data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_reputation ON user_profiles(reputation_score DESC);
CREATE INDEX idx_user_relationships_follower ON user_relationships(follower_id);
CREATE INDEX idx_user_relationships_following ON user_relationships(following_id);
CREATE INDEX idx_user_notifications_user ON user_notifications(user_id);
CREATE INDEX idx_user_notifications_unread ON user_notifications(user_id, is_read);
CREATE INDEX idx_user_content_author ON user_content(author_id);
CREATE INDEX idx_user_content_type ON user_content(content_type);
CREATE INDEX idx_user_content_status ON user_content(status);
CREATE INDEX idx_user_content_tags ON user_content USING GIN(tags);
CREATE INDEX idx_content_reactions_content ON content_reactions(content_id);
CREATE INDEX idx_content_reactions_user ON content_reactions(user_id);
CREATE INDEX idx_content_tags_name ON content_tags(name);
CREATE INDEX idx_forum_posts_forum ON forum_posts(forum_id);
CREATE INDEX idx_forum_posts_author ON forum_posts(author_id);
CREATE INDEX idx_forum_replies_post ON forum_replies(post_id);
CREATE INDEX idx_user_points_user ON user_points(user_id);
CREATE INDEX idx_social_analytics_entity ON social_analytics(entity_type, entity_id);
CREATE INDEX idx_content_shares_content ON content_shares(content_id);
CREATE INDEX idx_user_activity_feed_user ON user_activity_feed(user_id);

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON user_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_content_updated_at 
    BEFORE UPDATE ON user_content 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_forums_updated_at 
    BEFORE UPDATE ON forums 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_forum_posts_updated_at 
    BEFORE UPDATE ON forum_posts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_forum_replies_updated_at 
    BEFORE UPDATE ON forum_replies 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_community_events_updated_at 
    BEFORE UPDATE ON community_events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default achievements
INSERT INTO achievements (name, description, icon, category, points_reward, criteria) VALUES
('First Post', 'Created your first forum post', 'message-circle', 'social', 10, '{"action": "forum_post_created", "count": 1}'),
('Content Creator', 'Published your first template or component', 'code', 'content', 25, '{"action": "content_published", "count": 1}'),
('Popular Creator', 'Received 100 likes on your content', 'heart', 'content', 50, '{"action": "likes_received", "count": 100}'),
('Community Leader', 'Earned 1000 reputation points', 'award', 'social', 100, '{"action": "reputation_earned", "count": 1000}'),
('Mentor', 'Helped 10 users by replying to their questions', 'help-circle', 'social', 75, '{"action": "helpful_replies", "count": 10}'),
('Streak Master', 'Logged in for 7 consecutive days', 'calendar', 'streaks', 30, '{"action": "consecutive_logins", "count": 7}'),
('Event Champion', 'Won your first community event', 'trophy', 'collaboration', 150, '{"action": "event_won", "count": 1}'),
('Tag Master', 'Created 5 popular tags', 'tag', 'social', 40, '{"action": "tags_created", "count": 5, "popularity_threshold": 10}');

-- Insert default forums
INSERT INTO forums (name, description, category, icon) VALUES
('General Discussion', 'General community discussions and chat', 'general', 'message-circle'),
('Templates & Components', 'Share and discuss templates, components, and code snippets', 'content', 'code'),
('Help & Support', 'Get help from the community and support team', 'support', 'help-circle'),
('Feature Requests', 'Suggest new features and improvements', 'features', 'lightbulb'),
('Showcase', 'Showcase your work and get feedback', 'showcase', 'star'),
('Announcements', 'Official community announcements', 'announcements', 'megaphone');