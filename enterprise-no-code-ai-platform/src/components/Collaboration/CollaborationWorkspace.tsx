import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Users, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Share2, 
  MessageSquare,
  Eye,
  Edit,
  Settings
} from 'lucide-react';
import { LiveCursors } from './LiveCursors';
import { PresenceIndicator } from './PresenceIndicator';
import { CommentsPanel } from './CommentsPanel';
import { ProjectSharing } from './ProjectSharing';
import { ActivityFeed } from './ActivityFeed';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

interface CursorPosition {
  userId: string;
  x: number;
  y: number;
  color: string;
  timestamp: Date;
}

interface PresenceStatus {
  userId: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen: Date;
  currentActivity?: string;
}

interface Comment {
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

interface CollaborationWorkspaceProps {
  sessionId: string;
  projectId: string;
  currentUser: User;
  onUserJoined?: (user: User) => void;
  onUserLeft?: (userId: string) => void;
  onOperationApplied?: (operation: any) => void;
}

export const CollaborationWorkspace: React.FC<CollaborationWorkspaceProps> = ({
  sessionId,
  projectId,
  currentUser,
  onUserJoined,
  onUserLeft,
  onOperationApplied
}) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [participants, setParticipants] = useState<User[]>([]);
  const [cursors, setCursors] = useState<Record<string, CursorPosition>>({});
  const [presence, setPresence] = useState<Record<string, PresenceStatus>>({});
  const [comments, setComments] = useState<Comment[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showSharing, setShowSharing] = useState(false);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001', {
      transports: ['websocket'],
      timeout: 20000,
    });

    setSocket(newSocket);
    socketRef.current = newSocket;

    newSocket.on('connect', () => {
      console.log('Connected to collaboration server');
      setIsConnected(true);
      
      // Join the collaboration session
      newSocket.emit('join-session', { sessionId, user: currentUser });
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from collaboration server');
      setIsConnected(false);
    });

    newSocket.on('session-joined', (data: any) => {
      console.log('Joined session:', data);
      setParticipants(prev => {
        if (!prev.find(p => p.id === currentUser.id)) {
          return [...prev, currentUser];
        }
        return prev;
      });
      setCursors(data.cursors || {});
      setPresence(data.presence || {});
      setComments(data.comments || []);
      if (data.operations) {
        data.operations.forEach((op: any) => onOperationApplied?.(op));
      }
    });

    newSocket.on('user-joined', (data: any) => {
      console.log('User joined:', data);
      setParticipants(prev => {
        if (!prev.find(p => p.id === data.user.id)) {
          return [...prev, data.user];
        }
        return prev;
      });
      setCursors(prev => ({ ...prev, ...data.cursors }));
      setPresence(prev => ({ ...prev, ...data.presence }));
      setComments(data.comments || []);
      
      addActivityItem({
        type: 'user-joined',
        user: data.user,
        timestamp: new Date()
      });
      
      onUserJoined?.(data.user);
    });

    newSocket.on('user-left', (data: any) => {
      console.log('User left:', data);
      setParticipants(prev => prev.filter(p => p.id !== data.userId));
      setCursors(prev => {
        const updated = { ...prev };
        delete updated[data.userId];
        return updated;
      });
      setPresence(prev => ({ ...prev, ...data.presence }));
      
      addActivityItem({
        type: 'user-left',
        userId: data.userId,
        timestamp: new Date()
      });
      
      onUserLeft?.(data.userId);
    });

    newSocket.on('cursor-moved', (data: { cursor: CursorPosition }) => {
      setCursors(prev => ({ ...prev, [data.cursor.userId]: data.cursor }));
    });

    newSocket.on('operation-applied', (data: { operation: any }) => {
      onOperationApplied?.(data.operation);
      addActivityItem({
        type: 'operation',
        user: participants.find(p => p.id === data.operation.userId),
        operation: data.operation,
        timestamp: new Date()
      });
    });

    newSocket.on('presence-updated', (data: { presence: PresenceStatus }) => {
      setPresence(prev => ({ ...prev, [data.presence.userId]: data.presence }));
    });

    newSocket.on('comment-added', (data: { comment: Comment }) => {
      setComments(prev => [...prev, data.comment]);
      addActivityItem({
        type: 'comment',
        user: participants.find(p => p.id === data.comment.userId),
        comment: data.comment,
        timestamp: new Date()
      });
    });

    newSocket.on('error', (data: { message: string }) => {
      console.error('Collaboration error:', data.message);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leave-session', { sessionId });
        socketRef.current.disconnect();
      }
    };
  }, [sessionId, currentUser, onUserJoined, onUserLeft, onOperationApplied]);

  // Cursor tracking
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!containerRef.current || !socket) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    socket.emit('cursor-move', {
      sessionId,
      position: { x, y }
    });
  }, [socket, sessionId]);

  // Voice/Video toggle
  const toggleVoice = () => {
    setIsVoiceEnabled(!isVoiceEnabled);
    // In a real implementation, this would manage WebRTC connections
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    // In a real implementation, this would manage WebRTC connections
  };

  // Activity feed helper
  const addActivityItem = (item: any) => {
    setActivityFeed(prev => [item, ...prev.slice(0, 49)]); // Keep last 50 items
  };

  const getUserColor = (userId: string) => {
    const user = participants.find(p => p.id === userId);
    return user?.color || '#6b7280';
  };

  const getUserName = (userId: string) => {
    const user = participants.find(p => p.id === userId);
    return user?.name || 'Unknown User';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="relative h-full bg-background">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b bg-white/95 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold">Live Collaboration</h2>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-muted-foreground">
              {isConnected ? 'Connected' : 'Connecting...'}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Voice/Video Controls */}
          <Button
            variant={isVoiceEnabled ? "default" : "outline"}
            size="sm"
            onClick={toggleVoice}
          >
            {isVoiceEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </Button>
          <Button
            variant={isVideoEnabled ? "default" : "outline"}
            size="sm"
            onClick={toggleVideo}
          >
            {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          </Button>

          {/* Comments */}
          <Button
            variant={showComments ? "default" : "outline"}
            size="sm"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageSquare className="h-4 w-4" />
          </Button>

          {/* Project Sharing */}
          <Button
            variant={showSharing ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSharing(!showSharing)}
          >
            <Share2 className="h-4 w-4" />
          </Button>

          {/* Settings */}
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-full">
        {/* Editor/Canvas Area */}
        <div className="flex-1 relative" ref={containerRef}>
          {/* Live Cursors */}
          <LiveCursors 
            cursors={cursors} 
            containerRef={containerRef}
            getUserName={getUserName}
            getUserColor={getUserColor}
          />

          {/* Participants Sidebar */}
          <div className="absolute top-4 right-4 z-10">
            <Card className="w-64">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>Participants ({participants.length})</span>
                  <Users className="h-4 w-4" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {participants.map((participant) => (
                  <div key={participant.id} className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback style={{ backgroundColor: participant.color }}>
                          {participant.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <PresenceIndicator 
                        status={presence[participant.id]?.status || 'offline'}
                        className={`absolute -bottom-1 -right-1 w-3 h-3 ${getStatusColor(presence[participant.id]?.status || 'offline')}`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{participant.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {presence[participant.id]?.currentActivity || 'Idle'}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Activity Feed */}
          <div className="absolute bottom-4 left-4 z-10">
            <ActivityFeed activities={activityFeed} />
          </div>
        </div>

        {/* Comments Panel */}
        {showComments && (
          <div className="w-80 border-l">
            <CommentsPanel
              comments={comments}
              currentUser={currentUser}
              participants={participants}
              onAddComment={(content, position) => {
                if (socket) {
                  socket.emit('add-comment', {
                    sessionId,
                    comment: {
                      userName: currentUser.name,
                      content,
                      position,
                      resolved: false
                    }
                  });
                }
              }}
            />
          </div>
        )}
      </div>

      {/* Project Sharing Modal */}
      {showSharing && (
        <ProjectSharing
          projectId={projectId}
          currentUser={currentUser}
          participants={participants}
          onShare={(userId, role) => {
            if (socket) {
              socket.emit('share-project', {
                projectId,
                userId,
                role,
                grantedBy: currentUser.id
              });
            }
          }}
          onClose={() => setShowSharing(false)}
        />
      )}
    </div>
  );
};