// Data Versioning Components Export
export { default as DataVersioningDashboard } from './DataVersioningDashboard';
export { default as VersionTimeline } from './VersionTimeline';
export { default as ChangeDetection } from './ChangeDetection';
export { default as RollbackManager } from './RollbackManager';
export { default as BranchVisualization } from './BranchVisualization';
export { default as ImpactAnalysis } from './ImpactAnalysis';
export { default as BackupManager } from './BackupManager';

// Component Information
export const COMPONENT_INFO = {
  DataVersioningDashboard: {
    description: 'Main dashboard for data versioning and change tracking',
    features: [
      'Version statistics overview',
      'Risk level assessment',
      'Integrated navigation to all features',
      'Real-time system health monitoring'
    ]
  },
  VersionTimeline: {
    description: 'Visual timeline of data versions with filtering and search',
    features: [
      'Interactive timeline visualization',
      'Branch-aware version tracking',
      'Advanced filtering options',
      'Multiple view modes (timeline, list, details)'
    ]
  },
  ChangeDetection: {
    description: 'Advanced change detection between data versions',
    features: [
      'Multiple input modes (paste, upload, version compare)',
      'Configurable diff algorithms',
      'Export capabilities (JSON, CSV, HTML)',
      'Severity-based change classification'
    ]
  },
  RollbackManager: {
    description: 'Point-in-time recovery and rollback operations',
    features: [
      'Automated rollback planning',
      'Impact analysis before rollback',
      'Step-by-step execution monitoring',
      'Recovery point management'
    ]
  },
  BranchVisualization: {
    description: 'Interactive branch management and merge operations',
    features: [
      'Visual branch tree representation',
      'Interactive merge conflict resolution',
      'Branch protection settings',
      'Merge operation tracking'
    ]
  },
  ImpactAnalysis: {
    description: 'Comprehensive change impact analysis',
    features: [
      'Multi-dimensional impact assessment',
      'Dependency analysis',
      'Business impact calculation',
      'Mitigation plan generation'
    ]
  },
  BackupManager: {
    description: 'Automated backup and disaster recovery management',
    features: [
      'Multiple backup types (Full, Incremental, Differential)',
      'Automated scheduling',
      'Disaster recovery planning',
      'Recovery point management'
    ]
  }
};

// Usage Examples
export const USAGE_EXAMPLES = {
  basic: `
import { DataVersioningDashboard } from './components/DataVersioning';

function App() {
  return (
    <DataVersioningDashboard 
      entityType="user" 
      entityId="123" 
    />
  );
}
  `,
  advanced: `
import { 
  DataVersioningDashboard,
  ChangeDetection,
  RollbackManager,
  ImpactAnalysis 
} from './components/DataVersioning';

function AdvancedVersioning() {
  const handleChangesDetected = (changes) => {
    console.log('Changes detected:', changes);
  };

  const handleRollbackComplete = (result) => {
    if (result.success) {
      console.log('Rollback successful:', result.rollbackSnapshot);
    }
  };

  return (
    <div className="versioning-workspace">
      <DataVersioningDashboard 
        entityType="product"
        onVersionSelect={(version) => console.log('Selected:', version)}
      />
      
      <ChangeDetection 
        entityType="product"
        onChangesDetected={handleChangesDetected}
      />
      
      <RollbackManager 
        entityType="product"
        onRollbackComplete={handleRollbackComplete}
      />
    </div>
  );
}
  `
};

// Configuration Options
export const CONFIGURATION = {
  defaultSettings: {
    autoRefresh: true,
    refreshInterval: 30000, // 30 seconds
    maxVersions: 100,
    enableNotifications: true,
    defaultBranch: 'main'
  },
  themes: {
    light: 'versioning-light-theme',
    dark: 'versioning-dark-theme',
    auto: 'versioning-auto-theme'
  },
  layout: {
    compact: 'versioning-compact-layout',
    comfortable: 'versioning-comfortable-layout',
    spacious: 'versioning-spacious-layout'
  }
};

// API Integration Helpers
export const API_ENDPOINTS = {
  versions: '/api/data-versioning/versions',
  changes: '/api/data-versioning/changes',
  branches: '/api/data-versioning/branches',
  merges: '/api/data-versioning/merges',
  backups: '/api/data-versioning/backups',
  impact: '/api/data-versioning/impact',
  rollback: '/api/data-versioning/rollback'
};

// Export all types for external use
export type {
  DataVersion,
  ChangeRecord,
  Branch,
  MergeOperation,
  ImpactAnalysisResult,
  BackupJob,
  RecoveryPoint
} from './types';

// Version Information
export const VERSION_INFO = {
  version: '1.0.0',
  components: 7,
  features: 45,
  lastUpdated: '2025-10-31'
};