-- Project Version Control System Database Schema
-- PostgreSQL migration for comprehensive version control with branching, merging, and rollback

-- Projects table for tracking projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    repository_path TEXT NOT NULL,
    default_branch_id UUID,
    status VARCHAR(50) DEFAULT 'active', -- active, archived, deleted
    settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(team_id, name)
);

-- Branches table for tracking branches
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_default BOOLEAN DEFAULT false,
    is_protected BOOLEAN DEFAULT false,
    base_branch_id UUID REFERENCES branches(id),
    head_commit_id UUID,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    last_merged_commit_id UUID,
    merge_conflicts JSONB DEFAULT '[]'::jsonb,
    settings JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, name)
);

-- Commits table for tracking changes
CREATE TABLE commits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    parent_commit_id UUID REFERENCES commits(id),
    merge_parent_commit_id UUID REFERENCES commits(id),
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    author_name VARCHAR(255) NOT NULL,
    author_email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    hash VARCHAR(255) UNIQUE NOT NULL,
    tree_hash VARCHAR(255) NOT NULL,
    diff_summary JSONB DEFAULT '{}'::jsonb,
    file_changes JSONB DEFAULT '[]'::jsonb,
    parent_commits JSONB DEFAULT '[]'::jsonb,
    merge_type VARCHAR(50), -- merge, squash, rebase, cherry-pick
    is_merge_commit BOOLEAN DEFAULT false,
    backup_uri TEXT, -- URI for backup storage
    rollback_point BOOLEAN DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(project_id, hash)
);

