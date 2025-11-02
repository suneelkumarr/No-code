import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  FileText,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  Download,
  Search,
  Clock,
  User,
  Globe,
  Cpu,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Pause,
  Play,
  ExternalLink
} from 'lucide-react';
import { StackTraceViewer } from './StackTraceViewer';
import { ErrorImpactAnalysis } from './ErrorImpactAnalysis';

interface ErrorItem {
  id: string;
  errorType: string;
  errorMessage: string;
  errorCategory: string;
  errorPriority: string;
  errorSeverity: string;
  status: string;
  url?: string;
  userAgent?: string;
  userSessionId?: string;
  occurredAt: string;
  firstSeenAt: string;
  lastSeenAt: string;
  userImpactCount: number;
  stackTrace?: string;
  tags?: string[];
  functionName?: string;
  fileName?: string;
  lineNumber?: number;
  patternSignature?: string;
  occurrenceCount?: number;
  incidentId?: string;
}

interface ErrorListProps {
  filters: any;
  teamId?: string;
  projectId?: string;
}

export const ErrorList: React.FC<ErrorListProps> = ({ filters, teamId, projectId }) => {
  const [errors, setErrors] = useState<ErrorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedErrors, setSelectedErrors] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(20);
  const [selectedError, setSelectedError] = useState<ErrorItem | null>(null);
  const [showStackTrace, setShowStackTrace] = useState(false);
  const [showImpactAnalysis, setShowImpactAnalysis] = useState(false);

  useEffect(() => {
    loadErrors();
  }, [filters, teamId, projectId, currentPage]);

  const loadErrors = async () => {
    try {
      setLoading(true);
      
      // Mock data for demonstration
      const mockErrors: ErrorItem[] = [
        {
          id: '1',
          errorType: 'TypeError',
          errorMessage: 'Cannot read property \'map\' of undefined',
          errorCategory: 'frontend',
          errorPriority: 'high',
          errorSeverity: 'high',
          status: 'open',
          url: '/dashboard/analytics',
          userAgent: 'Mozilla/5.0 (Chrome/91.0)',
          userSessionId: 'sess_123',
          occurredAt: '2025-01-15T10:30:00Z',
          firstSeenAt: '2025-01-15T10:30:00Z',
          lastSeenAt: '2025-01-15T11:45:00Z',
          userImpactCount: 23,
          stackTrace: 'TypeError: Cannot read property \'map\' of undefined\n    at Object.render (/static/js/main.js:15:10)\n    at ReactCommonRender (/static/js/vendor.js:123:5)',
          functionName: 'render',
          fileName: 'main.js',
          lineNumber: 15,
          patternSignature: 'cannot read property \'map\' of undefined',
          occurrenceCount: 45,
          tags: ['react', 'frontend', 'rendering']
        },
        {
          id: '2',
          errorType: 'DatabaseError',
          errorMessage: 'Connection timeout after 30 seconds',
          errorCategory: 'database',
          errorPriority: 'critical',
          errorSeverity: 'critical',
          status: 'investigating',
          url: '/api/data/sync',
          userAgent: 'Internal Service',
          userSessionId: 'service_456',
          occurredAt: '2025-01-15T09:15:00Z',
          firstSeenAt: '2025-01-15T09:15:00Z',
          lastSeenAt: '2025-01-15T12:00:00Z',
          userImpactCount: 0,
          stackTrace: 'DatabaseError: Connection timeout\n    at Pool.connect (/src/db/pool.js:45:12)\n    at Query.execute (/src/db/query.js:78:8)',
          functionName: 'connect',
          fileName: 'pool.js',
          lineNumber: 45,
          patternSignature: 'connection timeout after 30 seconds',
          occurrenceCount: 3,
          incidentId: 'INC-2025-001',
          tags: ['database', 'timeout', 'infrastructure']
        },
        {
          id: '3',
          errorType: 'SecurityError',
          errorMessage: 'Invalid authentication token',
          errorCategory: 'auth',
          errorPriority: 'high',
          errorSeverity: 'high',
          status: 'resolved',
          url: '/api/user/profile',
          userAgent: 'Mozilla/5.0 (Safari/14.0)',
          userSessionId: 'sess_789',
          occurredAt: '2025-01-15T08:45:00Z',
          firstSeenAt: '2025-01-15T08:45:00Z',
          lastSeenAt: '2025-01-15T08:45:00Z',
          userImpactCount: 1,
          stackTrace: 'SecurityError: Invalid authentication token\n    at AuthService.validate (/src/auth/service.js:23:10)\n    at Middleware.authenticate (/src/middleware/auth.js:15:8)',
          functionName: 'validate',
          fileName: 'service.js',
          lineNumber: 23,
          patternSignature: 'invalid authentication token',
          occurrenceCount: 156,
          tags: ['auth', 'security', 'token']
        }
      ];
      
      setErrors(mockErrors);
      setTotalPages(Math.ceil(mockErrors.length / pageSize));
    } catch (error) {
      console.error('Failed to load errors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedErrors(errors.map(error => error.id));
    } else {
      setSelectedErrors([]);
    }
  };

  const handleSelectError = (errorId: string, checked: boolean) => {
    if (checked) {
      setSelectedErrors([...selectedErrors, errorId]);
    } else {
      setSelectedErrors(selectedErrors.filter(id => id !== errorId));
    }
  };

  const handleStatusChange = async (errorId: string, newStatus: string) => {
    try {
      // Update error status
      await updateErrorStatus(errorId, newStatus);
      
      // Update local state
      setErrors(errors.map(error => 
        error.id === errorId ? { ...error, status: newStatus } : error
      ));
    } catch (error) {
      console.error('Failed to update error status:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedErrors.length === 0) return;
    
    try {
      switch (action) {
        case 'resolve':
          await Promise.all(
            selectedErrors.map(errorId => updateErrorStatus(errorId, 'resolved'))
          );
          break;
        case 'acknowledge':
          await Promise.all(
            selectedErrors.map(errorId => updateErrorStatus(errorId, 'acknowledged'))
          );
          break;
        case 'delete':
          await Promise.all(
            selectedErrors.map(errorId => deleteError(errorId))
          );
          break;
      }
      
      // Reload errors
      await loadErrors();
      setSelectedErrors([]);
    } catch (error) {
      console.error(`Failed to perform bulk action ${action}:`, error);
    }
  };

  const updateErrorStatus = async (errorId: string, status: string) => {
    // Mock implementation
    console.log(`Updating error ${errorId} status to ${status}`);
  };

  const deleteError = async (errorId: string) => {
    // Mock implementation
    console.log(`Deleting error ${errorId}`);
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-500 text-white',
      high: 'bg-orange-500 text-white',
      medium: 'bg-yellow-500 text-black',
      low: 'bg-green-500 text-white'
    };
    return colors[priority as keyof typeof colors] || 'bg-gray-500 text-white';
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      critical: 'bg-red-600 text-white',
      high: 'bg-orange-600 text-white',
      medium: 'bg-yellow-600 text-black',
      low: 'bg-green-600 text-white',
      fatal: 'bg-purple-600 text-white'
    };
    return colors[severity as keyof typeof colors] || 'bg-gray-600 text-white';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'acknowledged': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'investigating': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'closed': return <CheckCircle className="h-4 w-4 text-gray-500" />;
      default: return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes}m ago`;
    } else {
      return 'Just now';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading errors...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with bulk actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Error List
              </CardTitle>
              <CardDescription>
                {errors.length} errors found
              </CardDescription>
            </div>
            
            {selectedErrors.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {selectedErrors.length} selected
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      Bulk Actions
                      <MoreHorizontal className="h-4 w-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkAction('acknowledge')}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Acknowledge
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('resolve')}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Resolved
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleBulkAction('delete')}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedErrors.length === errors.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead>Error</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Impact</TableHead>
                <TableHead>Last Seen</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {errors.map((error) => (
                <TableRow key={error.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedErrors.includes(error.id)}
                      onCheckedChange={(checked) => handleSelectError(error.id, checked as boolean)}
                    />
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{error.errorType}</span>
                        {error.incidentId && (
                          <Badge variant="outline" className="text-xs">
                            {error.incidentId}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground max-w-md truncate">
                        {error.errorMessage}
                      </p>
                      {error.functionName && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Cpu className="h-3 w-3" />
                          <span>{error.functionName}</span>
                          {error.fileName && <span>in {error.fileName}:{error.lineNumber}</span>}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {error.errorCategory}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <Badge className={getPriorityColor(error.errorPriority)}>
                        {error.errorPriority}
                      </Badge>
                      <Badge className={getSeverityColor(error.errorSeverity)}>
                        {error.errorSeverity}
                      </Badge>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(error.status)}
                      <span className="capitalize">{error.status}</span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <User className="h-3 w-3" />
                        <span>{error.userImpactCount} users</span>
                      </div>
                      {error.occurrenceCount && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{error.occurrenceCount} occurrences</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">
                        {formatRelativeTime(error.lastSeenAt)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(error.lastSeenAt)}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => {
                          setSelectedError(error);
                          setShowStackTrace(true);
                        }}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Stack Trace
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setSelectedError(error);
                          setShowImpactAnalysis(true);
                        }}>
                          <User className="h-4 w-4 mr-2" />
                          Impact Analysis
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {error.status !== 'acknowledged' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(error.id, 'acknowledged')}>
                            <Pause className="h-4 w-4 mr-2" />
                            Acknowledge
                          </DropdownMenuItem>
                        )}
                        {error.status !== 'resolved' && (
                          <DropdownMenuItem onClick={() => handleStatusChange(error.id, 'resolved')}>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Resolved
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleStatusChange(error.id, 'investigating')}>
                          <Play className="h-4 w-4 mr-2" />
                          Investigate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Create Incident
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, errors.length)} of {errors.length} results
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stack Trace Viewer Dialog */}
      {showStackTrace && selectedError && (
        <StackTraceViewer
          error={selectedError}
          open={showStackTrace}
          onClose={() => setShowStackTrace(false)}
        />
      )}

      {/* Error Impact Analysis Dialog */}
      {showImpactAnalysis && selectedError && (
        <ErrorImpactAnalysis
          errorId={selectedError.id}
          open={showImpactAnalysis}
          onClose={() => setShowImpactAnalysis(false)}
        />
      )}
    </div>
  );
};

export default ErrorList;