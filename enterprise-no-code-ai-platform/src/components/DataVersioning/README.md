# Data Versioning and Change Tracking System

A comprehensive data versioning and change tracking system providing snapshot-based versioning, change detection algorithms, rollback functionality, branching/merging capabilities, impact analysis, and automated backup/disaster recovery.

## 🚀 Features

### Core Features
- **Snapshot-based Versioning**: Create immutable snapshots of data at any point in time
- **Advanced Change Detection**: Compare versions using configurable diff algorithms with tolerance settings
- **Point-in-Time Recovery**: Rollback to any previous version with automated impact analysis
- **Version Branching & Merging**: Create branches for feature development and merge with conflict resolution
- **Change Impact Analysis**: Analyze downstream dependencies and business impact
- **Automated Backup & Recovery**: Scheduled backups with disaster recovery planning
- **Real-time Monitoring**: Track system health and version history

### Advanced Features
- **Schema Evolution Tracking**: Monitor database schema changes over time
- **Conflict Resolution**: Automated and manual merge conflict resolution
- **Risk Assessment**: Multi-level risk analysis for all operations
- **Performance Impact**: Query performance and resource usage analysis
- **Business Impact**: Revenue and user experience impact calculation
- **Visual Timeline**: Interactive version history with branching diagrams

## 📁 Architecture

```
backend/src/services/dataVersioningService.ts    # Core backend service
frontend/src/components/DataVersioning/          # React components
├── DataVersioningDashboard.tsx                 # Main dashboard
├── VersionTimeline.tsx                         # Version history visualization
├── ChangeDetection.tsx                         # Change comparison tools
├── RollbackManager.tsx                         # Point-in-time recovery
├── BranchVisualization.tsx                     # Branch management
├── ImpactAnalysis.tsx                          # Impact assessment
└── BackupManager.tsx                          # Backup & disaster recovery
```

## 🛠 Installation & Setup

### Backend Service

1. **Import the service** in your backend application:

```typescript
import DataVersioningService from './src/services/dataVersioningService';

// Initialize service
const versioningService = new DataVersioningService();

// Set up event listeners
versioningService.on('snapshotCreated', (snapshot) => {
  console.log('New snapshot created:', snapshot.id);
});

versioningService.on('changesDetected', ({ oldSnapshot, newSnapshot, changes }) => {
  console.log(`Detected ${changes.length} changes between versions`);
});
```

2. **Create snapshots**:

```typescript
const snapshot = await versioningService.createSnapshot(
  'user',
  'user123',
  { 
    name: 'John Doe', 
    email: 'john@example.com',
    preferences: { theme: 'dark' }
  },
  {
    userId: 'admin',
    description: 'User profile update'
  },
  undefined, // parent version
  'main' // branch name
);
```

3. **Detect changes**:

```typescript
const changes = await versioningService.detectChanges(
  oldSnapshot,
  newSnapshot,
  {
    deepComparison: true,
    ignoreFields: ['updatedAt', 'createdAt'],
    tolerance: 0.01
  }
);
```

### Frontend Components

1. **Basic Usage**:

```typescript
import { DataVersioningDashboard } from './components/DataVersioning';

function App() {
  return (
    <DataVersioningDashboard 
      entityType="user" 
      entityId="user123" 
    />
  );
}
```

2. **Advanced Usage with Callbacks**:

```typescript
import { 
  DataVersioningDashboard,
  ChangeDetection,
  RollbackManager 
} from './components/DataVersioning';

function AdvancedVersioning() {
  const handleChangesDetected = (changes) => {
    // Process detected changes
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
        entityId="prod123"
        onVersionSelect={(version) => console.log('Selected version:', version)}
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
```

## 📊 API Reference

### Data Versioning Service Methods

#### `createSnapshot(entityType, entityId, data, metadata?, parentVersion?, branchName?)`
Creates a new data snapshot.

**Parameters:**
- `entityType` (string): Type of entity (e.g., 'user', 'product')
- `entityId` (string): Unique identifier for the entity
- `data` (Record<string, any>): The data to snapshot
- `metadata` (Record<string, any>, optional): Additional metadata
- `parentVersion` (string, optional): Parent version for branching
- `branchName` (string, optional): Branch name (default: 'main')

**Returns:** Promise<DataSnapshot>

#### `detectChanges(oldSnapshot, newSnapshot, options?)`
Detects changes between two snapshots using advanced diff algorithms.

