# Multi-Tenant Architecture Implementation

A comprehensive multi-tenant architecture with data isolation, security, and lifecycle management.

## Overview

This multi-tenant architecture provides:
- Complete data isolation between tenants
- Tenant-specific configurations and customizations
- Secure tenant lifecycle management
- Comprehensive usage monitoring and billing
- Migration and disaster recovery capabilities
- Cross-tenant analytics and reporting

## Architecture Components

### Backend Service (`backend/src/services/multiTenantService.ts`)

The core multi-tenant service that handles:

#### 1. Tenant Management
- **Create Tenant**: Sets up isolated database schemas and initial configurations
- **Tenant Identification**: Multiple methods for identifying tenants (subdomain, domain, headers, API keys)
- **Tenant Lifecycle**: Create, suspend, reactivate, and delete tenants
- **Tenant Routing**: Intelligent request routing based on tenant context

#### 2. Data Isolation
- **Schema-based Isolation**: Each tenant gets its own database schema
- **Row-level Security**: Additional security layer for shared resources
- **Cached Tenant Context**: Redis-based tenant context caching for performance

#### 3. Security & Compliance
- **Customizable Security Policies**: Per-tenant password policies, session timeouts, 2FA requirements
- **Audit Logging**: Comprehensive audit trails for all tenant activities
- **IP Whitelisting**: Restrict access to specific IP ranges
- **Security Event Monitoring**: Track and respond to security incidents

#### 4. Usage Monitoring
- **Real-time Usage Tracking**: Monitor storage, API calls, users, and other resources
- **Usage Alerts**: Automated alerts when limits are approaching
- **Billing Integration**: Usage-based billing calculations
- **Trend Analysis**: Historical usage patterns and predictions

#### 5. Migration & Backup
- **Migration Planning**: Create detailed migration plans between environments
- **Backup Management**: Full, incremental, and differential backups
- **Data Export**: Export tenant data in multiple formats (JSON, CSV, SQL)
- **Disaster Recovery**: Automated backup retention and restore capabilities

### Frontend Components

#### 1. TenantDashboard (`TenantDashboard.tsx`)
- **Overview**: Real-time tenant statistics and health monitoring
- **Management**: Tenant configuration and settings management
- **User Management**: Manage tenant users and permissions
- **Activity Monitoring**: Recent activities and audit logs

#### 2. TenantCreation (`TenantCreation.tsx`)
- **Multi-step Onboarding**: Guided tenant creation process
- **Plan Selection**: Choose from predefined or custom plans
- **Feature Configuration**: Enable/disable features and integrations
- **Security Setup**: Configure security policies during creation

#### 3. TenantUsageAnalytics (`TenantUsageAnalytics.tsx`)
- **Real-time Dashboards**: Live usage monitoring with charts
- **Historical Trends**: Usage patterns over time
- **Resource Distribution**: Breakdown of resource utilization
- **Export Capabilities**: Download usage reports

#### 4. TenantSecuritySettings (`TenantSecuritySettings.tsx`)
- **Policy Management**: Configure password policies and security rules
- **Audit Log Viewer**: Searchable and filterable audit logs
- **Security Events**: Monitor and respond to security incidents
- **Compliance Tracking**: GDPR, SOC 2, HIPAA compliance status

#### 5. TenantMigration (`TenantMigration.tsx`)
- **Migration Planning**: Create detailed migration plans
- **Backup Management**: Create and manage backups
- **Data Export**: Export tenant data in various formats
- **Restore Operations**: Restore from backups

## Database Schema

### Core Tables

#### `tenants`
```sql
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    config JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `tenant_usage`
```sql
CREATE TABLE tenant_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    resource VARCHAR(50) NOT NULL,
    amount DECIMAL NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    action VARCHAR(100) NOT NULL,
    user_id UUID,
    details JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `migration_plans`
```sql
CREATE TABLE migration_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    source_env VARCHAR(50) NOT NULL,
    target_env VARCHAR(50) NOT NULL,
    data_size DECIMAL,
    records INTEGER,
    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estimated_completion TIMESTAMP,
    completed_at TIMESTAMP
);
```

