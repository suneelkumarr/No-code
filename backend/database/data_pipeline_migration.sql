-- Data Pipeline and ETL Database Schema Migration
-- Comprehensive schema for data pipelines, ETL jobs, and data warehouses

-- Create main data pipelines table
CREATE TABLE data_pipelines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Pipeline configuration
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Status and metadata
    status VARCHAR(50) DEFAULT 'draft',
    current_version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    
    -- Performance metrics
    execution_count INTEGER DEFAULT 0,
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    avg_execution_time_ms INTEGER DEFAULT 0,
    last_execution_duration_ms INTEGER DEFAULT 0,
    total_records_processed BIGINT DEFAULT 0,
    
    -- Scheduling
    schedule_config JSONB DEFAULT '{}'::jsonb,
    last_executed_at TIMESTAMP WITH TIME ZONE,
    next_execution_at TIMESTAMP WITH TIME ZONE,
    
    -- Quality metrics
    data_quality_score DECIMAL(5,2) DEFAULT 100.00,
    validation_rules_count INTEGER DEFAULT 0,
    
    -- Storage and retention
    storage_used_mb INTEGER DEFAULT 0,
    retention_days INTEGER DEFAULT 365,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pipeline versions table
CREATE TABLE data_pipeline_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    config JSONB NOT NULL,
    changelog TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    rollback_to_version INTEGER,
    is_rollback BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pipeline_id, version_number)
);

-- Create pipeline executions table
CREATE TABLE data_pipeline_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    version_id UUID REFERENCES data_pipeline_versions(id) ON DELETE SET NULL,
    
    -- Execution details
    status VARCHAR(50) DEFAULT 'pending',
    execution_type VARCHAR(50) DEFAULT 'batch', -- batch, realtime, incremental
    priority INTEGER DEFAULT 1,
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    execution_time_ms INTEGER,
    queued_at TIMESTAMP WITH TIME ZONE,
    
    -- Progress and metrics
    total_steps INTEGER DEFAULT 0,
    completed_steps INTEGER DEFAULT 0,
    current_step_id UUID,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    
    -- Data processing metrics
    input_records BIGINT DEFAULT 0,
    output_records BIGINT DEFAULT 0,
    error_records BIGINT DEFAULT 0,
    skipped_records BIGINT DEFAULT 0,
    duplicate_records BIGINT DEFAULT 0,
    
    -- Performance metrics
    throughput_records_per_second DECIMAL(10,2) DEFAULT 0,
    memory_peak_mb INTEGER DEFAULT 0,
    cpu_peak_percentage DECIMAL(5,2) DEFAULT 0,
    io_operations INTEGER DEFAULT 0,
    network_transfer_mb DECIMAL(10,2) DEFAULT 0,
    cache_hit_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Error handling
    error_message TEXT,
    error_stack TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    circuit_breaker_triggered BOOLEAN DEFAULT false,
    
    -- Results and logs
    execution_logs JSONB DEFAULT '[]'::jsonb,
    step_results JSONB DEFAULT '{}'::jsonb,
    validation_results JSONB DEFAULT '{}'::jsonb,
    performance_metrics JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data sources table
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    source_type VARCHAR(100) NOT NULL,
    
    -- Connection configuration
    connection_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema_config JSONB DEFAULT '{}'::jsonb,
    
    -- Source properties
    is_real_time BOOLEAN DEFAULT false,
    supports_cdc BOOLEAN DEFAULT false,
    batch_size INTEGER DEFAULT 1000,
    timeout_seconds INTEGER DEFAULT 300,
    
    -- Authentication
    auth_type VARCHAR(50),
    encrypted_credentials TEXT,
    
    -- Status and health
    is_active BOOLEAN DEFAULT true,
    last_tested_at TIMESTAMP WITH TIME ZONE,
    last_test_status VARCHAR(50),
    health_status VARCHAR(50) DEFAULT 'unknown',
    error_count INTEGER DEFAULT 0,
    
    -- Performance metrics
    avg_response_time_ms INTEGER DEFAULT 0,
    total_records_read BIGINT DEFAULT 0,
    last_read_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data targets table