**Parameters:**
- `oldSnapshot` (DataSnapshot): Previous snapshot
- `newSnapshot` (DataSnapshot): Current snapshot
- `options` (object, optional):
  - `deepComparison` (boolean): Enable deep object comparison
  - `ignoreFields` (string[]): Fields to ignore in comparison
  - `tolerance` (number): Numerical tolerance for comparisons

**Returns:** Promise<ChangeRecord[]>

#### `rollbackToVersion(entityType, entityId, targetVersion, options?)`
Rollback to a specific version with point-in-time recovery.

**Parameters:**
- `entityType` (string): Entity type
- `entityId` (string): Entity ID
- `targetVersion` (string): Version to rollback to
- `options` (object):
  - `reason` (string): Reason for rollback
  - `createBackup` (boolean): Create backup before rollback
  - `force` (boolean): Force rollback despite risks

**Returns:** Promise<RollbackResult>

#### `createBranch(name, sourceVersion, createdBy, metadata?)`
Creates a new version branch.

#### `mergeBranches(sourceBranch, targetBranch, conflictResolver?)`
Merges changes from source branch to target branch.

#### `analyzeChangeImpact(changes)`
Analyzes the impact of proposed changes on downstream dependencies.

#### `createBackup(type, sourceVersion, description, retentionDays?)`
Creates an automated backup.

### Event System

The service emits events for real-time monitoring:

```typescript
// Listen for events
versioningService.on('snapshotCreated', (snapshot) => {
  // Handle new snapshot
});

versioningService.on('changesDetected', ({ oldSnapshot, newSnapshot, changes }) => {
  // Handle detected changes
});

versioningService.on('versionRolledBack', ({ entityType, entityId, targetVersion }) => {
  // Handle rollback completion
});

versioningService.on('branchCreated', (branch) => {
  // Handle new branch creation
});

versioningService.on('mergeCompleted', (mergeOperation) => {
  // Handle merge completion
});

versioningService.on('backupCompleted', (backupJob) => {
  // Handle backup completion
});
```

## 🎨 Component Usage

### DataVersioningDashboard

Main dashboard component providing overview and navigation.

```typescript
<DataVersioningDashboard 
  entityType="user"
  entityId="user123"
  onVersionSelect={(version) => console.log('Selected:', version)}
/>
```

**Props:**
- `entityType` (string): Type of entity to track
- `entityId` (string, optional): Specific entity ID
- `onVersionSelect` (function, optional): Callback when version is selected

### VersionTimeline

Visual timeline component for version history.

```typescript
<VersionTimeline 
  entityType="product"
  entityId="prod123"
  onVersionSelect={(version) => selectVersion(version)}
/>
```

**Features:**
- Interactive timeline visualization
- Multiple view modes (timeline, list)
- Advanced filtering and search
- Branch-aware version tracking

### ChangeDetection

Change detection and comparison component.

```typescript
<ChangeDetection 
  entityType="user"
  onChangesDetected={(changes) => processChanges(changes)}
/>
```

**Features:**
- Multiple input modes (paste, upload, version compare)
- Configurable diff algorithms
- Export capabilities (JSON, CSV, HTML)
- Severity-based classification

### RollbackManager

Point-in-time recovery and rollback management.

```typescript
<RollbackManager 
  entityType="order"
  onRollbackComplete={(result) => handleRollback(result)}
/>
```

**Features:**
- Automated rollback planning
- Impact analysis before rollback
- Step-by-step execution monitoring
- Recovery point management

### BranchVisualization

Branch management and merge operations.

```typescript
<BranchVisualization 
  entityType="user"
  onBranchMerge={(mergeOperation) => handleMerge(mergeOperation)}
/>
```

**Features:**
- Visual branch tree representation
- Interactive merge conflict resolution
- Branch protection settings
- Merge operation tracking

### ImpactAnalysis

Comprehensive change impact analysis.

```typescript
<ImpactAnalysis 
  entityType="product"
  onAnalysisComplete={(analysis) => reviewAnalysis(analysis)}
/>
```

**Features:**
- Multi-dimensional impact assessment
- Dependency analysis
- Performance impact calculation
- Business impact analysis
- Mitigation plan generation

### BackupManager

Backup and disaster recovery management.

```typescript
<BackupManager 
  entityType="user"
  onBackupComplete={(backup) => confirmBackup(backup)}
/>
```

