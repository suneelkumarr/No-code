-- Model Versioning System Database Schema
-- PostgreSQL migration for model versioning and rollback system

-- Create model registry table
CREATE TABLE model_registry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    model_type VARCHAR(100) NOT NULL, -- classification, regression, nlp, cv, etc.
    framework VARCHAR(100) NOT NULL, -- tensorflow, pytorch, sklearn, etc.
    current_version_id UUID,
    status VARCHAR(50) DEFAULT 'active', -- active, deprecated, archived
    tags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, name)
);

-- Create model versions table
CREATE TABLE model_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id UUID REFERENCES model_registry(id) ON DELETE CASCADE,
    version_number VARCHAR(100) NOT NULL, -- semver or custom versioning
    version_alias VARCHAR(255), -- stable, latest, beta, etc.
    description TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_production_ready BOOLEAN DEFAULT false,
    status VARCHAR(50) DEFAULT 'draft', -- draft, staging, production, deprecated
    artifact_uri TEXT NOT NULL, -- S3/GCS/local path to model files
    artifact_size_bytes BIGINT,
    artifact_checksum VARCHAR(255),
    training_config JSONB DEFAULT '{}'::jsonb,
    hyperparams JSONB DEFAULT '{}'::jsonb,
    environment_config JSONB DEFAULT '{}'::jsonb,
    input_schema JSONB DEFAULT '{}'::jsonb,
    output_schema JSONB DEFAULT '{}'::jsonb,
    metrics JSONB DEFAULT '{}'::jsonb, -- performance metrics
    resource_usage JSONB DEFAULT '{}'::jsonb, -- memory, cpu, gpu usage
    bias_metrics JSONB DEFAULT '{}'::jsonb, -- fairness metrics
    validation_results JSONB DEFAULT '{}'::jsonb,
    model_signature JSONB DEFAULT '{}'::jsonb, -- input/output signatures
    parent_version_id UUID REFERENCES model_versions(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(model_id, version_number)
);

-- Create model validation runs table
CREATE TABLE model_validation_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    validation_type VARCHAR(100) NOT NULL, -- performance, bias, robustness, security
    status VARCHAR(50) DEFAULT 'pending', -- pending, running, passed, failed
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_ms INTEGER,
    test_dataset_uri TEXT,
    test_dataset_size INTEGER,
    results JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create model lineage table for tracking dependencies
CREATE TABLE model_lineage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    target_model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    relationship_type VARCHAR(100) NOT NULL, -- trained_from, fine_tuned_from, ensemble_of
    relationship_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(source_model_version_id, target_model_version_id)
);

-- Create model deployments table
CREATE TABLE model_deployments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    environment VARCHAR(100) NOT NULL, -- staging, production, canary
    deployment_strategy VARCHAR(100) DEFAULT 'blue_green', -- blue_green, rolling, canary
    status VARCHAR(50) DEFAULT 'pending', -- pending, deploying, deployed, failed, rollback
    endpoint_url TEXT,
    traffic_split_percentage INTEGER DEFAULT 100, -- for canary deployments
    scaling_config JSONB DEFAULT '{}'::jsonb,
    health_check_config JSONB DEFAULT '{}'::jsonb,
    monitoring_config JSONB DEFAULT '{}'::jsonb,
    deployed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    deployed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    rollback_from_deployment_id UUID REFERENCES model_deployments(id),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create model monitoring table
CREATE TABLE model_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_deployment_id UUID REFERENCES model_deployments(id) ON DELETE CASCADE,
    monitoring_type VARCHAR(100) NOT NULL, -- performance_drift, data_drift, concept_drift
    metric_name VARCHAR(255) NOT NULL,
    current_value DECIMAL(15, 8),
    baseline_value DECIMAL(15, 8),
    threshold_value DECIMAL(15, 8),
    status VARCHAR(50) DEFAULT 'normal', -- normal, warning, critical
    alert_triggered BOOLEAN DEFAULT false,
    measured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create model comparisons table
