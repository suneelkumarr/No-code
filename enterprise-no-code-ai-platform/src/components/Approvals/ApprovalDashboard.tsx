import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Users,
  FileText,
  TrendingUp,
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Calendar,
  MessageSquare,
  UserCheck,
  UserX,
  RefreshCw
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface ApprovalRequest {
  id: string;
  title: string;
  description?: string;
  requester_id: string;
  requester_name: string;
  workflow_id: string;
  workflow_name: string;
  status: 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled' | 'escalated';
  priority: 'low' | 'medium' | 'high' | 'critical';
  submitted_at: string;
  due_date?: string;
  current_step_name?: string;
  approvals_count: number;
  total_approvals: number;
}

interface ApprovalMetrics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  overdue: number;
  avg_completion_time: number;
  approval_rate: number;
}

interface ApprovalDashboardProps {
  className?: string;
}

export function ApprovalDashboard({ className }: ApprovalDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [metrics, setMetrics] = useState<ApprovalMetrics>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    overdue: 0,
    avg_completion_time: 0,
    approval_rate: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Mock data - in real implementation, this would come from API
  useEffect(() => {
    loadApprovalData();
  }, []);

  const loadApprovalData = async () => {
    setLoading(true);
    
    // Mock approval requests
    const mockRequests: ApprovalRequest[] = [
      {
        id: '1',
        title: 'Purchase Order #12345',
        description: 'Office supplies and equipment',
        requester_id: '1',
        requester_name: 'John Doe',
        workflow_id: 'wf1',
        workflow_name: 'Purchase Approval',
        status: 'pending',
        priority: 'medium',
        submitted_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        current_step_name: 'Manager Review',
        approvals_count: 1,
        total_approvals: 2
      },
      {
        id: '2',
        title: 'New Employee Onboarding',
        description: 'Approval for new hire onboarding process',
        requester_id: '2',
        requester_name: 'Jane Smith',
        workflow_id: 'wf2',
        workflow_name: 'HR Approval',
        status: 'in_review',
        priority: 'high',
        submitted_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        current_step_name: 'HR Manager Review',
        approvals_count: 0,
        total_approvals: 3
      },
      {
        id: '3',
        title: 'Budget Amendment Q4',
        description: 'Request to amend Q4 budget allocation',
        requester_id: '3',
        requester_name: 'Bob Johnson',
        workflow_id: 'wf3',
        workflow_name: 'Finance Approval',
        status: 'approved',
        priority: 'critical',
        submitted_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        approvals_count: 3,
        total_approvals: 3
      }
    ];

    const mockMetrics: ApprovalMetrics = {
      total: 42,
      pending: 8,
      approved: 28,
      rejected: 4,
      overdue: 2,
      avg_completion_time: 48.5,
      approval_rate: 87.5
    };

    setTimeout(() => {
      setRequests(mockRequests);
      setMetrics(mockMetrics);
      setLoading(false);
    }, 1000);
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requester_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'in_review': return <Users className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'escalated': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_review': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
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

  const handleBulkApprove = async () => {
    // Implementation for bulk approval
    console.log('Bulk approve');
  };

  const handleBulkReject = async () => {
    // Implementation for bulk rejection
    console.log('Bulk reject');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading approval data...</span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Approval Dashboard</h1>
          <p className="text-muted-foreground">Manage and track approval workflows</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Request
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">{metrics.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{metrics.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{metrics.approved}</p>
                <p className="text-xs text-muted-foreground">{metrics.approval_rate}% rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Avg. Time</p>
                <p className="text-2xl font-bold">{metrics.avg_completion_time}h</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="requests">My Approvals</TabsTrigger>
          <TabsTrigger value="requests_to_review">To Review</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[300px]">
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search requests..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_review">In Review</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleBulkApprove}>
                    <UserCheck className="h-4 w-4 mr-2" />
                    Bulk Approve
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleBulkReject}>
                    <UserX className="h-4 w-4 mr-2" />
                    Bulk Reject
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requests Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex-shrink-0">
                        {getStatusIcon(request.status)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-medium truncate">{request.title}</h4>
                          <Badge className={getStatusColor(request.status)}>
                            {request.status.replace('_', ' ')}
                          </Badge>
                          <Badge variant="outline" className={getPriorityColor(request.priority)}>
                            {request.priority}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">
                          {request.description}
                        </p>
                        
                        <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                          <span>By {request.requester_name}</span>
                          <span>•</span>
                          <span>{request.workflow_name}</span>
                          <span>•</span>
                          <span>{formatTimeAgo(request.submitted_at)}</span>
                          {request.current_step_name && (
                            <>
                              <span>•</span>
                              <span>Current: {request.current_step_name}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Progress indicator */}
                      {request.total_approvals > 0 && (
                        <div className="flex items-center space-x-2">
                          <Progress 
                            value={(request.approvals_count / request.total_approvals) * 100} 
                            className="w-20"
                          />
                          <span className="text-xs text-muted-foreground">
                            {request.approvals_count}/{request.total_approvals}
                          </span>
                        </div>
                      )}

                      {/* Due date */}
                      {request.due_date && (
                        <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{formatTimeAgo(request.due_date)}</span>
                        </div>
                      )}

                      {/* Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <FileText className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <MessageSquare className="h-4 w-4 mr-2" />
                            Add Comment
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <UserCheck className="h-4 w-4 mr-2" />
                            Approve
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <UserX className="h-4 w-4 mr-2" />
                            Reject
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>

              {filteredRequests.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No approval requests found</p>
                  <p className="text-sm">Try adjusting your filters or search terms</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Approval Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Requests you have submitted for approval.</p>
              {/* Implementation would show user's submitted requests */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests_to_review" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Approvals Requiring My Review</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Requests that require your approval decision.</p>
              {/* Implementation would show approvals pending user action */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Approval Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Analytics and reporting for approval workflows.</p>
              {/* Implementation would show charts and analytics */}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Approval Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Manage approval workflow templates.</p>
              {/* Implementation would show template library */}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}