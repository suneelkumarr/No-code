-- Multi-Source Data Synchronization System Database Schema
-- PostgreSQL migration for data synchronization features

-- Create data sources table
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    source_type VARCHAR(50) NOT NULL CHECK (source_type IN ('database', 'api', 'file', 'cloud_storage', 'webhook')),
    connection_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    schema_config JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'error', 'disconnected')),
    last_sync_at TIMESTAMP WITH TIME ZONE,
    last_health_check_at TIMESTAMP WITH TIME ZONE,
    health_check_status VARCHAR(50) DEFAULT 'unknown' CHECK (health_check_status IN ('healthy', 'unhealthy', 'unknown')),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync configurations table
CREATE TABLE sync_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    target_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    sync_type VARCHAR(50) NOT NULL DEFAULT 'bidirectional' CHECK (sync_type IN ('source_to_target', 'target_to_source', 'bidirectional', 'merge')),
    sync_frequency VARCHAR(50) DEFAULT 'manual' CHECK (sync_frequency IN ('manual', 'real_time', 'hourly', 'daily', 'weekly')),
    sync_mode VARCHAR(50) DEFAULT 'incremental' CHECK (sync_mode IN ('full', 'incremental', 'delta')),
    conflict_resolution_strategy VARCHAR(50) DEFAULT 'last_write_wins' CHECK (conflict_resolution_strategy IN ('last_write_wins', 'merge', 'manual_review', 'priority_based', 'custom')),
    priority_level INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    transformation_rules JSONB DEFAULT '{}'::jsonb,
    filter_rules JSONB DEFAULT '{}'::jsonb,
    schedule_config JSONB DEFAULT '{}'::jsonb,
    webhook_config JSONB DEFAULT '{}'::jsonb,
    performance_config JSONB DEFAULT '{}'::jsonb,
    error_handling_config JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT valid_source_target CHECK (source_id != target_id)
);

-- Create data change log table for tracking changes
CREATE TABLE data_change_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    record_id VARCHAR(500) NOT NULL,
    table_name VARCHAR(255),
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    old_data JSONB,
    new_data JSONB,
    checksum VARCHAR(128),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    version_number INTEGER,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    sync_batch_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync sessions table for tracking sync operations
CREATE TABLE sync_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_config_id UUID NOT NULL REFERENCES sync_configurations(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled', 'paused')),
    sync_type VARCHAR(50) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    estimated_records INTEGER DEFAULT 0,
    processed_records INTEGER DEFAULT 0,
    successful_records INTEGER DEFAULT 0,
    failed_records INTEGER DEFAULT 0,
    skipped_records INTEGER DEFAULT 0,
    conflict_records INTEGER DEFAULT 0,
    error_message TEXT,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    sync_stats JSONB DEFAULT '{}'::jsonb,
    execution_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync records table for tracking individual record operations
CREATE TABLE sync_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_session_id UUID NOT NULL REFERENCES sync_sessions(id) ON DELETE CASCADE,
    record_id VARCHAR(500) NOT NULL,
    table_name VARCHAR(255),
    operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE', 'NO_OP', 'CONFLICT')),
    source_data JSONB,
    target_data JSONB,
    merged_data JSONB,
    conflict_resolution VARCHAR(50),
    resolution_details JSONB,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'success', 'failed', 'conflicted', 'skipped')),
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    checksum_source VARCHAR(128),
    checksum_target VARCHAR(128),
    checksum_merged VARCHAR(128),
    processing_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync conflicts table for managing conflicts
CREATE TABLE sync_conflicts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_session_id UUID NOT NULL REFERENCES sync_sessions(id) ON DELETE CASCADE,
    sync_record_id UUID NOT NULL REFERENCES sync_records(id) ON DELETE CASCADE,
    record_id VARCHAR(500) NOT NULL,
    table_name VARCHAR(255),
    conflict_type VARCHAR(50) NOT NULL CHECK (conflict_type IN ('data_mismatch', 'version_conflict', 'foreign_key_constraint', 'unique_constraint', 'custom')),
    source_data JSONB,
    target_data JSONB,
    suggested_resolution JSONB,
    conflict_severity VARCHAR(50) DEFAULT 'medium' CHECK (conflict_severity IN ('low', 'medium', 'high', 'critical')),
    status VARCHAR(50) DEFAULT 'unresolved' CHECK (status IN ('unresolved', 'auto_resolved', 'manually_resolved', 'skipped', 'escalated')),
    resolution_strategy VARCHAR(50),
    resolved_data JSONB,
    resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    auto_resolution_attempted BOOLEAN DEFAULT false,
    auto_resolution_success BOOLEAN,
    escalation_required BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync transformations table for data transformation rules
CREATE TABLE sync_transformations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_config_id UUID NOT NULL REFERENCES sync_configurations(id) ON DELETE CASCADE,
    source_field VARCHAR(255),
    target_field VARCHAR(255),
    transformation_type VARCHAR(50) NOT NULL CHECK (transformation_type IN ('map', 'convert', 'calculate', 'format', 'validate', 'custom')),
    transformation_rule JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    execution_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync monitoring table for monitoring sync health
