-- Template Store System Database Schema
-- Migration created for template store with pre-built applications

-- Template Categories
CREATE TABLE template_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(255),
    color VARCHAR(50),
    parent_category_id UUID REFERENCES template_categories(id),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates
CREATE TABLE templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    long_description TEXT,
    category_id UUID NOT NULL REFERENCES template_categories(id),
    type VARCHAR(50) NOT NULL CHECK (type IN ('app', 'workflow', 'ui_kit', 'dataset', 'dashboard', 'api', 'model')),
    version VARCHAR(20) DEFAULT '1.0.0',
    tags TEXT[], -- Array of tags for search
    preview_images TEXT[], -- Array of preview image URLs
    demo_url TEXT,
    download_url TEXT,
    source_url TEXT,
    documentation_url TEXT,
    
    -- Pricing and License
    is_free BOOLEAN DEFAULT true,
    price DECIMAL(10,2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    license_type VARCHAR(50) DEFAULT 'MIT' CHECK (license_type IN ('MIT', 'Apache 2.0', 'GPL', 'Commercial', 'Custom')),
    
    -- Metadata
    author_id UUID,
    author_name VARCHAR(255),
    author_email VARCHAR(255),
    author_website TEXT,
    
    -- Technical Details
    tech_stack TEXT[], -- Array of technologies used
    dependencies TEXT[], -- Required dependencies
    min_platform_version VARCHAR(50),
    requirements TEXT,
    
    -- Installation Details
    installation_type VARCHAR(50) DEFAULT 'one_click' CHECK (installation_type IN ('one_click', 'manual', 'api', 'docker')),
    installation_config JSONB, -- Configuration options for installation
    
    -- Statistics
    download_count INTEGER DEFAULT 0,
    view_count INTEGER DEFAULT 0,
    rating_average DECIMAL(3,2) DEFAULT 0.00,
    rating_count INTEGER DEFAULT 0,
    
    -- Status
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'rejected', 'archived')),
    is_featured BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    
    -- SEO
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_keywords TEXT[],
    
    -- Content
    template_data JSONB, -- The actual template content/configuration
    sample_data JSONB, -- Sample data for demos
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE
);

-- Template Installations
CREATE TABLE template_installations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id),
    user_id UUID,
    workspace_id UUID,
    installation_name VARCHAR(255),
    
    -- Installation Details
    status VARCHAR(20) DEFAULT 'installing' CHECK (status IN ('installing', 'installed', 'failed', 'uninstalled')),
    installation_method VARCHAR(50) NOT NULL CHECK (installation_method IN ('one_click', 'manual', 'api')),
    
    -- Configuration
    custom_config JSONB, -- User's custom configuration
    deployed_url TEXT,
    
    -- Progress Tracking
    progress_percentage INTEGER DEFAULT 0,
    current_step VARCHAR(255),
    error_message TEXT,
    
    -- Timestamps
    installed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template Reviews
CREATE TABLE template_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id),
    user_id UUID,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    
    -- Review Content
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    comment TEXT,
    
    -- Review Metadata
    is_verified_purchase BOOLEAN DEFAULT false,
    is_featured_review BOOLEAN DEFAULT false,
    helpful_votes INTEGER DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    
    -- Status
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'spam')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template Analytics (for creators)
CREATE TABLE template_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id),
    date DATE NOT NULL,
    
    -- Metrics
    views INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    installations INTEGER DEFAULT 0,
    revenue DECIMAL(10,2) DEFAULT 0.00,
    
    -- Geographic Data
    country VARCHAR(3),
    city VARCHAR(100),
    
    -- Source Tracking
    referrer TEXT,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    
    -- Device Info
    user_agent TEXT,
    device_type VARCHAR(50),
    browser VARCHAR(50),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(template_id, date, country)
);

