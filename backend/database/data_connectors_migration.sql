-- Data Connectors System Migration
-- This migration creates the schema for managing data sources, connectors, and configurations

-- Data Source Types
CREATE TYPE data_source_type AS ENUM (
    'postgresql',
    'mysql', 
    'mongodb',
    'api_rest',
    'api_graphql',
    'file_csv',
    'file_json',
    'file_xml',
    'file_parquet',
    's3',
    'gcs',
    'azure_blob',
    'ftp',
    'sftp',
    'redis',
    'elasticsearch',
    'cassandra',
    'neo4j'
);

-- Authentication Types
CREATE TYPE auth_type AS ENUM (
    'none',
    'username_password',
    'api_key',
    'oauth2',
    'jwt',
    'custom'
);

-- Connection Status
CREATE TYPE connection_status AS ENUM (
    'connected',
    'disconnected',
    'error',
    'testing'
);

-- Data Sources
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    source_type data_source_type NOT NULL,
    host VARCHAR(255),
    port INTEGER,
    database_name VARCHAR(255),
    schema_name VARCHAR(255),
    collection_name VARCHAR(255), -- for document databases
    base_url TEXT, -- for API sources
    file_path TEXT, -- for file sources
    bucket_name VARCHAR(255), -- for cloud storage
    folder_path TEXT, -- for cloud storage and file systems
    
    -- Authentication Configuration
    auth_type auth_type NOT NULL DEFAULT 'none',
    username VARCHAR(255),
    password_hash TEXT,
    api_key_encrypted TEXT,
    oauth2_config JSONB,
    jwt_config JSONB,
    custom_auth_config JSONB,
    
    -- SSL Configuration
    ssl_enabled BOOLEAN DEFAULT FALSE,
    ssl_config JSONB,
    
    -- Connection Pooling
    max_connections INTEGER DEFAULT 10,
    connection_timeout INTEGER DEFAULT 30,
    idle_timeout INTEGER DEFAULT 300,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    
    -- Health Check
    last_health_check TIMESTAMP WITH TIME ZONE,
    health_check_status connection_status DEFAULT 'disconnected',
    health_check_message TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    tags TEXT[],
    
    -- Performance Metrics
    total_queries INTEGER DEFAULT 0,
    avg_query_time NUMERIC(10,3) DEFAULT 0,
    last_query_at TIMESTAMP WITH TIME ZONE
);

-- Data Queries (saved queries for data sources)
CREATE TABLE data_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    data_source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Query Configuration
    query_type VARCHAR(50) NOT NULL, -- 'select', 'insert', 'update', 'custom'
    sql_query TEXT,
    mongodb_pipeline JSONB,
    api_endpoint TEXT,
    api_method VARCHAR(10) DEFAULT 'GET',
    api_parameters JSONB,
    file_pattern TEXT,
    
    -- Query Parameters
    parameters JSONB, -- For parameterized queries
    
    -- Execution Configuration
    is_scheduled BOOLEAN DEFAULT FALSE,
    schedule_cron VARCHAR(100), -- For scheduled queries
    max_results INTEGER,
    timeout_seconds INTEGER DEFAULT 30,
    
    -- Caching
    enable_caching BOOLEAN DEFAULT FALSE,
    cache_ttl_seconds INTEGER DEFAULT 3600,
    last_cached_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    
    -- Usage Statistics
    execution_count INTEGER DEFAULT 0,
    last_executed_at TIMESTAMP WITH TIME ZONE,
    avg_execution_time NUMERIC(10,3) DEFAULT 0,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE
);

-- Query Results (for caching query results)
CREATE TABLE query_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    query_id UUID NOT NULL REFERENCES data_queries(id) ON DELETE CASCADE,
    result_data JSONB NOT NULL,
    result_schema JSONB,
    row_count INTEGER,
    
    -- Performance Metrics
    execution_time_ms INTEGER,
    memory_usage_mb INTEGER,
    
    -- Metadata
    cached_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    
    -- Size Information
    result_size_bytes INTEGER,
    compression_ratio NUMERIC(3,2)
);

-- Data Transformations
CREATE TABLE data_transformations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    query_id UUID REFERENCES data_queries(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Transformation Configuration
    transformation_type VARCHAR(50) NOT NULL, -- 'filter', 'aggregate', 'join', 'map', 'reduce', 'custom'
    transformation_config JSONB NOT NULL,
    
    -- Input/Output Schema
    input_schema JSONB,
    output_schema JSONB,
    
    -- Performance
    enable_parallel_processing BOOLEAN DEFAULT TRUE,
    max_parallel_tasks INTEGER DEFAULT 4,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE
);

-- Connection Logs
CREATE TABLE connection_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    data_source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    
    -- Log Details
    log_level VARCHAR(20) NOT NULL, -- 'info', 'warn', 'error', 'debug'
    log_type VARCHAR(50) NOT NULL, -- 'connection', 'query', 'health_check', 'error'
    message TEXT NOT NULL,
    details JSONB,
    
    -- Performance Metrics
    execution_time_ms INTEGER,
    memory_usage_mb INTEGER,
    row_count INTEGER,
    
    -- Metadata
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID,
    
    -- Query Information (if applicable)
    query_id UUID REFERENCES data_queries(id) ON DELETE SET NULL
);