-- Commit history for rollback and recovery
CREATE TABLE commit_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    commit_id UUID REFERENCES commits(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    operation_type VARCHAR(50) NOT NULL, -- commit, rollback, restore, merge
    operation_data JSONB DEFAULT '{}'::jsonb,
    snapshot_uri TEXT, -- URI for complete project snapshot
    state_diff JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project files tracking
CREATE TABLE project_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    commit_id UUID REFERENCES commits(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size_bytes BIGINT,
    content_hash VARCHAR(255),
    content_uri TEXT, -- URI for file content storage
    is_binary BOOLEAN DEFAULT false,
    encoding VARCHAR(50),
    line_count INTEGER,
    language VARCHAR(100),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(commit_id, file_path)
);

-- File diffs for change tracking
CREATE TABLE file_diffs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    file_id UUID REFERENCES project_files(id) ON DELETE CASCADE,
    commit_id UUID REFERENCES commits(id) ON DELETE CASCADE,
    previous_commit_id UUID REFERENCES commits(id),
    diff_type VARCHAR(50) NOT NULL, -- added, modified, deleted, renamed
    diff_data JSONB NOT NULL, -- structured diff information
    line_changes JSONB DEFAULT '{}'::jsonb,
    hunks JSONB DEFAULT '[]'::jsonb,
    conflict_marker VARCHAR(50),
    resolution_status VARCHAR(50) DEFAULT 'unresolved', -- unresolved, resolved, merged
    resolution_data JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Merge operations tracking
CREATE TABLE merge_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    source_branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    target_branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    source_commit_id UUID REFERENCES commits(id),
    target_commit_id UUID REFERENCES commits(id),
    merge_commit_id UUID REFERENCES commits(id),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, failed, conflicted
    conflict_count INTEGER DEFAULT 0,
    resolved_conflicts INTEGER DEFAULT 0,
    merge_strategy VARCHAR(50) DEFAULT 'auto', -- auto, manual, ours, theirs
    conflict_files JSONB DEFAULT '[]'::jsonb,
    merge_data JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Operational transformation for collaborative editing
CREATE TABLE operational_transforms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    operation_type VARCHAR(50) NOT NULL, -- insert, delete, replace, move
    operation_data JSONB NOT NULL,
    client_id UUID,
    session_id VARCHAR(255),
    transformation_sequence INTEGER,
    parent_transform_id UUID REFERENCES operational_transforms(id),
    applied BOOLEAN DEFAULT false,
    error_message TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conflict resolution tracking
CREATE TABLE conflict_resolutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merge_operation_id UUID REFERENCES merge_operations(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    conflict_type VARCHAR(50) NOT NULL, -- content, tree, merge_base
    conflict_data JSONB NOT NULL,
    resolution_strategy VARCHAR(50), -- auto, manual, ours, theirs, merge
    resolved_content TEXT,
    resolution_metadata JSONB DEFAULT '{}'::jsonb,
    resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_automated BOOLEAN DEFAULT false,
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00 for automated resolutions
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project templates with versioning
CREATE TABLE project_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    version VARCHAR(50) NOT NULL,
    template_data JSONB NOT NULL,
    file_structure JSONB DEFAULT '[]'::jsonb,
    dependencies JSONB DEFAULT '[]'::jsonb,
    configuration JSONB DEFAULT '{}'::jsonb,
    preview_images JSONB DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    is_public BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    download_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(name, version)
);

-- Template versions
CREATE TABLE template_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES project_templates(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    changelog TEXT,
    migration_instructions TEXT,
    compatibility JSONB DEFAULT '{}'::jsonb,
    breaking_changes JSONB DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(template_id, version)
);

-- Backup and disaster recovery
CREATE TABLE backup_operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    backup_type VARCHAR(50) NOT NULL, -- manual, scheduled, automatic, pre_merge
    backup_uri TEXT NOT NULL,
    backup_size_bytes BIGINT,
    compression_type VARCHAR(50),
    encryption_enabled BOOLEAN DEFAULT false,
    checksum VARCHAR(255),
    status VARCHAR(50) DEFAULT 'in_progress', -- in_progress, completed, failed
    retention_period INTEGER, -- days to retain
    restore_point_type VARCHAR(50), -- full, incremental, differential
    backup_metadata JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexes for performance optimization
CREATE INDEX idx_projects_team_id ON projects(team_id);
CREATE INDEX idx_projects_owner_id ON projects(owner_id);
CREATE INDEX idx_branches_project_id ON branches(project_id);
CREATE INDEX idx_branches_base_branch_id ON branches(base_branch_id);
CREATE INDEX idx_commits_project_id ON commits(project_id);
CREATE INDEX idx_commits_branch_id ON commits(branch_id);
CREATE INDEX idx_commits_hash ON commits(hash);
CREATE INDEX idx_commits_author_id ON commits(author_id);
CREATE INDEX idx_commits_created_at ON commits(created_at DESC);
CREATE INDEX idx_commit_history_commit_id ON commit_history(commit_id);
CREATE INDEX idx_commit_history_project_id ON commit_history(project_id);
CREATE INDEX idx_project_files_project_id ON project_files(project_id);
CREATE INDEX idx_project_files_commit_id ON project_files(commit_id);
CREATE INDEX idx_project_files_file_path ON project_files(file_path);
CREATE INDEX idx_file_diffs_file_id ON file_diffs(file_id);
CREATE INDEX idx_file_diffs_commit_id ON file_diffs(commit_id);
CREATE INDEX idx_merge_operations_project_id ON merge_operations(project_id);
CREATE INDEX idx_merge_operations_status ON merge_operations(status);
CREATE INDEX idx_operational_transforms_project_id ON operational_transforms(project_id);
CREATE INDEX idx_operational_transforms_applied ON operational_transforms(applied);
CREATE INDEX idx_conflict_resolutions_merge_operation_id ON conflict_resolutions(merge_operation_id);
CREATE INDEX idx_backup_operations_project_id ON backup_operations(project_id);
CREATE INDEX idx_backup_operations_status ON backup_operations(status);
CREATE INDEX idx_backup_operations_scheduled_at ON backup_operations(scheduled_at);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON branches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_commits_updated_at BEFORE UPDATE ON commits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_project_templates_updated_at BEFORE UPDATE ON project_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate commit hash
CREATE OR REPLACE FUNCTION generate_commit_hash(
    project_id UUID,
    branch_id UUID,
    parent_commit_id UUID,
    author_name VARCHAR,
    author_email VARCHAR,
    message TEXT,
    timestamp TIMESTAMP WITH TIME ZONE
) RETURNS VARCHAR AS $$
DECLARE
    hash_input TEXT;
    commit_hash VARCHAR;
BEGIN
    hash_input := project_id::text || branch_id::text || 
                  COALESCE(parent_commit_id::text, '') ||
                  author_name || author_email || message || timestamp::text;
    commit_hash := encode(digest(hash_input, 'sha256'), 'hex');
    RETURN commit_hash;
END;
$$ LANGUAGE plpgsql;

-- Function to validate branch names
CREATE OR REPLACE FUNCTION validate_branch_name(branch_name VARCHAR)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if branch name is valid (no spaces, special chars except - and _)
    RETURN branch_name ~ '^[a-zA-Z0-9_-]+$';
END;
$$ LANGUAGE plpgsql;