-- ETL Pipeline Database Schema Migration
-- PostgreSQL migration for ETL Pipeline Builder

-- Create ETL pipelines table
CREATE TABLE etl_pipelines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Pipeline configuration
    pipeline_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Status tracking
    status VARCHAR(50) DEFAULT 'draft',
    current_version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    
    -- Performance metrics
    execution_count INTEGER DEFAULT 0,
    success_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    avg_execution_time_ms INTEGER DEFAULT 0,
    
    -- Scheduling
    schedule_config JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_executed_at TIMESTAMP WITH TIME ZONE
);

-- Create pipeline versions table for versioning
CREATE TABLE etl_pipeline_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES etl_pipelines(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    config JSONB NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_rollback BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(pipeline_id, version_number)
);

-- Create pipeline executions table
CREATE TABLE etl_pipeline_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_id UUID REFERENCES etl_pipelines(id) ON DELETE CASCADE,
    version_id UUID REFERENCES etl_pipeline_versions(id) ON DELETE SET NULL,
    
    -- Execution details
    status VARCHAR(50) DEFAULT 'pending',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    execution_time_ms INTEGER,
    
    -- Progress tracking
    total_steps INTEGER DEFAULT 0,
    completed_steps INTEGER DEFAULT 0,
    current_step_id UUID,
    
    -- Data processing metrics
    input_records INTEGER DEFAULT 0,
    output_records INTEGER DEFAULT 0,
    error_records INTEGER DEFAULT 0,
    
    -- Error handling
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    -- Results and logs
    execution_logs JSONB DEFAULT '[]'::jsonb,
    step_results JSONB DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data sources table
CREATE TABLE etl_data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    source_type VARCHAR(100) NOT NULL, -- csv, json, database, api, etc.
    connection_config JSONB NOT NULL,
    schema_config JSONB DEFAULT '{}'::jsonb,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    last_tested_at TIMESTAMP WITH TIME ZONE,
    last_test_status VARCHAR(50),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create data targets table (destinations)
CREATE TABLE etl_data_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_type VARCHAR(100) NOT NULL, -- csv, json, database, api, etc.
    connection_config JSONB NOT NULL,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    last_tested_at TIMESTAMP WITH TIME ZONE,
    last_test_status VARCHAR(50),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transformation functions table (catalog of available transformations)
CREATE TABLE etl_transformation_functions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    name VARCHAR(255) NOT NULL UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    
    -- Function metadata
    input_schema JSONB NOT NULL,
    output_schema JSONB NOT NULL,
    parameters_schema JSONB NOT NULL,
    
    -- Function implementation
    function_type VARCHAR(50) NOT NULL, -- built-in, custom, udf
    implementation_code TEXT,
    dependencies JSONB DEFAULT '[]'::jsonb,
    
    -- Performance
    estimated_complexity VARCHAR(50) DEFAULT 'medium', -- low, medium, high, very_high
    parallelizable BOOLEAN DEFAULT true,
    memory_intensive BOOLEAN DEFAULT false,
    
    -- Usage
    usage_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pipeline templates table
CREATE TABLE etl_pipeline_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    
    -- Template configuration
    pipeline_config JSONB NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb, -- tags, use_cases, difficulty, etc.
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_etl_pipelines_team_id ON etl_pipelines(team_id);
CREATE INDEX idx_etl_pipelines_created_by ON etl_pipelines(created_by);
CREATE INDEX idx_etl_pipelines_status ON etl_pipelines(status);
CREATE INDEX idx_etl_pipelines_active ON etl_pipelines(is_active);

CREATE INDEX idx_etl_pipeline_versions_pipeline_id ON etl_pipeline_versions(pipeline_id);
CREATE INDEX idx_etl_pipeline_versions_created_at ON etl_pipeline_versions(created_at);

CREATE INDEX idx_etl_pipeline_executions_pipeline_id ON etl_pipeline_executions(pipeline_id);
CREATE INDEX idx_etl_pipeline_executions_status ON etl_pipeline_executions(status);
CREATE INDEX idx_etl_pipeline_executions_started_at ON etl_pipeline_executions(started_at);

CREATE INDEX idx_etl_data_sources_team_id ON etl_data_sources(team_id);
CREATE INDEX idx_etl_data_sources_source_type ON etl_data_sources(source_type);

CREATE INDEX idx_etl_data_targets_team_id ON etl_data_targets(team_id);
CREATE INDEX idx_etl_data_targets_target_type ON etl_data_targets(target_type);

CREATE INDEX idx_etl_transformation_functions_category ON etl_transformation_functions(category);
CREATE INDEX idx_etl_transformation_functions_name ON etl_transformation_functions(name);
CREATE INDEX idx_etl_transformation_functions_active ON etl_transformation_functions(is_active);

CREATE INDEX idx_etl_pipeline_templates_team_id ON etl_pipeline_templates(team_id);
CREATE INDEX idx_etl_pipeline_templates_category ON etl_pipeline_templates(category);
CREATE INDEX idx_etl_pipeline_templates_public ON etl_pipeline_templates(is_public);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_etl_pipelines_updated_at BEFORE UPDATE ON etl_pipelines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_etl_data_sources_updated_at BEFORE UPDATE ON etl_data_sources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_etl_data_targets_updated_at BEFORE UPDATE ON etl_data_targets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_etl_transformation_functions_updated_at BEFORE UPDATE ON etl_transformation_functions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_etl_pipeline_templates_updated_at BEFORE UPDATE ON etl_pipeline_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();