CREATE TABLE data_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_type VARCHAR(100) NOT NULL,
    
    -- Connection configuration
    connection_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Target properties
    write_mode VARCHAR(50) DEFAULT 'insert', -- insert, upsert, update, append, merge
    batch_size INTEGER DEFAULT 1000,
    timeout_seconds INTEGER DEFAULT 300,
    retry_attempts INTEGER DEFAULT 3,
    
    -- Schema mapping
    field_mappings JSONB DEFAULT '[]'::jsonb,
    
    -- Authentication
    auth_type VARCHAR(50),
    encrypted_credentials TEXT,
    
    -- Status and health
    is_active BOOLEAN DEFAULT true,
    last_tested_at TIMESTAMP WITH TIME ZONE,
    last_test_status VARCHAR(50),
    health_status VARCHAR(50) DEFAULT 'unknown',
    error_count INTEGER DEFAULT 0,
    
    -- Performance metrics
    avg_write_time_ms INTEGER DEFAULT 0,
    total_records_written BIGINT DEFAULT 0,
    last_write_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transformation functions catalog
CREATE TABLE transformation_functions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Function metadata
    name VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    description TEXT,
    icon VARCHAR(100),
    tags TEXT[],
    
    -- Schema definitions
    input_schema JSONB NOT NULL,
    output_schema JSONB NOT NULL,
    parameters_schema JSONB NOT NULL,
    
    -- Function implementation
    function_type VARCHAR(50) NOT NULL, -- built-in, custom, udf, ml
    implementation_code TEXT,
    dependencies JSONB DEFAULT '[]'::jsonb,
    runtime_config JSONB DEFAULT '{}'::jsonb,
    
    -- Performance characteristics
    estimated_complexity VARCHAR(50) DEFAULT 'medium',
    parallelizable BOOLEAN DEFAULT true,
    memory_intensive BOOLEAN DEFAULT false,
    cpu_intensive BOOLEAN DEFAULT false,
    expected_execution_time_ms INTEGER DEFAULT 0,
    
    -- Validation and quality
    validation_rules JSONB DEFAULT '[]'::jsonb,
    data_quality_checks JSONB DEFAULT '[]'::jsonb,
    
    -- Usage and statistics
    usage_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 100.00,
    avg_execution_time_ms INTEGER DEFAULT 0,
    last_used_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    version VARCHAR(50) DEFAULT '1.0.0',
    author VARCHAR(255),
    license VARCHAR(100),
    documentation_url TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_deprecated BOOLEAN DEFAULT false,
    deprecation_message TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pipeline templates
CREATE TABLE pipeline_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    subcategory VARCHAR(100),
    
    -- Template configuration
    config JSONB NOT NULL,
    preview_image_url TEXT,
    documentation TEXT,
    
    -- Template metadata
    tags TEXT[],
    difficulty_level VARCHAR(50) DEFAULT 'intermediate',
    estimated_duration_minutes INTEGER,
    data_volume_estimate VARCHAR(100),
    use_cases TEXT[],
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    download_count INTEGER DEFAULT 0,
    
    -- Sharing and visibility
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    is_verified BOOLEAN DEFAULT false,
    
    -- Version management
    version VARCHAR(50) DEFAULT '1.0.0',
    changelog TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data validation rules