**Features:**
- Multiple backup types (Full, Incremental, Differential)
- Automated scheduling
- Disaster recovery planning
- Recovery point management

## 🔧 Configuration

### Backend Configuration

```typescript
// Service configuration options
const config = {
  storage: {
    type: 'memory', // 'memory', 'file', 'database'
    compression: true,
    encryption: false
  },
  backup: {
    retention: 30, // days
    compression: true,
    verification: true
  },
  monitoring: {
    enableMetrics: true,
    logLevel: 'info'
  }
};
```

### Frontend Configuration

```typescript
// Component configuration
const componentConfig = {
  autoRefresh: true,
  refreshInterval: 30000, // 30 seconds
  maxVersions: 100,
  theme: 'light', // 'light', 'dark', 'auto'
  layout: 'comfortable' // 'compact', 'comfortable', 'spacious'
};
```

## 📈 Performance Considerations

### Memory Management
- Snapshots are stored efficiently with compression options
- Automatic cleanup of old versions based on retention policies
- Lazy loading of version history for large datasets

### Optimization Strategies
- Incremental backups reduce storage and processing time
- Batch operations for multiple entities
- Caching frequently accessed versions
- Background processing for heavy operations

### Monitoring
- Real-time metrics for system health
- Performance impact tracking
- Storage usage monitoring
- Operation success rates

## 🔒 Security Features

### Data Protection
- Encryption at rest for sensitive snapshots
- Access control for different operation types
- Audit logging for all operations
- Secure backup storage locations

### Backup Security
- Checksum verification for backup integrity
- Encrypted backup storage
- Secure transmission protocols
- Access logging and monitoring

## 🧪 Testing

### Unit Tests
```bash
# Run backend service tests
npm test dataVersioningService.test.ts

# Run frontend component tests
npm test DataVersioning/
```

### Integration Tests
```bash
# Run end-to-end tests
npm run test:e2e versioning
```

### Performance Tests
```bash
# Run performance benchmarks
npm run test:performance
```

## 🚀 Deployment

### Backend Deployment
1. Build the service: `npm run build`
2. Deploy to your backend infrastructure
3. Configure environment variables
4. Set up monitoring and alerting

### Frontend Deployment
1. Build the React components: `npm run build`
2. Include in your frontend application
3. Configure API endpoints
4. Set up real-time updates

## 📚 Examples

### Complete Workflow Example

```typescript
// 1. Create initial snapshot
const initialSnapshot = await versioningService.createSnapshot(
  'product',
  'prod123',
  { name: 'Widget', price: 29.99, category: 'electronics' },
  { createdBy: 'system', description: 'Initial product creation' }
);

// 2. Make changes and create new snapshot
const updatedData = { ...initialData, price: 24.99, inStock: true };
const updatedSnapshot = await versioningService.createSnapshot(
  'product',
  'prod123',
  updatedData,
  { createdBy: 'user123', description: 'Price update and stock status' },
  initialSnapshot.version
);

// 3. Detect changes
const changes = await versioningService.detectChanges(initialSnapshot, updatedSnapshot);
console.log('Changes detected:', changes);

// 4. Create branch for experimental features
const experimentalBranch = await versioningService.createBranch(
  'experimental',
  updatedSnapshot.version,
  'developer123',
  { description: 'Experimental features development' }
);

// 5. Analyze impact before major changes
const impact = await versioningService.analyzeChangeImpact([
  { type: 'UPDATE', entityType: 'product', entityId: 'prod123' }
]);
console.log('Impact analysis:', impact);

// 6. Create backup before risky operation
const backup = await versioningService.createBackup(
  'FULL',
  updatedSnapshot.version,
  'Pre-experimental backup',
  30
);

// 7. If needed, rollback to previous version
const rollbackResult = await versioningService.rollbackToVersion(
  'product',
  'prod123',
  initialSnapshot.version,
  { reason: 'Experimental features caused issues', createBackup: true }
);
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For questions and support:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

## 🔄 Changelog

### Version 1.0.0 (2025-10-31)
- Initial release
- Core versioning functionality
- Change detection algorithms
- Rollback capabilities
- Branch management
- Impact analysis
- Backup and disaster recovery
- Complete frontend components
- Comprehensive documentation

---

**Built with ❤️ for comprehensive data versioning and change tracking**