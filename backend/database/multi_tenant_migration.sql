-- Multi-tenant Architecture Database Migration
-- Creates the necessary tables for multi-tenant functionality

-- Create tenants table
CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    config JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for tenants table
CREATE INDEX IF NOT EXISTS idx_tenants_subdomain ON tenants(subdomain);
CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_created_at ON tenants(created_at);

-- Create tenant_usage table for tracking resource usage
CREATE TABLE IF NOT EXISTS tenant_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    resource VARCHAR(50) NOT NULL,
    amount DECIMAL NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for tenant_usage table
CREATE INDEX IF NOT EXISTS idx_tenant_usage_tenant_id ON tenant_usage(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_usage_timestamp ON tenant_usage(timestamp);
CREATE INDEX IF NOT EXISTS idx_tenant_usage_resource ON tenant_usage(resource);
CREATE INDEX IF NOT EXISTS idx_tenant_usage_tenant_resource_timestamp ON tenant_usage(tenant_id, resource, timestamp);

-- Create audit_logs table for security and compliance
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    user_id UUID,
    user_name VARCHAR(255),
    details JSONB,
    ip VARCHAR(45),
    user_agent TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'success',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for audit_logs table
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_status ON audit_logs(status);

-- Create migration_plans table for data migration management
CREATE TABLE IF NOT EXISTS migration_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    source_env VARCHAR(50) NOT NULL,
    target_env VARCHAR(50) NOT NULL,
    data_size DECIMAL,
    records INTEGER,
    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estimated_completion TIMESTAMP,
    completed_at TIMESTAMP,
    operations JSONB,
    progress INTEGER DEFAULT 0,
    error_message TEXT
);

-- Create indexes for migration_plans table
CREATE INDEX IF NOT EXISTS idx_migration_plans_tenant_id ON migration_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_migration_plans_status ON migration_plans(status);
CREATE INDEX IF NOT EXISTS idx_migration_plans_created_at ON migration_plans(created_at);

-- Create backups table for backup management
CREATE TABLE IF NOT EXISTS backups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    backup_id VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'in-progress',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    size DECIMAL,
    location VARCHAR(500),
    checksum VARCHAR(100),
    retention INTEGER DEFAULT 30,
    completed_at TIMESTAMP,
    error_message TEXT
);

-- Create indexes for backups table
CREATE INDEX IF NOT EXISTS idx_backups_tenant_id ON backups(tenant_id);
CREATE INDEX IF NOT EXISTS idx_backups_backup_id ON backups(backup_id);
CREATE INDEX IF NOT EXISTS idx_backups_status ON backups(status);
CREATE INDEX IF NOT EXISTS idx_backups_created_at ON backups(created_at);

-- Create tenant_domains table for custom domain management
CREATE TABLE IF NOT EXISTS tenant_domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    domain VARCHAR(255) UNIQUE NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT false,
    ssl_enabled BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for tenant_domains table
CREATE INDEX IF NOT EXISTS idx_tenant_domains_tenant_id ON tenant_domains(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_domains_domain ON tenant_domains(domain);
CREATE INDEX IF NOT EXISTS idx_tenant_domains_verified ON tenant_domains(verified);

-- Create api_keys table for tenant-specific API authentication
CREATE TABLE IF NOT EXISTS api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    permissions JSONB,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP,
    expires_at TIMESTAMP
);

-- Create indexes for api_keys table
CREATE INDEX IF NOT EXISTS idx_api_keys_tenant_id ON api_keys(tenant_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_active ON api_keys(active);

-- Create tenant_onboarding table for tracking onboarding progress
CREATE TABLE IF NOT EXISTS tenant_onboarding (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    plan JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    current_step INTEGER DEFAULT 0
);

-- Create indexes for tenant_onboarding table
CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_tenant_id ON tenant_onboarding(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_onboarding_status ON tenant_onboarding(status);

-- Create alerts table for usage and system alerts
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    resource VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP,
    resolved_by UUID,
    metadata JSONB
);

-- Create indexes for alerts table
CREATE INDEX IF NOT EXISTS idx_alerts_tenant_id ON alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON alerts(resolved_at);

-- Create scheduled_deletions table for backup retention management
CREATE TABLE IF NOT EXISTS scheduled_deletions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    backup_id VARCHAR(100) NOT NULL,
    delete_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    executed BOOLEAN NOT NULL DEFAULT false,
    executed_at TIMESTAMP
);

