// Comments System Integration Example
// Complete usage example showing how to integrate all components

import React, { useState, useEffect, useCallback } from 'react';
import {
  CommentsPanel,
  InlineAnnotations,
  MentionsAutocomplete,
  CommentNotifications,
  CommentAnalytics,
  CommentModeration,
  Comment,
  CommentThread,
  User,
  Annotation,
  Notification,
  CommentStats
} from '@/components/Comments';
import { commentsAPI } from '@/services/commentsAPI';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Settings, 
  Bell,
  Users,
  Shield
} from 'lucide-react';

// Mock current user - in real app this would come from authentication context
const mockCurrentUser: User = {
  id: 'user-123',
  username: 'johndoe',
  first_name: 'John',
  last_name: 'Doe',
  avatar_url: 'https://via.placeholder.com/32',
  email: 'john.doe@company.com',
  is_active: true,
  is_admin: false,
  is_moderator: false,
  reputation_score: 8.7,
  last_seen: new Date().toISOString()
};

// Mock available users for mentions
const mockUsers: User[] = [
  {
    id: 'user-456',
    username: 'janesmith',
    first_name: 'Jane',
    last_name: 'Smith',
    avatar_url: 'https://via.placeholder.com/32',
    email: 'jane.smith@company.com',
    is_active: true,
    reputation_score: 9.2
  },
  {
    id: 'user-789',
    username: 'mikejohnson',
    first_name: 'Mike',
    last_name: 'Johnson',
    avatar_url: 'https://via.placeholder.com/32',
    email: 'mike.johnson@company.com',
    is_active: true,
    reputation_score: 7.8
  }
];

interface DocumentCommentSystemProps {
  documentId: string;
  documentTitle: string;
}

