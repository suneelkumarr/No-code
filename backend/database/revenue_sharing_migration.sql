-- Revenue Sharing System Database Schema
-- Migration: revenue_sharing_system

-- Users table for platform participants
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'creator', -- 'creator', 'admin', 'platform'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    profile_data JSONB DEFAULT '{}',
    tax_info JSONB DEFAULT '{}'
);

-- Creator profiles with revenue settings
CREATE TABLE IF NOT EXISTS creator_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(255) NOT NULL,
    bio TEXT,
    avatar_url VARCHAR(500),
    default_royalty_rate DECIMAL(5,2) DEFAULT 85.00, -- 85% default
    custom_royalty_tiers JSONB DEFAULT '[]', -- Custom tiered rates
    payout_methods JSONB DEFAULT '[]', -- Multiple payment methods
    tax_country VARCHAR(3), -- ISO country code
    tax_id VARCHAR(100),
    verification_status VARCHAR(20) DEFAULT 'pending', -- pending, verified, rejected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content/models with revenue data
CREATE TABLE IF NOT EXISTS content_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES creator_profiles(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    base_price DECIMAL(10,2) NOT NULL,
    royalty_rate DECIMAL(5,2), -- Override default rate if set
    platform_commission DECIMAL(5,2) DEFAULT 15.00,
    revenue_split_rules JSONB DEFAULT '{}',
    sales_count INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, archived
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transaction records
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    buyer_id UUID REFERENCES users(id),
    content_id UUID REFERENCES content_items(id),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    payment_processor VARCHAR(50), -- stripe, paypal, etc.
    processor_transaction_id VARCHAR(200),
    status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed, refunded
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',
    
    CONSTRAINT positive_amount CHECK (amount > 0)
);

-- Revenue breakdowns for each transaction
CREATE TABLE IF NOT EXISTS revenue_breakdowns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    gross_amount DECIMAL(10,2) NOT NULL,
    platform_commission_amount DECIMAL(10,2) NOT NULL,
    creator_royalty_amount DECIMAL(10,2) NOT NULL,
    processing_fee DECIMAL(10,2) DEFAULT 0.00,
    tax_amount DECIMAL(10,2) DEFAULT 0.00,
    net_payout DECIMAL(10,2) NOT NULL,
    commission_rate DECIMAL(5,2) NOT NULL,
    royalty_rate DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payout records
CREATE TABLE IF NOT EXISTS payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES creator_profiles(id),
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed, cancelled
    payout_method JSONB NOT NULL, -- Payment method configuration
    external_payout_id VARCHAR(200),
    processing_fee DECIMAL(10,2) DEFAULT 0.00,
    tax_withholding DECIMAL(10,2) DEFAULT 0.00,
    net_amount DECIMAL(10,2) NOT NULL,
    scheduled_for TIMESTAMP WITH TIME ZONE,
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- Payout items (individual transaction components)
CREATE TABLE IF NOT EXISTS payout_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payout_id UUID REFERENCES payouts(id) ON DELETE CASCADE,
    revenue_breakdown_id UUID REFERENCES revenue_breakdowns(id),
    amount DECIMAL(10,2) NOT NULL,
    transaction_reference VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Platform commission tiers
CREATE TABLE IF NOT EXISTS commission_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tier_name VARCHAR(100) NOT NULL,
    creator_tier VARCHAR(50), -- bronze, silver, gold, platinum
    commission_rate DECIMAL(5,2) NOT NULL,
    minimum_sales_threshold INTEGER,
    maximum_sales_threshold INTEGER,
    is_active BOOLEAN DEFAULT true,
    effective_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tax reporting records