#### `backups`
```sql
CREATE TABLE backups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    backup_id VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'in-progress',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    size DECIMAL,
    location VARCHAR(500),
    checksum VARCHAR(100),
    retention INTEGER DEFAULT 30
);
```

### Per-Tenant Schemas

Each tenant gets an isolated schema with the following structure:

```sql
-- Users table
CREATE TABLE tenant_{id}.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Workflows table
CREATE TABLE tenant_{id}.workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    config JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Models table
CREATE TABLE tenant_{id}.models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    version VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'training',
    config JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs table
CREATE TABLE tenant_{id}.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    user_id UUID,
    details JSONB,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Key Features

### 1. Data Isolation
- **Schema-level Isolation**: Each tenant operates in complete isolation
- **Row-level Security**: Additional security for shared resources
- **Encrypted Data**: All tenant data encrypted at rest and in transit

### 2. Tenant Identification
- **Subdomain-based**: `tenant.platform.com`
- **Custom Domains**: Support for tenant-owned domains
- **Header-based**: `X-Tenant-ID` headers for API calls
- **API Key Authentication**: Tenant-specific API keys

### 3. Security Features
- **Customizable Password Policies**: Per-tenant password requirements
- **Two-Factor Authentication**: Optional 2FA for all users
- **IP Whitelisting**: Restrict access to specific IP ranges
- **Session Management**: Configurable session timeouts
- **Audit Logging**: Comprehensive activity tracking

### 4. Usage Monitoring
- **Real-time Tracking**: Monitor all resource usage
- **Limit Enforcement**: Automatic enforcement of usage limits
- **Alerts**: Proactive alerts for approaching limits
- **Reporting**: Detailed usage reports and analytics

### 5. Migration & Backup
- **Environment Migration**: Migrate between environments
- **Multiple Backup Types**: Full, incremental, and differential backups
- **Data Export**: Export in JSON, CSV, or SQL formats
- **Disaster Recovery**: Automated backup retention and restore

## API Endpoints

### Tenant Management
- `POST /api/tenants` - Create new tenant
- `GET /api/tenants/:id` - Get tenant details
- `PUT /api/tenants/:id` - Update tenant
- `DELETE /api/tenants/:id` - Delete tenant
- `POST /api/tenants/:id/suspend` - Suspend tenant
- `POST /api/tenants/:id/reactivate` - Reactivate tenant

### Usage Monitoring
- `GET /api/tenants/:id/usage` - Get usage data
- `GET /api/tenants/:id/analytics` - Get analytics
- `GET /api/tenants/:id/limits` - Get current limits

### Security
- `GET /api/tenants/:id/security` - Get security settings
- `PUT /api/tenants/:id/security` - Update security settings
- `GET /api/tenants/:id/audit-logs` - Get audit logs
- `GET /api/tenants/:id/security-events` - Get security events

### Migration & Backup
- `POST /api/tenants/:id/migrations` - Create migration plan
- `GET /api/tenants/:id/migrations` - Get migration plans
- `POST /api/tenants/:id/migrations/:migrationId/execute` - Execute migration
- `POST /api/tenants/:id/backups` - Create backup
- `GET /api/tenants/:id/backups` - Get backup list
- `POST /api/tenants/:id/backups/:backupId/restore` - Restore from backup
- `POST /api/tenants/:id/export` - Export tenant data

## Configuration

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/multitenant
REDIS_URL=redis://localhost:6379

# Security
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key

# Backup
BACKUP_STORAGE_PATH=/path/to/backups
BACKUP_RETENTION_DAYS=30

# Monitoring
MONITORING_ENDPOINT=http://monitoring:8080
```

### Tenant Plans

#### Basic Plan
- 50 GB storage
- 50 users
- 25,000 API calls
- 25 workflows
- 5 models

#### Professional Plan
- 200 GB storage
- 200 users
- 100,000 API calls
- 100 workflows
- 20 models

#### Enterprise Plan
- 1,000 GB storage
- 1,000 users
- 500,000 API calls
- 500 workflows
- 100 models
- Custom limits

