-- Model Monitoring and Analytics Database Tables
-- PostgreSQL migration for model monitoring functionality

-- Model performance metrics table
CREATE TABLE model_performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    accuracy DECIMAL(5, 4),
    precision_score DECIMAL(5, 4),
    recall_score DECIMAL(5, 4),
    f1_score DECIMAL(5, 4),
    auc DECIMAL(5, 4),
    loss DECIMAL(10, 6),
    custom_metrics JSONB DEFAULT '{}'::jsonb,
    prediction_count INTEGER DEFAULT 0,
    measurement_window INTEGER DEFAULT 60, -- minutes
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Data drift metrics table
CREATE TABLE data_drift_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    p_value DECIMAL(10, 8),
    is_drift BOOLEAN DEFAULT false,
    drift_score DECIMAL(5, 4),
    feature_importance JSONB DEFAULT '{}'::jsonb,
    distribution_changes JSONB DEFAULT '{}'::jsonb,
    sample_size INTEGER,
    baseline_size INTEGER,
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Model alerts table
CREATE TABLE model_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    message TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Model training data table
CREATE TABLE model_training_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    data_points INTEGER,
    features TEXT[],
    labels TEXT[],
    train_accuracy DECIMAL(5, 4),
    validation_accuracy DECIMAL(5, 4),
    test_accuracy DECIMAL(5, 4),
    training_duration_ms INTEGER,
    hyperparameters JSONB DEFAULT '{}'::jsonb,
    performance_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Model explainability metrics table
CREATE TABLE model_explainability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    feature_importance JSONB NOT NULL,
    model_bias JSONB DEFAULT '{}'::jsonb,
    transparency_score DECIMAL(3, 2),
    fairness_metrics JSONB DEFAULT '{}'::jsonb,
    interpretation JSONB DEFAULT '{}'::jsonb,
    prediction_input JSONB,
    prediction_output JSONB,
    analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cost monitoring table
CREATE TABLE cost_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    total_cost DECIMAL(10, 6),
    cost_per_request DECIMAL(10, 6),
    cost_per_token DECIMAL(10, 8),
    budget_utilization DECIMAL(5, 2),
    optimization_suggestions JSONB DEFAULT '[]'::jsonb,
    time_period VARCHAR(20) NOT NULL, -- daily, weekly, monthly
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User interaction analytics table (extended)
CREATE TABLE user_interaction_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    component_id UUID REFERENCES components(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) NOT NULL,
    interaction_details JSONB DEFAULT '{}'::jsonb,
    session_id VARCHAR(255),
    response_time_ms INTEGER,
    success BOOLEAN DEFAULT true,
    user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5),
    user_feedback TEXT,
    device_info JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Model retraining triggers table
CREATE TABLE retraining_triggers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES ai_models(id) ON DELETE CASCADE,
    trigger_reason VARCHAR(255) NOT NULL,
    trigger_data JSONB DEFAULT '{}'::jsonb,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    result JSONB DEFAULT '{}'::jsonb
);

-- Create indexes for performance
CREATE INDEX idx_model_performance_metrics_model_id ON model_performance_metrics(model_id);
CREATE INDEX idx_model_performance_metrics_recorded_at ON model_performance_metrics(recorded_at DESC);

CREATE INDEX idx_data_drift_metrics_model_id ON data_drift_metrics(model_id);
CREATE INDEX idx_data_drift_metrics_detected_at ON data_drift_metrics(detected_at DESC);
CREATE INDEX idx_data_drift_metrics_is_drift ON data_drift_metrics(is_drift) WHERE is_drift = true;

CREATE INDEX idx_model_alerts_model_id ON model_alerts(model_id);
CREATE INDEX idx_model_alerts_resolved ON model_alerts(resolved);
CREATE INDEX idx_model_alerts_severity ON model_alerts(severity);
CREATE INDEX idx_model_alerts_created_at ON model_alerts(created_at DESC);

CREATE INDEX idx_model_training_data_model_id ON model_training_data(model_id);
CREATE INDEX idx_model_training_data_created_at ON model_training_data(created_at DESC);

CREATE INDEX idx_model_explainability_model_id ON model_explainability(model_id);
CREATE INDEX idx_model_explainability_analyzed_at ON model_explainability(analyzed_at DESC);

CREATE INDEX idx_cost_monitoring_team_id ON cost_monitoring(team_id);
CREATE INDEX idx_cost_monitoring_model_id ON cost_monitoring(model_id);
CREATE INDEX idx_cost_monitoring_period ON cost_monitoring(time_period, period_start);

CREATE INDEX idx_user_interaction_analytics_team_id ON user_interaction_analytics(team_id);
CREATE INDEX idx_user_interaction_analytics_user_id ON user_interaction_analytics(user_id);
CREATE INDEX idx_user_interaction_analytics_component_id ON user_interaction_analytics(component_id);
CREATE INDEX idx_user_interaction_analytics_created_at ON user_interaction_analytics(created_at DESC);

CREATE INDEX idx_retraining_triggers_model_id ON retraining_triggers(model_id);
CREATE INDEX idx_retraining_triggers_processed ON retraining_triggers(processed);
CREATE INDEX idx_retraining_triggers_priority ON retraining_triggers(priority);
CREATE INDEX idx_retraining_triggers_triggered_at ON retraining_triggers(triggered_at DESC);

-- Add foreign key constraints for audit trail
ALTER TABLE model_alerts ADD CONSTRAINT fk_model_alerts_resolved_by 
    FOREIGN KEY (resolved_by) REFERENCES users(id);

-- Create updated_at triggers
CREATE TRIGGER update_model_performance_metrics_updated_at 
    BEFORE UPDATE ON model_performance_metrics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_drift_metrics_updated_at 
    BEFORE UPDATE ON data_drift_metrics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_alerts_updated_at 
    BEFORE UPDATE ON model_alerts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_training_data_updated_at 
    BEFORE UPDATE ON model_training_data 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_explainability_updated_at 
    BEFORE UPDATE ON model_explainability 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_monitoring_updated_at 
    BEFORE UPDATE ON cost_monitoring 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_interaction_analytics_updated_at 
    BEFORE UPDATE ON user_interaction_analytics 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_retraining_triggers_updated_at 
    BEFORE UPDATE ON retraining_triggers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for demonstration
INSERT INTO model_performance_metrics (model_id, accuracy, precision_score, recall_score, f1_score, prediction_count) 
SELECT 
    id,
    ROUND((0.8 + random() * 0.2)::numeric, 4),
    ROUND((0.75 + random() * 0.25)::numeric, 4),
    ROUND((0.7 + random() * 0.3)::numeric, 4),
    ROUND((0.72 + random() * 0.28)::numeric, 4),
    FLOOR(100 + random() * 900)
FROM ai_models 
LIMIT 3;

INSERT INTO data_drift_metrics (model_id, p_value, is_drift, drift_score, sample_size, baseline_size)
SELECT 
    id,
    ROUND(random()::numeric, 8),
    random() > 0.7,
    ROUND((random() * 0.3)::numeric, 4),
    FLOOR(100 + random() * 500),
    FLOOR(100 + random() * 500)
FROM ai_models 
LIMIT 3;

INSERT INTO cost_monitoring (team_id, model_id, total_cost, cost_per_request, time_period, period_start, period_end)
SELECT 
    (SELECT id FROM teams LIMIT 1),
    id,
    ROUND((10 + random() * 90)::numeric, 6),
    ROUND((0.01 + random() * 0.09)::numeric, 6),
    'daily',
    NOW() - INTERVAL '1 day',
    NOW()
FROM ai_models 
LIMIT 3;

COMMIT;