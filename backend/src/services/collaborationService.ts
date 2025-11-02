import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import { EventEmitter } from 'events';

// Types for collaboration system
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

export interface CollaborationSession {
  id: string;
  projectId: string;
  name: string;
  createdBy: string;
  participants: User[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CursorPosition {
  userId: string;
  x: number;
  y: number;
  color: string;
  timestamp: Date;
}

export interface PresenceStatus {
  userId: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen: Date;
  currentActivity?: string;
}

export interface CollaborativeOperation {
  id: string;
  userId: string;
  type: 'insert' | 'delete' | 'retain' | 'format';
  position: number;
  content?: string;
  length?: number;
  attributes?: Record<string, any>;
  timestamp: Date;
  sessionId: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  position?: {
    line: number;
    column: number;
  };
  thread?: Comment[];
  createdAt: Date;
  resolved: boolean;
  sessionId: string;
}

export interface ProjectPermissions {
  projectId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  permissions: string[];
  grantedBy: string;
  grantedAt: Date;
}

// Operational Transformation implementation
class OperationalTransform {
  private operations: CollaborativeOperation[] = [];

  // Transform two operations against each other
  transform(op1: CollaborativeOperation, op2: CollaborativeOperation): [CollaborativeOperation, CollaborativeOperation] {
    const transformedOp1 = { ...op1 };
    const transformedOp2 = { ...op2 };

    // Handle insert vs insert
    if (op1.type === 'insert' && op2.type === 'insert') {
      if (op1.position <= op2.position) {
        transformedOp2.position += op1.content?.length || 0;
      } else {
        transformedOp1.position += op2.content?.length || 0;
      }
    }

    // Handle insert vs delete
    if (op1.type === 'insert' && op2.type === 'delete') {
      if (op1.position <= op2.position) {
        transformedOp2.position += op1.content?.length || 0;
      } else if (op1.position > op2.position) {
        transformedOp1.position -= op2.length || 0;
      }
    }

    // Handle delete vs insert
    if (op1.type === 'delete' && op2.type === 'insert') {
      if (op2.position <= op1.position) {
        transformedOp1.position += op2.content?.length || 0;
      } else if (op2.position > op1.position) {
        transformedOp2.position -= op1.length || 0;
      }
    }

    // Handle delete vs delete
    if (op1.type === 'delete' && op2.type === 'delete') {
      if (op1.position < op2.position) {
        transformedOp2.position -= op1.length || 0;
      } else if (op1.position > op2.position) {
        transformedOp1.position -= op2.length || 0;
      }
    }

    return [transformedOp1, transformedOp2];
  }

  addOperation(operation: CollaborativeOperation): void {
    this.operations.push(operation);
  }

  getOperations(): CollaborativeOperation[] {
    return [...this.operations];
  }

  clearOperations(): void {
    this.operations = [];
  }
}

// Real-time collaboration service
export class CollaborationService extends EventEmitter {
  private io: SocketIOServer;
  private sessions: Map<string, CollaborationSession> = new Map();
  private userSessions: Map<string, Set<string>> = new Map(); // userId -> sessionIds
  private cursors: Map<string, Map<string, CursorPosition>> = new Map(); // sessionId -> userId -> cursor
  private presence: Map<string, Map<string, PresenceStatus>> = new Map(); // sessionId -> userId -> presence
  private operations: Map<string, OperationalTransform> = new Map(); // sessionId -> OT
  private comments: Map<string, Comment[]> = new Map(); // sessionId -> comments
  private projectPermissions: Map<string, ProjectPermissions> = new Map(); // projectId -> userId -> permissions

  constructor(httpServer: any) {
    super();
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"]
      }
    });
    
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket) => {
      console.log('User connected:', socket.id);

      // Join collaboration session
      socket.on('join-session', async (data: { sessionId: string, user: User }) => {
        await this.handleJoinSession(socket, data);
      });

      // Leave collaboration session
      socket.on('leave-session', async (data: { sessionId: string }) => {
        await this.handleLeaveSession(socket, data);
      });

      // Cursor position updates
      socket.on('cursor-move', (data: { sessionId: string, position: { x: number, y: number } }) => {
        this.handleCursorMove(socket, data);
      });

      // Collaborative operations
      socket.on('operation', (data: { sessionId: string, operation: Omit<CollaborativeOperation, 'id' | 'timestamp'> }) => {
        this.handleOperation(socket, data);
      });

      // Presence updates
      socket.on('presence-update', (data: { sessionId: string, status: PresenceStatus }) => {
        this.handlePresenceUpdate(socket, data);
      });

      // Comments
      socket.on('add-comment', (data: { sessionId: string, comment: Omit<Comment, 'id' | 'createdAt'> }) => {
        this.handleAddComment(socket, data);
      });

      // Project sharing
      socket.on('share-project', (data: { projectId: string, userId: string, role: string, grantedBy: string }) => {
        this.handleProjectSharing(socket, data);
      });

      // Disconnect
      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private async handleJoinSession(socket: any, data: { sessionId: string, user: User }): Promise<void> {
    const { sessionId, user } = data;
    
    try {
      // Check permissions if needed
      if (await this.hasPermission(user.id, sessionId, 'view')) {
        socket.join(sessionId);
        
        // Update user sessions tracking
        if (!this.userSessions.has(user.id)) {
          this.userSessions.set(user.id, new Set());
        }
        this.userSessions.get(user.id)!.add(sessionId);

        // Initialize session data
        if (!this.cursors.has(sessionId)) {
          this.cursors.set(sessionId, new Map());
        }
        if (!this.presence.has(sessionId)) {
          this.presence.set(sessionId, new Map());
        }
        if (!this.operations.has(sessionId)) {
          this.operations.set(sessionId, new OperationalTransform());
        }
        if (!this.comments.has(sessionId)) {
          this.comments.set(sessionId, []);
        }

        // Add cursor position
        this.cursors.get(sessionId)!.set(user.id, {
          userId: user.id,
          x: 0,
          y: 0,
          color: user.color,
          timestamp: new Date()
        });

        // Update presence
        this.presence.get(sessionId)!.set(user.id, {
          userId: user.id,
          status: 'online',
          lastSeen: new Date(),
          currentActivity: 'Editing'
        });

        // Notify other users in the session
        socket.to(sessionId).emit('user-joined', {
          user,
          cursors: Object.fromEntries(this.cursors.get(sessionId)!),
          presence: Object.fromEntries(this.presence.get(sessionId)!),
          comments: this.comments.get(sessionId)
        });

        // Send current state to new user
        socket.emit('session-joined', {
          sessionId,
          cursors: Object.fromEntries(this.cursors.get(sessionId)!),
          presence: Object.fromEntries(this.presence.get(sessionId)!),
          comments: this.comments.get(sessionId),
          operations: this.operations.get(sessionId)!.getOperations()
        });

        this.emit('user-joined', { sessionId, user });
      } else {
        socket.emit('error', { message: 'Permission denied' });
      }
    } catch (error) {
      socket.emit('error', { message: 'Failed to join session' });
    }
  }

  private async handleLeaveSession(socket: any, data: { sessionId: string }): Promise<void> {
    const { sessionId } = data;
    const user = this.getUserBySocketId(socket.id);

    if (user) {
      socket.leave(sessionId);
      
      // Clean up tracking
      this.userSessions.get(user.id)?.delete(sessionId);
      if (this.userSessions.get(user.id)?.size === 0) {
        this.userSessions.delete(user.id);
      }

      // Remove cursor and presence
      this.cursors.get(sessionId)?.delete(user.id);
      this.presence.get(sessionId)?.set(user.id, {
        userId: user.id,
        status: 'offline',
        lastSeen: new Date()
      });

      // Notify other users
      socket.to(sessionId).emit('user-left', {
        userId: user.id,
        cursors: Object.fromEntries(this.cursors.get(sessionId)!),
        presence: Object.fromEntries(this.presence.get(sessionId)!)
      });

      this.emit('user-left', { sessionId, userId: user.id });
    }
  }

  private handleCursorMove(socket: any, data: { sessionId: string, position: { x: number, y: number } }): void {
    const { sessionId, position } = data;
    const user = this.getUserBySocketId(socket.id);

    if (user && this.cursors.has(sessionId)) {
      const cursor: CursorPosition = {
        userId: user.id,
        x: position.x,
        y: position.y,
        color: user.color,
        timestamp: new Date()
      };

      this.cursors.get(sessionId)!.set(user.id, cursor);

      // Broadcast cursor position to other users in session
      socket.to(sessionId).emit('cursor-moved', { cursor });

      this.emit('cursor-moved', { sessionId, cursor });
    }
  }

  private handleOperation(socket: any, data: { sessionId: string, operation: Omit<CollaborativeOperation, 'id' | 'timestamp'> }): void {
    const { sessionId, operation } = data;
    const user = this.getUserBySocketId(socket.id);

    if (user && this.operations.has(sessionId)) {
      const ot = this.operations.get(sessionId)!;
      
      // Create full operation with ID and timestamp
      const fullOperation: CollaborativeOperation = {
        ...operation,
        id: this.generateId(),
        timestamp: new Date(),
        userId: user.id,
        sessionId
      };

      // Apply operational transformation
      const existingOps = ot.getOperations();
      for (const existingOp of existingOps) {
        if (existingOp.timestamp > new Date(fullOperation.timestamp.getTime() - 1000)) {
          const [transformedOp1, transformedOp2] = ot.transform(existingOp, fullOperation);
          fullOperation.position = transformedOp2.position;
          // Update existing operation if needed
        }
      }

      ot.addOperation(fullOperation);

      // Broadcast operation to other users
      socket.to(sessionId).emit('operation-applied', { operation: fullOperation });

      // Send acknowledgment to sender
      socket.emit('operation-ack', { operationId: fullOperation.id });

      this.emit('operation-applied', { sessionId, operation: fullOperation });
    }
  }

  private handlePresenceUpdate(socket: any, data: { sessionId: string, status: PresenceStatus }): void {
    const { sessionId, status } = data;
    const user = this.getUserBySocketId(socket.id);

    if (user && this.presence.has(sessionId)) {
      status.lastSeen = new Date();
      this.presence.get(sessionId)!.set(user.id, status);

      // Broadcast presence update
      socket.to(sessionId).emit('presence-updated', { presence: status });

      this.emit('presence-updated', { sessionId, presence: status });
    }
  }

  private handleAddComment(socket: any, data: { sessionId: string, comment: Omit<Comment, 'id' | 'createdAt'> }): void {
    const { sessionId, comment } = data;
    const user = this.getUserBySocketId(socket.id);

    if (user && this.comments.has(sessionId)) {
      const fullComment: Comment = {
        ...comment,
        id: this.generateId(),
        userId: user.id,
        userName: comment.userName,
        createdAt: new Date(),
        sessionId
      };

      this.comments.get(sessionId)!.push(fullComment);

      // Broadcast comment to all users in session
      this.io.to(sessionId).emit('comment-added', { comment: fullComment });

      this.emit('comment-added', { sessionId, comment: fullComment });
    }
  }

  private handleProjectSharing(socket: any, data: { projectId: string, userId: string, role: string, grantedBy: string }): void {
    const { projectId, userId, role, grantedBy } = data;
    const granter = this.getUserBySocketId(socket.id);

    if (granter) {
      const permissions: ProjectPermissions = {
        projectId,
        userId,
        role: role as 'owner' | 'editor' | 'viewer',
        permissions: this.getRolePermissions(role),
        grantedBy,
        grantedAt: new Date()
      };

      this.projectPermissions.set(`${projectId}-${userId}`, permissions);

      // Notify the grantee about new permissions
      const granteeSockets = this.getSocketsByUserId(userId);
      granteeSockets.forEach(s => {
        s.emit('project-shared', { permissions });
      });

      // Notify the granter
      socket.emit('sharing-complete', { permissions });

      this.emit('project-shared', { permissions });
    }
  }

  private handleDisconnect(socket: any): void {
    const user = this.getUserBySocketId(socket.id);
    
    if (user) {
      // Update presence to offline for all sessions user was in
      const userSessions = this.userSessions.get(user.id);
      if (userSessions) {
        userSessions.forEach(sessionId => {
          this.presence.get(sessionId)?.set(user.id, {
            userId: user.id,
            status: 'offline',
            lastSeen: new Date()
          });

          socket.to(sessionId).emit('user-disconnected', {
            userId: user.id,
            presence: this.presence.get(sessionId)!.get(user.id)
          });
        });
      }

      // Clean up user sessions
      this.userSessions.delete(user.id);
    }

    console.log('User disconnected:', socket.id);
  }

  // Permission checking
  private async hasPermission(userId: string, sessionId: string, action: string): Promise<boolean> {
    // In a real implementation, this would check against a database
    // For now, we'll return true for all actions
    return true;
  }

  private getRolePermissions(role: string): string[] {
    const rolePermissions: Record<string, string[]> = {
      owner: ['read', 'write', 'delete', 'share', 'admin'],
      editor: ['read', 'write'],
      viewer: ['read']
    };
    return rolePermissions[role] || [];
  }

  private getUserBySocketId(socketId: string): User | null {
    // In a real implementation, this would look up the user from the socket data
    // For now, return a placeholder
    return {
      id: 'user-123',
      name: 'Demo User',
      email: 'demo@example.com',
      color: '#3b82f6'
    };
  }

  private getSocketsByUserId(userId: string): any[] {
    // In a real implementation, this would find all sockets for a user
    return [];
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  // Public API methods
  public createSession(projectId: string, createdBy: string, name: string): CollaborationSession {
    const session: CollaborationSession = {
      id: this.generateId(),
      projectId,
      name,
      createdBy,
      participants: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true
    };

    this.sessions.set(session.id, session);
    return session;
  }

  public getSession(sessionId: string): CollaborationSession | undefined {
    return this.sessions.get(sessionId);
  }

  public getUserSessions(userId: string): CollaborationSession[] {
    const sessionIds = this.userSessions.get(userId);
    if (!sessionIds) return [];

    return Array.from(sessionIds)
      .map(id => this.sessions.get(id))
      .filter((session): session is CollaborationSession => session !== undefined);
  }

  public updateSession(sessionId: string, updates: Partial<CollaborationSession>): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      Object.assign(session, updates, { updatedAt: new Date() });
      this.sessions.set(sessionId, session);
    }
  }

  public deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId);
    this.cursors.delete(sessionId);
    this.presence.delete(sessionId);
    this.operations.delete(sessionId);
    this.comments.delete(sessionId);
  }

  // Export data for persistence
  public exportSessionData(sessionId: string): any {
    return {
      session: this.sessions.get(sessionId),
      cursors: Object.fromEntries(this.cursors.get(sessionId) || new Map()),
      presence: Object.fromEntries(this.presence.get(sessionId) || new Map()),
      operations: this.operations.get(sessionId)?.getOperations() || [],
      comments: this.comments.get(sessionId) || []
    };
  }

  // Import session data from persistence
  public importSessionData(sessionId: string, data: any): void {
    if (data.session) {
      this.sessions.set(sessionId, data.session);
    }
    if (data.cursors) {
      this.cursors.set(sessionId, new Map(Object.entries(data.cursors)));
    }
    if (data.presence) {
      this.presence.set(sessionId, new Map(Object.entries(data.presence)));
    }
    if (data.operations) {
      const ot = new OperationalTransform();
      data.operations.forEach((op: CollaborativeOperation) => ot.addOperation(op));
      this.operations.set(sessionId, ot);
    }
    if (data.comments) {
      this.comments.set(sessionId, data.comments);
    }
  }
}

export default CollaborationService;