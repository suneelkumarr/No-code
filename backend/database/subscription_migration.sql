-- Subscription Management System Migration
-- Comprehensive subscription management with plans, usage tracking, billing cycles, and analytics

-- Create subscription plans table
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    description TEXT,
    price_monthly DECIMAL(10,2) DEFAULT 0,
    price_yearly DECIMAL(10,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    features JSONB,
    limits JSONB,
    is_active BOOLEAN DEFAULT true,
    is_trial_plan BOOLEAN DEFAULT false,
    trial_duration_days INTEGER,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscriptions table
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),
    status VARCHAR(50) NOT NULL DEFAULT 'inactive',
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    canceled_at TIMESTAMP WITH TIME ZONE,
    trial_start TIMESTAMP WITH TIME ZONE,
    trial_end TIMESTAMP WITH TIME ZONE,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT valid_status CHECK (status IN ('inactive', 'trial', 'active', 'past_due', 'canceled', 'unpaid', 'in_grace_period')),
    CONSTRAINT valid_periods CHECK (
        (trial_start IS NULL AND trial_end IS NULL) OR 
        (trial_start IS NOT NULL AND trial_end IS NOT NULL AND trial_start <= trial_end)
    )
);

-- Create subscription usage tracking table
CREATE TABLE subscription_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    metric_name VARCHAR(255) NOT NULL,
    metric_value INTEGER DEFAULT 0,
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    reset_at_period_end BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT valid_period_range CHECK (period_start < period_end)
);

-- Create billing cycles table for detailed billing history
CREATE TABLE billing_cycles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    amount_charged DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) DEFAULT 'pending',
    invoice_url TEXT,
    invoice_id VARCHAR(255),
    paid_at TIMESTAMP WITH TIME ZONE,
    failed_at TIMESTAMP WITH TIME ZONE,
    retry_count INTEGER DEFAULT 0,
    proration_amount DECIMAL(10,2) DEFAULT 0,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT valid_billing_status CHECK (status IN ('pending', 'processing', 'paid', 'failed', 'canceled', 'refunded'))
);

-- Create feature gates table for access control
CREATE TABLE feature_gates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    feature_key VARCHAR(255) NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(subscription_id, feature_key)
);

-- Create subscription events table for analytics and churn prediction
CREATE TABLE subscription_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Create churn prediction data table
CREATE TABLE churn_prediction (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    churn_score DECIMAL(5,4) NOT NULL,
    risk_level VARCHAR(50),
    factors JSONB,
    prediction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create subscription retention campaigns table
CREATE TABLE retention_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    campaign_type VARCHAR(100),
    offer_type VARCHAR(100),
    discount_percentage INTEGER,
    discount_amount DECIMAL(10,2),
    valid_until TIMESTAMP WITH TIME ZONE,
    accepted_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB
);

-- Create indexes for performance
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_plan_id ON subscriptions(plan_id);
CREATE INDEX idx_subscription_usage_subscription_id ON subscription_usage(subscription_id);
CREATE INDEX idx_subscription_usage_user_id ON subscription_usage(user_id);
CREATE INDEX idx_subscription_usage_metric ON subscription_usage(metric_name);
CREATE INDEX idx_subscription_usage_period ON subscription_usage(period_start, period_end);
CREATE INDEX idx_billing_cycles_subscription_id ON billing_cycles(subscription_id);
CREATE INDEX idx_billing_cycles_user_id ON billing_cycles(user_id);
CREATE INDEX idx_billing_cycles_period ON billing_cycles(period_start, period_end);
CREATE INDEX idx_subscription_events_subscription_id ON subscription_events(subscription_id);
CREATE INDEX idx_subscription_events_user_id ON subscription_events(user_id);
CREATE INDEX idx_subscription_events_type ON subscription_events(event_type);
CREATE INDEX idx_subscription_events_occurred_at ON subscription_events(occurred_at);
CREATE INDEX idx_churn_prediction_user_id ON churn_prediction(user_id);
CREATE INDEX idx_churn_prediction_subscription_id ON churn_prediction(subscription_id);
CREATE INDEX idx_churn_prediction_date ON churn_prediction(prediction_date);
CREATE INDEX idx_retention_campaigns_user_id ON retention_campaigns(user_id);
CREATE INDEX idx_retention_campaigns_subscription_id ON retention_campaigns(subscription_id);
CREATE INDEX idx_retention_campaigns_status ON retention_campaigns(status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON subscription_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscription_usage_updated_at BEFORE UPDATE ON subscription_usage FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_billing_cycles_updated_at BEFORE UPDATE ON billing_cycles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_feature_gates_updated_at BEFORE UPDATE ON feature_gates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, limits, trial_duration_days, sort_order) VALUES
(
    'free',
    'Free',
    'Perfect for getting started with basic features',
    0.00,
    0.00,
    '["basic_analytics", "community_support", "basic_export"]',
    '{"projects": 3, "storage_gb": 1, "api_calls_per_month": 1000}',
    14,
    1
),
(
    'pro',
    'Pro',
    'Advanced features for professionals and small teams',
    29.00,
    290.00,
    '["advanced_analytics", "priority_support", "advanced_export", "team_collaboration", "api_access"]',
    '{"projects": 50, "storage_gb": 100, "api_calls_per_month": 100000, "team_members": 10}',
    14,
    2
),
(
    'enterprise',
    'Enterprise',
    'Complete solution for large organizations',
    199.00,
    1990.00,
    '["unlimited_analytics", "dedicated_support", "advanced_export", "unlimited_collaboration", "full_api_access", "custom_integrations", "sso", "compliance_features"]',
    '{"projects": -1, "storage_gb": -1, "api_calls_per_month": -1, "team_members": -1}',
    30,
    3
);