export const DocumentCommentSystem: React.FC<DocumentCommentSystemProps> = ({
  documentId,
  documentTitle
}) => {
  const [activeTab, setActiveTab] = useState('comments');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [threads, setThreads] = useState<CommentThread[]>([]);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [stats, setStats] = useState<CommentStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
    setupRealTimeUpdates();
  }, [documentId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load threads for this document
      const threadsData = await commentsAPI.getThreadsByContext('document', documentId);
      setThreads(threadsData);

      // Load notifications for current user
      const notificationsData = await commentsAPI.getUserNotifications(mockCurrentUser.id);
      setNotifications(notificationsData);

      // Load comment stats
      const statsData = await commentsAPI.getCommentStats({
        contextType: 'document',
        contextId: documentId
      });
      setStats(statsData);

    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeUpdates = useCallback(() => {
    // Subscribe to real-time comment updates
    const unsubscribeComments = commentsAPI.subscribeToComments(
      'document',
      documentId,
      (event) => {
        handleCommentEvent(event);
      }
    );

    // Subscribe to real-time notifications
    const unsubscribeNotifications = commentsAPI.subscribeToNotifications(
      mockCurrentUser.id,
      (notification) => {
        handleNewNotification(notification);
      }
    );

    return () => {
      unsubscribeComments();
      unsubscribeNotifications();
    };
  }, [documentId, mockCurrentUser.id]);

  const handleCommentEvent = useCallback((event: any) => {
    switch (event.type) {
      case 'comment_created':
        setComments(prev => [event.data.comment, ...prev]);
        break;
      case 'comment_updated':
        setComments(prev => prev.map(comment => 
          comment.id === event.data.comment.id ? event.data.comment : comment
        ));
        break;
      case 'comment_deleted':
        setComments(prev => prev.filter(comment => comment.id !== event.data.comment.id));
        break;
      case 'comment_resolved':
        // Handle thread resolution
        break;
    }
  }, []);

  const handleNewNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev]);
  }, []);

  // Comment event handlers
  const handleCommentCreate = useCallback((comment: Comment) => {
    setComments(prev => [comment, ...prev]);
    // Refresh stats
    loadCommentStats();
  }, []);

  const handleCommentUpdate = useCallback((comment: Comment) => {
    setComments(prev => prev.map(c => c.id === comment.id ? comment : c));
  }, []);

  const handleCommentDelete = useCallback((commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  }, []);

  const handleThreadResolve = useCallback((threadId: string) => {
    setThreads(prev => prev.map(thread => 
      thread.id === threadId ? { ...thread, status: 'resolved' as const } : thread
    ));
    // Refresh stats
    loadCommentStats();
  }, []);

  const handleUserMention = useCallback((user: User) => {
    console.log('User mentioned:', user.username);
    // Handle mention logic (e.g., analytics tracking)
  }, []);

  const handleReactionAdd = useCallback((commentId: string, reactionType: string) => {
    try {
      commentsAPI.addReaction({
        comment_id: commentId,
        user_id: mockCurrentUser.id,
        reaction_type: reactionType
      });
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  }, [mockCurrentUser.id]);

  const handleReactionRemove = useCallback((commentId: string, reactionType: string) => {
    try {
      commentsAPI.removeReaction(commentId, mockCurrentUser.id, reactionType);
    } catch (error) {
      console.error('Failed to remove reaction:', error);
    }
  }, [mockCurrentUser.id]);

  // Annotation event handlers
  const handleAnnotationCreate = useCallback((annotation: Annotation) => {
    setAnnotations(prev => [annotation, ...prev]);
  }, []);

  const handleAnnotationUpdate = useCallback((id: string, data: Partial<Annotation>) => {
    setAnnotations(prev => prev.map(annotation =>
      annotation.id === id 
        ? { ...annotation, ...data, updated_at: new Date().toISOString() }
        : annotation
    ));
  }, []);

  const handleAnnotationDelete = useCallback((id: string) => {
    setAnnotations(prev => prev.filter(annotation => annotation.id !== id));
  }, []);

  // Notification event handlers
  const handleNotificationClick = useCallback((notification: Notification) => {
    // Mark as read and navigate to comment
    if (!notification.is_read) {
      commentsAPI.markNotificationAsRead(notification.id);
      setNotifications(prev => prev.map(n =>
        n.id === notification.id ? { ...n, is_read: true } : n
      ));
    }
  }, []);

  const handleMarkAsRead = useCallback((notificationId: string) => {
    commentsAPI.markNotificationAsRead(notificationId);
    setNotifications(prev => prev.map(n =>
      n.id === notificationId ? { ...n, is_read: true } : n
    ));
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    commentsAPI.markAllNotificationsAsRead(mockCurrentUser.id);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  }, [mockCurrentUser.id]);

  const handleDeleteNotification = useCallback((notificationId: string) => {
    commentsAPI.deleteNotification(notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  }, []);

  const handleClearAll = useCallback(() => {
    setNotifications([]);
    // Optionally call API to clear all notifications
  }, []);

  const handleSettingsChange = useCallback((settings: any) => {
    console.log('Notification settings updated:', settings);
    // Save settings to backend
  }, []);

  // Analytics event handlers
  const handleExport = useCallback((data: any, format: 'csv' | 'pdf') => {
    try {
      commentsAPI.exportAnalytics(data, format, {
        contextType: 'document',
        contextId: documentId
      }).then(blob => {
        // Handle file download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `comments-analytics.${format}`;
        a.click();
        window.URL.revokeObjectURL(url);
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  }, [documentId]);

  const loadCommentStats = useCallback(async () => {
    try {
      const statsData = await commentsAPI.getCommentStats({
        contextType: 'document',
        contextId: documentId
      });
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, [documentId]);

  // Moderation event handlers (if user has permission)
  const handleModerateComment = useCallback((commentId: string, action: string, reason?: string) => {
    commentsAPI.moderateComment(commentId, mockCurrentUser.id, action, reason)
      .then(() => {
        // Refresh comments list
        setComments(prev => prev.filter(c => c.id !== commentId));
      })
      .catch(error => {
        console.error('Moderation failed:', error);
      });
  }, [mockCurrentUser.id]);

  const handleBanUser = useCallback((userId: string, reason: string, duration?: string) => {
    commentsAPI.banUser(userId, reason, duration || 'permanent', mockCurrentUser.id)
      .then(() => {
        console.log('User banned successfully');
        // Update UI to reflect banned status
      })
      .catch(error => {
        console.error('Ban failed:', error);
      });
  }, [mockCurrentUser.id]);

  const handleUpdateSettings = useCallback((settings: any) => {
    console.log('Moderation settings updated:', settings);
    // Save settings to backend
  }, []);

  const handleCreateRule = useCallback((rule: any) => {
    console.log('Creating rule:', rule);
    // Save rule to backend
  }, []);

  const handleUpdateRule = useCallback((ruleId: string, updates: any) => {
    console.log('Updating rule:', ruleId, updates);
    // Update rule in backend
  }, []);

  const handleDeleteRule = useCallback((ruleId: string) => {
    console.log('Deleting rule:', ruleId);
    // Delete rule from backend
  }, []);

  // Render document content with inline annotations
  const renderDocumentWithAnnotations = () => (
    <div className="relative">
      <div className="prose max-w-none p-6">
        <h1>{documentTitle}</h1>
        <div className="text-gray-700 leading-relaxed">
          {/* Mock document content */}
          <p>
            This is a sample document that demonstrates the inline annotation system. 
            You can select text and add comments, highlights, or notes to specific sections.
          </p>
          <p>
            The annotation system supports various types of annotations including 
            highlights, underlines, strikethroughs, and free-form notes.
          </p>
        </div>
      </div>
      
      <InlineAnnotations
        targetType="document"
        targetId={documentId}
        currentUser={mockCurrentUser}
        onAnnotationCreate={handleAnnotationCreate}
        onAnnotationUpdate={handleAnnotationUpdate}
        onAnnotationDelete={handleAnnotationDelete}
        isReadOnly={false}
      />
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2" />
          <p className="text-gray-600">Loading comments system...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-red-500" />
          <h3 className="font-medium text-red-800">Error</h3>
        </div>
        <p className="text-red-700 mt-1">{error}</p>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={loadInitialData}
          className="mt-2"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with notifications */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">{documentTitle}</h2>
            <div className="flex items-center gap-4 mt-1">
              {stats && (
                <>
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" />
                    {stats.total_comments} comments
                  </span>
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {stats.unique_authors} authors
                  </span>
                  <Badge variant={stats.resolution_rate > 0.8 ? "default" : "secondary"}>
                    {(stats.resolution_rate * 100).toFixed(0)}% resolved
                  </Badge>
                </>
              )}
            </div>
          </div>
          
          <CommentNotifications
            userId={mockCurrentUser.id}
            onNotificationClick={handleNotificationClick}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllAsRead={handleMarkAllAsRead}
            onDeleteNotification={handleDeleteNotification}
            onClearAll={handleClearAll}
            onSettingsChange={handleSettingsChange}
          />
        </div>
      </div>

      {/* Main content tabs */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
          <TabsList className="mx-4 mt-4">
            <TabsTrigger value="comments" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Comments
            </TabsTrigger>
            <TabsTrigger value="annotations" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Annotations
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            {(mockCurrentUser.is_admin || mockCurrentUser.is_moderator) && (
              <TabsTrigger value="moderation" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Moderation
              </TabsTrigger>
            )}
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="comments" className="h-full mt-0">
              <CommentsPanel
                contextType="document"
                contextId={documentId}
                currentUser={mockCurrentUser}
                onCommentCreate={handleCommentCreate}
                onCommentUpdate={handleCommentUpdate}
                onCommentDelete={handleCommentDelete}
                onThreadResolve={handleThreadResolve}
                onUserMention={handleUserMention}
                onReactionAdd={handleReactionAdd}
                onReactionRemove={handleReactionRemove}
                showResolved={false}
                allowPrivateComments={true}
                maxThreadDepth={5}
                enableNotifications={true}
              />
            </TabsContent>

            <TabsContent value="annotations" className="h-full mt-0">
              <div className="h-full overflow-auto">
                {renderDocumentWithAnnotations()}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="h-full mt-0">
              <CommentAnalytics
                contextType="document"
                contextId={documentId}
                timeRange="30d"
                onExport={handleExport}
                showDetailed={true}
                showComparisons={true}
                showUserRankings={true}
                showReactionBreakdown={true}
                showResolutionMetrics={true}
              />
            </TabsContent>

            {(mockCurrentUser.is_admin || mockCurrentUser.is_moderator) && (
              <TabsContent value="moderation" className="h-full mt-0">
                <CommentModeration
                  currentUser={mockCurrentUser}
                  onModerateComment={handleModerateComment}
                  onBanUser={handleBanUser}
                  onUpdateSettings={handleUpdateSettings}
                  onCreateRule={handleCreateRule}
                  onUpdateRule={handleUpdateRule}
                  onDeleteRule={handleDeleteRule}
                  className="h-full"
                />
              </TabsContent>
            )}
          </div>
        </Tabs>
      </div>
    </div>
  );
};

// Usage example in a parent component
export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Document Collaboration Platform
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Document preview */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Project Documentation</CardTitle>
              </CardHeader>
              <CardContent>
                <DocumentCommentSystem
                  documentId="doc-123"
                  documentTitle="API Design Specifications"
                />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar with additional info */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Total Documents:</span>
                    <span className="font-medium">24</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Active Discussions:</span>
                    <span className="font-medium">8</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Pending Reviews:</span>
                    <span className="font-medium">3</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>John commented on Design Specs</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span>Jane resolved thread</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    <span>New annotation added</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentCommentSystem;