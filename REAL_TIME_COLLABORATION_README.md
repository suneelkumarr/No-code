# Real-Time Collaboration System

A comprehensive real-time collaboration system for the AI platform that enables multiple users to work together on projects simultaneously with live cursor tracking, collaborative editing, voice/video chat, and more.

## 🚀 Features

### 1. Database Schema
- **Collaboration Sessions**: Track active collaboration sessions per project
- **User Presence**: Real-time presence indicators (online, offline, away, busy)
- **Live Cursors**: Track and display user cursor positions in real-time
- **Collaborative Operations**: Operational Transformation for conflict-free editing
- **Comments & Annotations**: Threaded commenting system with position tracking
- **Project Permissions**: Role-based access control (owner, editor, viewer)
- **Activity Logging**: Comprehensive activity tracking and notifications
- **Voice/Video Chat**: WebRTC-based communication features
- **File Sharing**: Collaborative file sharing within sessions

### 2. Backend Services (collaborationService.ts)

#### Core Classes
- **CollaborationService**: Main service handling WebSocket connections and real-time events
- **OperationalTransform**: Implements OT algorithm for conflict resolution
- **Event Management**: Comprehensive event system for all collaboration activities

#### Key Methods
- `createSession()`: Create new collaboration sessions
- `handleOperation()`: Process collaborative editing operations with OT
- `handleCursorMove()`: Track and broadcast cursor positions
- `handlePresenceUpdate()`: Manage user presence states
- `handleProjectSharing()`: Manage project permissions and sharing

#### WebSocket Events
**Client to Server:**
- `join-session`: Join a collaboration session
- `leave-session`: Leave a collaboration session
- `cursor-move`: Update cursor position
- `operation`: Send collaborative editing operation
- `presence-update`: Update presence status
- `add-comment`: Add comment or annotation
- `share-project`: Share project with users

**Server to Client:**
- `session-joined`: Confirmation of session join
- `user-joined`: Notify when user joins
- `user-left`: Notify when user leaves
- `cursor-moved`: Broadcast cursor position updates
- `operation-applied`: Broadcast editing operations
- `presence-updated`: Broadcast presence changes
- `comment-added`: Broadcast new comments
- `project-shared`: Notify of permission changes

### 3. Frontend Components

#### CollaborationWorkspace.tsx
Main collaboration interface that orchestrates all features:
- Real-time WebSocket connection management
- Participant management and presence display
- Activity feed and notifications
- Integration with all collaboration features

#### LiveCursors.tsx
Real-time cursor tracking with visual indicators:
- Canvas-based cursor rendering
- Smooth cursor animations
- User identification with colored cursors
- Auto-hide for inactive cursors

#### PresenceIndicator.tsx
User presence status display:
- Visual status indicators (online, away, busy, offline)
- Color-coded status badges
- Tooltip descriptions

#### CommentsPanel.tsx
Collaborative commenting system:
- Real-time comment synchronization
- Threaded comment support
- Comment resolution tracking
- Position-based commenting

#### ProjectSharing.tsx
Project permission management:
- User invitation system
- Role-based permission assignment
- Share link generation
- Permission revocation

#### ActivityFeed.tsx
Real-time activity tracking:
- Live activity notifications
- Expandable activity list
- Activity type categorization
- Timestamp display

#### VoiceVideoChat.tsx
WebRTC-based communication:
- Audio/video calling
- Screen sharing
- Participant management
- Volume and media controls

### 4. Operational Transformation (OT)

The system implements Operational Transformation to handle concurrent edits:

```typescript
class OperationalTransform {
  transform(op1: CollaborativeOperation, op2: CollaborativeOperation): [CollaborativeOperation, CollaborativeOperation]
  addOperation(operation: CollaborativeOperation): void
  getOperations(): CollaborativeOperation[]
}
```

**Operation Types:**
- `insert`: Insert text/content at position
- `delete`: Delete content at position
- `retain`: Keep content unchanged
- `format`: Apply formatting changes