CREATE TABLE data_validation_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    rule_type VARCHAR(100) NOT NULL, -- schema, data_quality, business_logic, custom
    category VARCHAR(100),
    
    -- Rule configuration
    config JSONB NOT NULL,
    validation_query TEXT,
    rule_expression TEXT,
    
    -- Severity and impact
    severity VARCHAR(50) DEFAULT 'warning', -- info, warning, error, critical
    is_blocking BOOLEAN DEFAULT false,
    auto_correct BOOLEAN DEFAULT false,
    
    -- Performance
    estimated_execution_time_ms INTEGER DEFAULT 0,
    resource_requirements JSONB DEFAULT '{}'::jsonb,
    
    -- Usage
    usage_count INTEGER DEFAULT 0,
    last_validated_at TIMESTAMP WITH TIME ZONE,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data lineage tracking
CREATE TABLE data_lineage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    execution_id UUID REFERENCES data_pipeline_executions(id) ON DELETE CASCADE,
    
    -- Lineage information
    source_field VARCHAR(255) NOT NULL,
    target_field VARCHAR(255) NOT NULL,
    transformation_name VARCHAR(255),
    transformation_config JSONB,
    
    -- Confidence and mapping
    confidence_score DECIMAL(5,4) DEFAULT 1.0000,
    field_mapping JSONB DEFAULT '{}'::jsonb,
    data_flow_path TEXT,
    
    -- Lineage metadata
    lineage_type VARCHAR(50) DEFAULT 'field', -- table, column, field, record
    dependency_level INTEGER DEFAULT 1,
    
    -- Tracking
    is_active BOOLEAN DEFAULT true,
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints for uniqueness
    UNIQUE(execution_id, source_field, target_field, transformation_name)
);

-- Create data quality reports
CREATE TABLE data_quality_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    execution_id UUID REFERENCES data_pipeline_executions(id) ON DELETE CASCADE,
    
    -- Report metadata
    report_type VARCHAR(100) NOT NULL, -- validation, profiling, anomaly_detection
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Quality metrics
    overall_score DECIMAL(5,2) NOT NULL,
    passed_validations INTEGER DEFAULT 0,
    failed_validations INTEGER DEFAULT 0,
    total_validations INTEGER DEFAULT 0,
    
    -- Data characteristics
    total_records BIGINT DEFAULT 0,
    valid_records BIGINT DEFAULT 0,
    invalid_records BIGINT DEFAULT 0,
    missing_records BIGINT DEFAULT 0,
    duplicate_records BIGINT DEFAULT 0,
    
    -- Anomaly detection
    anomalies_detected INTEGER DEFAULT 0,
    outlier_records BIGINT DEFAULT 0,
    anomaly_details JSONB DEFAULT '[]'::jsonb,
    
    -- Report content
    report_data JSONB NOT NULL,
    recommendations TEXT[],
    generated_by VARCHAR(255) DEFAULT 'system',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Change Data Capture (CDC) tables
CREATE TABLE change_data_capture (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    
    -- Change information
    table_name VARCHAR(255) NOT NULL,
    operation VARCHAR(50) NOT NULL, -- insert, update, delete
    change_sequence BIGINT,
    
    -- Data snapshots
    old_values JSONB,
    new_values JSONB,
    
    -- CDC metadata
    change_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed BOOLEAN DEFAULT FALSE,
    processing_attempts INTEGER DEFAULT 0,
    checkpoint_id VARCHAR(255),
    transaction_id VARCHAR(255),
    
    -- Processing status
    processed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    downstream_status VARCHAR(50) DEFAULT 'pending'
);

-- Create CDC checkpoints
CREATE TABLE cdc_checkpoints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID REFERENCES data_sources(id) ON DELETE CASCADE,
    
    checkpoint_name VARCHAR(255) NOT NULL,
    checkpoint_value TEXT NOT NULL,
    checkpoint_type VARCHAR(50) NOT NULL, -- timestamp, sequence, lsn
    checkpoint_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Metadata
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(source_id, checkpoint_name, checkpoint_type)
);

-- Create data warehouse schema
CREATE SCHEMA IF NOT EXISTS data_warehouse;

