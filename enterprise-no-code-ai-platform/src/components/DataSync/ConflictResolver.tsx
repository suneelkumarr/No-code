import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  RefreshCw,
  Search,
  Filter,
  Eye,
  GitMerge,
  Edit,
  Trash2,
  Clock,
  User,
  Zap
} from 'lucide-react';

interface SyncConflict {
  id: string;
  sync_session_id: string;
  sync_record_id: string;
  record_id: string;
  table_name?: string;
  conflict_type: 'data_mismatch' | 'version_conflict' | 'foreign_key_constraint' | 'unique_constraint' | 'custom';
  source_data: Record<string, any>;
  target_data: Record<string, any>;
  suggested_resolution?: Record<string, any>;
  conflict_severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'unresolved' | 'auto_resolved' | 'manually_resolved' | 'skipped' | 'escalated';
  resolution_strategy?: string;
  resolved_data?: Record<string, any>;
  resolved_by?: string;
  resolved_at?: string;
  resolution_notes?: string;
  auto_resolution_attempted: boolean;
  auto_resolution_success?: boolean;
  escalation_required: boolean;
  created_at: string;
  session_name?: string;
  source_name?: string;
  target_name?: string;
}

interface ConflictStats {
  totalConflicts: number;
  unresolvedConflicts: number;
  autoResolvedConflicts: number;
  manuallyResolvedConflicts: number;
  escalatedConflicts: number;
  averageResolutionTime: number;
}