-- Template Recommendations (for users)
CREATE TABLE template_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    template_id UUID NOT NULL REFERENCES templates(id),
    recommendation_type VARCHAR(50) NOT NULL CHECK (recommendation_type IN ('personalized', 'trending', 'similar', 'featured')),
    reason TEXT,
    score DECIMAL(3,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Template Favorites/Wishlist
CREATE TABLE template_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    template_id UUID NOT NULL REFERENCES templates(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, template_id)
);

-- Template Comments/Discussions
CREATE TABLE template_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id),
    user_id UUID,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    
    -- Comment Content
    content TEXT NOT NULL,
    parent_comment_id UUID REFERENCES template_comments(id),
    
    -- Status
    status VARCHAR(20) DEFAULT 'approved' CHECK (status IN ('pending', 'approved', 'rejected', 'spam')),
    
    -- Metadata
    votes INTEGER DEFAULT 0,
    is_solution BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template Dependencies (for complex templates)
CREATE TABLE template_dependencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES templates(id),
    dependency_template_id UUID NOT NULL REFERENCES templates(id),
    dependency_type VARCHAR(50) NOT NULL CHECK (dependency_type IN ('required', 'optional', 'recommended')),
    version_constraint VARCHAR(50),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(template_id, dependency_template_id)
);

-- Create indexes for performance
CREATE INDEX idx_templates_category_id ON templates(category_id);
CREATE INDEX idx_templates_type ON templates(type);
CREATE INDEX idx_templates_status ON templates(status);
CREATE INDEX idx_templates_is_featured ON templates(is_featured);
CREATE INDEX idx_templates_rating_average ON templates(rating_average DESC);
CREATE INDEX idx_templates_download_count ON templates(download_count DESC);
CREATE INDEX idx_templates_created_at ON templates(created_at DESC);
CREATE INDEX idx_templates_tags ON templates USING GIN(tags);
CREATE INDEX idx_templates_template_data ON templates USING GIN(template_data);

CREATE INDEX idx_template_installations_template_id ON template_installations(template_id);
CREATE INDEX idx_template_installations_user_id ON template_installations(user_id);
CREATE INDEX idx_template_installations_status ON template_installations(status);

CREATE INDEX idx_template_reviews_template_id ON template_reviews(template_id);
CREATE INDEX idx_template_reviews_rating ON template_reviews(rating);
CREATE INDEX idx_template_reviews_created_at ON template_reviews(created_at DESC);

CREATE INDEX idx_template_analytics_template_id ON template_analytics(template_id);
CREATE INDEX idx_template_analytics_date ON template_analytics(date);

CREATE INDEX idx_template_recommendations_user_id ON template_recommendations(user_id);
CREATE INDEX idx_template_recommendations_template_id ON template_recommendations(template_id);

CREATE INDEX idx_template_favorites_user_id ON template_favorites(user_id);

CREATE INDEX idx_template_comments_template_id ON template_comments(template_id);
CREATE INDEX idx_template_comments_parent_id ON template_comments(parent_comment_id);

-- Create full-text search indexes
CREATE INDEX idx_templates_search ON templates USING GIN(
    to_tsvector('english', name || ' ' || COALESCE(description, '') || ' ' || COALESCE(long_description, ''))
);

-- Insert default categories
INSERT INTO template_categories (name, slug, description, icon, color) VALUES
('Applications', 'applications', 'Complete application templates ready for deployment', 'app', '#3B82F6'),
('Workflows', 'workflows', 'Pre-built workflow templates for automation', 'workflow', '#10B981'),
('UI Kits', 'ui-kits', 'User interface component libraries and templates', 'palette', '#F59E0B'),
('Datasets', 'datasets', 'Sample datasets and data templates', 'database', '#8B5CF6'),
('Dashboards', 'dashboards', 'Analytics dashboard templates', 'chart-bar', '#EF4444'),
('APIs', 'apis', 'API templates and integrations', 'api', '#06B6D4'),
('Machine Learning', 'ml', 'ML model templates and examples', 'cpu', '#84CC16'),
('E-commerce', 'ecommerce', 'E-commerce platform templates', 'shopping-cart', '#F97316'),
('Landing Pages', 'landing-pages', 'Marketing and landing page templates', 'globe-alt', '#EC4899'),
('Components', 'components', 'Reusable component templates', 'puzzle-piece', '#6366F1');