CREATE TABLE model_comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    model_version_ids JSONB NOT NULL, -- array of model version IDs
    comparison_metrics JSONB DEFAULT '{}'::jsonb,
    comparison_results JSONB DEFAULT '{}'::jsonb,
    recommendation TEXT,
    status VARCHAR(50) DEFAULT 'draft', -- draft, completed, rejected
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model audit trail table
CREATE TABLE model_audit_trail (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- created, updated, deployed, rolled_back, validated
    resource_type VARCHAR(100) NOT NULL, -- model, model_version, deployment
    resource_id UUID NOT NULL,
    resource_name VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create model artifacts table for tracking files
CREATE TABLE model_artifacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    artifact_type VARCHAR(100) NOT NULL, -- model_binary, config, metadata, documentation
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size_bytes BIGINT,
    file_checksum VARCHAR(255),
    mime_type VARCHAR(100),
    storage_provider VARCHAR(100) DEFAULT 'local', -- s3, gcs, local
    storage_region VARCHAR(100),
    is_required BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create performance benchmarks table
CREATE TABLE model_benchmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    benchmark_name VARCHAR(255) NOT NULL,
    benchmark_type VARCHAR(100) NOT NULL, -- accuracy, latency, throughput, memory_usage
    metric_name VARCHAR(255) NOT NULL,
    metric_value DECIMAL(15, 8),
    metric_unit VARCHAR(50),
    dataset_info JSONB DEFAULT '{}'::jsonb,
    hardware_config JSONB DEFAULT '{}'::jsonb,
    benchmark_config JSONB DEFAULT '{}'::jsonb,
    measured_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create model documentation table
CREATE TABLE model_documentation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_version_id UUID REFERENCES model_versions(id) ON DELETE CASCADE,
    documentation_type VARCHAR(100) NOT NULL, -- api_docs, user_guide, technical_spec, model_card
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    file_path TEXT,
    file_format VARCHAR(50) DEFAULT 'markdown', -- markdown, html, pdf
    language VARCHAR(10) DEFAULT 'en',
    version VARCHAR(100),
    is_auto_generated BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX idx_model_registry_team_id ON model_registry(team_id);
CREATE INDEX idx_model_versions_model_id ON model_versions(model_id);
CREATE INDEX idx_model_versions_status ON model_versions(status);
CREATE INDEX idx_model_validation_runs_model_version_id ON model_validation_runs(model_version_id);
CREATE INDEX idx_model_validation_runs_status ON model_validation_runs(status);
CREATE INDEX idx_model_lineage_source ON model_lineage(source_model_version_id);
CREATE INDEX idx_model_lineage_target ON model_lineage(target_model_version_id);
CREATE INDEX idx_model_deployments_model_version_id ON model_deployments(model_version_id);
CREATE INDEX idx_model_deployments_environment ON model_deployments(environment);
CREATE INDEX idx_model_monitoring_deployment_id ON model_monitoring(model_deployment_id);
CREATE INDEX idx_model_monitoring_metric_name ON model_monitoring(metric_name);
CREATE INDEX idx_model_comparisons_team_id ON model_comparisons(team_id);
CREATE INDEX idx_model_audit_trail_team_id ON model_audit_trail(team_id);
CREATE INDEX idx_model_audit_trail_resource ON model_audit_trail(resource_type, resource_id);
CREATE INDEX idx_model_artifacts_model_version_id ON model_artifacts(model_version_id);
CREATE INDEX idx_model_benchmarks_model_version_id ON model_benchmarks(model_version_id);
CREATE INDEX idx_model_documentation_model_version_id ON model_documentation(model_version_id);

-- Add triggers for updated_at
CREATE TRIGGER update_model_registry_updated_at BEFORE UPDATE ON model_registry FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_model_versions_updated_at BEFORE UPDATE ON model_versions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_model_comparisons_updated_at BEFORE UPDATE ON model_comparisons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_model_documentation_updated_at BEFORE UPDATE ON model_documentation FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;