-- Create indexes for scheduled_deletions table
CREATE INDEX IF NOT EXISTS idx_scheduled_deletions_delete_at ON scheduled_deletions(delete_at);
CREATE INDEX IF NOT EXISTS idx_scheduled_deletions_executed ON scheduled_deletions(executed);

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for tenants table
DROP TRIGGER IF EXISTS update_tenants_updated_at ON tenants;
CREATE TRIGGER update_tenants_updated_at
    BEFORE UPDATE ON tenants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for tenant_domains table
DROP TRIGGER IF EXISTS update_tenant_domains_updated_at ON tenant_domains;
CREATE TRIGGER update_tenant_domains_updated_at
    BEFORE UPDATE ON tenant_domains
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create views for easier querying

-- View for active tenants with their basic information
CREATE OR REPLACE VIEW active_tenants AS
SELECT 
    id,
    name,
    subdomain,
    status,
    config,
    created_at,
    updated_at
FROM tenants
WHERE status != 'deleted';

-- View for tenant usage summary
CREATE OR REPLACE VIEW tenant_usage_summary AS
SELECT 
    tenant_id,
    resource,
    SUM(amount) as total_amount,
    COUNT(*) as usage_count,
    MIN(timestamp) as first_usage,
    MAX(timestamp) as last_usage
FROM tenant_usage
GROUP BY tenant_id, resource;

-- View for backup status summary
CREATE OR REPLACE VIEW backup_summary AS
SELECT 
    tenant_id,
    COUNT(*) as total_backups,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_backups,
    COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_backups,
    SUM(CASE WHEN status = 'completed' THEN size ELSE 0 END) as total_size,
    MAX(created_at) as latest_backup
FROM backups
GROUP BY tenant_id;

-- Create function to clean up old audit logs
CREATE OR REPLACE FUNCTION cleanup_audit_logs(tenant_uuid UUID, retention_days INTEGER DEFAULT 365)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM audit_logs 
    WHERE tenant_id = tenant_uuid 
    AND timestamp < CURRENT_TIMESTAMP - INTERVAL '1 day' * retention_days;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create function to get tenant statistics