-- Insert sample templates
INSERT INTO templates (name, slug, description, category_id, type, tags, preview_images, author_name, tech_stack, is_free, download_count, rating_average, rating_count, status, template_data, requirements) VALUES
('E-commerce Dashboard', 'ecommerce-dashboard', 'Complete e-commerce analytics dashboard with sales metrics, user behavior tracking, and inventory management', (SELECT id FROM template_categories WHERE slug = 'dashboards'), 'dashboard', ARRAY['ecommerce', 'analytics', 'dashboard', 'sales'], ARRAY['/previews/ecommerce-dashboard-1.png', '/previews/ecommerce-dashboard-2.png'], 'DataViz Studio', ARRAY['React', 'TypeScript', 'Chart.js', 'Tailwind CSS'], true, 1247, 4.8, 89, 'approved', '{"components": ["SalesMetrics", "UserAnalytics", "InventoryOverview"], "charts": ["RevenueChart", "UserGrowthChart"], "dataSources": ["sales", "users", "inventory"]}', 'Node.js 18+, npm or yarn'),

('Customer Support Workflow', 'customer-support-workflow', 'Automated customer support workflow with ticket routing, response templates, and escalation rules', (SELECT id FROM template_categories WHERE slug = 'workflows'), 'workflow', ARRAY['support', 'automation', 'tickets', 'workflow'], ARRAY['/previews/support-workflow-1.png'], 'FlowCraft Pro', ARRAY['Node.js', 'Express', 'MongoDB', 'Redis'], true, 892, 4.6, 67, 'approved', '{"workflow": {"start": "ticket_received", "steps": ["categorize", "assign", "respond", "escalate"], "conditions": {"priority": "high", "sentiment": "negative"}}}', 'Docker, Node.js 16+'),

('Modern E-commerce Template', 'modern-ecommerce', 'Full-featured e-commerce application with product catalog, shopping cart, and payment integration', (SELECT id FROM template_categories WHERE slug = 'ecommerce'), 'app', ARRAY['ecommerce', 'shopping', 'payments', 'react'], ARRAY['/previews/modern-ecommerce-1.png', '/previews/modern-ecommerce-2.png'], 'CommerceKit', ARRAY['React', 'Next.js', 'Stripe', 'PostgreSQL'], false, 2156, 4.9, 234, 'approved', '{"features": ["ProductCatalog", "ShoppingCart", "PaymentGateway", "OrderManagement"], "integrations": ["Stripe", "PayPal", "Mailchimp"]}', 'Node.js 18+, PostgreSQL 14+'),

('Data Analysis UI Kit', 'data-analysis-ui-kit', 'Comprehensive UI component library for data analysis applications', (SELECT id FROM template_categories WHERE slug = 'ui-kits'), 'ui_kit', ARRAY['ui', 'components', 'charts', 'tables'], ARRAY['/previews/ui-kit-1.png', '/previews/ui-kit-2.png'], 'UI Masters', ARRAY['Vue.js', 'Vuex', 'D3.js', 'SCSS'], true, 3421, 4.7, 156, 'approved', '{"components": ["DataTable", "ChartContainer", "FilterPanel", "ExportButton"], "themes": ["light", "dark"]}', 'Vue.js 3+, npm 8+'),

