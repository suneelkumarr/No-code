// Collaboration Components Export
export { CollaborationWorkspace } from './CollaborationWorkspace';
export { LiveCursors } from './LiveCursors';
export { PresenceIndicator } from './PresenceIndicator';
export { CommentsPanel } from './CommentsPanel';
export { ProjectSharing } from './ProjectSharing';
export { ActivityFeed } from './ActivityFeed';
export { VoiceVideoChat } from './VoiceVideoChat';

// Types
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

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  position?: {
    line: number;
    column: number;
  };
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