CREATE OR REPLACE FUNCTION get_tenant_stats(tenant_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
    user_count INTEGER;
    workflow_count INTEGER;
    model_count INTEGER;
    storage_used DECIMAL;
    api_calls_count INTEGER;
BEGIN
    -- Get user count (would need to query the tenant-specific schema)
    -- This is a placeholder - in reality you'd need dynamic SQL
    user_count := 0;
    workflow_count := 0;
    model_count := 0;
    
    -- Get usage data
    SELECT COALESCE(SUM(CASE WHEN resource = 'storage' THEN amount ELSE 0 END), 0) INTO storage_used
    FROM tenant_usage
    WHERE tenant_id = tenant_uuid;
    
    SELECT COALESCE(SUM(CASE WHEN resource = 'api_calls' THEN amount ELSE 0 END), 0) INTO api_calls_count
    FROM tenant_usage
    WHERE tenant_id = tenant_uuid
    AND timestamp > CURRENT_TIMESTAMP - INTERVAL '30 days';
    
    result := json_build_object(
        'tenant_id', tenant_uuid,
        'user_count', user_count,
        'workflow_count', workflow_count,
        'model_count', model_count,
        'storage_used', storage_used,
        'api_calls_30d', api_calls_count,
        'generated_at', CURRENT_TIMESTAMP
    );
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Create function to validate tenant subdomain
CREATE OR REPLACE FUNCTION validate_subdomain(subdomain_text TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if subdomain is valid format (lowercase letters, numbers, hyphens)
    IF subdomain_text !~ '^[a-z0-9-]+$' THEN
        RETURN false;
    END IF;
    
    -- Check length (1-63 characters)
    IF LENGTH(subdomain_text) < 1 OR LENGTH(subdomain_text) > 63 THEN
        RETURN false;
    END IF;
    
    -- Check if it doesn't start or end with hyphen
    IF SUBSTRING(subdomain_text FROM 1 FOR 1) = '-' OR 
       SUBSTRING(subdomain_text FROM LENGTH(subdomain_text) FOR 1) = '-' THEN
        RETURN false;
    END IF;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Insert some initial data (optional)
-- You might want to add some default configurations or plans here

-- Grant necessary permissions
-- Note: Adjust these based on your specific user/role setup
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Comment on tables for documentation
COMMENT ON TABLE tenants IS 'Core tenant information and configuration';
COMMENT ON TABLE tenant_usage IS 'Track resource usage for billing and monitoring';
COMMENT ON TABLE audit_logs IS 'Security and compliance audit trail';
COMMENT ON TABLE migration_plans IS 'Data migration planning and tracking';
COMMENT ON TABLE backups IS 'Backup management and tracking';
COMMENT ON TABLE tenant_domains IS 'Custom domain management for tenants';
COMMENT ON TABLE api_keys IS 'Tenant-specific API key management';
COMMENT ON TABLE tenant_onboarding IS 'Track tenant onboarding progress';
COMMENT ON TABLE alerts IS 'System and usage alerts';
COMMENT ON TABLE scheduled_deletions IS 'Backup retention and cleanup scheduling';

-- Add helpful comments to columns
COMMENT ON COLUMN tenants.config IS 'JSON configuration including settings, limits, and customizations';
COMMENT ON COLUMN tenant_usage.resource IS 'Type of resource (storage, api_calls, users, etc.)';
COMMENT ON COLUMN audit_logs.status IS 'Status of the action (success, failure, warning)';
COMMENT ON COLUMN backups.type IS 'Backup type: full, incremental, or differential';
COMMENT ON COLUMN api_keys.permissions IS 'JSON array of permissions granted to this API key';

-- Create indexes for better performance on common queries
CREATE INDEX IF NOT EXISTS idx_tenant_usage_tenant_resource ON tenant_usage(tenant_id, resource);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_timestamp ON audit_logs(tenant_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_backups_tenant_status ON backups(tenant_id, status);

-- Create a function to automatically create tenant schema
CREATE OR REPLACE FUNCTION create_tenant_schema(tenant_uuid UUID, schema_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    -- Create the schema
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', schema_name);
    
    -- Create basic tables in the schema
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I.users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email VARCHAR(255) UNIQUE NOT NULL,
            name VARCHAR(255) NOT NULL,
            role VARCHAR(50) NOT NULL DEFAULT ''user'',
            status VARCHAR(20) NOT NULL DEFAULT ''active'',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )', schema_name);
        
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I.workflows (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            description TEXT,
            status VARCHAR(20) NOT NULL DEFAULT ''draft'',
            config JSONB NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )', schema_name);
        
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I.models (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(255) NOT NULL,
            type VARCHAR(50) NOT NULL,
            version VARCHAR(20) NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT ''training'',
            config JSONB NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )', schema_name);
        
    EXECUTE format('
        CREATE TABLE IF NOT EXISTS %I.audit_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            action VARCHAR(100) NOT NULL,
            user_id UUID,
            details JSONB,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )', schema_name);
    
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to drop tenant schema
CREATE OR REPLACE FUNCTION drop_tenant_schema(tenant_uuid UUID, schema_name TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    EXECUTE format('DROP SCHEMA IF EXISTS %I CASCADE', schema_name);
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Final comment
COMMENT ON FUNCTION create_tenant_schema(UUID, TEXT) IS 'Creates a new isolated schema for a tenant with basic tables';
COMMENT ON FUNCTION drop_tenant_schema(UUID, TEXT) IS 'Removes tenant schema and all associated data';