-- Component Marketplace Migration
-- Comprehensive schema for component marketplace system

-- Component categories
CREATE TABLE component_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES component_categories(id),
    icon VARCHAR(100),
    color VARCHAR(7), -- hex color
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Component tags
CREATE TABLE component_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    category VARCHAR(50),
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seller profiles
CREATE TABLE seller_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    business_name VARCHAR(200) NOT NULL,
    description TEXT,
    website_url VARCHAR(500),
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    tax_id VARCHAR(100),
    verification_status VARCHAR(50) DEFAULT 'pending',
    verification_documents JSONB DEFAULT '[]',
    verification_notes TEXT,
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID,
    rating DECIMAL(3,2) DEFAULT 0.0,
    total_reviews INTEGER DEFAULT 0,
    total_sales INTEGER DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    profile_image_url VARCHAR(500),
    social_links JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    is_suspended BOOLEAN DEFAULT false,
    suspension_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Main components table
CREATE TABLE components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    long_description TEXT,
    category_id UUID NOT NULL REFERENCES component_categories(id),
    subcategory VARCHAR(100),
    version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
    version_notes TEXT,
    tags TEXT[] DEFAULT '{}',
    technologies TEXT[] DEFAULT '{}',
    languages TEXT[] DEFAULT '{}',
    frameworks TEXT[] DEFAULT '{}',
    
    -- Component specifications
    component_type VARCHAR(100) NOT NULL,
    complexity_level VARCHAR(50) DEFAULT 'intermediate', -- beginner, intermediate, advanced, expert
    estimated_hours INTEGER, -- development hours
    file_size BIGINT, -- in bytes
    file_formats TEXT[] DEFAULT '{}',
    dependencies JSONB DEFAULT '{}',
    
    -- Pricing and monetization
    pricing_type VARCHAR(50) NOT NULL DEFAULT 'free', -- free, freemium, paid, subscription
    base_price DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    license_type VARCHAR(100) DEFAULT 'MIT',
    commercial_use BOOLEAN DEFAULT true,
    redistribution BOOLEAN DEFAULT false,
    
    -- Subscription tiers for paid components
    subscription_tiers JSONB DEFAULT '[]',
    
    -- Files and assets
    preview_images TEXT[] DEFAULT '{}',
    documentation_url VARCHAR(500),
    demo_url VARCHAR(500),
    source_code_url VARCHAR(500),
    download_url VARCHAR(500),
    file_path VARCHAR(500),
    checksum VARCHAR(64),
    
    -- Status and approval
    status VARCHAR(50) DEFAULT 'draft', -- draft, pending_review, approved, rejected, suspended
    approval_notes TEXT,
    approved_at TIMESTAMP WITH TIME ZONE,
    approved_by UUID,
    
    -- Publication and visibility
    is_published BOOLEAN DEFAULT false,
    published_at TIMESTAMP WITH TIME ZONE,
    is_featured BOOLEAN DEFAULT false,
    is_premium BOOLEAN DEFAULT false,
    
    -- Analytics and performance
    total_downloads INTEGER DEFAULT 0,
    monthly_downloads INTEGER DEFAULT 0,
    total_revenue DECIMAL(15,2) DEFAULT 0.00,
    rating DECIMAL(3,2) DEFAULT 0.0,
    total_reviews INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    favorite_count INTEGER DEFAULT 0,
    
    -- SEO and metadata
    seo_title VARCHAR(200),
    seo_description TEXT,
    keywords TEXT[] DEFAULT '{}',
    
    -- Technical metadata
    compatibility JSONB DEFAULT '{}',
    requirements JSONB DEFAULT '{}',
    changelog JSONB DEFAULT '[]',
    screenshots JSONB DEFAULT '[]',
    
    -- Timestamps and audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_downloaded_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT valid_rating CHECK (rating >= 0 AND rating <= 5),
    CONSTRAINT valid_price CHECK (base_price >= 0)
);

-- Component versions
CREATE TABLE component_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    changelog TEXT,
    file_path VARCHAR(500),
    file_size BIGINT,
    download_count INTEGER DEFAULT 0,
    is_latest BOOLEAN DEFAULT false,
    is_deprecated BOOLEAN DEFAULT false,
    supported_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id, version)
);