export const ConflictResolver: React.FC = () => {
  const [conflicts, setConflicts] = useState<SyncConflict[]>([]);
  const [stats, setStats] = useState<ConflictStats>({
    totalConflicts: 0,
    unresolvedConflicts: 0,
    autoResolvedConflicts: 0,
    manuallyResolvedConflicts: 0,
    escalatedConflicts: 0,
    averageResolutionTime: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedConflict, setSelectedConflict] = useState<SyncConflict | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  useEffect(() => {
    fetchConflicts();
    fetchStats();
  }, []);

  const fetchConflicts = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch('/api/data-sync/conflicts');
      if (response.ok) {
        const conflictsData = await response.json();
        setConflicts(conflictsData);
      } else {
        // Mock data for demonstration
        setConflicts([
          {
            id: '1',
            sync_session_id: 'session1',
            sync_record_id: 'rec1',
            record_id: 'user_123',
            table_name: 'users',
            conflict_type: 'data_mismatch',
            source_data: {
              name: 'John Doe',
              email: 'john@example.com',
              age: 30,
              updated_at: '2025-11-01T18:30:00Z'
            },
            target_data: {
              name: 'John Doe',
              email: 'john.doe@example.com',
              age: 29,
              updated_at: '2025-11-01T18:25:00Z'
            },
            suggested_resolution: {
              name: 'John Doe',
              email: 'john@example.com',
              age: 30,
              updated_at: '2025-11-01T18:30:00Z'
            },
            conflict_severity: 'medium',
            status: 'unresolved',
            auto_resolution_attempted: false,
            escalation_required: false,
            created_at: '2025-11-01T18:30:15Z',
            session_name: 'User Database Sync',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Analytics Database'
          },
          {
            id: '2',
            sync_session_id: 'session1',
            sync_record_id: 'rec2',
            record_id: 'product_456',
            table_name: 'products',
            conflict_type: 'version_conflict',
            source_data: {
              name: 'Laptop',
              price: 999.99,
              stock: 50,
              version: 2,
              updated_at: '2025-11-01T18:29:00Z'
            },
            target_data: {
              name: 'Laptop Pro',
              price: 1099.99,
              stock: 48,
              version: 3,
              updated_at: '2025-11-01T18:28:00Z'
            },
            conflict_severity: 'high',
            status: 'auto_resolved',
            resolution_strategy: 'merge',
            resolved_data: {
              name: 'Laptop Pro',
              price: 1099.99,
              stock: 50,
              version: 3,
              updated_at: '2025-11-01T18:29:00Z'
            },
            resolved_by: 'system',
            resolved_at: '2025-11-01T18:30:20Z',
            resolution_notes: 'Automatically resolved using merge strategy',
            auto_resolution_attempted: true,
            auto_resolution_success: true,
            escalation_required: false,
            created_at: '2025-11-01T18:30:10Z',
            session_name: 'User Database Sync',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Analytics Database'
          },
          {
            id: '3',
            sync_session_id: 'session2',
            sync_record_id: 'rec3',
            record_id: 'order_789',
            table_name: 'orders',
            conflict_type: 'foreign_key_constraint',
            source_data: {
              order_id: '789',
              user_id: '123',
              total_amount: 299.99,
              status: 'pending',
              created_at: '2025-11-01T17:45:00Z'
            },
            target_data: {
              order_id: '789',
              user_id: '456',
              total_amount: 299.99,
              status: 'confirmed',
              created_at: '2025-11-01T17:45:00Z'
            },
            conflict_severity: 'critical',
            status: 'escalated',
            auto_resolution_attempted: false,
            escalation_required: true,
            created_at: '2025-11-01T17:45:05Z',
            session_name: 'Product Catalog Sync',
            source_name: 'Product API Service',
            target_name: 'Main PostgreSQL Database'
          },
          {
            id: '4',
            sync_session_id: 'session3',
            sync_record_id: 'rec4',
            record_id: 'user_321',
            table_name: 'users',
            conflict_type: 'data_mismatch',
            source_data: {
              name: 'Jane Smith',
              email: 'jane@example.com',
              preferences: { theme: 'dark', notifications: true }
            },
            target_data: {
              name: 'Jane Smith',
              email: 'jane.smith@example.com',
              preferences: { theme: 'light', notifications: false }
            },
            conflict_severity: 'low',
            status: 'manually_resolved',
            resolution_strategy: 'priority_based',
            resolved_data: {
              name: 'Jane Smith',
              email: 'jane.smith@example.com',
              preferences: { theme: 'dark', notifications: true }
            },
            resolved_by: 'admin_user',
            resolved_at: '2025-11-01T16:30:00Z',
            resolution_notes: 'Resolved manually based on user preference data',
            auto_resolution_attempted: true,
            auto_resolution_success: false,
            escalation_required: false,
            created_at: '2025-11-01T16:25:00Z',
            session_name: 'Analytics Data Pipeline',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Cloud Storage Bucket'
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch conflicts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Mock stats calculation
      const totalConflicts = conflicts.length;
      const unresolvedConflicts = conflicts.filter(c => c.status === 'unresolved').length;
      const autoResolvedConflicts = conflicts.filter(c => c.status === 'auto_resolved').length;
      const manuallyResolvedConflicts = conflicts.filter(c => c.status === 'manually_resolved').length;
      const escalatedConflicts = conflicts.filter(c => c.status === 'escalated').length;
      
      const resolvedConflicts = conflicts.filter(c => c.resolved_at);
      const averageResolutionTime = resolvedConflicts.length > 0 
        ? resolvedConflicts.reduce((sum, c) => {
            const created = new Date(c.created_at).getTime();
            const resolved = new Date(c.resolved_at!).getTime();
            return sum + (resolved - created);
          }, 0) / resolvedConflicts.length
        : 0;

      setStats({
        totalConflicts,
        unresolvedConflicts,
        autoResolvedConflicts,
        manuallyResolvedConflicts,
        escalatedConflicts,
        averageResolutionTime
      });
    } catch (error) {
      console.error('Failed to calculate stats:', error);
    }
  };

  const resolveConflict = async (conflictId: string, resolution: 'source' | 'target' | 'merge' | 'custom', customData?: Record<string, any>) => {
    try {
      const conflict = conflicts.find(c => c.id === conflictId);
      if (!conflict) return;

      let resolvedData: Record<string, any>;
      switch (resolution) {
        case 'source':
          resolvedData = conflict.source_data;
          break;
        case 'target':
          resolvedData = conflict.target_data;
          break;
        case 'merge':
          resolvedData = { ...conflict.target_data, ...conflict.source_data };
          break;
        case 'custom':
          resolvedData = customData || conflict.source_data;
          break;
        default:
          resolvedData = conflict.source_data;
      }

      // API call to resolve conflict
      console.log('Resolving conflict:', conflictId, { resolution, resolvedData });

      // Update local state
      setConflicts(prev => prev.map(c => 
        c.id === conflictId 
          ? { 
              ...c, 
              status: 'manually_resolved' as const,
              resolved_data: resolvedData,
              resolved_by: 'current_user',
              resolved_at: new Date().toISOString(),
              resolution_strategy: resolution,
              resolution_notes: `Manually resolved using ${resolution} strategy`
            }
          : c
      ));
    } catch (error) {
      console.error('Failed to resolve conflict:', error);
    }
  };

  const autoResolveConflict = async (conflictId: string) => {
    try {
      // API call for auto-resolution
      console.log('Auto-resolving conflict:', conflictId);
      
      // Simulate auto-resolution logic
      const conflict = conflicts.find(c => c.id === conflictId);
      if (!conflict) return;

      // Simple auto-resolution: prefer source data for newer timestamps
      const sourceTime = new Date(conflict.source_data.updated_at || 0).getTime();
      const targetTime = new Date(conflict.target_data.updated_at || 0).getTime();
      
      const resolvedData = sourceTime > targetTime ? conflict.source_data : conflict.target_data;

      setConflicts(prev => prev.map(c => 
        c.id === conflictId 
          ? { 
              ...c, 
              status: 'auto_resolved' as const,
              resolved_data: resolvedData,
              resolved_by: 'system',
              resolved_at: new Date().toISOString(),
              resolution_strategy: 'timestamp_priority',
              resolution_notes: 'Auto-resolved using timestamp priority',
              auto_resolution_success: true
            }
          : c
      ));
    } catch (error) {
      console.error('Failed to auto-resolve conflict:', error);
    }
  };

  const skipConflict = async (conflictId: string) => {
    try {
      // API call to skip conflict
      console.log('Skipping conflict:', conflictId);
      
      setConflicts(prev => prev.map(c => 
        c.id === conflictId 
          ? { 
              ...c, 
              status: 'skipped' as const,
              resolved_by: 'current_user',
              resolved_at: new Date().toISOString(),
              resolution_notes: 'Manually skipped'
            }
          : c
      ));
    } catch (error) {
      console.error('Failed to skip conflict:', error);
    }
  };

  const escalateConflict = async (conflictId: string) => {
    try {
      // API call to escalate conflict
      console.log('Escalating conflict:', conflictId);
      
      setConflicts(prev => prev.map(c => 
        c.id === conflictId 
          ? { 
              ...c, 
              status: 'escalated' as const,
              escalation_required: true,
              resolution_notes: 'Escalated to manual review'
            }
          : c
      ));
    } catch (error) {
      console.error('Failed to escalate conflict:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      unresolved: "outline",
      auto_resolved: "default",
      manually_resolved: "secondary",
      skipped: "outline",
      escalated: "destructive"
    };
    
    const colors: Record<string, string> = {
      unresolved: 'bg-red-100 text-red-800',
      auto_resolved: 'bg-green-100 text-green-800',
      manually_resolved: 'bg-blue-100 text-blue-800',
      skipped: 'bg-gray-100 text-gray-800',
      escalated: 'bg-orange-100 text-orange-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      low: "outline",
      medium: "secondary",
      high: "destructive",
      critical: "destructive"
    };
    
    const colors: Record<string, string> = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[severity] || 'bg-gray-100 text-gray-800'}`}>
        {severity}
      </span>
    );
  };

  const getConflictTypeIcon = (type: string) => {
    switch (type) {
      case 'data_mismatch':
        return <GitMerge className="h-4 w-4" />;
      case 'version_conflict':
        return <RefreshCw className="h-4 w-4" />;
      case 'foreign_key_constraint':
        return <AlertTriangle className="h-4 w-4" />;
      case 'unique_constraint':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const formatDuration = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${Math.floor(milliseconds / 1000)}s`;
  };

  const filteredConflicts = conflicts.filter(conflict => {
    const matchesSearch = !searchTerm || 
      conflict.record_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conflict.table_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conflict.session_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSeverity = severityFilter === 'all' || conflict.conflict_severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || conflict.status === statusFilter;
    const matchesType = typeFilter === 'all' || conflict.conflict_type === typeFilter;
    
    return matchesSearch && matchesSeverity && matchesStatus && matchesType;
  });

  const handleViewDetails = (conflict: SyncConflict) => {
    setSelectedConflict(conflict);
    setIsDetailDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Conflict Resolution</h2>
          <p className="text-muted-foreground">
            Manage and resolve data synchronization conflicts
          </p>
        </div>
        <Button onClick={fetchConflicts} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conflicts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalConflicts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.unresolvedConflicts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Auto Resolved</CardTitle>
            <Zap className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.autoResolvedConflicts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Manually Resolved</CardTitle>
            <User className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.manuallyResolvedConflicts}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Resolution Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(stats.averageResolutionTime)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search conflicts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="unresolved">Unresolved</SelectItem>
                <SelectItem value="auto_resolved">Auto Resolved</SelectItem>
                <SelectItem value="manually_resolved">Manually Resolved</SelectItem>
                <SelectItem value="skipped">Skipped</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Conflict Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="data_mismatch">Data Mismatch</SelectItem>
                <SelectItem value="version_conflict">Version Conflict</SelectItem>
                <SelectItem value="foreign_key_constraint">Foreign Key</SelectItem>
                <SelectItem value="unique_constraint">Unique Constraint</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Conflicts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Data Conflicts</CardTitle>
          <CardDescription>
            Resolve conflicts between synchronized data sources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Record</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConflicts.map((conflict) => (
                <TableRow key={conflict.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{conflict.record_id}</div>
                      <div className="text-sm text-muted-foreground">{conflict.table_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {conflict.source_name} → {conflict.target_name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{conflict.session_name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {getConflictTypeIcon(conflict.conflict_type)}
                      <span className="capitalize">{conflict.conflict_type.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getSeverityBadge(conflict.conflict_severity)}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(conflict.status)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {formatDuration(Date.now() - new Date(conflict.created_at).getTime())}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(conflict)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {conflict.status === 'unresolved' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => autoResolveConflict(conflict.id)}
                            title="Auto resolve"
                          >
                            <Zap className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => resolveConflict(conflict.id, 'source')}
                            title="Use source data"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => resolveConflict(conflict.id, 'target')}
                            title="Use target data"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => skipConflict(conflict.id)}
                            title="Skip conflict"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {conflict.escalation_required && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => escalateConflict(conflict.id)}
                          title="Escalate"
                        >
                          <AlertTriangle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredConflicts.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No conflicts found</h3>
              <p className="text-muted-foreground">
                {conflicts.length === 0 
                  ? 'No synchronization conflicts detected'
                  : 'No conflicts match the current filters'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Conflict Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Conflict Details</DialogTitle>
            <DialogDescription>
              Review and resolve data synchronization conflict
            </DialogDescription>
          </DialogHeader>
          {selectedConflict && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Source Data</h4>
                  <pre className="bg-muted p-3 rounded text-xs overflow-auto">
                    {JSON.stringify(selectedConflict.source_data, null, 2)}
                  </pre>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Target Data</h4>
                  <pre className="bg-muted p-3 rounded text-xs overflow-auto">
                    {JSON.stringify(selectedConflict.target_data, null, 2)}
                  </pre>
                </div>
              </div>

              {selectedConflict.suggested_resolution && (
                <div>
                  <h4 className="font-medium mb-2">Suggested Resolution</h4>
                  <pre className="bg-green-50 p-3 rounded text-xs overflow-auto border border-green-200">
                    {JSON.stringify(selectedConflict.suggested_resolution, null, 2)}
                  </pre>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  Created: {new Date(selectedConflict.created_at).toLocaleString()}
                  {selectedConflict.resolved_at && (
                    <span className="ml-4">
                      Resolved: {new Date(selectedConflict.resolved_at).toLocaleString()}
                    </span>
                  )}
                </div>
                {selectedConflict.status === 'unresolved' && (
                  <div className="flex space-x-2">
                    <Button onClick={() => autoResolveConflict(selectedConflict.id)}>
                      Auto Resolve
                    </Button>
                    <Button variant="outline" onClick={() => resolveConflict(selectedConflict.id, 'source')}>
                      Use Source
                    </Button>
                    <Button variant="outline" onClick={() => resolveConflict(selectedConflict.id, 'target')}>
                      Use Target
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};