('Sales Dataset Template', 'sales-dataset', 'Sample sales dataset with 10,000+ records including customer data, product information, and transaction history', (SELECT id FROM template_categories WHERE slug = 'datasets'), 'dataset', ARRAY['sales', 'ecommerce', 'retail', 'sample-data'], ARRAY['/previews/sales-dataset-1.png'], 'DataHub Pro', ARRAY['CSV', 'JSON', 'Excel'], true, 987, 4.5, 78, 'approved', '{"format": "CSV", "records": 10000, "fields": ["customer_id", "product_id", "amount", "date", "category"], "dataTypes": {"customer_id": "string", "amount": "decimal", "date": "datetime"}}', 'Any data analysis tool'),

('Marketing Landing Page', 'marketing-landing-page', 'High-converting landing page template for marketing campaigns', (SELECT id FROM template_categories WHERE slug = 'landing-pages'), 'app', ARRAY['marketing', 'landing-page', 'conversion', 'responsive'], ARRAY['/previews/marketing-landing-1.png', '/previews/marketing-landing-2.png'], 'MarketPro', ARRAY['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'], true, 1756, 4.6, 123, 'approved', '{"sections": ["Hero", "Features", "Testimonials", "CTA"], "forms": ["Newsletter", "Contact"], "integrations": ["Google Analytics", "Facebook Pixel"]}', 'Basic web hosting'),

('API Integration Template', 'api-integration', 'Pre-built API integration template with rate limiting, caching, and error handling', (SELECT id FROM template_categories WHERE slug = 'apis'), 'api', ARRAY['api', 'integration', 'rest', 'authentication'], ARRAY['/previews/api-integration-1.png'], 'APITools Co', ARRAY['Python', 'FastAPI', 'Redis', 'PostgreSQL'], true, 654, 4.7, 45, 'approved', '{"endpoints": ["/api/v1/users", "/api/v1/products"], "authentication": "JWT", "rateLimiting": true, "caching": true}', 'Python 3.9+, Redis, PostgreSQL'),

('ML Model Deployment', 'ml-model-deployment', 'End-to-end machine learning model deployment template with monitoring and auto-scaling', (SELECT id FROM template_categories WHERE slug = 'ml'), 'model', ARRAY['machine-learning', 'deployment', 'monitoring', 'api'], ARRAY['/previews/ml-deployment-1.png', '/previews/ml-deployment-2.png'], 'MLOps Solutions', ARRAY['Python', 'TensorFlow', 'Docker', 'Kubernetes'], false, 432, 4.8, 56, 'approved', '{"frameworks": ["TensorFlow", "PyTorch"], "deployment": "Kubernetes", "monitoring": "Prometheus", "scaling": "auto"}', 'Docker, Kubernetes cluster'),

('Admin Dashboard Kit', 'admin-dashboard-kit', 'Complete admin dashboard UI kit with authentication, user management, and analytics', (SELECT id FROM template_categories WHERE slug = 'ui-kits'), 'ui_kit', ARRAY['admin', 'dashboard', 'ui-kit', 'authentication'], ARRAY['/previews/admin-kit-1.png', '/previews/admin-kit-2.png'], 'AdminPro', ARRAY['React', 'Ant Design', 'Redux', 'TypeScript'], true, 2134, 4.9, 198, 'approved', '{"components": ["LoginForm", "UserTable", "AnalyticsChart", "SettingsPanel"], "themes": ["light", "dark"], "layouts": ["sidebar", "topbar"]}', 'React 18+, TypeScript 4.9+'),

('Customer Feedback Workflow', 'customer-feedback-workflow', 'Automated workflow for collecting, analyzing, and acting on customer feedback', (SELECT id FROM template_categories WHERE slug = 'workflows'), 'workflow', ARRAY['feedback', 'survey', 'analytics', 'automation'], ARRAY['/previews/feedback-workflow-1.png'], 'FeedbackFlow', ARRAY['React', 'Node.js', 'PostgreSQL', 'SendGrid'], true, 789, 4.5, 67, 'approved', '{"triggers": ["survey_completed", "rating_submitted"], "actions": ["send_email", "update_crm", "generate_report"], "integrations": ["SendGrid", "Salesforce"]}', 'Node.js 16+, PostgreSQL 13+');