-- Component reviews and ratings
CREATE TABLE component_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    content TEXT NOT NULL,
    pros TEXT[] DEFAULT '{}',
    cons TEXT[] DEFAULT '{}',
    
    -- Verification and moderation
    is_verified_purchase BOOLEAN DEFAULT false,
    verified_by UUID,
    verification_date TIMESTAMP WITH TIME ZONE,
    moderation_status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, flagged
    moderation_notes TEXT,
    moderated_by UUID,
    moderated_at TIMESTAMP WITH TIME ZONE,
    
    -- Engagement metrics
    helpful_votes INTEGER DEFAULT 0,
    unhelpful_votes INTEGER DEFAULT 0,
    
    -- Reply system
    reply_content TEXT,
    reply_by UUID,
    reply_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id, user_id) -- One review per user per component
);

-- Component ratings summary (for performance optimization)
CREATE TABLE component_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    total_ratings INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.0,
    five_star INTEGER DEFAULT 0,
    four_star INTEGER DEFAULT 0,
    three_star INTEGER DEFAULT 0,
    two_star INTEGER DEFAULT 0,
    one_star INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id)
);

-- Component purchases
CREATE TABLE component_purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id),
    buyer_id UUID NOT NULL,
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),
    version VARCHAR(50) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(100),
    payment_status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed, refunded
    transaction_id VARCHAR(255),
    license_key VARCHAR(255),
    download_count INTEGER DEFAULT 0,
    max_downloads INTEGER DEFAULT 10,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Component downloads tracking
CREATE TABLE component_downloads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id),
    user_id UUID,
    purchase_id UUID REFERENCES component_purchases(id),
    version VARCHAR(50) NOT NULL,
    ip_address INET,
    user_agent TEXT,
    referrer VARCHAR(500),
    download_successful BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Component favorites (user wishlist)
CREATE TABLE component_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id, user_id)
);

-- Component likes (quick appreciation)
CREATE TABLE component_likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id, user_id)
);

-- Component views tracking
CREATE TABLE component_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id),
    user_id UUID,
    session_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    referrer VARCHAR(500),
    time_spent INTEGER DEFAULT 0, -- seconds
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Component analytics and metrics
CREATE TABLE component_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id),
    date DATE NOT NULL,
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    purchases INTEGER DEFAULT 0,
    revenue DECIMAL(10,2) DEFAULT 0.00,
    unique_visitors INTEGER DEFAULT 0,
    bounce_rate DECIMAL(5,2) DEFAULT 0.00,
    avg_session_duration INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(component_id, date)
);

-- User recommendations
CREATE TABLE user_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    component_id UUID NOT NULL REFERENCES components(id),
    recommendation_type VARCHAR(50) NOT NULL, -- 'similar', 'popular', 'trending', 'personalized'
    score DECIMAL(3,2) NOT NULL,
    reason TEXT,
    algorithm_version VARCHAR(20) DEFAULT '1.0',
    is_clicked BOOLEAN DEFAULT false,
    is_used BOOLEAN DEFAULT false,
    feedback_rating INTEGER CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    
    UNIQUE(user_id, component_id, recommendation_type)
);