## Usage Examples

### Creating a New Tenant

```typescript
import { MultiTenantService } from './services/multiTenantService';

const tenantService = new MultiTenantService();

const tenantConfig = {
  name: 'Acme Corporation',
  subdomain: 'acme',
  status: 'active' as const,
  settings: {
    databaseSchema: 'tenant_acme_corp',
    timezone: 'UTC',
    language: 'en',
    currency: 'USD',
    branding: {
      logo: '/logos/acme.png',
      primaryColor: '#3b82f6',
      secondaryColor: '#10b981',
      fontFamily: 'Inter'
    },
    features: ['analytics', 'workflows', 'ai-models'],
    integrations: ['salesforce', 'slack'],
    security: {
      authenticationMethods: ['email', 'oauth'],
      sessionTimeout: 3600,
      passwordPolicy: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSymbols: false,
        preventReuse: 3
      },
      twoFactorRequired: false,
      auditLogging: true
    }
  },
  limits: {
    storageGB: 100,
    users: 100,
    apiCalls: 50000,
    dataRetention: 365,
    customDomains: 3,
    workflows: 50,
    models: 10
  },
  customizations: {
    customFields: {},
    workflows: {},
    reports: {},
    dashboards: {}
  }
};

const tenant = await tenantService.createTenant(tenantConfig);
```

### Monitoring Usage

```typescript
const usage = await tenantService.getTenantUsage(tenantId, 'monthly');

console.log('Storage Usage:', usage.storage.percentage, '%');
console.log('API Calls:', usage.apiCalls.current, '/', usage.apiCalls.limit);
console.log('Active Users:', usage.users.current);
```

### Creating a Backup

```typescript
const backup = await tenantService.createBackup(tenantId, 'full');

console.log('Backup created:', backup.backupId);
console.log('Backup location:', backup.location);
```

## Security Considerations

### Data Isolation
- Schema-level isolation prevents data leakage between tenants
- Row-level security adds additional protection
- Encrypted data at rest and in transit

### Access Control
- Tenant-specific API keys
- Role-based access control within tenants
- IP whitelisting for sensitive operations

### Audit & Compliance
- Comprehensive audit logging
- GDPR compliance features
- SOC 2 Type II certification ready
- HIPAA compliance support

## Performance Optimizations

### Caching
- Redis-based tenant context caching
- Configurable cache TTL
- Cache invalidation on updates

### Database Optimization
- Indexed tenant queries
- Connection pooling
- Read replicas for analytics

### Monitoring
- Real-time performance metrics
- Automated scaling alerts
- Resource utilization tracking

## Deployment

### Prerequisites
- PostgreSQL 12+
- Redis 6+
- Node.js 16+
- TypeScript 4+

### Installation

1. **Backend Setup**
```bash
cd backend
npm install
npm run build
npm run migrate
npm start
```

2. **Frontend Setup**
```bash
cd frontend
npm install
npm run build
npm run dev
```

3. **Database Setup**
```bash
# Run migrations
psql -d multitenant -f migrations/multi_tenant_migration.sql
```

### Docker Deployment

```yaml
version: '3.8'
services:
  database:
    image: postgres:12
    environment:
      POSTGRES_DB: multitenant
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:6
    volumes:
      - redis_data:/data

  backend:
    build: ./backend
    depends_on:
      - database
      - redis
    environment:
      DATABASE_URL: postgresql://admin:password@database:5432/multitenant
      REDIS_URL: redis://redis:6379

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

## Monitoring & Observability

### Metrics
- Tenant creation/deletion rates
- Resource utilization per tenant
- API usage patterns
- Error rates and latency

### Alerts
- High resource utilization
- Security events
- Failed migrations/backups
- Database connection issues

### Dashboards
- Tenant overview
- Resource usage trends
- Security incidents
- System health

## Testing

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:integration
```

### Load Tests
```bash
npm run test:load
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For support and questions:
- Email: support@platform.com
- Documentation: https://docs.platform.com
- GitHub Issues: https://github.com/platform/multitenant/issues