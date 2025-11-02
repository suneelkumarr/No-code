import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  AlertTriangle, 
  Shield, 
  Eye, 
  EyeOff, 
  Trash2, 
  Lock, 
  Unlock,
  Pin,
  Unpin,
  Flag,
  CheckCircle,
  X,
  Search,
  Filter,
  Ban,
  UserCheck,
  Settings,
  AlertCircle,
  MessageSquare,
  Clock,
  User,
  Gavel
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface CommentModerationItem {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    is_banned?: boolean;
    reputation_score?: number;
  };
  thread: {
    id: string;
    title?: string;
    context_type: string;
    context_id: string;
  };
  status: 'active' | 'hidden' | 'pending' | 'flagged';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  is_pinned: boolean;
  flags: Array<{
    id: string;
    reason: string;
    reporter_id: string;
    reporter_username: string;
    created_at: string;
  }>;
  moderation_actions: Array<{
    id: string;
    action_type: string;
    moderator_id: string;
    moderator_username: string;
    reason?: string;
    created_at: string;
  }>;
  created_at: string;
  updated_at: string;
}

interface ModerationRule {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  conditions: Array<{
    field: string;
    operator: 'contains' | 'equals' | 'regex' | 'starts_with' | 'ends_with';
    value: string;
  }>;
  actions: Array<{
    type: 'auto_hide' | 'auto_flag' | 'auto_delete' | 'notify_moderator' | 'auto_ban';
    parameters?: any;
  }>;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface ModerationSettings {
  auto_moderation_enabled: boolean;
  require_approval_for_new_users: boolean;
  max_links_per_comment: number;
  max_mentions_per_comment: number;
  spam_detection_enabled: boolean;
  profanity_filter_enabled: boolean;
  auto_hide_threshold: number;
  notify_moderators_on_flags: boolean;
  retention_period_days: number;
}

interface CommentModerationProps {
  currentUser: {
    id: string;
    username: string;
    is_admin: boolean;
    is_moderator?: boolean;
  };
  onModerateComment?: (commentId: string, action: string, reason?: string) => void;
  onBanUser?: (userId: string, reason: string, duration?: string) => void;
  onUpdateSettings?: (settings: ModerationSettings) => void;
  onCreateRule?: (rule: Omit<ModerationRule, 'id' | 'created_by' | 'created_at' | 'updated_at'>) => void;
  onUpdateRule?: (ruleId: string, updates: Partial<ModerationRule>) => void;
  onDeleteRule?: (ruleId: string) => void;
  className?: string;
}

const CommentModeration: React.FC<CommentModerationProps> = ({
  currentUser,
  onModerateComment,
  onBanUser,
  onUpdateSettings,
  onCreateRule,
  onUpdateRule,
  onDeleteRule,
  className = ""
}) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'flags' | 'rules' | 'settings' | 'users'>('queue');
  const [comments, setComments] = useState<CommentModerationItem[]>([]);
  const [rules, setRules] = useState<ModerationRule[]>([]);
  const [settings, setSettings] = useState<ModerationSettings>({
    auto_moderation_enabled: false,
    require_approval_for_new_users: false,
    max_links_per_comment: 5,
    max_mentions_per_comment: 10,
    spam_detection_enabled: true,
    profanity_filter_enabled: true,
    auto_hide_threshold: 3,
    notify_moderators_on_flags: true,
    retention_period_days: 365
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedComments, setSelectedComments] = useState<string[]>([]);
  const [showBanDialog, setShowBanDialog] = useState<string | null>(null);
  const [banReason, setBanReason] = useState('');
  const [banDuration, setBanDuration] = useState('permanent');
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [editingRule, setEditingRule] = useState<ModerationRule | null>(null);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    description: '',
    is_active: true,
    conditions: [{ field: 'content', operator: 'contains' as const, value: '' }],
    actions: [{ type: 'auto_flag' as const }]
  });

  useEffect(() => {
    if (activeTab === 'queue') {
      loadModerationQueue();
    } else if (activeTab === 'rules') {
      loadRules();
    }
  }, [activeTab, searchQuery, statusFilter, priorityFilter]);

  const loadModerationQueue = async () => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getModerationQueue({ searchQuery, statusFilter, priorityFilter });
      
      // Mock data for demonstration
      const mockComments: CommentModerationItem[] = [
        {
          id: '1',
          content: 'This is a test comment that might need moderation.',
          author: {
            id: 'user1',
            username: 'testuser',
            first_name: 'Test',
            last_name: 'User',
            reputation_score: 2.5
          },
          thread: {
            id: 'thread1',
            title: 'Important Discussion',
            context_type: 'document',
            context_id: 'doc1'
          },
          status: 'flagged',
          priority: 'high',
          is_pinned: false,
          flags: [
            {
              id: 'flag1',
              reason: 'Inappropriate content',
              reporter_id: 'user2',
              reporter_username: 'reporter1',
              created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            }
          ],
          moderation_actions: [],
          created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          content: 'Great work on this project! Really appreciate the effort.',
          author: {
            id: 'user2',
            username: 'positiveuser',
            first_name: 'Positive',
            last_name: 'User',
            reputation_score: 8.9
          },
          thread: {
            id: 'thread1',
            title: 'Important Discussion',
            context_type: 'document',
            context_id: 'doc1'
          },
          status: 'pending',
          priority: 'low',
          is_pinned: false,
          flags: [],
          moderation_actions: [],
          created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        }
      ];
      
      setComments(mockComments);
    } catch (error) {
      console.error('Failed to load moderation queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRules = async () => {
    try {
      setLoading(true);
      // API call would go here
      // const response = await commentsAPI.getModerationRules();
      
      // Mock data for demonstration
      const mockRules: ModerationRule[] = [
        {
          id: '1',
          name: 'Auto-flag spam links',
          description: 'Automatically flag comments containing suspicious links',
          is_active: true,
          conditions: [
            { field: 'content', operator: 'contains', value: 'http://' },
            { field: 'content', operator: 'contains', value: 'bit.ly' }
          ],
          actions: [
            { type: 'auto_flag' },
            { type: 'notify_moderator' }
          ],
          created_by: currentUser.id,
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          name: 'Hide profanity',
          description: 'Automatically hide comments containing profanity',
          is_active: true,
          conditions: [
            { field: 'content', operator: 'regex', value: '(badword1|badword2|badword3)' }
          ],
          actions: [
            { type: 'auto_hide' },
            { type: 'notify_moderator' }
          ],
          created_by: currentUser.id,
          created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      
      setRules(mockRules);
    } catch (error) {
      console.error('Failed to load rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModerateComment = async (commentId: string, action: string, reason?: string) => {
    try {
      // API call would go here
      // await commentsAPI.moderateComment(commentId, currentUser.id, action, reason);
      
      setComments(prev => prev.map(comment =>
        comment.id === commentId
          ? {
              ...comment,
              status: action === 'hide' ? 'hidden' : 'active',
              moderation_actions: [
                ...comment.moderation_actions,
                {
                  id: Date.now().toString(),
                  action_type: action,
                  moderator_id: currentUser.id,
                  moderator_username: currentUser.username,
                  reason,
                  created_at: new Date().toISOString()
                }
              ]
            }
          : comment
      ));
      
      onModerateComment?.(commentId, action, reason);
      
      // Remove from selected comments if it was selected
      setSelectedComments(prev => prev.filter(id => id !== commentId));
    } catch (error) {
      console.error('Failed to moderate comment:', error);
    }
  };

  const handleBulkModerate = async (action: string, reason?: string) => {
    if (selectedComments.length === 0) return;
    
    try {
      // API call would go here
      // await commentsAPI.bulkModerateComments(selectedComments, action, reason);
      
      selectedComments.forEach(commentId => {
        handleModerateComment(commentId, action, reason);
      });
      
      setSelectedComments([]);
    } catch (error) {
      console.error('Failed to bulk moderate comments:', error);
    }
  };

  const handleBanUser = async (userId: string) => {
    if (!banReason.trim()) return;
    
    try {
      // API call would go here
      // await commentsAPI.banUser(userId, banReason, banDuration, currentUser.id);
      
      setComments(prev => prev.map(comment =>
        comment.author.id === userId
          ? { ...comment, author: { ...comment.author, is_banned: true } }
          : comment
      ));
      
      setShowBanDialog(null);
      setBanReason('');
      setBanDuration('permanent');
      
      onBanUser?.(userId, banReason, banDuration);
    } catch (error) {
      console.error('Failed to ban user:', error);
    }
  };

  const handleSaveRule = async () => {
    try {
      if (editingRule) {
        // API call would go here for updating rule
        // await commentsAPI.updateRule(editingRule.id, ruleForm);
        setRules(prev => prev.map(rule =>
          rule.id === editingRule.id
            ? { ...rule, ...ruleForm, updated_at: new Date().toISOString() }
            : rule
        ));
      } else {
        // API call would go here for creating rule
        // await commentsAPI.createRule(ruleForm);
        const newRule: ModerationRule = {
          id: Date.now().toString(),
          ...ruleForm,
          created_by: currentUser.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        setRules(prev => [...prev, newRule]);
        onCreateRule?.(ruleForm);
      }
      
      setShowRuleDialog(false);
      setEditingRule(null);
      setRuleForm({
        name: '',
        description: '',
        is_active: true,
        conditions: [{ field: 'content', operator: 'contains', value: '' }],
        actions: [{ type: 'auto_flag' }]
      });
    } catch (error) {
      console.error('Failed to save rule:', error);
    }
  };

  const handleSettingsUpdate = async (newSettings: Partial<ModerationSettings>) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);
      
      // API call would go here
      // await commentsAPI.updateModerationSettings(updatedSettings);
      
      onUpdateSettings?.(updatedSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'hidden': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'flagged': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const filteredComments = comments.filter(comment => {
    const matchesSearch = !searchQuery || 
      comment.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.author.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      comment.thread.title?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || comment.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || comment.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (!currentUser.is_admin && !currentUser.is_moderator) {
    return (
      <div className={`text-center p-8 ${className}`}>
        <Shield className="h-12 w-12 mx-auto text-gray-300 mb-2" />
        <h3 className="font-medium text-gray-900 mb-1">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to access moderation tools.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Comment Moderation</h2>
          <p className="text-gray-600">Manage and moderate comments and users</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant={settings.auto_moderation_enabled ? "default" : "outline"}>
            Auto-moderation {settings.auto_moderation_enabled ? 'ON' : 'OFF'}
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-1" />
            Settings
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'queue', label: 'Moderation Queue', icon: MessageSquare },
            { id: 'flags', label: 'Flags', icon: Flag },
            { id: 'rules', label: 'Rules', icon: Gavel },
            { id: 'settings', label: 'Settings', icon: Settings },
            { id: 'users', label: 'User Management', icon: User }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Moderation Queue Tab */}
      {activeTab === 'queue' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search comments, authors, or threads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="hidden">Hidden</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            
            {selectedComments.length > 0 && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkModerate('approve')}>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Approve ({selectedComments.length})
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkModerate('hide')}>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Hide ({selectedComments.length})
                </Button>
              </div>
            )}
          </div>

          {/* Comments List */}
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500" />
              </div>
            ) : filteredComments.length > 0 ? (
              filteredComments.map((comment) => (
                <Card key={comment.id} className="relative">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <input
                        type="checkbox"
                        checked={selectedComments.includes(comment.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedComments(prev => [...prev, comment.id]);
                          } else {
                            setSelectedComments(prev => prev.filter(id => id !== comment.id));
                          }
                        }}
                        className="mt-1"
                      />
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(comment.status)}>
                              {comment.status}
                            </Badge>
                            <div className={`w-2 h-2 rounded-full ${getPriorityColor(comment.priority)}`} />
                            <span className="text-sm text-gray-600 capitalize">{comment.priority} priority</span>
                            {comment.is_pinned && <Pin className="h-4 w-4 text-yellow-500" />}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {comment.author.is_banned && (
                              <Badge variant="destructive">
                                <Ban className="h-3 w-3 mr-1" />
                                Banned
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500">
                              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-3">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={comment.author.avatar_url} />
                            <AvatarFallback>
                              {comment.author.first_name?.[0]}{comment.author.last_name?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">
                            {comment.author.first_name} {comment.author.last_name}
                          </span>
                          <span className="text-xs text-gray-500">
                            @{comment.author.username}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            Score: {comment.author.reputation_score?.toFixed(1) || 'N/A'}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-900 mb-3">{comment.content}</p>
                        
                        <div className="text-xs text-gray-500 mb-4">
                          Thread: {comment.thread.title} ({comment.thread.context_type})
                        </div>
                        
                        {/* Flags */}
                        {comment.flags.length > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Flag className="h-4 w-4 text-red-500" />
                              <span className="text-sm font-medium text-red-700">
                                Flagged by {comment.flags.length} user{comment.flags.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {comment.flags.map((flag) => (
                                <div key={flag.id} className="flex items-center gap-2 text-xs text-gray-600">
                                  <span>@{flag.reporter_username}</span>
                                  <span>•</span>
                                  <span>"{flag.reason}"</span>
                                  <span>•</span>
                                  <span>{format(new Date(flag.created_at), 'MMM d, h:mm a')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Moderation Actions */}
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleModerateComment(comment.id, 'approve')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleModerateComment(comment.id, 'hide')}
                          >
                            <EyeOff className="h-4 w-4 mr-1" />
                            Hide
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleModerateComment(comment.id, 'pin')}
                          >
                            <Pin className="h-4 w-4 mr-1" />
                            Pin
                          </Button>
                          
                          {!comment.author.is_banned && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowBanDialog(comment.author.id)}
                            >
                              <Ban className="h-4 w-4 mr-1" />
                              Ban User
                            </Button>
                          )}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleModerateComment(comment.id, 'delete', 'Manual deletion')}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                        
                        {/* Moderation History */}
                        {comment.moderation_actions.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-xs text-gray-500 mb-2">Moderation History:</p>
                            <div className="space-y-1">
                              {comment.moderation_actions.slice(-3).map((action) => (
                                <div key={action.id} className="text-xs text-gray-600">
                                  <span className="font-medium">@{action.moderator_username}</span>
                                  {' '}
                                  <span className="capitalize">{action.action_type.replace('_', ' ')}</span>
                                  {action.reason && <span> - {action.reason}</span>}
                                  <span> • {format(new Date(action.created_at), 'MMM d, h:mm a')}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                <p className="text-gray-600">No comments found matching your criteria</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rules Tab */}
      {activeTab === 'rules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Moderation Rules</h3>
            <Button onClick={() => setShowRuleDialog(true)}>
              <Gavel className="h-4 w-4 mr-1" />
              Create Rule
            </Button>
          </div>
          
          <div className="space-y-3">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{rule.name}</h4>
                        <Badge variant={rule.is_active ? "default" : "secondary"}>
                          {rule.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{rule.description}</p>
                      <div className="text-xs text-gray-500">
                        {rule.conditions.length} condition{rule.conditions.length !== 1 ? 's' : ''} • {rule.actions.length} action{rule.actions.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={rule.is_active}
                        onCheckedChange={(checked) => {
                          setRules(prev => prev.map(r => 
                            r.id === rule.id ? { ...r, is_active: checked } : r
                          ));
                          onUpdateRule?.(rule.id, { is_active: checked });
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingRule(rule);
                          setRuleForm({
                            name: rule.name,
                            description: rule.description,
                            is_active: rule.is_active,
                            conditions: rule.conditions,
                            actions: rule.actions
                          });
                          setShowRuleDialog(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRules(prev => prev.filter(r => r.id !== rule.id));
                          onDeleteRule?.(rule.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <h3 className="text-lg font-medium">Moderation Settings</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Auto-Moderation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Enable Auto-Moderation</label>
                  <Switch
                    checked={settings.auto_moderation_enabled}
                    onCheckedChange={(checked) => handleSettingsUpdate({ auto_moderation_enabled: checked })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Require Approval for New Users</label>
                  <Switch
                    checked={settings.require_approval_for_new_users}
                    onCheckedChange={(checked) => handleSettingsUpdate({ require_approval_for_new_users: checked })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Spam Detection</label>
                  <Switch
                    checked={settings.spam_detection_enabled}
                    onCheckedChange={(checked) => handleSettingsUpdate({ spam_detection_enabled: checked })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Profanity Filter</label>
                  <Switch
                    checked={settings.profanity_filter_enabled}
                    onCheckedChange={(checked) => handleSettingsUpdate({ profanity_filter_enabled: checked })}
                  />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Limits & Thresholds</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Max Links per Comment</label>
                  <Input
                    type="number"
                    value={settings.max_links_per_comment}
                    onChange={(e) => handleSettingsUpdate({ max_links_per_comment: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Max Mentions per Comment</label>
                  <Input
                    type="number"
                    value={settings.max_mentions_per_comment}
                    onChange={(e) => handleSettingsUpdate({ max_mentions_per_comment: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Auto-Hide Threshold</label>
                  <Input
                    type="number"
                    value={settings.auto_hide_threshold}
                    onChange={(e) => handleSettingsUpdate({ auto_hide_threshold: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Retention Period (days)</label>
                  <Input
                    type="number"
                    value={settings.retention_period_days}
                    onChange={(e) => handleSettingsUpdate({ retention_period_days: parseInt(e.target.value) })}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Ban User Dialog */}
      <Dialog open={!!showBanDialog} onOpenChange={() => setShowBanDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              This action will ban the user from posting comments. They can still read existing comments.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Reason</label>
              <Textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Reason for banning..."
                className="mt-1"
                rows={3}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Duration</label>
              <Select value={banDuration} onValueChange={setBanDuration}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">1 Day</SelectItem>
                  <SelectItem value="7d">7 Days</SelectItem>
                  <SelectItem value="30d">30 Days</SelectItem>
                  <SelectItem value="permanent">Permanent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBanDialog(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => showBanDialog && handleBanUser(showBanDialog)}>
              <Ban className="h-4 w-4 mr-1" />
              Ban User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rule Creation/Edit Dialog */}
      <Dialog open={showRuleDialog} onOpenChange={() => {
        setShowRuleDialog(false);
        setEditingRule(null);
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingRule ? 'Edit Rule' : 'Create Moderation Rule'}
            </DialogTitle>
            <DialogDescription>
              Define conditions and actions for automatic comment moderation.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Rule Name</label>
              <Input
                value={ruleForm.name}
                onChange={(e) => setRuleForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter rule name..."
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={ruleForm.description}
                onChange={(e) => setRuleForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this rule does..."
                className="mt-1"
                rows={2}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Active</label>
              <Switch
                checked={ruleForm.is_active}
                onCheckedChange={(checked) => setRuleForm(prev => ({ ...prev, is_active: checked }))}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRuleDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRule}>
              {editingRule ? 'Update Rule' : 'Create Rule'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CommentModeration;