-- Search queries and analytics
CREATE TABLE search_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    query TEXT NOT NULL,
    filters JSONB DEFAULT '{}',
    results_count INTEGER DEFAULT 0,
    clicked_result_id UUID,
    clicked_position INTEGER,
    session_id VARCHAR(255),
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Component reports (user-submitted issues)
CREATE TABLE component_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    component_id UUID NOT NULL REFERENCES components(id),
    reporter_id UUID NOT NULL,
    report_type VARCHAR(50) NOT NULL, -- 'bug', 'copyright', 'security', 'inappropriate', 'spam'
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'open', -- open, investigating, resolved, dismissed
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    assigned_to UUID,
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Component collections (curated lists)
CREATE TABLE component_collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL,
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    component_ids UUID[] DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    view_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Collection follows
CREATE TABLE collection_follows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    collection_id UUID NOT NULL REFERENCES component_collections(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(collection_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_components_seller_id ON components(seller_id);
CREATE INDEX idx_components_category_id ON components(category_id);
CREATE INDEX idx_components_status ON components(status);
CREATE INDEX idx_components_published ON components(is_published) WHERE is_published = true;
CREATE INDEX idx_components_featured ON components(is_featured) WHERE is_featured = true;
CREATE INDEX idx_components_rating ON components(rating DESC);
CREATE INDEX idx_components_downloads ON components(total_downloads DESC);
CREATE INDEX idx_components_revenue ON components(total_revenue DESC);
CREATE INDEX idx_components_created_at ON components(created_at DESC);
CREATE INDEX idx_components_tags ON components USING GIN(tags);
CREATE INDEX idx_components_technologies ON components USING GIN(technologies);
CREATE INDEX idx_components_keywords ON components USING GIN(keywords);

CREATE INDEX idx_component_reviews_component_id ON component_reviews(component_id);
CREATE INDEX idx_component_reviews_user_id ON component_reviews(user_id);
CREATE INDEX idx_component_reviews_rating ON component_reviews(rating);
CREATE INDEX idx_component_reviews_created_at ON component_reviews(created_at DESC);

CREATE INDEX idx_component_downloads_component_id ON component_downloads(component_id);
CREATE INDEX idx_component_downloads_user_id ON component_downloads(user_id);
CREATE INDEX idx_component_downloads_created_at ON component_downloads(created_at DESC);

CREATE INDEX idx_component_views_component_id ON component_views(component_id);
CREATE INDEX idx_component_views_created_at ON component_views(created_at);

CREATE INDEX idx_search_analytics_query ON search_analytics USING GIN(to_tsvector('english', query));
CREATE INDEX idx_search_analytics_created_at ON search_analytics(created_at DESC);

CREATE INDEX idx_user_recommendations_user_id ON user_recommendations(user_id);
CREATE INDEX idx_user_recommendations_score ON user_recommendations(score DESC);

-- Full-text search indexes
CREATE INDEX idx_components_search ON components USING GIN(
    to_tsvector('english', name || ' ' || COALESCE(short_description, '') || ' ' || COALESCE(long_description, ''))
);

-- Functions for automated updates
CREATE OR REPLACE FUNCTION update_component_ratings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO component_ratings (component_id, total_ratings, average_rating, five_star, four_star, three_star, two_star, one_star)
    VALUES (NEW.component_id, 1, NEW.rating, 
            CASE WHEN NEW.rating = 5 THEN 1 ELSE 0 END,
            CASE WHEN NEW.rating = 4 THEN 1 ELSE 0 END,
            CASE WHEN NEW.rating = 3 THEN 1 ELSE 0 END,
            CASE WHEN NEW.rating = 2 THEN 1 ELSE 0 END,
            CASE WHEN NEW.rating = 1 THEN 1 ELSE 0 END)
    ON CONFLICT (component_id)
    DO UPDATE SET
        total_ratings = component_ratings.total_ratings + 1,
        average_rating = (
            (component_ratings.average_rating * component_ratings.total_ratings + NEW.rating) / 
            (component_ratings.total_ratings + 1)
        ),
        five_star = component_ratings.five_star + CASE WHEN NEW.rating = 5 THEN 1 ELSE 0 END,
        four_star = component_ratings.four_star + CASE WHEN NEW.rating = 4 THEN 1 ELSE 0 END,
        three_star = component_ratings.three_star + CASE WHEN NEW.rating = 3 THEN 1 ELSE 0 END,
        two_star = component_ratings.two_star + CASE WHEN NEW.rating = 2 THEN 1 ELSE 0 END,
        one_star = component_ratings.one_star + CASE WHEN NEW.rating = 1 THEN 1 ELSE 0 END,
        updated_at = NOW();
    
    -- Update the component's overall rating
    UPDATE components SET rating = (
        SELECT average_rating FROM component_ratings WHERE component_id = NEW.component_id
    ) WHERE id = NEW.component_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for automatic rating updates
CREATE TRIGGER trigger_update_component_ratings
    AFTER INSERT ON component_reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_component_ratings();

-- Function to update component statistics
CREATE OR REPLACE FUNCTION update_component_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.successful = true THEN
            UPDATE components 
            SET 
                total_downloads = total_downloads + 1,
                monthly_downloads = monthly_downloads + 1,
                last_downloaded_at = NEW.created_at,
                updated_at = NEW.created_at
            WHERE id = NEW.component_id;
        END IF;
        
        INSERT INTO component_analytics (component_id, date, downloads)
        VALUES (NEW.component_id, DATE(NEW.created_at), 
                CASE WHEN NEW.successful = true THEN 1 ELSE 0 END)
        ON CONFLICT (component_id, date)
        DO UPDATE SET
            downloads = component_analytics.downloads + 
                       CASE WHEN NEW.successful = true THEN 1 ELSE 0 END;
        RETURN NEW;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for download tracking
CREATE TRIGGER trigger_update_component_stats
    AFTER INSERT ON component_downloads
    FOR EACH ROW
    EXECUTE FUNCTION update_component_stats();

-- Insert default categories
INSERT INTO component_categories (name, slug, description, color, sort_order) VALUES
('UI Components', 'ui-components', 'User interface components and widgets', '#3B82F6', 1),
('Data Visualization', 'data-visualization', 'Charts, graphs, and data display components', '#10B981', 2),
('Forms', 'forms', 'Form components and input controls', '#8B5CF6', 3),
('Navigation', 'navigation', 'Navigation and menu components', '#F59E0B', 4),
('Layout', 'layout', 'Layout and container components', '#EF4444', 5),
('Authentication', 'authentication', 'Authentication and security components', '#6B7280', 6),
('Media', 'media', 'Image, video, and audio components', '#EC4899', 7),
('Utility', 'utility', 'Utility and helper components', '#14B8A6', 8),
('Templates', 'templates', 'Page templates and layouts', '#F97316', 9),
('Plugins', 'plugins', 'Third-party integrations and plugins', '#6366F1', 10);

-- Insert default tags
INSERT INTO component_tags (name, category) VALUES
('React', 'Framework'),
('Vue', 'Framework'),
('Angular', 'Framework'),
('JavaScript', 'Language'),
('TypeScript', 'Language'),
('CSS', 'Style'),
('Sass', 'Style'),
('Responsive', 'Feature'),
('Dark Mode', 'Feature'),
('Accessible', 'Feature'),
('Animated', 'Feature'),
('Interactive', 'Feature'),
('Material Design', 'Style'),
('Bootstrap', 'Style'),
('Tailwind', 'Style');

-- Create views for common queries
CREATE VIEW popular_components AS
SELECT 
    c.*,
    sc.name as category_name,
    sp.business_name as seller_name,
    cr.average_rating,
    cr.total_ratings
FROM components c
JOIN component_categories sc ON c.category_id = sc.id
JOIN seller_profiles sp ON c.seller_id = sp.id
LEFT JOIN component_ratings cr ON c.id = cr.component_id
WHERE c.is_published = true AND c.status = 'approved'
ORDER BY c.monthly_downloads DESC, c.total_downloads DESC;

CREATE VIEW featured_components AS
SELECT 
    c.*,
    sc.name as category_name,
    sp.business_name as seller_name,
    cr.average_rating,
    cr.total_ratings
FROM components c
JOIN component_categories sc ON c.category_id = sc.id
JOIN seller_profiles sp ON c.seller_id = sp.id
LEFT JOIN component_ratings cr ON c.id = cr.component_id
WHERE c.is_featured = true AND c.is_published = true AND c.status = 'approved'
ORDER BY c.featured DESC, c.rating DESC;

CREATE VIEW top_rated_components AS
SELECT 
    c.*,
    sc.name as category_name,
    sp.business_name as seller_name,
    cr.average_rating,
    cr.total_ratings
FROM components c
JOIN component_categories sc ON c.category_id = sc.id
JOIN seller_profiles sp ON c.seller_id = sp.id
JOIN component_ratings cr ON c.id = cr.component_id
WHERE c.is_published = true AND c.status = 'approved' AND cr.total_ratings >= 5
ORDER BY cr.average_rating DESC, cr.total_ratings DESC;

-- Add comments for documentation
COMMENT ON TABLE component_categories IS 'Categories for organizing components in the marketplace';
COMMENT ON TABLE component_tags IS 'Tags for component classification and search';
COMMENT ON TABLE seller_profiles IS 'Seller information and verification status';
COMMENT ON TABLE components IS 'Main component registry with all marketplace data';
COMMENT ON TABLE component_versions IS 'Version history for components';
COMMENT ON TABLE component_reviews IS 'User reviews and ratings for components';
COMMENT ON TABLE component_ratings IS 'Aggregated rating statistics for performance';
COMMENT ON TABLE component_purchases IS 'Purchase records for paid components';
COMMENT ON TABLE component_downloads IS 'Download tracking and analytics';
COMMENT ON TABLE user_recommendations IS 'Personalized component recommendations';
COMMENT ON TABLE search_analytics IS 'Search query tracking for analytics';