-- Create function to validate plan limits
CREATE OR REPLACE FUNCTION validate_subscription_limits()
RETURNS TRIGGER AS $$
DECLARE
    plan_limits JSONB;
    usage_metrics RECORD;
BEGIN
    -- Get plan limits
    SELECT limits INTO plan_limits
    FROM subscription_plans
    WHERE id = NEW.plan_id;
    
    -- If no limits or unlimited (-1), allow
    IF plan_limits IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Check each metric that has a limit
    FOR usage_metrics IN 
        SELECT metric_name, SUM(metric_value) as current_usage
        FROM subscription_usage
        WHERE user_id = NEW.user_id 
        AND period_end > CURRENT_TIMESTAMP
        GROUP BY metric_name
    LOOP
        -- Check if usage exceeds limit
        IF (plan_limits->>usage_metrics.metric_name)::int != -1 AND
           usage_metrics.current_usage > (plan_limits->>usage_metrics.metric_name)::int THEN
            RAISE EXCEPTION 'Usage limit exceeded for metric: %, current: %, limit: %',
                usage_metrics.metric_name,
                usage_metrics.current_usage,
                plan_limits->>usage_metrics.metric_name;
        END IF;
    END LOOP;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create function to track subscription events
CREATE OR REPLACE FUNCTION track_subscription_event()
RETURNS TRIGGER AS $$
BEGIN
    -- Track subscription status changes
    IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        INSERT INTO subscription_events (subscription_id, user_id, event_type, event_data)
        VALUES (
            NEW.id,
            NEW.user_id,
            'status_changed',
            json_build_object('old_status', OLD.status, 'new_status', NEW.status)
        );
    END IF;
    
    -- Track subscription creation
    IF TG_OP = 'INSERT' THEN
        INSERT INTO subscription_events (subscription_id, user_id, event_type, event_data)
        VALUES (NEW.id, NEW.user_id, 'subscription_created', json_build_object('plan_id', NEW.plan_id));
    END IF;
    
    -- Track subscription cancellation
    IF TG_OP = 'UPDATE' AND OLD.status != NEW.status AND NEW.status = 'canceled' THEN
        INSERT INTO subscription_events (subscription_id, user_id, event_type, event_data)
        VALUES (NEW.id, NEW.user_id, 'subscription_canceled', json_build_object('canceled_at', NEW.canceled_at));
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Create trigger for tracking subscription events
CREATE TRIGGER track_subscription_events
    AFTER INSERT OR UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION track_subscription_event();

-- Create function to calculate churn probability
CREATE OR REPLACE FUNCTION calculate_churn_probability(user_uuid UUID)
RETURNS DECIMAL AS $$
DECLARE
    subscription_days INTEGER;
    usage_ratio DECIMAL;
    support_tickets INTEGER;
    login_frequency DECIMAL;
    churn_score DECIMAL;