-- Data warehouse fact tables
CREATE TABLE data_warehouse.fact_tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(255) NOT NULL UNIQUE,
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE SET NULL,
    
    -- Schema definition
    schema_definition JSONB NOT NULL,
    partition_columns JSONB DEFAULT '[]'::jsonb,
    clustering_columns JSONB DEFAULT '[]'::jsonb,
    
    -- Table properties
    table_type VARCHAR(50) DEFAULT 'fact',
    grain_description TEXT,
    retention_period_days INTEGER DEFAULT 2555, -- 7 years
    
    -- Performance
    avg_row_size_bytes INTEGER DEFAULT 0,
    compression_ratio DECIMAL(5,2) DEFAULT 0,
    last_optimized_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    description TEXT,
    business_owner VARCHAR(255),
    technical_owner VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Data warehouse dimension tables
CREATE TABLE data_warehouse.dimension_tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(255) NOT NULL UNIQUE,
    
    -- Schema definition
    schema_definition JSONB NOT NULL,
    surrogate_key_column VARCHAR(255) DEFAULT 'dimension_key',
    business_key_columns JSONB DEFAULT '[]'::jsonb,
    
    -- Dimension properties
    dimension_type VARCHAR(100) NOT NULL,
    hierarchy_levels JSONB DEFAULT '[]'::jsonb,
    attributes JSONB DEFAULT '[]'::jsonb,
    slowly_changing_attributes JSONB DEFAULT '[]'::jsonb,
    
    -- Performance
    current_records BIGINT DEFAULT 0,
    history_records BIGINT DEFAULT 0,
    avg_row_size_bytes INTEGER DEFAULT 0,
    
    -- Metadata
    description TEXT,
    business_owner VARCHAR(255),
    technical_owner VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Data warehouse aggregations
