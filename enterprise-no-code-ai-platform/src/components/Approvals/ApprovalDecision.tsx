import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  MessageSquare,
  Paperclip,
  User,
  Calendar,
  FileText,
  Users,
  Send,
  Eye,
  Share2,
  Archive,
  RefreshCw,
  ArrowRight,
  UserCheck,
  UserX,
  CheckCircle2,
  XCircle2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Alert,
  AlertDescription,
} from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Approval {
  id: string;
  request_id: string;
  step_id: string;
  reviewer_id: string;
  reviewer_type: 'user' | 'role' | 'external';
  status: 'pending' | 'approved' | 'rejected' | 'delegated' | 'escalated';
  decision?: 'approve' | 'reject';
  comments?: string;
  submitted_at?: string;
  deadline?: string;
  escalated_at?: string;
  escalation_level?: number;
  metadata: any;
}

interface ApprovalRequest {
  id: string;
  title: string;
  description?: string;
  requester_id: string;
  requester_name: string;
  requester_email: string;
  workflow_id: string;
  workflow_name: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled' | 'escalated';
  priority: 'low' | 'medium' | 'high' | 'critical';
  submitted_at: string;
  due_date?: string;
  completed_at?: string;
  data: any;
  attachments: any[];
  current_step_name?: string;
  approvals_count: number;
  total_approvals: number;
}

interface ApprovalDecisionProps {
  approval: Approval;
  request: ApprovalRequest;
  onDecision: (approvalId: string, decision: 'approve' | 'reject', comments?: string, conditions?: any) => Promise<void>;
  onDelegate?: (approvalId: string, delegateTo: string, reason: string) => Promise<void>;
  onEscalate?: (approvalId: string, reason: string, level?: number) => Promise<void>;
  className?: string;
}

