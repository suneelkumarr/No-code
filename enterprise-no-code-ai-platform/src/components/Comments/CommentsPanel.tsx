import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  MessageSquare, 
  Reply, 
  Pin, 
  MoreHorizontal, 
  Heart, 
  Laugh, 
  ThumbsUp, 
  ThumbsDown, 
  AlertCircle,
  CheckCircle,
  Archive,
  Search,
  Filter,
  Send,
  Paperclip,
  Smile
} from 'lucide-react';
import { format } from 'date-fns';

interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  parent_comment_id?: string;
  thread_id: string;
  status: 'active' | 'resolved' | 'archived' | 'hidden';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  is_pinned: boolean;
  position_x?: number;
  position_y?: number;
  reactions: Array<{ reaction_type: string; count: number }>;
  reply_count: number;
  created_at: string;
  updated_at: string;
}

interface CommentThread {
  id: string;
  title?: string;
  context_type: string;
  context_id: string;
  status: 'open' | 'resolved' | 'archived';
  created_by: string;
  assigned_to?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

interface User {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
}

interface CommentsPanelProps {
  contextType: string;
  contextId: string;
  currentUser: User;
  onCommentCreate?: (comment: Comment) => void;
  onThreadResolve?: (threadId: string) => void;
  onUserMention?: (user: User) => void;
}

const CommentsPanel: React.FC<CommentsPanelProps> = ({
  contextType,
  contextId,
  currentUser,
  onCommentCreate,
  onThreadResolve,
  onUserMention
}) => {
  const [threads, setThreads] = useState<CommentThread[]>([]);
  const [activeThread, setActiveThread] = useState<CommentThread | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showResolved, setShowResolved] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionUsers, setMentionUsers] = useState<User[]>([]);
  const [mentionPosition, setMentionPosition] = useState(0);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    loadThreads();
  }, [contextType, contextId]);

  const loadThreads = async () => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getThreadsByContext(contextType, contextId);
      // For demo purposes, using mock data
      const mockThreads: CommentThread[] = [
        {
          id: '1',
          title: 'Design feedback needed',
          context_type: contextType,
          context_id: contextId,
          status: 'open',
          created_by: currentUser.id,
          tags: ['design', 'feedback']
        }
      ];
      setThreads(mockThreads);
      if (mockThreads.length > 0) {
        setActiveThread(mockThreads[0]);
        loadComments(mockThreads[0].id);
      }
    } catch (error) {
      console.error('Failed to load threads:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (threadId: string) => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getThread(threadId);
      // For demo purposes, using mock data
      const mockComments: Comment[] = [
        {
          id: '1',
          content: 'Great work on the new design! I think we should consider adding a bit more contrast here.',
          author: {
            id: 'user1',
            username: 'johndoe',
            first_name: 'John',
            last_name: 'Doe'
          },
          thread_id: threadId,
          status: 'active',
          priority: 'normal',
          is_pinned: false,
          reactions: [],
          reply_count: 2,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      setComments(mockComments);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !activeThread) return;

    try {
      const commentData = {
        content: newComment,
        author_id: currentUser.id,
        thread_id: activeThread.id,
        context_type: contextType,
        context_id: contextId,
        parent_comment_id: null,
        priority: 'normal' as const,
        status: 'active' as const,
        is_pinned: false,
        is_private: false
      };

      // Process mentions
      await handleMentions(newComment, commentData.content.length);

      // API call would go here
      // const response = await commentsAPI.createComment(commentData);
      const mockComment: Comment = {
        id: Date.now().toString(),
        content: newComment,
        author: currentUser,
        thread_id: activeThread.id,
        status: 'active',
        priority: 'normal',
        is_pinned: false,
        reactions: [],
        reply_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setComments(prev => [...prev, mockComment]);
      setNewComment('');
      onCommentCreate?.(mockComment);
    } catch (error) {
      console.error('Failed to create comment:', error);
    }
  };

  const handleMentions = async (content: string, endPosition: number) => {
    const mentionRegex = /@(\w+)/g;
    let match;
    let position = 0;

    while ((match = mentionRegex.exec(content)) !== null) {
      const username = match[1];
      const matchPosition = match.index;
      
      try {
        // API call to search for user
        // const users = await commentsAPI.searchUsersForMention(username);
        const mockUsers: User[] = [
          {
            id: 'user2',
            username: username,
            first_name: 'Jane',
            last_name: 'Smith'
          }
        ];

        if (mockUsers.length > 0) {
          const mentionedUser = mockUsers[0];
          // API call to create mention
          // await commentsAPI.createMention({
          //   comment_id: commentId,
          //   mentioned_user_id: mentionedUser.id,
          //   mention_position: matchPosition
          // });
          
          onUserMention?.(mentionedUser);
        }
      } catch (error) {
        console.error('Failed to process mention:', error);
      }
    }
  };

  const handleReaction = async (commentId: string, reactionType: string) => {
    try {
      // API call would go here
      // await commentsAPI.addReaction({
      //   comment_id: commentId,
      //   user_id: currentUser.id,
      //   reaction_type: reactionType
      // });

      setComments(prev => prev.map(comment => {
        if (comment.id === commentId) {
          const existingReactionIndex = comment.reactions.findIndex(r => r.reaction_type === reactionType);
          if (existingReactionIndex >= 0) {
            comment.reactions[existingReactionIndex].count++;
          } else {
            comment.reactions.push({ reaction_type: reactionType, count: 1 });
          }
        }
        return comment;
      }));
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const handleResolveThread = async () => {
    if (!activeThread) return;

    try {
      // API call would go here
      // await commentsAPI.resolveThread(activeThread.id, currentUser.id);
      
      setActiveThread(prev => prev ? { ...prev, status: 'resolved' } : null);
      onThreadResolve?.(activeThread.id);
    } catch (error) {
      console.error('Failed to resolve thread:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'normal': return 'bg-blue-500';
      case 'low': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'archived': return <Archive className="h-4 w-4 text-gray-500" />;
      default: return <AlertCircle className="h-4 w-4 text-yellow-500" />;
    }
  };

  const filteredThreads = threads.filter(thread => {
    const matchesSearch = !searchQuery || 
      thread.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesResolved = showResolved || thread.status !== 'resolved';
    return matchesSearch && matchesResolved;
  });

  const getReactionIcon = (reactionType: string) => {
    switch (reactionType) {
      case 'like': return <Heart className="h-4 w-4" />;
      case 'love': return <Heart className="h-4 w-4 text-red-500" />;
      case 'laugh': return <Laugh className="h-4 w-4 text-yellow-500" />;
      case 'thumbs_up': return <ThumbsUp className="h-4 w-4" />;
      case 'thumbs_down': return <ThumbsDown className="h-4 w-4" />;
      default: return <Smile className="h-4 w-4" />;
    }
  };

  return (
    <div className="flex h-full">
      {/* Thread List */}
      <div className="w-1/3 border-r border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Comments</h2>
          <Button variant="outline" size="sm">
            <MessageSquare className="h-4 w-4 mr-1" />
            {filteredThreads.length}
          </Button>
        </div>

        <div className="space-y-2 mb-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={showResolved ? "default" : "outline"}
              size="sm"
              onClick={() => setShowResolved(!showResolved)}
            >
              <Filter className="h-4 w-4 mr-1" />
              {showResolved ? 'All' : 'Active'}
            </Button>
          </div>
        </div>

        <ScrollArea className="h-96">
          <div className="space-y-2">
            {filteredThreads.map((thread) => (
              <Card
                key={thread.id}
                className={`cursor-pointer transition-colors ${
                  activeThread?.id === thread.id ? 'ring-2 ring-blue-500' : ''
                } ${thread.status === 'resolved' ? 'opacity-60' : ''}`}
                onClick={() => {
                  setActiveThread(thread);
                  loadComments(thread.id);
                }}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(thread.status)}
                      <h3 className="font-medium text-sm truncate">
                        {thread.title || 'Untitled Thread'}
                      </h3>
                    </div>
                    {thread.tags.length > 0 && (
                      <div className="flex gap-1">
                        {thread.tags.slice(0, 2).map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(thread.created_at), 'MMM d, yyyy')}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Comments Thread */}
      <div className="flex-1 flex flex-col">
        {activeThread ? (
          <>
            {/* Thread Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(activeThread.status)}
                  <h1 className="text-xl font-semibold">
                    {activeThread.title || 'Discussion'}
                  </h1>
                  {activeThread.status === 'open' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResolveThread}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Resolve
                    </Button>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-sm text-muted-foreground">
                    {comments.length} comments
                  </span>
                </div>
              </div>
              
              {activeThread.tags.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {activeThread.tags.map(tag => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Comments List */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    currentUser={currentUser}
                    onReaction={handleReaction}
                    onReply={(parentId) => {
                      // Handle reply logic
                      console.log('Reply to comment:', parentId);
                    }}
                  />
                ))}
              </div>
            </ScrollArea>

            {/* New Comment Form */}
            <div className="p-4 border-t border-gray-200">
              <form onSubmit={handleSubmitComment}>
                <div className="relative">
                  <Textarea
                    ref={commentRef}
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="min-h-[80px] pr-20 resize-none"
                  />
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    <Button type="submit" size="sm" disabled={!newComment.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No thread selected</h3>
              <p className="text-muted-foreground">Select a thread to view comments</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface CommentItemProps {
  comment: Comment;
  currentUser: User;
  onReaction: (commentId: string, reactionType: string) => void;
  onReply: (parentId: string) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  currentUser,
  onReaction,
  onReply
}) => {
  const [showReactions, setShowReactions] = useState(false);
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'normal': return 'bg-blue-500';
      case 'low': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getReactionIcon = (reactionType: string) => {
    switch (reactionType) {
      case 'like': return <Heart className="h-4 w-4" />;
      case 'love': return <Heart className="h-4 w-4 text-red-500" />;
      case 'laugh': return <Laugh className="h-4 w-4 text-yellow-500" />;
      case 'thumbs_up': return <ThumbsUp className="h-4 w-4" />;
      case 'thumbs_down': return <ThumbsDown className="h-4 w-4" />;
      default: return <Smile className="h-4 w-4" />;
    }
  };

  const reactionTypes = [
    { type: 'like', icon: <Heart className="h-4 w-4" /> },
    { type: 'love', icon: <Heart className="h-4 w-4 text-red-500" /> },
    { type: 'laugh', icon: <Laugh className="h-4 w-4 text-yellow-500" /> },
    { type: 'thumbs_up', icon: <ThumbsUp className="h-4 w-4" /> },
    { type: 'thumbs_down', icon: <ThumbsDown className="h-4 w-4" /> },
  ];

  return (
    <Card className={`${comment.is_pinned ? 'ring-2 ring-yellow-400' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={comment.author.avatar_url} />
              <AvatarFallback>
                {comment.author.first_name?.[0]}{comment.author.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {comment.author.first_name} {comment.author.last_name}
                </span>
                <span className="text-xs text-muted-foreground">
                  @{comment.author.username}
                </span>
                {comment.is_pinned && (
                  <Pin className="h-3 w-3 text-yellow-500" />
                )}
                {comment.priority !== 'normal' && (
                  <div className={`w-2 h-2 rounded-full ${getPriorityColor(comment.priority)}`} />
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {format(new Date(comment.created_at), 'MMM d, yyyy at h:mm a')}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-sm mb-3 whitespace-pre-wrap">{comment.content}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onReply(comment.id)}
              className="text-xs"
            >
              <Reply className="h-3 w-3 mr-1" />
              Reply ({comment.reply_count})
            </Button>
            
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowReactions(!showReactions)}
                className="text-xs"
              >
                <Smile className="h-3 w-3 mr-1" />
                React
              </Button>
              
              {showReactions && (
                <div className="absolute bottom-full left-0 mb-1 bg-white border border-gray-200 rounded-lg shadow-lg p-1 flex gap-1 z-10">
                  {reactionTypes.map(({ type, icon }) => (
                    <Button
                      key={type}
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onReaction(comment.id, type);
                        setShowReactions(false);
                      }}
                      className="p-1 h-8 w-8"
                    >
                      {icon}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {comment.reactions.length > 0 && (
            <div className="flex items-center gap-1">
              {comment.reactions.map((reaction, index) => (
                <div
                  key={`${reaction.reaction_type}-${index}`}
                  className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-full text-xs"
                >
                  {getReactionIcon(reaction.reaction_type)}
                  <span>{reaction.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CommentsPanel;