CREATE TABLE data_warehouse.aggregations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fact_table_id UUID REFERENCES data_warehouse.fact_tables(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Aggregation definition
    dimensions JSONB NOT NULL,
    measures JSONB NOT NULL,
    aggregation_type VARCHAR(50) NOT NULL, -- sum, avg, count, min, max, etc.
    
    -- Scheduling
    schedule_cron VARCHAR(100),
    is_auto_refresh BOOLEAN DEFAULT true,
    refresh_interval_hours INTEGER DEFAULT 24,
    
    -- Performance
    precomputed_data_size_mb INTEGER DEFAULT 0,
    last_refresh_at TIMESTAMP WITH TIME ZONE,
    last_refresh_duration_ms INTEGER DEFAULT 0,
    refresh_status VARCHAR(50) DEFAULT 'pending',
    
    -- Usage
    query_count BIGINT DEFAULT 0,
    avg_query_time_ms INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pipeline backup system
CREATE TABLE pipeline_backups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    backup_type VARCHAR(50) NOT NULL, -- full, incremental, differential
    backup_scope VARCHAR(100) NOT NULL, -- config, data, lineage, all
    
    -- Backup metadata
    backup_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    backup_size_mb INTEGER DEFAULT 0,
    file_paths TEXT[],
    
    -- Status
    status VARCHAR(50) DEFAULT 'in_progress',
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    
    -- Compression and encryption
    is_compressed BOOLEAN DEFAULT true,
    is_encrypted BOOLEAN DEFAULT true,
    encryption_algorithm VARCHAR(100),
    
    -- Retention
    retention_until TIMESTAMP WITH TIME ZONE,
    auto_delete BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create monitoring and alerting
CREATE TABLE pipeline_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    alert_type VARCHAR(100) NOT NULL, -- execution_failure, performance, data_quality, resource_usage
    severity VARCHAR(50) NOT NULL, -- low, medium, high, critical
    
    -- Alert configuration
    name VARCHAR(255) NOT NULL,
    description TEXT,
    condition_config JSONB NOT NULL,
    threshold_value DECIMAL(15,4),
    
    -- Alert status
    is_active BOOLEAN DEFAULT true,
    is_triggered BOOLEAN DEFAULT false,
    last_triggered_at TIMESTAMP WITH TIME ZONE,
    trigger_count INTEGER DEFAULT 0,
    
    -- Notification channels
    notification_channels JSONB NOT NULL, -- email, slack, webhook
    recipients TEXT[] NOT NULL,
    webhook_url TEXT,
    
    -- Alert history
    alert_history JSONB DEFAULT '[]'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create performance monitoring
CREATE TABLE performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES data_pipelines(id) ON DELETE CASCADE,
    execution_id UUID REFERENCES data_pipeline_executions(id) ON DELETE CASCADE,
    
    -- Time period
    metric_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    time_period VARCHAR(50) NOT NULL, -- real_time, hourly, daily, weekly
    
    -- Execution metrics
    execution_count INTEGER DEFAULT 0,
    success_rate DECIMAL(5,2) DEFAULT 0,
    avg_execution_time_ms INTEGER DEFAULT 0,
    p95_execution_time_ms INTEGER DEFAULT 0,
    p99_execution_time_ms INTEGER DEFAULT 0,
    
    -- Data processing metrics
    total_records_processed BIGINT DEFAULT 0,
    avg_throughput_records_per_second DECIMAL(10,2) DEFAULT 0,
    peak_throughput_records_per_second DECIMAL(10,2) DEFAULT 0,
    
    -- Resource utilization
    avg_memory_usage_mb INTEGER DEFAULT 0,
    peak_memory_usage_mb INTEGER DEFAULT 0,
    avg_cpu_usage_percentage DECIMAL(5,2) DEFAULT 0,
    peak_cpu_usage_percentage DECIMAL(5,2) DEFAULT 0,
    
    -- Error metrics
    error_rate DECIMAL(5,2) DEFAULT 0,
    timeout_count INTEGER DEFAULT 0,
    retry_count INTEGER DEFAULT 0,
    
    -- Data quality
    avg_data_quality_score DECIMAL(5,2) DEFAULT 0,
    validation_failure_rate DECIMAL(5,2) DEFAULT 0,
    
    -- Storage
    storage_used_mb INTEGER DEFAULT 0,
    data_growth_rate DECIMAL(5,2) DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance optimization
CREATE INDEX idx_data_pipelines_team_id ON data_pipelines(team_id);
CREATE INDEX idx_data_pipelines_status ON data_pipelines(status);
CREATE INDEX idx_data_pipelines_active ON data_pipelines(is_active);
CREATE INDEX idx_data_pipelines_created_by ON data_pipelines(created_by);
CREATE INDEX idx_data_pipelines_scheduled ON data_pipelines(next_execution_at) WHERE next_execution_at IS NOT NULL;

CREATE INDEX idx_data_pipeline_executions_pipeline_id ON data_pipeline_executions(pipeline_id);
CREATE INDEX idx_data_pipeline_executions_status ON data_pipeline_executions(status);
CREATE INDEX idx_data_pipeline_executions_started_at ON data_pipeline_executions(started_at);
CREATE INDEX idx_data_pipeline_executions_type ON data_pipeline_executions(execution_type);
CREATE INDEX idx_data_pipeline_executions_priority ON data_pipeline_executions(priority);

CREATE INDEX idx_data_sources_team_id ON data_sources(team_id);
CREATE INDEX idx_data_sources_type ON data_sources(source_type);
CREATE INDEX idx_data_sources_active ON data_sources(is_active);
CREATE INDEX idx_data_sources_health ON data_sources(health_status);

CREATE INDEX idx_data_targets_team_id ON data_targets(team_id);
CREATE INDEX idx_data_targets_type ON data_targets(target_type);
CREATE INDEX idx_data_targets_active ON data_targets(is_active);

CREATE INDEX idx_transformation_functions_category ON transformation_functions(category);
CREATE INDEX idx_transformation_functions_type ON transformation_functions(function_type);
CREATE INDEX idx_transformation_functions_active ON transformation_functions(is_active);

CREATE INDEX idx_pipeline_templates_team_id ON pipeline_templates(team_id);
CREATE INDEX idx_pipeline_templates_category ON pipeline_templates(category);
CREATE INDEX idx_pipeline_templates_public ON pipeline_templates(is_public);
CREATE INDEX idx_pipeline_templates_featured ON pipeline_templates(is_featured);

CREATE INDEX idx_data_validation_rules_team_id ON data_validation_rules(team_id);
CREATE INDEX idx_data_validation_rules_type ON data_validation_rules(rule_type);
CREATE INDEX idx_data_validation_rules_active ON data_validation_rules(is_active);

CREATE INDEX idx_data_lineage_pipeline_id ON data_lineage(pipeline_id);
CREATE INDEX idx_data_lineage_execution_id ON data_lineage(execution_id);
CREATE INDEX idx_data_lineage_fields ON data_lineage(source_field, target_field);

CREATE INDEX idx_data_quality_reports_pipeline_id ON data_quality_reports(pipeline_id);
CREATE INDEX idx_data_quality_reports_execution_id ON data_quality_reports(execution_id);
CREATE INDEX idx_data_quality_reports_generated_at ON data_quality_reports(generated_at);

CREATE INDEX idx_change_data_capture_source_id ON change_data_capture(source_id);
CREATE INDEX idx_change_data_capture_table_timestamp ON change_data_capture(table_name, change_timestamp);
CREATE INDEX idx_change_data_capture_processed ON change_data_capture(processed);
CREATE INDEX idx_change_data_capture_checkpoint ON change_data_capture(checkpoint_id);

CREATE INDEX idx_cdc_checkpoints_source_id ON cdc_checkpoints(source_id);
CREATE INDEX idx_cdc_checkpoints_active ON cdc_checkpoints(is_active);

CREATE INDEX idx_pipeline_backups_pipeline_id ON pipeline_backups(pipeline_id);
CREATE INDEX idx_pipeline_backups_type ON pipeline_backups(backup_type);
CREATE INDEX idx_pipeline_backups_status ON pipeline_backups(status);
CREATE INDEX idx_pipeline_backups_retention ON pipeline_backups(retention_until);

CREATE INDEX idx_pipeline_alerts_pipeline_id ON pipeline_alerts(pipeline_id);
CREATE INDEX idx_pipeline_alerts_active ON pipeline_alerts(is_active);
CREATE INDEX idx_pipeline_alerts_triggered ON pipeline_alerts(is_triggered);
CREATE INDEX idx_pipeline_alerts_severity ON pipeline_alerts(severity);

CREATE INDEX idx_performance_metrics_pipeline_id ON performance_metrics(pipeline_id);
CREATE INDEX idx_performance_metrics_execution_id ON performance_metrics(execution_id);
CREATE INDEX idx_performance_metrics_timestamp ON performance_metrics(metric_timestamp);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_data_pipelines_updated_at 
    BEFORE UPDATE ON data_pipelines 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_sources_updated_at 
    BEFORE UPDATE ON data_sources 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_targets_updated_at 
    BEFORE UPDATE ON data_targets 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transformation_functions_updated_at 
    BEFORE UPDATE ON transformation_functions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pipeline_templates_updated_at 
    BEFORE UPDATE ON pipeline_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_validation_rules_updated_at 
    BEFORE UPDATE ON data_validation_rules 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cdc_checkpoints_updated_at 
    BEFORE UPDATE ON cdc_checkpoints 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_warehouse_fact_tables_updated_at 
    BEFORE UPDATE ON data_warehouse.fact_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_data_warehouse_dimension_tables_updated_at 
    BEFORE UPDATE ON data_warehouse.dimension_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pipeline_alerts_updated_at 
    BEFORE UPDATE ON pipeline_alerts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();