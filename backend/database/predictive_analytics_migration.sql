-- Predictive Analytics and ML Models Migration
-- Creates comprehensive schema for ML models, predictions, training data, and analytics

-- ML Models registry
CREATE TABLE IF NOT EXISTS ml_models (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    model_type VARCHAR(100) NOT NULL, -- 'churn_prediction', 'demand_forecasting', 'clv_prediction', etc.
    algorithm VARCHAR(100) NOT NULL, -- 'random_forest', 'neural_network', 'arima', etc.
    version VARCHAR(50) NOT NULL,
    model_config JSONB NOT NULL DEFAULT '{}',
    feature_columns JSONB NOT NULL DEFAULT '[]',
    hyperparams JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT false,
    is_production BOOLEAN DEFAULT false,
    training_data_id INTEGER,
    performance_metrics JSONB DEFAULT '{}',
    model_metadata JSONB DEFAULT '{}',
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Training datasets
CREATE TABLE IF NOT EXISTS training_datasets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    data_source VARCHAR(100) NOT NULL, -- 'api', 'database', 'file', 'stream'
    source_config JSONB NOT NULL DEFAULT '{}',
    schema_info JSONB NOT NULL DEFAULT '{}',
    feature_columns JSONB NOT NULL DEFAULT '[]',
    target_column VARCHAR(255),
    data_size INTEGER,
    record_count INTEGER,
    preprocessing_config JSONB DEFAULT '{}',
    is_labeled BOOLEAN DEFAULT false,
    validation_split DECIMAL(5,4) DEFAULT 0.2,
    test_split DECIMAL(5,4) DEFAULT 0.2,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Model predictions
CREATE TABLE IF NOT EXISTS predictions (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES ml_models(id),
    prediction_type VARCHAR(100) NOT NULL, -- 'churn', 'demand', 'clv', 'fraud', etc.
    entity_id VARCHAR(255), -- customer_id, product_id, etc.
    entity_type VARCHAR(100), -- 'customer', 'product', 'transaction'
    predicted_value JSONB NOT NULL,
    confidence_score DECIMAL(5,4),
    prediction_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP WITH TIME ZONE,
    feature_data JSONB DEFAULT '{}',
    actual_value JSONB, -- For later validation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Churn prediction specific
CREATE TABLE IF NOT EXISTS churn_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    customer_id VARCHAR(255) NOT NULL,
    churn_probability DECIMAL(5,4) NOT NULL,
    predicted_churn_date DATE,
    risk_level VARCHAR(20) NOT NULL, -- 'high', 'medium', 'low'
    risk_factors JSONB DEFAULT '[]',
    recommended_actions JSONB DEFAULT '[]',
    survival_probabilities JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Demand forecasting specific
CREATE TABLE IF NOT EXISTS demand_forecasts (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    product_id VARCHAR(255),
    region_id VARCHAR(255),
    forecast_date DATE NOT NULL,
    predicted_demand INTEGER NOT NULL,
    confidence_interval_lower INTEGER,
    confidence_interval_upper INTEGER,
    seasonal_components JSONB DEFAULT '{}',
    trend_components JSONB DEFAULT '{}',
    forecast_horizon INTEGER DEFAULT 30,
    model_used VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Customer Lifetime Value predictions
CREATE TABLE IF NOT EXISTS clv_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    customer_id VARCHAR(255) NOT NULL,
    predicted_clv DECIMAL(12,2) NOT NULL,
    predicted_purchase_value DECIMAL(12,2),
    predicted_purchase_frequency DECIMAL(8,2),
    predicted_lifetime_months INTEGER,
    confidence_level VARCHAR(20), -- 'high', 'medium', 'low'
    behavioral_segments JSONB DEFAULT '[]',
    value_drivers JSONB DEFAULT '{}',
    retention_probability DECIMAL(5,4),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Fraud detection specific
CREATE TABLE IF NOT EXISTS fraud_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    transaction_id VARCHAR(255) NOT NULL,
    customer_id VARCHAR(255),
    fraud_probability DECIMAL(5,4) NOT NULL,
    risk_score INTEGER NOT NULL,
    anomaly_features JSONB DEFAULT '[]',
    fraud_indicators JSONB DEFAULT '[]',
    detection_rules_triggered JSONB DEFAULT '[]',
    action_recommended VARCHAR(50), -- 'block', 'review', 'allow'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Recommendation engine
CREATE TABLE IF NOT EXISTS recommendations (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    user_id VARCHAR(255) NOT NULL,
    item_id VARCHAR(255),
    recommendation_type VARCHAR(100) NOT NULL, -- 'product', 'content', 'service'
    recommendation_score DECIMAL(5,4) NOT NULL,
    recommendation_reason TEXT,
    content_based_score DECIMAL(5,4),
    collaborative_score DECIMAL(5,4),
    hybrid_score DECIMAL(5,4),
    item_metadata JSONB DEFAULT '{}',
    user_context JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictive maintenance
CREATE TABLE IF NOT EXISTS maintenance_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    equipment_id VARCHAR(255) NOT NULL,
    failure_probability DECIMAL(5,4) NOT NULL,
    predicted_failure_date DATE,
    remaining_useful_life_days INTEGER,
    maintenance_priority VARCHAR(20), -- 'critical', 'high', 'medium', 'low'
    recommended_maintenance JSONB DEFAULT '{}',
    failure_risk_factors JSONB DEFAULT '[]',
    sensor_data_summary JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pricing optimization
CREATE TABLE IF NOT EXISTS pricing_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    product_id VARCHAR(255) NOT NULL,
    customer_segment VARCHAR(255),
    optimal_price DECIMAL(10,2) NOT NULL,
    price_elasticity DECIMAL(8,4),
    demand_at_optimal_price DECIMAL(10,2),
    revenue_optimization_score DECIMAL(5,4),
    competitive_analysis JSONB DEFAULT '{}',
    sensitivity_analysis JSONB DEFAULT '{}',
    market_conditions JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Risk scoring
CREATE TABLE IF NOT EXISTS risk_scores (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    entity_id VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL, -- 'customer', 'business', 'transaction'
    risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
    risk_level VARCHAR(20) NOT NULL, -- 'low', 'medium', 'high', 'critical'
    credit_score INTEGER,
    business_risk_score INTEGER,
    risk_factors JSONB DEFAULT '[]',
    mitigation_strategies JSONB DEFAULT '[]',
    risk_assessment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Model performance monitoring
CREATE TABLE IF NOT EXISTS model_performance (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES ml_models(id),
    evaluation_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    accuracy DECIMAL(5,4),
    precision DECIMAL(5,4),
    recall DECIMAL(5,4),
    f1_score DECIMAL(5,4),
    auc_roc DECIMAL(5,4),
    mean_absolute_error DECIMAL(10,4),
    root_mean_square_error DECIMAL(10,4),
    r_squared DECIMAL(5,4),
    confusion_matrix JSONB,
    feature_importance JSONB,
    validation_metrics JSONB DEFAULT '{}',
    production_metrics JSONB DEFAULT '{}',
    drift_metrics JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Model retraining schedules
CREATE TABLE IF NOT EXISTS model_retraining_schedules (
    id SERIAL PRIMARY KEY,
    model_id INTEGER REFERENCES ml_models(id),
    schedule_name VARCHAR(255) NOT NULL,
    retrain_frequency VARCHAR(50) NOT NULL, -- 'daily', 'weekly', 'monthly'
    trigger_conditions JSONB DEFAULT '{}',
    performance_threshold DECIMAL(5,4),
    data_volume_threshold INTEGER,
    is_active BOOLEAN DEFAULT true,
    last_retrained_at TIMESTAMP WITH TIME ZONE,
    next_retrain_at TIMESTAMP WITH TIME ZONE,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Prediction feedback and validation
CREATE TABLE IF NOT EXISTS prediction_feedback (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    actual_outcome JSONB,
    feedback_score INTEGER CHECK (feedback_score >= 1 AND feedback_score <= 5),
    feedback_text TEXT,
    reviewed_by INTEGER REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Time series data for forecasting
CREATE TABLE IF NOT EXISTS time_series_data (
    id SERIAL PRIMARY KEY,
    entity_id VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL, -- 'product', 'region', 'customer_segment'
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    value DECIMAL(15,4) NOT NULL,
    value_type VARCHAR(100), -- 'demand', 'sales', 'traffic', 'revenue'
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Anomaly detection results
CREATE TABLE IF NOT EXISTS anomaly_detections (
    id SERIAL PRIMARY KEY,
    prediction_id INTEGER REFERENCES predictions(id),
    entity_id VARCHAR(255),
    entity_type VARCHAR(100),
    anomaly_score DECIMAL(5,4) NOT NULL,
    anomaly_type VARCHAR(100), -- 'statistical', 'behavioral', 'pattern'
    detected_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    anomaly_features JSONB DEFAULT '[]',
    severity VARCHAR(20), -- 'low', 'medium', 'high', 'critical'
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'investigated', 'resolved'
    investigation_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Model features store
CREATE TABLE IF NOT EXISTS feature_store (
    id SERIAL PRIMARY KEY,
    entity_id VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    feature_name VARCHAR(255) NOT NULL,
    feature_value JSONB NOT NULL,
    feature_type VARCHAR(50), -- 'numerical', 'categorical', 'temporal', 'text'
    calculation_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_to TIMESTAMP WITH TIME ZONE,
    feature_source VARCHAR(100),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_ml_models_type ON ml_models(model_type);
CREATE INDEX IF NOT EXISTS idx_ml_models_active ON ml_models(is_active);
CREATE INDEX IF NOT EXISTS idx_ml_models_production ON ml_models(is_production);
CREATE INDEX IF NOT EXISTS idx_predictions_model_id ON predictions(model_id);
CREATE INDEX IF NOT EXISTS idx_predictions_type ON predictions(prediction_type);
CREATE INDEX IF NOT EXISTS idx_predictions_entity ON predictions(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_predictions_timestamp ON predictions(prediction_timestamp);
CREATE INDEX IF NOT EXISTS idx_churn_predictions_customer ON churn_predictions(customer_id);
CREATE INDEX IF NOT EXISTS idx_churn_predictions_risk ON churn_predictions(risk_level);
CREATE INDEX IF NOT EXISTS idx_demand_forecasts_product ON demand_forecasts(product_id);
CREATE INDEX IF NOT EXISTS idx_demand_forecasts_date ON demand_forecasts(forecast_date);
CREATE INDEX IF NOT EXISTS idx_clv_predictions_customer ON clv_predictions(customer_id);
CREATE INDEX IF NOT EXISTS idx_fraud_predictions_transaction ON fraud_predictions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_fraud_predictions_risk ON fraud_predictions(risk_score);
CREATE INDEX IF NOT EXISTS idx_recommendations_user ON recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_score ON recommendations(recommendation_score);
CREATE INDEX IF NOT EXISTS idx_maintenance_predictions_equipment ON maintenance_predictions(equipment_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_predictions_failure ON maintenance_predictions(predicted_failure_date);
CREATE INDEX IF NOT EXISTS idx_pricing_predictions_product ON pricing_predictions(product_id);
CREATE INDEX IF NOT EXISTS idx_risk_scores_entity ON risk_scores(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_risk_scores_level ON risk_scores(risk_level);
CREATE INDEX IF NOT EXISTS idx_model_performance_model ON model_performance(model_id);
CREATE INDEX IF NOT EXISTS idx_model_performance_date ON model_performance(evaluation_date);
CREATE INDEX IF NOT EXISTS idx_time_series_entity ON time_series_data(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_time_series_timestamp ON time_series_data(timestamp);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_entity ON anomaly_detections(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_anomaly_detections_score ON anomaly_detections(anomaly_score);
CREATE INDEX IF NOT EXISTS idx_feature_store_entity ON feature_store(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_feature_store_feature ON feature_store(feature_name);

-- Create functions for updating timestamps
CREATE TRIGGER update_ml_models_updated_at BEFORE UPDATE ON ml_models FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_training_datasets_updated_at BEFORE UPDATE ON training_datasets FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Create view for active models with latest performance
CREATE OR REPLACE VIEW active_ml_models AS
SELECT 
    m.*,
    mp.accuracy,
    mp.precision,
    mp.recall,
    mp.f1_score,
    mp.evaluation_date as latest_evaluation
FROM ml_models m
LEFT JOIN model_performance mp ON m.id = mp.model_id
WHERE m.is_active = true
AND (mp.evaluation_date IS NULL OR mp.evaluation_date = (
    SELECT MAX(evaluation_date) 
    FROM model_performance mp2 
    WHERE mp2.model_id = m.id
));

-- Create function to calculate prediction accuracy
CREATE OR REPLACE FUNCTION calculate_prediction_accuracy(prediction_id_param INTEGER)
RETURNS DECIMAL AS $$
DECLARE
    accuracy_score DECIMAL := 0;
    prediction_type_val VARCHAR;
    actual_val JSONB;
    predicted_val JSONB;
BEGIN
    -- Get prediction details
    SELECT prediction_type, predicted_value, actual_value 
    INTO prediction_type_val, predicted_val, actual_val
    FROM predictions 
    WHERE id = prediction_id_param;
    
    -- If no actual value available, return NULL
    IF actual_val IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Calculate accuracy based on prediction type (simplified logic)
    CASE prediction_type_val
        WHEN 'churn' THEN
            -- For churn prediction, check if predicted and actual match
            accuracy_score := CASE 
                WHEN (predicted_val->>'churn_probability')::DECIMAL > 0.5 
                     AND (actual_val->>'churned')::BOOLEAN = true THEN 1.0
                WHEN (predicted_val->>'churn_probability')::DECIMAL <= 0.5 
                     AND (actual_val->>'churned')::BOOLEAN = false THEN 1.0
                ELSE 0.0
            END;
        WHEN 'demand_forecast' THEN
            -- For demand forecasting, calculate percentage error
            accuracy_score := 1.0 - ABS(
                (predicted_val->>'demand')::DECIMAL - (actual_val->>'actual_demand')::DECIMAL
            ) / GREATEST((actual_val->>'actual_demand')::DECIMAL, 1);
        ELSE
            -- Default accuracy calculation
            accuracy_score := 1.0;
    END CASE;
    
    -- Ensure accuracy is between 0 and 1
    RETURN GREATEST(0.0, LEAST(1.0, accuracy_score));
END;
$$ LANGUAGE plpgsql;

-- Create function to get model drift metrics
CREATE OR REPLACE FUNCTION calculate_model_drift(model_id_param INTEGER)
RETURNS JSONB AS $$
DECLARE
    drift_result JSONB := '{}';
    current_metrics JSONB;
    baseline_metrics JSONB;
    feature_drift JSONB := '[]'::JSONB;
BEGIN
    -- Get current performance metrics
    SELECT performance_metrics INTO current_metrics
    FROM ml_models 
    WHERE id = model_id_param;
    
    -- Get baseline metrics (from first evaluation)
    SELECT performance_metrics INTO baseline_metrics
    FROM model_performance 
    WHERE model_id = model_id_param
    ORDER BY evaluation_date ASC 
    LIMIT 1;
    
    -- Calculate drift metrics
    drift_result := jsonb_build_object(
        'accuracy_drift', COALESCE(
            (current_metrics->>'accuracy')::DECIMAL - (baseline_metrics->>'accuracy')::DECIMAL, 
            0
        ),
        'precision_drift', COALESCE(
            (current_metrics->>'precision')::DECIMAL - (baseline_metrics->>'precision')::DECIMAL, 
            0
        ),
        'recall_drift', COALESCE(
            (current_metrics->>'recall')::DECIMAL - (baseline_metrics->>'recall')::DECIMAL, 
            0
        ),
        'calculated_at', CURRENT_TIMESTAMP
    );
    
    RETURN drift_result;
END;
$$ LANGUAGE plpgsql;

-- Insert sample ML models
INSERT INTO ml_models (name, model_type, algorithm, version, model_config, feature_columns, hyperparams, performance_metrics) VALUES
('Customer Churn Predictor v1.0', 'churn_prediction', 'random_forest', '1.0', '{
    "objective": "predict_customer_churn",
    "evaluation_metric": "f1_score",
    "cross_validation": 5
}', '["tenure", "monthly_charges", "total_charges", "contract_type", "payment_method", "tech_support", "streaming_services"]', '{
    "n_estimators": 100,
    "max_depth": 10,
    "min_samples_split": 5,
    "min_samples_leaf": 2
}', '{
    "accuracy": 0.842,
    "precision": 0.823,
    "recall": 0.789,
    "f1_score": 0.806,
    "auc_roc": 0.912
}'),
('Demand Forecasting Model v2.1', 'demand_forecasting', 'arima', '2.1', '{
    "forecast_horizon": 30,
    "seasonal_periods": 365,
    "include_exogenous": true
}', '["historical_demand", "price", "promotions", "seasonality", "trend"]', '{
    "p": 2,
    "d": 1,
    "q": 2,
    "seasonal_order": [1,1,1,52]
}', '{
    "mape": 0.128,
    "rmse": 45.2,
    "mae": 32.1,
    "r_squared": 0.876
}'),
('Customer Lifetime Value v1.5', 'clv_prediction', 'neural_network', '1.5', '{
    "hidden_layers": [64, 32, 16],
    "dropout_rate": 0.3,
    "early_stopping": true
}', '["purchase_frequency", "avg_order_value", "customer_tenure", "product_categories", "discount_usage", "support_tickets"]', '{
    "learning_rate": 0.001,
    "batch_size": 32,
    "epochs": 100,
    "optimizer": "adam"
}', '{
    "mae": 156.45,
    "rmse": 234.78,
    "r_squared": 0.823,
    "mape": 0.156
}'),
('Fraud Detection Engine v3.0', 'fraud_detection', 'isolation_forest', '3.0', '{
    "contamination": 0.1,
    "n_estimators": 200,
    "random_state": 42
}', '["transaction_amount", "merchant_category", "time_of_day", "geographic_location", "historical_patterns", "device_fingerprint"]', '{
    "contamination": 0.1,
    "max_samples": "auto",
    "max_features": 1.0
}', '{
    "precision": 0.923,
    "recall": 0.845,
    "f1_score": 0.882,
    "auc_roc": 0.956
}'),
('Product Recommendation v2.3', 'recommendation_engine', 'hybrid', '2.3', '{
    "collaborative_weight": 0.6,
    "content_weight": 0.4,
    "diversity_factor": 0.2
}', '["user_preferences", "product_features", "purchase_history", "browsing_behavior", "ratings"]', '{
    "neighbors": 20,
    "min_interactions": 5,
    "similarity_threshold": 0.7
}', '{
    "precision": 0.187,
    "recall": 0.134,
    "f1_score": 0.158,
    "coverage": 0.823
}');

-- Insert sample training datasets
INSERT INTO training_datasets (name, description, data_source, source_config, schema_info, feature_columns, target_column, record_count) VALUES
('Customer Churn Training Data', 'Historical customer data with churn labels', 'database', '{
    "table": "customer_churn_data",
    "query": "SELECT * FROM customer_churn_data WHERE churn_date IS NOT NULL"
}', '{
    "columns": ["customer_id", "tenure", "monthly_charges", "total_charges", "contract_type", "churned"],
    "data_types": ["varchar", "int", "decimal", "decimal", "varchar", "boolean"]
}', '["tenure", "monthly_charges", "total_charges", "contract_type", "payment_method", "tech_support", "streaming_services"]', 'churned', 45267),
('Sales Demand Data', 'Historical sales data for demand forecasting', 'api', '{
    "endpoint": "/api/v1/sales/demand",
    "date_range": "2020-01-01:2024-10-31"
}', '{
    "columns": ["product_id", "date", "demand", "price", "promotions"],
    "data_types": ["varchar", "date", "int", "decimal", "json"]
}', '["historical_demand", "price", "promotions", "seasonality", "trend"]', 'demand', 875432),
('CLV Training Dataset', 'Customer transaction history for lifetime value modeling', 'database', '{
    "table": "customer_transactions",
    "query": "SELECT customer_id, SUM(amount) as total_value, COUNT(*) as frequency FROM customer_transactions GROUP BY customer_id"
}', '{
    "columns": ["customer_id", "total_value", "frequency", "days_since_first_purchase", "product_categories"],
    "data_types": ["varchar", "decimal", "int", "int", "json"]
}', '["purchase_frequency", "avg_order_value", "customer_tenure", "product_categories", "discount_usage", "support_tickets"]', 'total_value', 128456);

-- Create initial feature store with sample data
INSERT INTO feature_store (entity_id, entity_type, feature_name, feature_value, feature_type) VALUES
('cust_001', 'customer', 'tenure_months', '24', 'numerical'),
('cust_001', 'customer', 'monthly_charges', '89.99', 'numerical'),
('cust_001', 'customer', 'contract_type', 'monthly', 'categorical'),
('prod_001', 'product', 'category', 'electronics', 'categorical'),
('prod_001', 'product', 'base_price', '299.99', 'numerical'),
('txn_001', 'transaction', 'amount', '150.00', 'numerical'),
('txn_001', 'transaction', 'merchant_category', 'retail', 'categorical');