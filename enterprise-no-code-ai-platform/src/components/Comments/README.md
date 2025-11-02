# Comments and Annotations System

A comprehensive comments and annotations system for enterprise applications, built with TypeScript, React, and Node.js/PostgreSQL.

## Features

### Core Features
- ✅ **Threaded commenting system** with nested reply chains
- ✅ **@Mention functionality** with user autocomplete
- ✅ **Inline annotations** for documents and designs
- ✅ **Comment resolution** and status tracking
- ✅ **Comment search** and filtering capabilities
- ✅ **Real-time notifications** and updates
- ✅ **Comment moderation** and admin controls
- ✅ **Emoji reactions** and comment interactions
- ✅ **Comment analytics** and engagement metrics
- ✅ **Database schema** with performance optimization
- ✅ **Backend API service** with comprehensive CRUD operations
- ✅ **Frontend components** with modern React patterns

### Advanced Features
- Auto-moderation with configurable rules
- Spam detection and profanity filtering
- User reputation scoring
- Bulk moderation operations
- Export analytics (CSV/PDF)
- Real-time updates via WebSockets/SSE
- Content sanitization and security
- File attachments support
- User ban/unban functionality
- Retention policies and data cleanup

## Architecture

```
backend/
├── database/
│   └── comments_migration.sql          # Database schema
└── src/
    └── services/
        └── commentsService.ts          # Backend API service

frontend/
└── src/
    ├── components/
    │   └── Comments/
    │       ├── CommentsPanel.tsx       # Main comments interface
    │       ├── InlineAnnotations.tsx   # Document annotations
    │       ├── MentionsAutocomplete.tsx # @mentions with autocomplete
    │       ├── CommentNotifications.tsx # Real-time notifications
    │       ├── CommentAnalytics.tsx    # Analytics dashboard
    │       ├── CommentModeration.tsx   # Moderation tools
    │       └── index.ts               # Component exports
    └── services/
        └── commentsAPI.ts             # Frontend API service
```

## Database Schema

The system uses a comprehensive PostgreSQL schema with the following main tables:

### Core Tables
- **`users`** - User information and authentication
- **`comments`** - Main comment storage with threading support
- **`comment_threads`** - Thread grouping and management
- **`annotations`** - Inline annotations for documents/designs
- **`comment_mentions`** - @mention tracking and notifications
- **`comment_reactions`** - Emoji reactions system
- **`comment_notifications`** - Real-time notification queue
- **`comment_moderation_actions`** - Moderation audit trail
- **`comment_analytics`** - Aggregated metrics and analytics

### Key Features
- UUID primary keys for security
- Optimized indexes for performance
- Soft deletion support
- Audit trails for all actions
- Real-time data synchronization
- Comprehensive search capabilities

## API Endpoints

### Comments Management
```
POST   /api/comments                    # Create comment
GET    /api/comments/:id               # Get comment
PUT    /api/comments/:id               # Update comment
DELETE /api/comments/:id               # Delete comment
POST   /api/comments/search            # Search comments
```

### Thread Management
```
POST   /api/comment-threads            # Create thread
GET    /api/comment-threads/:id        # Get thread
PUT    /api/comment-threads/:id        # Update thread
POST   /api/comment-threads/resolve    # Resolve thread
GET    /api/comment-threads?context_type&context_id  # Get threads by context
```

### Mentions
```
POST   /api/mentions                   # Create mention
GET    /api/mentions/users/:user_id    # Get user mentions
PUT    /api/mentions/:id/read          # Mark mention as read
GET    /api/users/search               # Search users for autocomplete
```

### Reactions
```
POST   /api/reactions                  # Add reaction
DELETE /api/reactions                  # Remove reaction
GET    /api/comments/:id/reactions     # Get comment reactions
```

### Annotations
```
POST   /api/annotations                # Create annotation
GET    /api/annotations?target_type&target_id  # Get annotations by target
PUT    /api/annotations/:id            # Update annotation
DELETE /api/annotations/:id            # Delete annotation
```

### Notifications
```
POST   /api/notifications              # Create notification
GET    /api/notifications/users/:user_id  # Get user notifications
PUT    /api/notifications/:id/read     # Mark notification as read
PUT    /api/notifications/users/:user_id/read-all  # Mark all as read
DELETE /api/notifications/:id          # Delete notification
```

