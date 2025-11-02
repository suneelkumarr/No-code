-- Creator Dashboard and Analytics Database Schema
-- Created: 2025-11-01

-- Creator Profiles Table
CREATE TABLE creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    creator_name VARCHAR(255) NOT NULL,
    bio TEXT,
    profile_image_url VARCHAR(500),
    cover_image_url VARCHAR(500),
    website_url VARCHAR(500),
    social_links JSONB DEFAULT '{}',
    verification_status VARCHAR(50) DEFAULT 'pending',
    verification_date TIMESTAMP WITH TIME ZONE,
    total_followers INTEGER DEFAULT 0,
    total_subscribers INTEGER DEFAULT 0,
    total_earnings DECIMAL(15,2) DEFAULT 0.00,
    creator_tier VARCHAR(50) DEFAULT 'basic',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Content Table
CREATE TABLE creator_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    content_type VARCHAR(100) NOT NULL, -- 'course', 'tutorial', 'template', 'asset', 'service'
    category VARCHAR(100),
    tags TEXT[],
    price DECIMAL(10,2) DEFAULT 0.00,
    discount_percentage DECIMAL(5,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'draft',
    published_at TIMESTAMP WITH TIME ZONE,
    total_views INTEGER DEFAULT 0,
    total_downloads INTEGER DEFAULT 0,
    total_sales INTEGER DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_ratings INTEGER DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Earnings Table
CREATE TABLE creator_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    content_id UUID REFERENCES creator_content(id),
    earning_type VARCHAR(50) NOT NULL, -- 'sale', 'subscription', 'commission', 'bonus'
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    platform_fee DECIMAL(15,2) DEFAULT 0.00,
    net_earnings DECIMAL(15,2) NOT NULL,
    transaction_id VARCHAR(255),
    payment_status VARCHAR(50) DEFAULT 'pending',
    payment_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Analytics Table
CREATE TABLE creator_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    content_id UUID REFERENCES creator_content(id),
    metric_type VARCHAR(100) NOT NULL, -- 'view', 'download', 'sale', 'rating', 'subscription'
    metric_value INTEGER NOT NULL DEFAULT 1,
    metric_metadata JSONB DEFAULT '{}',
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date DATE DEFAULT CURRENT_DATE,
    hour INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Payouts Table
CREATE TABLE creator_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    payout_method_id UUID,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed', 'cancelled'
    payout_type VARCHAR(50) DEFAULT 'manual', -- 'manual', 'automatic', 'threshold'
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    transaction_reference VARCHAR(255),
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Subscribers Table
CREATE TABLE creator_subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    subscriber_id UUID NOT NULL REFERENCES auth.users(id),
    subscription_tier VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'cancelled', 'expired', 'paused'
    monthly_amount DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE,
    auto_renew BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(creator_id, subscriber_id)
);

-- Creator Competitor Analysis Table
CREATE TABLE creator_competitor_analysis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    competitor_name VARCHAR(255) NOT NULL,
    competitor_url VARCHAR(500),
    competitor_platform VARCHAR(100),
    analysis_data JSONB DEFAULT '{}',
    metrics JSONB DEFAULT '{}',
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Marketing Campaigns Table
CREATE TABLE creator_marketing_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    campaign_name VARCHAR(255) NOT NULL,
    campaign_type VARCHAR(100) NOT NULL, -- 'promotion', 'discount', 'new_content', 'seasonal'
    target_audience JSONB DEFAULT '{}',
    campaign_content TEXT,
    discount_percentage DECIMAL(5,2),
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'draft',
    budget DECIMAL(10,2),
    actual_cost DECIMAL(10,2) DEFAULT 0.00,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    conversions INTEGER DEFAULT 0,
    revenue_generated DECIMAL(15,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Performance Tracking Table
CREATE TABLE creator_performance_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    tracking_period VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'monthly'
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    total_views INTEGER DEFAULT 0,
    total_downloads INTEGER DEFAULT 0,
    total_sales INTEGER DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    conversion_rate DECIMAL(5,2) DEFAULT 0.00,
    engagement_score INTEGER DEFAULT 0,
    performance_score INTEGER DEFAULT 0,
    optimization_suggestions TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Education Content Table
CREATE TABLE creator_education_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL, -- 'article', 'video', 'course', 'guide', 'tip'
    category VARCHAR(100),
    difficulty_level VARCHAR(50) DEFAULT 'beginner',
    content TEXT,
    video_url VARCHAR(500),
    reading_time INTEGER, -- in minutes
    tags TEXT[],
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    helpful_votes INTEGER DEFAULT 0,
    author VARCHAR(255),
    published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Creator Support Tickets Table
CREATE TABLE creator_support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    ticket_number VARCHAR(50) NOT NULL UNIQUE,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100), -- 'technical', 'billing', 'content', 'account', 'general'
    priority VARCHAR(50) DEFAULT 'medium',
    status VARCHAR(50) DEFAULT 'open', -- 'open', 'in_progress', 'resolved', 'closed'
    assigned_to VARCHAR(255),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution TEXT,
    satisfaction_rating INTEGER,
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_creator_profiles_user_id ON creator_profiles(user_id);
CREATE INDEX idx_creator_content_creator_id ON creator_content(creator_id);
CREATE INDEX idx_creator_earnings_creator_id ON creator_earnings(creator_id);
CREATE INDEX idx_creator_analytics_creator_id ON creator_analytics(creator_id);
CREATE INDEX idx_creator_analytics_date ON creator_analytics(date);
CREATE INDEX idx_creator_payouts_creator_id ON creator_payouts(creator_id);
CREATE INDEX idx_creator_subscribers_creator_id ON creator_subscribers(creator_id);
CREATE INDEX idx_creator_competitor_analysis_creator_id ON creator_competitor_analysis(creator_id);
CREATE INDEX idx_creator_marketing_campaigns_creator_id ON creator_marketing_campaigns(creator_id);
CREATE INDEX idx_creator_performance_tracking_creator_id ON creator_performance_tracking(creator_id);
CREATE INDEX idx_creator_support_tickets_creator_id ON creator_support_tickets(creator_id);

-- Create Functions for Updates
CREATE OR REPLACE FUNCTION update_creator_profile_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create Triggers
CREATE TRIGGER update_creator_profiles_updated_at 
    BEFORE UPDATE ON creator_profiles 
    FOR EACH ROW EXECUTE FUNCTION update_creator_profile_updated_at();

CREATE TRIGGER update_creator_content_updated_at 
    BEFORE UPDATE ON creator_content 
    FOR EACH ROW EXECUTE FUNCTION update_creator_profile_updated_at();

CREATE TRIGGER update_creator_subscribers_updated_at 
    BEFORE UPDATE ON creator_subscribers 
    FOR EACH ROW EXECUTE FUNCTION update_creator_profile_updated_at();

CREATE TRIGGER update_creator_marketing_campaigns_updated_at 
    BEFORE UPDATE ON creator_marketing_campaigns 
    FOR EACH ROW EXECUTE FUNCTION update_creator_profile_updated_at();

CREATE TRIGGER update_creator_support_tickets_updated_at 
    BEFORE UPDATE ON creator_support_tickets 
    FOR EACH ROW EXECUTE FUNCTION update_creator_profile_updated_at();