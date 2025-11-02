import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Clock, 
  Filter, 
  Search, 
  User, 
  Flag, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  MoreVertical
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface QueueItem {
  id: string;
  content_id: string;
  content_title: string;
  content_type: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue' | 'cancelled';
  assigned_to?: string;
  assigned_moderator?: string;
  due_at: string;
  queue_type: string;
  quality_score?: number;
  flagged_issues?: string[];
  author_id: string;
  created_at: string;
}

export function ModerationQueue() {
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchQueueItems();
  }, []);

  useEffect(() => {
    filterQueueItems();
  }, [queueItems, searchTerm, statusFilter, priorityFilter]);

  const fetchQueueItems = async () => {
    try {
      // In a real implementation, this would call the API
      const mockItems: QueueItem[] = [
        {
          id: '1',
          content_id: 'content-1',
          content_title: 'Getting Started with Machine Learning',
          content_type: 'Tutorial',
          priority: 'high',
          status: 'pending',
          assigned_to: 'mod-1',
          assigned_moderator: 'John Doe',
          due_at: '2024-01-15T14:30:00Z',
          queue_type: 'manual_review',
          quality_score: 0.85,
          flagged_issues: [],
          author_id: 'user-1',
          created_at: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          content_id: 'content-2',
          content_title: 'Deep Learning Architecture Guide',
          content_type: 'Documentation',
          priority: 'critical',
          status: 'pending',
          assigned_to: 'mod-2',
          assigned_moderator: 'Jane Smith',
          due_at: '2024-01-15T12:00:00Z',
          queue_type: 'escalation',
          quality_score: 0.92,
          flagged_issues: ['potential_copyright'],
          author_id: 'user-2',
          created_at: '2024-01-15T09:30:00Z'
        },
        {
          id: '3',
          content_id: 'content-3',
          content_title: 'Data Science Best Practices',
          content_type: 'Article',
          priority: 'medium',
          status: 'in_progress',
          assigned_to: 'mod-1',
          assigned_moderator: 'John Doe',
          due_at: '2024-01-15T16:00:00Z',
          queue_type: 'manual_review',
          quality_score: 0.78,
          flagged_issues: ['readability'],
          author_id: 'user-3',
          created_at: '2024-01-15T08:15:00Z'
        },
        {
          id: '4',
          content_id: 'content-4',
          content_title: 'AI Ethics and Responsible Development',
          content_type: 'Opinion',
          priority: 'low',
          status: 'overdue',
          due_at: '2024-01-15T10:00:00Z',
          queue_type: 'manual_review',
          quality_score: 0.65,
          flagged_issues: ['bias_detection'],
          author_id: 'user-4',
          created_at: '2024-01-15T07:45:00Z'
        },
        {
          id: '5',
          content_id: 'content-5',
          content_title: 'Customer Review: Excellent Product',
          content_type: 'Review',
          priority: 'medium',
          status: 'pending',
          due_at: '2024-01-15T18:00:00Z',
          queue_type: 'manual_review',
          quality_score: 0.88,
          flagged_issues: [],
          author_id: 'user-5',
          created_at: '2024-01-15T11:20:00Z'
        }
      ];
      
      setQueueItems(mockItems);
    } catch (error) {
      console.error('Failed to fetch queue items:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterQueueItems = () => {
    let filtered = queueItems;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.content_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.content_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.assigned_moderator && item.assigned_moderator.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(item => item.priority === priorityFilter);
    }

    setFilteredItems(filtered);
    setPage(1);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in_progress': return 'text-blue-600';
      case 'overdue': return 'text-red-600';
      case 'pending': return 'text-yellow-600';
      case 'cancelled': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getTimeUntilDue = (dueAt: string) => {
    const now = new Date();
    const due = new Date(dueAt);
    const diffMs = due.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffMs < 0) {
      return `Overdue by ${Math.abs(diffHours)}h ${Math.abs(diffMinutes)}m`;
    } else {
      return `${diffHours}h ${diffMinutes}m remaining`;
    }
  };

  const handleAssignReviewer = (itemId: string) => {
    // In a real implementation, this would open a modal or dropdown to assign reviewers
    console.log('Assign reviewer for item:', itemId);
  };

  const handleStartReview = (itemId: string) => {
    // In a real implementation, this would open the content review interface
    console.log('Start review for item:', itemId);
  };

  const handleReassign = (itemId: string, moderatorId: string) => {
    // In a real implementation, this would reassign the item
    console.log('Reassign item:', itemId, 'to moderator:', moderatorId);
  };

  const paginatedItems = filteredItems.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Moderation Queue
          </CardTitle>
          <CardDescription>
            Manage content review assignments and priorities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search content, moderators..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {queueItems.filter(item => item.status === 'pending').length}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {queueItems.filter(item => item.status === 'in_progress').length}
              </div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {queueItems.filter(item => item.status === 'overdue').length}
              </div>
              <div className="text-sm text-muted-foreground">Overdue</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {queueItems.filter(item => item.priority === 'critical').length}
              </div>
              <div className="text-sm text-muted-foreground">Critical</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(queueItems.reduce((sum, item) => sum + (item.quality_score || 0), 0) / queueItems.length * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Quality</div>
            </div>
          </div>

          {/* Queue Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Content</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Moderator</TableHead>
                  <TableHead>Quality</TableHead>
                  <TableHead>Due Time</TableHead>
                  <TableHead>Issues</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((item) => (
                  <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.content_title}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.content_type} • {item.queue_type.replace('_', ' ')}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPriorityColor(item.priority)}>
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={getStatusColor(item.status)}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      {item.assigned_moderator ? (
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4" />
                          <span>{item.assigned_moderator}</span>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAssignReviewer(item.id)}
                        >
                          Assign
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="text-sm">
                          {((item.quality_score || 0) * 100).toFixed(0)}%
                        </div>
                        <div className="w-12 h-2 bg-gray-200 rounded-full">
                          <div 
                            className="h-2 bg-green-500 rounded-full" 
                            style={{ width: `${(item.quality_score || 0) * 100}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {getTimeUntilDue(item.due_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.flagged_issues && item.flagged_issues.length > 0 ? (
                        <div className="flex items-center space-x-1">
                          <Flag className="h-4 w-4 text-orange-500" />
                          <span className="text-sm">{item.flagged_issues.length}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">None</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleStartReview(item.id)}>
                            <Eye className="h-4 w-4 mr-2" />
                            Start Review
                          </DropdownMenuItem>
                          {!item.assigned_to && (
                            <DropdownMenuItem onClick={() => handleAssignReviewer(item.id)}>
                              <User className="h-4 w-4 mr-2" />
                              Assign Reviewer
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Complete
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            <XCircle className="h-4 w-4 mr-2" />
                            Cancel
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, filteredItems.length)} of {filteredItems.length} items
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}