### 5. Real-time Features

#### Live Cursor Tracking
- Sub-100ms cursor position updates
- Color-coded user identification
- Smooth animations and transitions
- Auto-cleanup for disconnected users

#### Presence Management
- Real-time presence status updates
- Automatic offline detection
- Activity-based presence hints
- Presence history tracking

#### Collaborative Editing
- Operational Transformation for conflict resolution
- Real-time operation synchronization
- Operation acknowledgment system
- History and rollback capabilities

#### Comments & Annotations
- Position-accurate commenting
- Threaded comment discussions
- Comment resolution workflow
- Real-time comment synchronization

### 6. Voice/Video Integration

#### WebRTC Features
- Peer-to-peer audio/video calls
- Screen sharing capabilities
- Mute/unmute controls
- Camera on/off controls
- Volume control and speaker management

#### Session Management
- Multi-participant call support
- Automatic participant detection
- Call quality monitoring
- Connection state management

### 7. Permission System

#### Role-Based Access Control
- **Owner**: Full project control including deletion and sharing
- **Editor**: Can edit project content and add comments
- **Viewer**: Read-only access to project content

#### Permission Management
- Granular permission assignment
- Permission inheritance
- Temporary access links
- Audit trail for permission changes

### 8. Database Schema

The collaboration system uses the following main tables:

- `collaboration_sessions`: Session management
- `user_presence`: Real-time presence tracking
- `collaborative_operations`: OT operation history
- `collaboration_comments`: Comments and annotations
- `project_permissions`: Role-based access control
- `collaboration_activity`: Activity logging
- `collaboration_notifications`: Real-time notifications
- `chat_sessions`: Voice/video chat sessions
- `chat_participants`: Chat participant tracking
- `collaboration_files`: Shared file management

## 🛠 Installation & Setup

### Backend Setup
1. Run the collaboration migration:
```sql
\i backend/database/collaboration_migration.sql
```

2. Install dependencies:
```bash
cd backend
npm install socket.io socket.io-client
```

3. Start the collaboration service:
```typescript
import CollaborationService from './src/services/collaborationService';

const httpServer = createServer();
const collaborationService = new CollaborationService(httpServer);

httpServer.listen(3001, () => {
  console.log('Collaboration server running on port 3001');
});
```

### Frontend Setup
1. Install dependencies:
```bash
cd frontend
npm install socket.io-client date-fns sonner
```

2. Use the collaboration components:
```typescript
import { CollaborationWorkspace } from '@/components/Collaboration';

const currentUser = {
  id: 'user-1',
  name: 'John Doe',
  email: 'john@example.com',
  color: '#3b82f6'
};

<CollaborationWorkspace
  sessionId="session-1"
  projectId="project-1"
  currentUser={currentUser}
  onUserJoined={(user) => console.log('User joined:', user)}
  onOperationApplied={(operation) => console.log('Operation:', operation)}
/>
```

## 📡 API Reference

### WebSocket Events

#### Connection Events
```typescript
// Client connects
socket.on('connect', () => {
  console.log('Connected to collaboration server');
});

// Client disconnects
socket.on('disconnect', () => {
  console.log('Disconnected from collaboration server');
});
```

#### Session Management
```typescript
// Join session
socket.emit('join-session', {
  sessionId: 'session-1',
  user: currentUser
});

// Leave session
socket.emit('leave-session', {
  sessionId: 'session-1'
});
```

#### Cursor Tracking
```typescript
// Update cursor position
socket.emit('cursor-move', {
  sessionId: 'session-1',
  position: { x: 100, y: 200 }
});

// Receive cursor updates
socket.on('cursor-moved', ({ cursor }) => {
  console.log('User cursor moved:', cursor);
});
```