### Moderation
```
POST   /api/comments/:id/moderate      # Moderate comment
POST   /api/comments/bulk-moderate     # Bulk moderate
POST   /api/users/:id/ban             # Ban user
POST   /api/users/:id/unban           # Unban user
GET    /api/moderation/queue          # Get moderation queue
GET    /api/moderation/rules          # Get moderation rules
POST   /api/moderation/rules          # Create moderation rule
PUT    /api/moderation/rules/:id      # Update moderation rule
DELETE /api/moderation/rules/:id      # Delete moderation rule
```

### Analytics
```
GET    /api/analytics/comments         # Get comment stats
GET    /api/analytics/comments/detail  # Get detailed analytics
GET    /api/analytics/threads/top      # Get top threads
GET    /api/analytics/users/top        # Get top users
GET    /api/analytics/reactions/distribution  # Get reaction distribution
POST   /api/analytics/export          # Export analytics
```

## Frontend Components

### CommentsPanel
Main interface for threaded commenting with reply chains.

```tsx
import { CommentsPanel } from '@/components/Comments';

<CommentsPanel
  contextType="document"
  contextId="doc-123"
  currentUser={currentUser}
  onCommentCreate={handleCommentCreate}
  onThreadResolve={handleThreadResolve}
  onUserMention={handleUserMention}
/>
```

**Features:**
- Threaded comment display
- Reply chains with nesting
- Real-time updates
- Comment status indicators
- Priority and pinning
- Emoji reactions

### InlineAnnotations
Document and design annotation system with multiple annotation types.

```tsx
import { InlineAnnotations } from '@/components/Comments';

<InlineAnnotations
  targetType="document"
  targetId="doc-123"
  currentUser={currentUser}
  onAnnotationCreate={handleAnnotationCreate}
  onAnnotationUpdate={handleAnnotationUpdate}
  onAnnotationDelete={handleAnnotationDelete}
/>
```

**Features:**
- Multiple annotation types (note, highlight, underline, strikethrough, drawing)
- Visual annotation overlay
- Annotation styling and customization
- Position tracking and management
- Collaboration support

### MentionsAutocomplete
Advanced @mention system with user autocomplete.

```tsx
import { MentionsAutocomplete } from '@/components/Comments';

<MentionsAutocomplete
  value={commentContent}
  onChange={setCommentContent}
  onMentionsChange={handleMentionsChange}
  users={availableUsers}
  maxMentions={10}
  onUserSelect={handleUserSelect}
/>
```

**Features:**
- Real-time user search
- Multiple match types (username, name, email)
- Keyboard navigation
- Mention highlighting
- Notification integration
- Usage limits and validation

### CommentNotifications
Real-time notification system with filtering and settings.

```tsx
import { CommentNotifications } from '@/components/Comments';

<CommentNotifications
  userId={currentUser.id}
  onNotificationClick={handleNotificationClick}
  onMarkAsRead={handleMarkAsRead}
  onMarkAllAsRead={handleMarkAllAsRead}
  onDeleteNotification={handleDeleteNotification}
  onClearAll={handleClearAll}
  onSettingsChange={handleSettingsChange}
/>
```

**Features:**
- Real-time notification updates
- Multiple notification types
- Filtering and search
- Notification settings
- Sound notifications
- Batch operations

### CommentAnalytics
Comprehensive analytics dashboard with metrics and visualizations.

```tsx
import { CommentAnalytics } from '@/components/Comments';

<CommentAnalytics
  contextType="document"
  contextId="doc-123"
  timeRange="30d"
  onExport={handleExport}
  showDetailed={true}
  showComparisons={true}
/>
```

**Features:**
- Engagement metrics and trends
- User contribution analysis
- Reaction distribution
- Resolution performance
- Export capabilities (CSV/PDF)
- Real-time data updates

### CommentModeration
Advanced moderation tools for admins and moderators.

```tsx
import { CommentModeration } from '@/components/Comments';

<CommentModeration
  currentUser={currentUser}
  onModerateComment={handleModerateComment}
  onBanUser={handleBanUser}
  onUpdateSettings={handleUpdateSettings}
  onCreateRule={handleCreateRule}
  onUpdateRule={handleUpdateRule}
  onDeleteRule={handleDeleteRule}
/>
```

**Features:**
- Moderation queue management
- Bulk operations
- Automated rule engine
- User management
- Audit trails
- Spam detection integration