BEGIN
    -- Get subscription age
    SELECT EXTRACT(DAYS FROM CURRENT_TIMESTAMP - created_at) INTO subscription_days
    FROM subscriptions 
    WHERE user_id = user_uuid 
    AND status IN ('active', 'trial')
    ORDER BY created_at DESC 
    LIMIT 1;
    
    -- Calculate usage ratio (active projects vs limit)
    SELECT 
        CASE 
            WHEN p.limits->>'projects' = '-1' THEN 1.0
            ELSE LEAST(1.0, u.total_usage::DECIMAL / (p.limits->>'projects')::DECIMAL)
        END INTO usage_ratio
    FROM subscription_plans p
    JOIN subscriptions s ON s.plan_id = p.id
    LEFT JOIN (
        SELECT user_id, SUM(metric_value) as total_usage
        FROM subscription_usage
        WHERE user_id = user_uuid
        AND metric_name = 'projects_created'
        AND period_end > CURRENT_TIMESTAMP
        GROUP BY user_id
    ) u ON u.user_id = s.user_id
    WHERE s.user_id = user_uuid 
    AND s.status IN ('active', 'trial');
    
    -- Get support ticket count (assuming you have a support tickets table)
    SELECT COUNT(*) INTO support_tickets
    FROM subscription_events
    WHERE user_id = user_uuid
    AND event_type = 'support_ticket_created'
    AND occurred_at > CURRENT_TIMESTAMP - INTERVAL '30 days';
    
    -- Calculate login frequency (simplified)
    SELECT COUNT(DISTINCT DATE(occurred_at))::DECIMAL / 30.0 INTO login_frequency
    FROM subscription_events
    WHERE user_id = user_uuid
    AND event_type = 'user_login'
    AND occurred_at > CURRENT_TIMESTAMP - INTERVAL '30 days';
    
    -- Calculate churn score (simplified algorithm)
    churn_score := 
        CASE WHEN subscription_days < 30 THEN 0.1 ELSE 0 END +
        CASE WHEN usage_ratio < 0.3 THEN 0.3 WHEN usage_ratio < 0.6 THEN 0.1 ELSE 0 END +
        CASE WHEN support_tickets > 3 THEN 0.2 WHEN support_tickets > 1 THEN 0.1 ELSE 0 END +
        CASE WHEN login_frequency < 0.3 THEN 0.3 WHEN login_frequency < 0.6 THEN 0.1 ELSE 0 END;
    
    -- Clamp between 0 and 1
    churn_score := LEAST(1.0, GREATEST(0.0, churn_score));
    
    RETURN churn_score;
END;
$$ language 'plpgsql';

-- Create function to update churn predictions
CREATE OR REPLACE FUNCTION update_churn_predictions()
RETURNS VOID AS $$
DECLARE
    user_rec RECORD;
    prediction_rec RECORD;
BEGIN
    FOR user_rec IN 
        SELECT DISTINCT user_id 
        FROM subscriptions 
        WHERE status IN ('active', 'trial')
    LOOP
        DECLARE
            churn_prob DECIMAL;
            risk_level VARCHAR(50);
        BEGIN
            churn_prob := calculate_churn_probability(user_rec.user_id);
            
            -- Determine risk level
            IF churn_prob >= 0.7 THEN
                risk_level := 'high';
            ELSIF churn_prob >= 0.4 THEN
                risk_level := 'medium';
            ELSE
                risk_level := 'low';
            END IF;
            
            -- Insert or update prediction
            INSERT INTO churn_prediction (user_id, subscription_id, churn_score, risk_level, factors)
            SELECT 
                user_rec.user_id,
                s.id,
                churn_prob,
                risk_level,
                json_build_object(
                    'subscription_age_days', EXTRACT(DAYS FROM CURRENT_TIMESTAMP - s.created_at),
                    'factors_considered', ARRAY['subscription_age', 'usage_ratio', 'support_tickets', 'login_frequency']
                )
            FROM subscriptions s
            WHERE s.user_id = user_rec.user_id 
            AND s.status IN ('active', 'trial')
            ON CONFLICT (user_id) 
            DO UPDATE SET
                churn_score = EXCLUDED.churn_score,
                risk_level = EXCLUDED.risk_level,
                factors = EXCLUDED.factors,
                prediction_date = CURRENT_TIMESTAMP;
        END;
    END LOOP;
END;
$$ language 'plpgsql';

-- Grant permissions (adjust based on your auth system)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_app_role;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_app_role;

COMMIT;