#### Collaborative Editing
```typescript
// Send operation
socket.emit('operation', {
  sessionId: 'session-1',
  operation: {
    type: 'insert',
    position: 10,
    content: 'Hello World',
    userId: currentUser.id
  }
});

// Receive operations
socket.on('operation-applied', ({ operation }) => {
  console.log('Operation applied:', operation);
});
```

### REST API (Future Enhancement)
```typescript
// Create collaboration session
POST /api/collaboration/sessions
{
  "projectId": "project-1",
  "name": "My Session",
  "createdBy": "user-1"
}

// Get session details
GET /api/collaboration/sessions/:sessionId

// Update permissions
PUT /api/collaboration/permissions
{
  "projectId": "project-1",
  "userId": "user-2",
  "role": "editor"
}
```

## 🔧 Configuration

### Environment Variables
```bash
# Backend
REACT_APP_BACKEND_URL=http://localhost:3001
SOCKET_IO_CORS_ORIGIN=http://localhost:5173

# Frontend
REACT_APP_COLLABORATION_WS_URL=ws://localhost:3001
```

### Socket.IO Configuration
```typescript
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling']
});
```

## 🧪 Testing

### Unit Tests
```typescript
// Test operational transformation
describe('OperationalTransform', () => {
  it('should transform concurrent insert operations', () => {
    const ot = new OperationalTransform();
    const op1 = { type: 'insert', position: 5, content: 'Hello' };
    const op2 = { type: 'insert', position: 7, content: 'World' };
    
    const [transformed1, transformed2] = ot.transform(op1, op2);
    
    expect(transformed1.position).toBe(5);
    expect(transformed2.position).toBe(12);
  });
});
```

### Integration Tests
```typescript
// Test collaboration session
describe('Collaboration Session', () => {
  it('should handle user joining and leaving', async () => {
    const session = collaborationService.createSession('project-1', 'user-1', 'Test Session');
    
    const participants = await collaborationService.getSessionParticipants(session.id);
    expect(participants).toHaveLength(0);
    
    // Simulate user joining
    await collaborationService.addParticipant(session.id, 'user-2');
    const updatedParticipants = await collaborationService.getSessionParticipants(session.id);
    expect(updatedParticipants).toHaveLength(1);
  });
});
```

## 🔐 Security Considerations

### Authentication & Authorization
- JWT-based user authentication
- Role-based permission checks
- Session-based access control
- Secure WebSocket connections

### Data Protection
- Input sanitization for operations
- XSS protection for comments
- Rate limiting for operations
- Secure file upload handling

### Privacy
- User presence visibility controls
- Comment privacy settings
- Session recording permissions
- Data retention policies

## 📊 Performance Optimization

### Real-time Performance
- Sub-100ms latency for cursor updates
- Optimized WebSocket message queuing
- Efficient operational transformation
- Memory management for inactive sessions

### Scalability
- Horizontal scaling with Redis adapter
- Database connection pooling
- Cache frequently accessed session data
- Background job processing for cleanup

### Monitoring
- Real-time performance metrics
- WebSocket connection monitoring
- Database query optimization
- Error tracking and alerting

## 🚀 Future Enhancements

### Planned Features
1. **Advanced OT Algorithm**: Implement more sophisticated conflict resolution
2. **Offline Support**: Local collaboration with sync when online
3. **Mobile App Integration**: Native mobile collaboration support
4. **AI-Powered Features**: Smart suggestions and automated conflict resolution
5. **Integration APIs**: Third-party tool integrations
6. **Advanced Analytics**: Collaboration patterns and productivity metrics

### Performance Improvements
1. **WebRTC Optimization**: Better audio/video quality
2. **Memory Optimization**: Reduced memory footprint for large sessions
3. **Network Optimization**: Compression and delta synchronization
4. **Database Optimization**: Advanced indexing and query optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📝 License

This collaboration system is part of the AI platform and follows the same license terms.

---

This real-time collaboration system provides a comprehensive foundation for multi-user collaborative editing with modern web technologies and best practices for real-time communication.