## Installation & Setup

### 1. Database Setup

Run the migration to create the database schema:

```sql
-- Copy and execute the contents of backend/database/comments_migration.sql
-- This creates all necessary tables, indexes, and functions
```

### 2. Backend Setup

Install dependencies and configure the comments service:

```bash
cd backend
npm install
```

Add the comments service to your backend application:

```typescript
// backend/src/index.ts
import { CommentsService } from './services/commentsService';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const commentsService = new CommentsService(pool);

// Register routes
app.use('/api', commentsRoutes(commentsService));
```

### 3. Frontend Setup

Install the frontend dependencies:

```bash
cd frontend
npm install
```

Import and use the comments components:

```typescript
// src/App.tsx
import { CommentsPanel } from '@/components/Comments';

function App() {
  return (
    <div>
      <CommentsPanel
        contextType="document"
        contextId="doc-123"
        currentUser={currentUser}
        // ... other props
      />
    </div>
  );
}
```

### 4. Environment Configuration

Set up environment variables:

```bash
# Backend (.env)
DATABASE_URL=postgresql://user:password@localhost:5432/comments_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-jwt-secret

# Frontend (.env)
REACT_APP_API_BASE_URL=http://localhost:3000/api
```

## Real-time Features

The system supports real-time updates using WebSockets or Server-Sent Events:

### WebSocket Events
- `comment_created` - New comment added
- `comment_updated` - Comment modified
- `comment_deleted` - Comment removed
- `mention_created` - User mentioned
- `reaction_added` - Reaction added to comment
- `notification_created` - New notification

### Client Usage

```typescript
// Subscribe to real-time updates
const unsubscribe = commentsAPI.subscribeToComments(
  'document',
  'doc-123',
  (data) => {
    // Handle real-time update
    console.log('New event:', data);
  }
);

// Cleanup
unsubscribe();
```

## Security Features

### Content Filtering
- Automatic profanity detection
- Spam detection algorithms
- Content sanitization
- XSS protection

### Access Control
- Role-based permissions
- User authentication required
- Moderator/admin roles
- Banned user management

### Data Protection
- SQL injection prevention
- Input validation
- Rate limiting
- Audit logging

## Performance Optimization

### Database Optimization
- Optimized indexes for common queries
- Efficient pagination strategies
- Connection pooling
- Query optimization

### Caching
- Redis integration for frequent queries
- Client-side caching
- CDN support for assets

### Real-time Performance
- WebSocket connection management
- Event throttling
- Efficient data structures

## Customization

### Adding Custom Reactions
```typescript
// Add to comment_reactions table
const customReactions = ['love', 'fire', 'rocket', 'star'];
```

### Custom Moderation Rules
```typescript
// Create custom moderation rules
const rule = {
  name: 'Custom Spam Detection',
  conditions: [
    { field: 'content', operator: 'contains', value: 'suspicious-link' }
  ],
  actions: [
    { type: 'auto_hide' },
    { type: 'notify_moderator' }
  ]
};
```

### Custom Notification Types
```typescript
// Add to notification_types enum
const customTypes = ['workflow_update', 'deadline_reminder'];
```

## Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### API Testing
```bash
# Test comments API
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Test comment",
    "author_id": "user-123",
    "thread_id": "thread-456",
    "context_type": "document",
    "context_id": "doc-789"
  }'
```

## Deployment

### Docker Deployment
```yaml
# docker-compose.yml
version: '3.8'
services:
  database:
    image: postgres:15
    environment:
      POSTGRES_DB: comments_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://user:password@database:5432/comments_db
    depends_on:
      - database

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

### Kubernetes Deployment
```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: comments-system
spec:
  replicas: 3
  selector:
    matchLabels:
      app: comments-system
  template:
    metadata:
      labels:
        app: comments-system
    spec:
      containers:
      - name: comments-api
        image: comments-system:latest
        ports:
        - containerPort: 3000
```

## Monitoring & Analytics

### Performance Metrics
- Comment creation time
- Search response time
- Real-time update latency
- Database query performance

### Business Metrics
- User engagement rates
- Comment resolution times
- Moderation queue health
- System utilization

### Health Checks
- Database connectivity
- Redis connection
- WebSocket connections
- API response times

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For questions and support:
- Create an issue in the repository
- Check the documentation
- Contact the development team

---

Built with ❤️ for modern enterprise applications.