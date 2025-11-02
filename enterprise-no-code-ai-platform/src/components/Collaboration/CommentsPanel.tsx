import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  MessageSquare, 
  X, 
  Check, 
  MoreHorizontal,
  Reply,
  Edit,
  Trash2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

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

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
}

interface CommentsPanelProps {
  comments: Comment[];
  currentUser: User;
  participants: User[];
  onAddComment: (content: string, position?: { line: number; column: number }) => void;
  onResolveComment?: (commentId: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onReplyToComment?: (commentId: string, reply: string) => void;
}

export const CommentsPanel: React.FC<CommentsPanelProps> = ({
  comments,
  currentUser,
  participants,
  onAddComment,
  onResolveComment,
  onDeleteComment,
  onReplyToComment
}) => {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showResolved, setShowResolved] = useState(false);

  const handleSubmitComment = () => {
    if (newComment.trim()) {
      onAddComment(newComment.trim());
      setNewComment('');
    }
  };

  const handleSubmitReply = (commentId: string) => {
    if (replyText.trim()) {
      onReplyToComment?.(commentId, replyText.trim());
      setReplyText('');
      setReplyingTo(null);
    }
  };

  const getParticipantById = (userId: string) => {
    return participants.find(p => p.id === userId);
  };

  const getUserColor = (userId: string) => {
    const participant = getParticipantById(userId);
    return participant?.color || '#6b7280';
  };

  const filteredComments = showResolved 
    ? comments 
    : comments.filter(c => !c.resolved);

  const unresolvedCount = comments.filter(c => !c.resolved).length;

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <h3 className="font-semibold">Comments</h3>
            {unresolvedCount > 0 && (
              <Badge variant="secondary">{unresolvedCount}</Badge>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant={showResolved ? "outline" : "secondary"}
              size="sm"
              onClick={() => setShowResolved(!showResolved)}
            >
              {showResolved ? 'Hide Resolved' : 'Show Resolved'}
            </Button>
            <Button variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add Comment Form */}
      <div className="p-4 border-b bg-muted/50">
        <div className="space-y-3">
          <Textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="resize-none"
          />
          <div className="flex justify-between items-center">
            <div className="text-xs text-muted-foreground">
              {newComment.length}/500
            </div>
            <div className="space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setNewComment('')}
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                onClick={handleSubmitComment}
                disabled={!newComment.trim()}
              >
                Comment
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {filteredComments.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No comments yet</p>
            <p className="text-sm">Add a comment to start the discussion</p>
          </div>
        ) : (
          filteredComments.map((comment) => {
            const participant = getParticipantById(comment.userId);
            return (
              <Card key={comment.id} className="border-l-4" style={{ borderLeftColor: getUserColor(comment.userId) }}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback style={{ backgroundColor: getUserColor(comment.userId) }}>
                          {comment.userName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{comment.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {!comment.resolved && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onResolveComment?.(comment.id)}
                          title="Resolve comment"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" title="More options">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm">{comment.content}</p>
                  
                  {comment.position && (
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <span>Line {comment.position.line}, Column {comment.position.column}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      >
                        <Reply className="h-3 w-3 mr-1" />
                        Reply
                      </Button>
                      {comment.userId === currentUser.id && (
                        <>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onDeleteComment?.(comment.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                    
                    {comment.resolved && (
                      <Badge variant="secondary" className="text-xs">
                        Resolved
                      </Badge>
                    )}
                  </div>

                  {/* Reply Form */}
                  {replyingTo === comment.id && (
                    <div className="mt-3 p-3 bg-muted rounded-md space-y-2">
                      <Textarea
                        placeholder="Write a reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={2}
                        className="resize-none text-sm"
                      />
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReplyingTo(null);
                            setReplyText('');
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSubmitReply(comment.id)}
                          disabled={!replyText.trim()}
                        >
                          Reply
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};