CREATE TABLE IF NOT EXISTS tax_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES creator_profiles(id),
    report_type VARCHAR(50), -- annual, quarterly, monthly
    tax_year INTEGER,
    tax_quarter INTEGER,
    total_revenue DECIMAL(12,2) NOT NULL,
    total_commission DECIMAL(12,2) NOT NULL,
    total_processing_fees DECIMAL(12,2) NOT NULL,
    net_revenue DECIMAL(12,2) NOT NULL,
    tax_withholding DECIMAL(10,2) DEFAULT 0.00,
    report_data JSONB DEFAULT '{}',
    file_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'draft', -- draft, finalized, filed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disputes and refunds
CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id),
    dispute_type VARCHAR(50), -- refund, chargeback, fraud, quality_issue
    reason TEXT NOT NULL,
    amount DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'open', -- open, investigating, resolved, closed
    opened_by UUID REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),
    resolution TEXT,
    refund_amount DECIMAL(10,2),
    resolution_date TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Revenue analytics cache
CREATE TABLE IF NOT EXISTS revenue_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES creator_profiles(id),
    period_type VARCHAR(20), -- daily, weekly, monthly, yearly
    period_start DATE,
    period_end DATE,
    total_revenue DECIMAL(12,2) DEFAULT 0.00,
    total_transactions INTEGER DEFAULT 0,
    total_commission DECIMAL(10,2) DEFAULT 0.00,
    avg_transaction_value DECIMAL(10,2) DEFAULT 0.00,
    conversion_rate DECIMAL(5,2) DEFAULT 0.00,
    top_content JSONB DEFAULT '[]',
    analytics_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(creator_id, period_type, period_start, period_end)
);

-- Bulk payout batches
CREATE TABLE IF NOT EXISTS payout_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_name VARCHAR(200) NOT NULL,
    total_creators INTEGER NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed
    scheduled_for TIMESTAMP WITH TIME ZONE,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES users(id),
    processing_log JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Revenue forecasts and predictions
CREATE TABLE IF NOT EXISTS revenue_forecasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES creator_profiles(id),
    forecast_type VARCHAR(50), -- monthly, quarterly, yearly
    forecast_period_start DATE,
    forecast_period_end DATE,
    predicted_revenue DECIMAL(12,2) NOT NULL,
    confidence_level DECIMAL(3,2), -- 0.00 to 1.00
    model_version VARCHAR(50),
    factors JSONB DEFAULT '{}', -- External factors considered
    accuracy_score DECIMAL(3,2), -- After the fact
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_creator_profiles_user_id ON creator_profiles(user_id);
CREATE INDEX idx_content_items_creator_id ON content_items(creator_id);
CREATE INDEX idx_transactions_buyer_id ON transactions(buyer_id);
CREATE INDEX idx_transactions_content_id ON transactions(content_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
CREATE INDEX idx_revenue_breakdowns_transaction_id ON revenue_breakdowns(transaction_id);
CREATE INDEX idx_payouts_creator_id ON payouts(creator_id);
CREATE INDEX idx_payouts_status ON payouts(status);
CREATE INDEX idx_payouts_scheduled_for ON payouts(scheduled_for);
CREATE INDEX idx_disputes_transaction_id ON disputes(transaction_id);
CREATE INDEX idx_revenue_analytics_creator_id ON revenue_analytics(creator_id);
CREATE INDEX idx_revenue_forecasts_creator_id ON revenue_forecasts(creator_id);

-- Insert default commission tiers
INSERT INTO commission_tiers (tier_name, creator_tier, commission_rate, minimum_sales_threshold, maximum_sales_threshold) VALUES
('Standard Tier', 'bronze', 15.00, 0, 100),
('Silver Tier', 'silver', 12.00, 101, 500),
('Gold Tier', 'gold', 10.00, 501, 1000),
('Platinum Tier', 'platinum', 8.00, 1001, NULL);

-- Sample data for testing
INSERT INTO users (email, username, role) VALUES
('creator1@example.com', 'creator1', 'creator'),
('creator2@example.com', 'creator2', 'creator'),
('admin@example.com', 'admin', 'admin')
ON CONFLICT (email) DO NOTHING;