-- Real-time Streams
CREATE TABLE data_streams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    data_source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Stream Configuration
    stream_type VARCHAR(50) NOT NULL, -- 'change_data_capture', 'query_poll', 'api_webhook'
    stream_config JSONB NOT NULL,
    
    -- Performance
    batch_size INTEGER DEFAULT 1000,
    poll_interval_seconds INTEGER DEFAULT 60,
    max_lag_seconds INTEGER DEFAULT 300,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_running BOOLEAN DEFAULT FALSE,
    last_poll_at TIMESTAMP WITH TIME ZONE,
    last_data_received_at TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    
    -- Statistics
    total_messages_processed BIGINT DEFAULT 0,
    avg_processing_time_ms NUMERIC(10,3) DEFAULT 0,
    error_count INTEGER DEFAULT 0
);

-- Create indexes for performance
CREATE INDEX idx_data_sources_type ON data_sources(source_type);
CREATE INDEX idx_data_sources_status ON data_sources(health_check_status);
CREATE INDEX idx_data_sources_active ON data_sources(is_active);
CREATE INDEX idx_data_queries_source_id ON data_queries(data_source_id);
CREATE INDEX idx_data_queries_active ON data_queries(is_active);
CREATE INDEX idx_query_results_query_id ON query_results(query_id);
CREATE INDEX idx_query_results_cached_at ON query_results(cached_at);
CREATE INDEX idx_connection_logs_source_id ON connection_logs(data_source_id);
CREATE INDEX idx_connection_logs_logged_at ON connection_logs(logged_at);
CREATE INDEX idx_data_streams_source_id ON data_streams(data_source_id);
CREATE INDEX idx_data_streams_active ON data_streams(is_active);

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_data_sources_updated_at BEFORE UPDATE ON data_sources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_data_queries_updated_at BEFORE UPDATE ON data_queries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_data_transformations_updated_at BEFORE UPDATE ON data_transformations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER update_data_streams_updated_at BEFORE UPDATE ON data_streams
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add RLS (Row Level Security) policies
ALTER TABLE data_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE query_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_transformations ENABLE ROW LEVEL SECURITY;
ALTER TABLE connection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_streams ENABLE ROW LEVEL SECURITY;

-- Policy functions for user-based access control
CREATE POLICY data_sources_policy ON data_sources
    FOR ALL USING (auth.uid() = created_by OR auth.uid() = updated_by);

CREATE POLICY data_queries_policy ON data_queries
    FOR ALL USING (auth.uid() = created_by OR auth.uid() = updated_by);

CREATE POLICY query_results_policy ON query_results
    FOR ALL USING (
        query_id IN (
            SELECT id FROM data_queries 
            WHERE auth.uid() = created_by OR auth.uid() = updated_by
        )
    );

CREATE POLICY data_transformations_policy ON data_transformations
    FOR ALL USING (auth.uid() = created_by OR auth.uid() = updated_by);

CREATE POLICY connection_logs_policy ON connection_logs
    FOR ALL USING (
        data_source_id IN (
            SELECT id FROM data_sources 
            WHERE auth.uid() = created_by OR auth.uid() = updated_by
        )
    );

CREATE POLICY data_streams_policy ON data_streams
    FOR ALL USING (auth.uid() = created_by OR auth.uid() = updated_by);

-- Insert default configuration
INSERT INTO data_sources (name, description, source_type, auth_type) VALUES 
('Local PostgreSQL', 'Default local PostgreSQL database', 'postgresql', 'username_password'),
('System Logs', 'Application system logs', 'file_json', 'none');

-- Create views for dashboard analytics
CREATE VIEW data_sources_health_summary AS
SELECT 
    source_type,
    health_check_status,
    COUNT(*) as source_count,
    AVG(total_queries) as avg_queries,
    AVG(avg_query_time) as avg_query_time
FROM data_sources
WHERE is_active = TRUE
GROUP BY source_type, health_check_status;

CREATE VIEW query_performance_summary AS
SELECT 
    dq.name,
    ds.name as source_name,
    dq.execution_count,
    dq.avg_execution_time,
    dq.last_executed_at
FROM data_queries dq
JOIN data_sources ds ON dq.data_source_id = ds.id
WHERE dq.is_active = TRUE;

COMMENT ON TABLE data_sources IS 'Stores configuration for all data source connections';
COMMENT ON TABLE data_queries IS 'Stores predefined and parameterized queries for data sources';
COMMENT ON TABLE query_results IS 'Caches query results for performance optimization';
COMMENT ON TABLE data_transformations IS 'Stores data transformation configurations';
COMMENT ON TABLE connection_logs IS 'Logs all connection and query activities for monitoring';
COMMENT ON TABLE data_streams IS 'Manages real-time data streams from various sources';

COMMENT ON TYPE data_source_type IS 'Enumeration of supported data source types';
COMMENT ON TYPE auth_type IS 'Enumeration of supported authentication methods';
COMMENT ON TYPE connection_status IS 'Enumeration of connection health status';