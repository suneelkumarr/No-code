import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Eye, 
  Filter,
  Search,
  AlertTriangle,
  Clock,
  User,
  MapPin,
  Monitor,
  RefreshCw,
  MoreHorizontal
} from 'lucide-react';

interface ActivityLog {
  id: string;
  userId?: string;
  actionType: string;
  resourceType: string;
  resourceName?: string;
  category: string;
  severity: string;
  status: string;
  responseTimeMs?: number;
  ipAddress?: string;
  country?: string;
  deviceType?: string;
  browserName?: string;
  createdAt: string;
  context?: any;
  riskScore?: number;
  tags?: string[];
  user?: {
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
  };
}

interface AuditTrailViewerProps {
  teamId: string;
  filters?: {
    startDate?: string;
    endDate?: string;
    actionType?: string;
    category?: string;
    severity?: string;
    status?: string;
    userId?: string;
    ipAddress?: string;
    country?: string;
    riskScore?: { min: number; max: number };
  };
  showActions?: boolean;
  showExport?: boolean;
  limit?: number;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({ 
  teamId, 
  filters = {}, 
  showActions = true, 
  showExport = true,
  limit 
}) => {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<ActivityLog | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [localFilters, setLocalFilters] = useState(filters);

  const pageSize = 50;

  useEffect(() => {
    loadActivities();
  }, [teamId, localFilters, currentPage, sortBy, sortOrder]);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        teamId,
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
        sortBy,
        sortOrder,
        ...Object.entries(localFilters).reduce((acc, [key, value]) => {
          if (value !== undefined && value !== '') {
            if (typeof value === 'object' && value.min !== undefined) {
              acc[`${key}_min`] = value.min.toString();
              acc[`${key}_max`] = value.max.toString();
            } else {
              acc[key] = value.toString();
            }
          }
          return acc;
        }, {} as Record<string, string>)
      });

      const response = await fetch(`/api/audit/activities/search?${params}`);
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities || []);
        setTotalPages(Math.ceil(data.total / pageSize));
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredActivities = useMemo(() => {
    if (!searchQuery) return activities;
    
    return activities.filter(activity => 
      activity.actionType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.resourceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (activity.resourceName && activity.resourceName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (activity.user?.email && activity.user.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (activity.ipAddress && activity.ipAddress.includes(searchQuery))
    );
  }, [activities, searchQuery]);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch('/api/audit/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          filters: localFilters,
          format,
          activities: filteredActivities
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-red-50 text-red-700';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      case 'debug': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'failure': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'blocked': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatResponseTime = (ms?: number) => {
    if (!ms) return '-';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Audit Trail</CardTitle>
            <CardDescription>
              Complete record of user activities and system events
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {showExport && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('json')}>
                    Export as JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button variant="outline" onClick={loadActivities} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="flex gap-4 items-center">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date & Time</SelectItem>
              <SelectItem value="actionType">Action Type</SelectItem>
              <SelectItem value="resourceType">Resource Type</SelectItem>
              <SelectItem value="severity">Severity</SelectItem>
              <SelectItem value="status">Status</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </Button>
        </div>

        {/* Results Summary */}
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>
            Showing {filteredActivities.length} of {activities.length} activities
            {limit && ` (limited to ${limit})`}
          </span>
          <span>
            Page {currentPage} of {totalPages}
          </span>
        </div>

        {/* Activities Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('createdAt')}
                >
                  Date & Time
                  {sortBy === 'createdAt' && (
                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('userId')}
                >
                  User
                  {sortBy === 'userId' && (
                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('actionType')}
                >
                  Action
                  {sortBy === 'actionType' && (
                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('resourceType')}
                >
                  Resource
                  {sortBy === 'resourceType' && (
                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Response Time</TableHead>
                <TableHead>Risk Score</TableHead>
                {showActions && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={showActions ? 9 : 8} className="text-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Loading activities...
                  </TableCell>
                </TableRow>
              ) : filteredActivities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={showActions ? 9 : 8} className="text-center py-8">
                    No activities found
                  </TableCell>
                </TableRow>
              ) : (
                filteredActivities.map((activity) => (
                  <TableRow key={activity.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">
                          {formatDateTime(activity.createdAt)}
                        </span>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {activity.user ? (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium">
                              {activity.user.firstName} {activity.user.lastName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {activity.user.email}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-500">System</span>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant="outline" className="text-xs">
                          {activity.actionType}
                        </Badge>
                        <div className="text-xs text-gray-500">
                          {activity.category}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div>
                        <div className="text-sm font-medium capitalize">
                          {activity.resourceType}
                        </div>
                        {activity.resourceName && (
                          <div className="text-xs text-gray-500 truncate max-w-32">
                            {activity.resourceName}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1">
                        <Badge className={getSeverityColor(activity.severity)}>
                          {activity.severity}
                        </Badge>
                        <Badge className={getStatusColor(activity.status)}>
                          {activity.status}
                        </Badge>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {activity.country && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <div>
                            <div className="text-sm">{activity.country}</div>
                            {activity.ipAddress && (
                              <div className="text-xs text-gray-500">
                                {activity.ipAddress}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {activity.deviceType && (
                        <div className="flex items-center gap-2 mt-1">
                          <Monitor className="h-4 w-4 text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {activity.deviceType}
                          </span>
                        </div>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <span className="text-sm">
                        {formatResponseTime(activity.responseTimeMs)}
                      </span>
                    </TableCell>
                    
                    <TableCell>
                      {activity.riskScore && activity.riskScore > 0 && (
                        <Badge variant={activity.riskScore > 70 ? 'destructive' : 'secondary'}>
                          {activity.riskScore}
                        </Badge>
                      )}
                    </TableCell>
                    
                    {showActions && (
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem 
                              onClick={() => setSelectedActivity(activity)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              Report Issue
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Activity Details Dialog */}
      {selectedActivity && (
        <Dialog open={!!selectedActivity} onOpenChange={() => setSelectedActivity(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Activity Details</DialogTitle>
              <DialogDescription>
                Complete information about this activity
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="technical">Technical</TabsTrigger>
                  <TabsTrigger value="context">Context</TabsTrigger>
                  <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">User</label>
                      <p className="text-sm text-gray-600">
                        {selectedActivity.user ? 
                          `${selectedActivity.user.firstName} ${selectedActivity.user.lastName} (${selectedActivity.user.email})` :
                          'System'
                        }
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Action Type</label>
                      <p className="text-sm text-gray-600">{selectedActivity.actionType}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Resource</label>
                      <p className="text-sm text-gray-600">
                        {selectedActivity.resourceType}
                        {selectedActivity.resourceName && ` - ${selectedActivity.resourceName}`}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Status</label>
                      <div className="flex gap-2 mt-1">
                        <Badge className={getSeverityColor(selectedActivity.severity)}>
                          {selectedActivity.severity}
                        </Badge>
                        <Badge className={getStatusColor(selectedActivity.status)}>
                          {selectedActivity.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="technical" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">IP Address</label>
                      <p className="text-sm text-gray-600">{selectedActivity.ipAddress || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Response Time</label>
                      <p className="text-sm text-gray-600">
                        {formatResponseTime(selectedActivity.responseTimeMs)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Device Type</label>
                      <p className="text-sm text-gray-600">{selectedActivity.deviceType || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Browser</label>
                      <p className="text-sm text-gray-600">{selectedActivity.browserName || 'N/A'}</p>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="context" className="space-y-4">
                  {selectedActivity.context && Object.keys(selectedActivity.context).length > 0 ? (
                    <div>
                      <label className="text-sm font-medium">Context Data</label>
                      <pre className="mt-2 p-4 bg-gray-50 rounded text-sm overflow-auto">
                        {JSON.stringify(selectedActivity.context, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-gray-500">No context data available</p>
                  )}
                  
                  {selectedActivity.tags && selectedActivity.tags.length > 0 && (
                    <div>
                      <label className="text-sm font-medium">Tags</label>
                      <div className="flex gap-2 mt-2">
                        {selectedActivity.tags.map(tag => (
                          <Badge key={tag} variant="outline">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="risk" className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-2">
                      {selectedActivity.riskScore || 0}
                    </div>
                    <p className="text-sm text-gray-600">Risk Score (0-100)</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
                      <div 
                        className={`h-2 rounded-full ${
                          (selectedActivity.riskScore || 0) > 70 ? 'bg-red-500' :
                          (selectedActivity.riskScore || 0) > 30 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${selectedActivity.riskScore || 0}%` }}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};