CREATE TABLE sync_monitoring (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_config_id UUID REFERENCES sync_configurations(id) ON DELETE CASCADE,
    metric_type VARCHAR(100) NOT NULL,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_unit VARCHAR(50),
    threshold_value DECIMAL(15,4),
    threshold_operator VARCHAR(10) CHECK (threshold_operator IN ('>', '<', '>=', '<=', '=', '!=')),
    alert_triggered BOOLEAN DEFAULT false,
    alert_level VARCHAR(50) DEFAULT 'info' CHECK (alert_level IN ('debug', 'info', 'warning', 'error', 'critical')),
    metadata JSONB DEFAULT '{}'::jsonb,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sync alerts table for tracking alerts and notifications
CREATE TABLE sync_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sync_config_id UUID REFERENCES sync_configurations(id) ON DELETE CASCADE,
    sync_session_id UUID REFERENCES sync_sessions(id) ON DELETE CASCADE,
    sync_conflict_id UUID REFERENCES sync_conflicts(id) ON DELETE SET NULL,
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    title VARCHAR(255) NOT NULL,
    message TEXT,
    notification_channels JSONB DEFAULT '[]'::jsonb,
    notification_sent_at TIMESTAMP WITH TIME ZONE,
    acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_data_sources_source_type ON data_sources(source_type);
CREATE INDEX idx_data_sources_status ON data_sources(status);
CREATE INDEX idx_data_sources_created_by ON data_sources(created_by);

CREATE INDEX idx_sync_configurations_source_id ON sync_configurations(source_id);
CREATE INDEX idx_sync_configurations_target_id ON sync_configurations(target_id);
CREATE INDEX idx_sync_configurations_sync_type ON sync_configurations(sync_type);
CREATE INDEX idx_sync_configurations_active ON sync_configurations(is_active);

CREATE INDEX idx_data_change_log_source_id ON data_change_log(source_id);
CREATE INDEX idx_data_change_log_timestamp ON data_change_log(timestamp);
CREATE INDEX idx_data_change_log_record_id ON data_change_log(record_id);
CREATE INDEX idx_data_change_log_sync_batch ON data_change_log(sync_batch_id);

CREATE INDEX idx_sync_sessions_sync_config_id ON sync_sessions(sync_config_id);
CREATE INDEX idx_sync_sessions_status ON sync_sessions(status);
CREATE INDEX idx_sync_sessions_started_at ON sync_sessions(started_at);

CREATE INDEX idx_sync_records_sync_session_id ON sync_records(sync_session_id);
CREATE INDEX idx_sync_records_status ON sync_records(status);
CREATE INDEX idx_sync_records_conflict ON sync_records(conflict_resolution);
CREATE INDEX idx_sync_records_record_id ON sync_records(record_id);

CREATE INDEX idx_sync_conflicts_sync_session_id ON sync_conflicts(sync_session_id);
CREATE INDEX idx_sync_conflicts_status ON sync_conflicts(status);
CREATE INDEX idx_sync_conflicts_severity ON sync_conflicts(conflict_severity);
CREATE INDEX idx_sync_conflicts_resolved_by ON sync_conflicts(resolved_by);

CREATE INDEX idx_sync_transformations_sync_config_id ON sync_transformations(sync_config_id);
CREATE INDEX idx_sync_transformations_active ON sync_transformations(is_active);

CREATE INDEX idx_sync_monitoring_metric_type ON sync_monitoring(metric_type);
CREATE INDEX idx_sync_monitoring_recorded_at ON sync_monitoring(recorded_at);
CREATE INDEX idx_sync_monitoring_alert_triggered ON sync_monitoring(alert_triggered);

CREATE INDEX idx_sync_alerts_severity ON sync_alerts(severity);
CREATE INDEX idx_sync_alerts_active ON sync_alerts(is_active);
CREATE INDEX idx_sync_alerts_acknowledged_by ON sync_alerts(acknowledged_by);

-- Create updated_at triggers for all tables
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_data_sources_updated_at BEFORE UPDATE ON data_sources FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_configurations_updated_at BEFORE UPDATE ON sync_configurations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_sessions_updated_at BEFORE UPDATE ON sync_sessions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_records_updated_at BEFORE UPDATE ON sync_records FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_conflicts_updated_at BEFORE UPDATE ON sync_conflicts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_transformations_updated_at BEFORE UPDATE ON sync_transformations FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_sync_alerts_updated_at BEFORE UPDATE ON sync_alerts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Create functions for common operations
CREATE OR REPLACE FUNCTION calculate_sync_progress(session_id UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    total_records INTEGER;
    processed_records INTEGER;
BEGIN
    SELECT estimated_records, processed_records 
    INTO total_records, processed_records
    FROM sync_sessions WHERE id = session_id;
    
    IF total_records IS NULL OR total_records = 0 THEN
        RETURN 0.00;
    END IF;
    
    RETURN ROUND((processed_records::DECIMAL / total_records::DECIMAL) * 100, 2);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_sync_stats(session_id UUID)
RETURNS JSONB AS $$
DECLARE
    stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'total_records', COALESCE(estimated_records, 0),
        'processed_records', COALESCE(processed_records, 0),
        'successful_records', COALESCE(successful_records, 0),
        'failed_records', COALESCE(failed_records, 0),
        'conflict_records', COALESCE(conflict_records, 0),
        'skipped_records', COALESCE(skipped_records, 0),
        'progress_percentage', calculate_sync_progress(session_id),
        'execution_time_ms', COALESCE(execution_time_ms, 0),
        'started_at', started_at,
        'completed_at', completed_at
    )
    INTO stats
    FROM sync_sessions WHERE id = session_id;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql;