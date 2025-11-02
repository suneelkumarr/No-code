import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../ui/select';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '../ui/dropdown-menu';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { 
  MoreHorizontal, 
  Play, 
  Pause, 
  Square, 
  Eye, 
  Download, 
  Trash2, 
  Copy,
  Search,
  Filter,
  BarChart3,
  Users,
  Target,
  Brain,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { Experiment, ExperimentListFilters } from '../../types/abTesting';
import { format } from 'date-fns';

interface ExperimentListProps {
  experiments: Experiment[];
  filters: ExperimentListFilters;
  onExperimentSelect: (experiment: Experiment) => void;
  onStatusChange: (experimentId: string, status: Experiment['status']) => void;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const ExperimentList: React.FC<ExperimentListProps> = ({
  experiments,
  filters,
  onExperimentSelect,
  onStatusChange,
  onRefresh,
  isLoading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'status' | 'participants'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter and sort experiments
  const filteredAndSortedExperiments = useMemo(() => {
    let filtered = experiments;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(exp => 
        exp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(exp => exp.status === statusFilter);
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(exp => exp.experimentType === typeFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        case 'participants':
          aValue = a.totalUsers || 0;
          bValue = b.totalUsers || 0;
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [experiments, searchTerm, statusFilter, typeFilter, sortBy, sortOrder]);

  const getStatusIcon = (status: Experiment['status']) => {
    switch (status) {
      case 'running':
        return <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />;
      case 'completed':
        return <div className="w-2 h-2 bg-blue-500 rounded-full" />;
      case 'paused':
        return <div className="w-2 h-2 bg-yellow-500 rounded-full" />;
      case 'draft':
        return <div className="w-2 h-2 bg-gray-400 rounded-full" />;
      case 'stopped':
        return <div className="w-2 h-2 bg-red-500 rounded-full" />;
      default:
        return <div className="w-2 h-2 bg-gray-400 rounded-full" />;
    }
  };

  const getStatusColor = (status: Experiment['status']) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'draft':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'stopped':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getExperimentTypeIcon = (type: Experiment['experimentType']) => {
    switch (type) {
      case 'ab_test':
        return <BarChart3 className="h-4 w-4" />;
      case 'multi_variant':
        return <Target className="h-4 w-4" />;
      case 'bandit':
        return <Brain className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getAllocationStrategyIcon = (strategy: string) => {
    switch (strategy) {
      case 'adaptive':
      case 'thompson':
        return <Brain className="h-4 w-4 text-purple-600" />;
      case 'epsilon_greedy':
        return <TrendingUp className="h-4 w-4 text-yellow-600" />;
      default:
        return <Users className="h-4 w-4 text-blue-600" />;
    }
  };

  const getDaysRunning = (createdAt: Date, startDate?: Date) => {
    const start = startDate ? new Date(startDate) : new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleStatusChange = async (experimentId: string, newStatus: Experiment['status']) => {
    try {
      await onStatusChange(experimentId, newStatus);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDuplicate = async (experiment: Experiment) => {
    // Implementation for duplicating experiment
    console.log('Duplicate experiment:', experiment.id);
  };

  const handleExport = async (experiment: Experiment) => {
    try {
      // Implementation for exporting experiment data
      console.log('Export experiment:', experiment.id);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const handleDelete = async (experimentId: string) => {
    if (window.confirm('Are you sure you want to delete this experiment? This action cannot be undone.')) {
      try {
        // Implementation for deleting experiment
        console.log('Delete experiment:', experimentId);
      } catch (error) {
        console.error('Failed to delete:', error);
      }
    }
  };

  return (
    <Card className="space-y-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Experiments</CardTitle>
            <CardDescription>
              Manage and monitor your A/B testing experiments
            </CardDescription>
          </div>
          <Button onClick={onRefresh} variant="outline" size="sm">
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filters and Search */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search experiments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="running">Running</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="paused">Paused</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="stopped">Stopped</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="ab_test">A/B Test</SelectItem>
              <SelectItem value="multi_variant">Multi-variant</SelectItem>
              <SelectItem value="bandit">Bandit</SelectItem>
            </SelectContent>
          </Select>

          <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
            const [newSortBy, newSortOrder] = value.split('-') as [typeof sortBy, typeof sortOrder];
            setSortBy(newSortBy);
            setSortOrder(newSortOrder);
          }}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt-desc">Newest First</SelectItem>
              <SelectItem value="createdAt-asc">Oldest First</SelectItem>
              <SelectItem value="name-asc">Name A-Z</SelectItem>
              <SelectItem value="name-desc">Name Z-A</SelectItem>
              <SelectItem value="participants-desc">Most Participants</SelectItem>
              <SelectItem value="participants-asc">Least Participants</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {filteredAndSortedExperiments.length} of {experiments.length} experiments
          </span>
          <div className="flex items-center gap-4">
            <span>
              {experiments.filter(e => e.status === 'running').length} running
            </span>
            <span>
              {experiments.filter(e => e.status === 'completed').length} completed
            </span>
          </div>
        </div>

        {/* Experiments Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Experiment</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Variants</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    Loading experiments...
                  </TableCell>
                </TableRow>
              ) : filteredAndSortedExperiments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {experiments.length === 0 
                      ? "No experiments created yet. Create your first A/B test to get started."
                      : "No experiments match your current filters."
                    }
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedExperiments.map((experiment) => (
                  <TableRow 
                    key={experiment.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => onExperimentSelect(experiment)}
                  >
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {getExperimentTypeIcon(experiment.experimentType)}
                          <span className="font-medium">{experiment.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {getAllocationStrategyIcon(experiment.allocationStrategy.type)}
                          {experiment.allocationStrategy.type.replace('_', ' ')}
                        </div>
                        {experiment.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {experiment.description}
                          </p>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {experiment.experimentType.replace('_', '-')}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <Badge className={`${getStatusColor(experiment.status)} border`}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(experiment.status)}
                          {experiment.status}
                        </div>
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium">{experiment.totalUsers || 0}</div>
                        <div className="text-xs text-muted-foreground">
                          {experiment.totalSessions || 0} sessions
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Target className="h-4 w-4 text-muted-foreground" />
                        <span>{experiment.variantCount || 0}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">{getDaysRunning(experiment.createdAt, experiment.startDate)} days</div>
                        {experiment.startDate && (
                          <div className="text-xs text-muted-foreground">
                            since {format(new Date(experiment.startDate), 'MMM d')}
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">{format(new Date(experiment.createdAt), 'MMM d, yyyy')}</div>
                        <div className="text-xs text-muted-foreground">
                          by {experiment.createdBy}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onExperimentSelect(experiment)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          
                          {experiment.status === 'draft' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(experiment.id, 'running')}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Start Experiment
                            </DropdownMenuItem>
                          )}
                          
                          {experiment.status === 'running' && (
                            <>
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(experiment.id, 'paused')}
                              >
                                <Pause className="mr-2 h-4 w-4" />
                                Pause Experiment
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(experiment.id, 'stopped')}
                              >
                                <Square className="mr-2 h-4 w-4" />
                                Stop Experiment
                              </DropdownMenuItem>
                            </>
                          )}
                          
                          {experiment.status === 'paused' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(experiment.id, 'running')}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Resume Experiment
                            </DropdownMenuItem>
                          )}
                          
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuItem onClick={() => handleExport(experiment)}>
                            <Download className="mr-2 h-4 w-4" />
                            Export Data
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem onClick={() => handleDuplicate(experiment)}>
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuItem 
                            onClick={() => handleDelete(experiment.id)}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};