export function ApprovalDecision({ 
  approval, 
  request, 
  onDecision, 
  onDelegate,
  onEscalate,
  className 
}: ApprovalDecisionProps) {
  const [decision, setDecision] = useState<'approve' | 'reject' | ''>('');
  const [comments, setComments] = useState('');
  const [conditions, setConditions] = useState('');
  const [showDelegationDialog, setShowDelegationDialog] = useState(false);
  const [showEscalationDialog, setShowEscalationDialog] = useState(false);
  const [delegateTo, setDelegateTo] = useState('');
  const [delegationReason, setDelegationReason] = useState('');
  const [escalationReason, setEscalationReason] = useState('');
  const [escalationLevel, setEscalationLevel] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const handleDecision = async () => {
    if (!decision) return;

    setSubmitting(true);
    try {
      await onDecision(approval.id, decision, comments, 
        conditions ? { conditions } : undefined
      );
    } catch (error) {
      console.error('Failed to submit decision:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelegate = async () => {
    if (!delegateTo.trim()) return;

    setSubmitting(true);
    try {
      await onDelegate?.(approval.id, delegateTo, delegationReason);
      setShowDelegationDialog(false);
    } catch (error) {
      console.error('Failed to delegate:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEscalate = async () => {
    if (!escalationReason.trim()) return;

    setSubmitting(true);
    try {
      await onEscalate?.(approval.id, escalationReason, escalationLevel);
      setShowEscalationDialog(false);
    } catch (error) {
      console.error('Failed to escalate:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'delegated': return 'bg-blue-100 text-blue-800';
      case 'escalated': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const isOverdue = () => {
    if (!approval.deadline) return false;
    return new Date(approval.deadline) < new Date();
  };

  const getTimeRemaining = () => {
    if (!approval.deadline) return null;
    
    const now = new Date();
    const deadline = new Date(approval.deadline);
    const diffInHours = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 0) {
      return `Overdue by ${Math.abs(diffInHours)}h`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h remaining`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ${diffInHours % 24}h remaining`;
    }
  };

  const getApprovalProgress = () => {
    if (request.total_approvals === 0) return 0;
    return (request.approvals_count / request.total_approvals) * 100;
  };

  return (
    <div className={cn("max-w-4xl mx-auto space-y-6", className)}>
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">{request.title}</h2>
          <p className="text-muted-foreground mt-1">{request.description}</p>
          <div className="flex items-center space-x-4 mt-2">
            <Badge className={getStatusColor(request.status)}>
              {request.status.replace('_', ' ')}
            </Badge>
            <Badge variant="outline" className={getPriorityColor(request.priority)}>
              {request.priority}
            </Badge>
            <Badge variant="outline">
              {request.workflow_name}
            </Badge>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Send className="h-4 w-4 mr-2" />
              Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem>
              <MessageSquare className="h-4 w-4 mr-2" />
              Add Comment
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setShowDelegationDialog(true)}>
              <Users className="h-4 w-4 mr-2" />
              Delegate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowEscalationDialog(true)}>
              <AlertTriangle className="h-4 w-4 mr-2" />
              Escalate
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Request Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Request Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Requested by</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <User className="h-4 w-4" />
                    <span>{request.requester_name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{request.requester_email}</p>
                </div>
                
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Submitted</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Calendar className="h-4 w-4" />
                    <span>{formatTimeAgo(request.submitted_at)}</span>
                  </div>
                </div>

                {request.due_date && (
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Due Date</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Clock className="h-4 w-4" />
                      <span className={isOverdue() ? 'text-red-600' : ''}>
                        {getTimeRemaining()}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Current Step</Label>
                  <p className="mt-1">{request.current_step_name || 'Initial Review'}</p>
                </div>
              </div>

              {/* Request Progress */}
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Approval Progress</Label>
                <div className="mt-2 space-y-2">
                  <Progress value={getApprovalProgress()} className="h-2" />
                  <p className="text-sm text-muted-foreground">
                    {request.approvals_count} of {request.total_approvals} approvals completed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request Details */}
          <Card>
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {request.data && Object.keys(request.data).length > 0 && (
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(request.data).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-sm font-medium text-muted-foreground capitalize">
                          {key.replace(/_/g, ' ')}
                        </Label>
                        <p className="mt-1">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Attachments */}
          {request.attachments && request.attachments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Attachments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {request.attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{attachment.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {attachment.size ? `${attachment.size} bytes` : ''}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Decision Section */}
          {approval.status === 'pending' && (
            <Card>
              <CardHeader>
                <CardTitle>Make Decision</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={decision} onValueChange={(value) => setDecision(value as any)}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="approve" className="flex items-center space-x-2">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Approve</span>
                    </TabsTrigger>
                    <TabsTrigger value="reject" className="flex items-center space-x-2">
                      <XCircle2 className="h-4 w-4" />
                      <span>Reject</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="approve" className="space-y-4 mt-6">
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        You are approving this request. It will proceed to the next step in the approval process.
                      </AlertDescription>
                    </Alert>
                  </TabsContent>

                  <TabsContent value="reject" className="space-y-4 mt-6">
                    <Alert>
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        You are rejecting this request. The request will be marked as rejected and the requester will be notified.
                      </AlertDescription>
                    </Alert>
                  </TabsContent>
                </Tabs>

                <div>
                  <Label htmlFor="comments">Comments (Optional)</Label>
                  <Textarea
                    id="comments"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Add your comments or feedback..."
                    rows={3}
                  />
                </div>

                {decision === 'approve' && (
                  <div>
                    <Label htmlFor="conditions">Approval Conditions (Optional)</Label>
                    <Textarea
                      id="conditions"
                      value={conditions}
                      onChange={(e) => setConditions(e.target.value)}
                      placeholder="Specify any conditions or requirements..."
                      rows={2}
                    />
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button 
                    onClick={handleDecision}
                    disabled={!decision || submitting}
                    className={decision === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        {decision === 'approve' ? (
                          <UserCheck className="h-4 w-4 mr-2" />
                        ) : (
                          <UserX className="h-4 w-4 mr-2" />
                        )}
                        {decision === 'approve' ? 'Approve Request' : 'Reject Request'}
                      </>
                    )}
                  </Button>
                  
                  <Button variant="outline" onClick={() => setShowDelegationDialog(true)}>
                    <Users className="h-4 w-4 mr-2" />
                    Delegate
                  </Button>
                  
                  <Button variant="outline" onClick={() => setShowEscalationDialog(true)}>
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Escalate
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Already Decided */}
          {approval.status !== 'pending' && (
            <Card>
              <CardHeader>
                <CardTitle>Decision Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className={cn(
                    "p-3 rounded-full",
                    approval.status === 'approved' ? 'bg-green-100' : 
                    approval.status === 'rejected' ? 'bg-red-100' :
                    'bg-blue-100'
                  )}>
                    {approval.status === 'approved' ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : approval.status === 'rejected' ? (
                      <XCircle className="h-6 w-6 text-red-600" />
                    ) : (
                      <Users className="h-6 w-6 text-blue-600" />
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-medium">
                      {approval.decision === 'approve' ? 'Approved' : 'Rejected'}
                      {approval.status === 'delegated' && ' (Delegated)'}
                      {approval.status === 'escalated' && ' (Escalated)'}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {approval.submitted_at && formatTimeAgo(approval.submitted_at)}
                    </p>
                    {approval.comments && (
                      <p className="text-sm mt-2">{approval.comments}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Approval Status */}
          <Card>
            <CardHeader>
              <CardTitle>Approval Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Your Status</span>
                  <Badge className={getStatusColor(approval.status)}>
                    {approval.status}
                  </Badge>
                </div>
                
                {approval.deadline && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Deadline</span>
                    <span className={cn(
                      "text-sm",
                      isOverdue() ? "text-red-600" : "text-muted-foreground"
                    )}>
                      {getTimeRemaining()}
                    </span>
                  </div>
                )}

                {approval.escalation_level && approval.escalation_level > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Escalation Level</span>
                    <Badge variant="outline">
                      Level {approval.escalation_level}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Request History */}
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Request submitted</p>
                    <p className="text-xs text-muted-foreground">
                      {formatTimeAgo(request.submitted_at)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium">Review started</p>
                    <p className="text-xs text-muted-foreground">Current step: {request.current_step_name}</p>
                  </div>
                </div>

                {approval.status === 'pending' && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Pending your review</p>
                      <p className="text-xs text-muted-foreground">
                        Decision required to proceed
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="h-4 w-4 mr-2" />
                Add Comment
              </Button>
              
              <Button variant="outline" className="w-full justify-start" onClick={() => setShowDelegationDialog(true)}>
                <Users className="h-4 w-4 mr-2" />
                Delegate to Others
              </Button>
              
              <Button variant="outline" className="w-full justify-start" onClick={() => setShowEscalationDialog(true)}>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Escalate Request
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delegation Dialog */}
      <Dialog open={showDelegationDialog} onOpenChange={setShowDelegationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delegate Approval</DialogTitle>
            <DialogDescription>
              Delegate this approval to another person
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="delegate-to">Delegate to</Label>
              <Input
                id="delegate-to"
                value={delegateTo}
                onChange={(e) => setDelegateTo(e.target.value)}
                placeholder="Enter user name or email"
              />
            </div>
            
            <div>
              <Label htmlFor="delegation-reason">Reason for delegation</Label>
              <Textarea
                id="delegation-reason"
                value={delegationReason}
                onChange={(e) => setDelegationReason(e.target.value)}
                placeholder="Why are you delegating this approval?"
                rows={3}
              />
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleDelegate} disabled={!delegateTo.trim() || !delegationReason.trim()}>
                Delegate
              </Button>
              <Button variant="outline" onClick={() => setShowDelegationDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Escalation Dialog */}
      <Dialog open={showEscalationDialog} onOpenChange={setShowEscalationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Escalate Approval</DialogTitle>
            <DialogDescription>
              Escalate this approval to a higher level
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="escalation-level">Escalation Level</Label>
              <Select value={escalationLevel.toString()} onValueChange={(value) => setEscalationLevel(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Level 1 - Manager</SelectItem>
                  <SelectItem value="2">Level 2 - Director</SelectItem>
                  <SelectItem value="3">Level 3 - VP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="escalation-reason">Reason for escalation</Label>
              <Textarea
                id="escalation-reason"
                value={escalationReason}
                onChange={(e) => setEscalationReason(e.target.value)}
                placeholder="Why is this approval being escalated?"
                rows={3}
              />
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleEscalate} disabled={!escalationReason.trim()}>
                Escalate
              </Button>
              <Button variant="outline" onClick={() => setShowEscalationDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}