import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Search,
  Filter,
  RefreshCw,
  Play,
  Settings,
  MoreHorizontal,
  Sparkles,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Target,
  Zap,
  Wrench,
  TrendingUp,
  TrendingDown,
  Database,
  Table as TableIcon,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  Activity,
  BarChart3,
  Lightbulb,
  Shield
} from 'lucide-react';

interface DataCleansingSuggestion {
  id: number;
  source_name: string;
  table_name: string;
  column_name: string;
  issue_type: string;
  issue_description: string;
  suggested_action: string;
  confidence_score: number;
  estimated_effort: 'low' | 'medium' | 'high';
  affected_records: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'approved' | 'applied' | 'rejected' | 'scheduled';
  created_at: string;
  updated_at: string;
  applied_at?: string;
  applied_by?: string;
  validation_results?: {
    before_quality_score: number;
    after_quality_score: number;
    records_corrected: number;
  };
}

interface CleansingHistory {
  id: number;
  suggestion_id: number;
  action_taken: string;
  performed_at: string;
  performed_by: string;
  before_sample: any;
  after_sample: any;
  validation_status: 'success' | 'partial' | 'failed';
  rollback_available: boolean;
}

const DataCleansing: React.FC = () => {
  const [suggestions, setSuggestions] = useState<DataCleansingSuggestion[]>([]);
  const [history, setHistory] = useState<CleansingHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSuggestion, setSelectedSuggestion] = useState<DataCleansingSuggestion | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEffort, setFilterEffort] = useState('all');
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);

  useEffect(() => {
    fetchSuggestions();
    fetchHistory();
  }, []);

  const fetchSuggestions = async () => {
    try {
      // Mock data - replace with actual API call
      const mockSuggestions: DataCleansingSuggestion[] = [
        {
          id: 1,
          source_name: 'customer_db',
          table_name: 'users',
          column_name: 'email',
          issue_type: 'inconsistent_format',
          issue_description: 'Email format inconsistencies detected in 3.2% of values',
          suggested_action: 'Standardize email format using regex validation',
          confidence_score: 0.89,
          estimated_effort: 'low',
          affected_records: 1600,
          severity: 'medium',
          status: 'pending',
          created_at: '2023-12-01T10:00:00Z',
          updated_at: '2023-12-01T10:00:00Z'
        },
        {
          id: 2,
          source_name: 'sales_db',
          table_name: 'transactions',
          column_name: 'amount',
          issue_type: 'missing_values',
          issue_description: 'Missing transaction amounts in 2.1% of records',
          suggested_action: 'Fill missing amounts using median calculation',
          confidence_score: 0.92,
          estimated_effort: 'medium',
          affected_records: 2625,
          severity: 'high',
          status: 'approved',
          created_at: '2023-12-01T09:30:00Z',
          updated_at: '2023-12-01T10:15:00Z'
        },
        {
          id: 3,
          source_name: 'product_db',
          table_name: 'products',
          column_name: 'category',
          issue_type: 'duplicate_records',
          issue_description: 'Duplicate product categories detected',
          suggested_action: 'Merge duplicate categories and standardize naming',
          confidence_score: 0.76,
          estimated_effort: 'high',
          affected_records: 245,
          severity: 'medium',
          status: 'pending',
          created_at: '2023-12-01T09:00:00Z',
          updated_at: '2023-12-01T09:00:00Z'
        },
        {
          id: 4,
          source_name: 'inventory_db',
          table_name: 'stock_levels',
          column_name: 'quantity',
          issue_type: 'outlier_values',
          issue_description: 'Negative stock quantities detected',
          suggested_action: 'Set negative quantities to zero and flag for review',
          confidence_score: 0.95,
          estimated_effort: 'low',
          affected_records: 45,
          severity: 'critical',
          status: 'applied',
          created_at: '2023-11-30T16:20:00Z',
          updated_at: '2023-12-01T08:30:00Z',
          applied_at: '2023-12-01T08:30:00Z',
          applied_by: 'data_quality_bot',
          validation_results: {
            before_quality_score: 87.2,
            after_quality_score: 98.5,
            records_corrected: 45
          }
        },
        {
          id: 5,
          source_name: 'marketing_db',
          table_name: 'campaigns',
          column_name: 'start_date',
          issue_type: 'invalid_dates',
          issue_description: 'Future dates detected for completed campaigns',
          suggested_action: 'Correct dates based on campaign status',
          confidence_score: 0.83,
          estimated_effort: 'medium',
          affected_records: 78,
          severity: 'low',
          status: 'rejected',
          created_at: '2023-11-30T14:10:00Z',
          updated_at: '2023-11-30T15:45:00Z'
        },
        {
          id: 6,
          source_name: 'customer_db',
          table_name: 'addresses',
          column_name: 'postal_code',
          issue_type: 'format_inconsistency',
          issue_description: 'Inconsistent postal code formats across regions',
          suggested_action: 'Standardize to 5-digit format for US addresses',
          confidence_score: 0.91,
          estimated_effort: 'medium',
          affected_records: 2340,
          severity: 'medium',
          status: 'scheduled',
          created_at: '2023-11-30T11:25:00Z',
          updated_at: '2023-12-01T07:00:00Z',
          applied_at: '2023-12-01T07:00:00Z',
          applied_by: 'scheduled_job'
        }
      ];

      setSuggestions(mockSuggestions);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      // Mock data - replace with actual API call
      const mockHistory: CleansingHistory[] = [
        {
          id: 1,
          suggestion_id: 4,
          action_taken: 'Applied negative quantity correction',
          performed_at: '2023-12-01T08:30:00Z',
          performed_by: 'data_quality_bot',
          before_sample: { quantity: -5, product_id: 'P001' },
          after_sample: { quantity: 0, product_id: 'P001' },
          validation_status: 'success',
          rollback_available: true
        },
        {
          id: 2,
          suggestion_id: 6,
          action_taken: 'Applied postal code standardization',
          performed_at: '2023-12-01T07:00:00Z',
          performed_by: 'scheduled_job',
          before_sample: { postal_code: '12345-6789' },
          after_sample: { postal_code: '12345' },
          validation_status: 'success',
          rollback_available: false
        }
      ];

      setHistory(mockHistory);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleApproveSuggestion = async (suggestionId: number) => {
    try {
      const updatedSuggestions = suggestions.map(suggestion =>
        suggestion.id === suggestionId
          ? { ...suggestion, status: 'approved' as const, updated_at: new Date().toISOString() }
          : suggestion
      );
      setSuggestions(updatedSuggestions);
    } catch (error) {
      console.error('Error approving suggestion:', error);
    }
  };

  const handleRejectSuggestion = async (suggestionId: number) => {
    try {
      const updatedSuggestions = suggestions.map(suggestion =>
        suggestion.id === suggestionId
          ? { ...suggestion, status: 'rejected' as const, updated_at: new Date().toISOString() }
          : suggestion
      );
      setSuggestions(updatedSuggestions);
    } catch (error) {
      console.error('Error rejecting suggestion:', error);
    }
  };

  const handleApplySuggestion = async (suggestionId: number) => {
    try {
      const updatedSuggestions = suggestions.map(suggestion =>
        suggestion.id === suggestionId
          ? { 
              ...suggestion, 
              status: 'applied' as const, 
              applied_at: new Date().toISOString(),
              applied_by: 'user',
              updated_at: new Date().toISOString(),
              validation_results: {
                before_quality_score: 85 + Math.random() * 10,
                after_quality_score: 90 + Math.random() * 8,
                records_corrected: suggestion.affected_records
              }
            }
          : suggestion
      );
      setSuggestions(updatedSuggestions);
      setIsApplyDialogOpen(false);
    } catch (error) {
      console.error('Error applying suggestion:', error);
    }
  };

  const filteredSuggestions = suggestions.filter(suggestion => {
    const matchesSearch = suggestion.table_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         suggestion.column_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         suggestion.issue_description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = filterSeverity === 'all' || suggestion.severity === filterSeverity;
    const matchesStatus = filterStatus === 'all' || suggestion.status === filterStatus;
    const matchesEffort = filterEffort === 'all' || suggestion.estimated_effort === filterEffort;
    
    return matchesSearch && matchesSeverity && matchesStatus && matchesEffort;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'applied': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'scheduled': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 90) return 'text-yellow-600';
    if (score >= 80) return 'text-orange-600';
    return 'text-red-600';
  };

  const effortDistribution = [
    { name: 'Low Effort', value: suggestions.filter(s => s.estimated_effort === 'low').length, color: '#22C55E' },
    { name: 'Medium Effort', value: suggestions.filter(s => s.estimated_effort === 'medium').length, color: '#EAB308' },
    { name: 'High Effort', value: suggestions.filter(s => s.estimated_effort === 'high').length, color: '#EF4444' }
  ];

  const statusDistribution = [
    { name: 'Pending', value: suggestions.filter(s => s.status === 'pending').length, color: '#6B7280' },
    { name: 'Approved', value: suggestions.filter(s => s.status === 'approved').length, color: '#3B82F6' },
    { name: 'Applied', value: suggestions.filter(s => s.status === 'applied').length, color: '#22C55E' },
    { name: 'Rejected', value: suggestions.filter(s => s.status === 'rejected').length, color: '#EF4444' },
    { name: 'Scheduled', value: suggestions.filter(s => s.status === 'scheduled').length, color: '#8B5CF6' }
  ];

  const qualityTrends = [
    { date: '2023-11-25', before: 89.2, after: 92.1 },
    { date: '2023-11-26', before: 88.7, after: 91.8 },
    { date: '2023-11-27', before: 90.1, after: 93.2 },
    { date: '2023-11-28', before: 87.9, after: 92.5 },
    { date: '2023-11-29', before: 89.5, after: 93.8 },
    { date: '2023-11-30', before: 88.3, after: 94.1 },
    { date: '2023-12-01', before: 87.2, after: 94.5 }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading data cleansing suggestions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Cleansing</h1>
          <p className="text-muted-foreground">
            Review and apply automated data quality improvement suggestions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => { fetchSuggestions(); fetchHistory(); }} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate New Suggestions
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{suggestions.filter(s => s.status === 'pending').length}</div>
            <p className="text-xs text-muted-foreground">
              Require review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recently Applied</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{suggestions.filter(s => s.status === 'applied').length}</div>
            <p className="text-xs text-muted-foreground">
              Successfully completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {suggestions.length > 0 
                ? (suggestions.reduce((sum, s) => sum + s.confidence_score, 0) / suggestions.length * 100).toFixed(0)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              AI confidence score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Improvement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+7.3%</div>
            <p className="text-xs text-muted-foreground">
              After recent cleansing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="suggestions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="automated">Automated Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search suggestions..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severity</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterEffort} onValueChange={setFilterEffort}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Effort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Effort</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Suggestions Table */}
          <Card>
            <CardHeader>
              <CardTitle>Cleansing Suggestions ({filteredSuggestions.length})</CardTitle>
              <CardDescription>
                AI-generated suggestions for improving data quality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Issue</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Effort</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSuggestions.map((suggestion) => (
                    <TableRow key={suggestion.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{suggestion.issue_type.replace('_', ' ')}</div>
                          <div className="text-sm text-muted-foreground">{suggestion.issue_description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{suggestion.table_name}.{suggestion.column_name}</div>
                          <div className="text-muted-foreground">{suggestion.source_name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${getSeverityColor(suggestion.severity)} text-white border-0`}
                        >
                          {suggestion.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{(suggestion.confidence_score * 100).toFixed(0)}%</div>
                          <Progress value={suggestion.confidence_score * 100} className="h-1" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getEffortColor(suggestion.estimated_effort)} variant="secondary">
                          {suggestion.estimated_effort}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {suggestion.affected_records.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(suggestion.status)} variant="secondary">
                          {suggestion.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {new Date(suggestion.created_at).toLocaleDateString()}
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
                            <DropdownMenuItem onClick={() => {
                              setSelectedSuggestion(suggestion);
                              setIsPreviewDialogOpen(true);
                            }}>
                              <Eye className="mr-2 h-4 w-4" />
                              Preview
                            </DropdownMenuItem>
                            {suggestion.status === 'pending' && (
                              <>
                                <DropdownMenuItem onClick={() => handleApproveSuggestion(suggestion.id)}>
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleRejectSuggestion(suggestion.id)}>
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Reject
                                </DropdownMenuItem>
                              </>
                            )}
                            {suggestion.status === 'approved' && (
                              <DropdownMenuItem onClick={() => {
                                setSelectedSuggestion(suggestion);
                                setIsApplyDialogOpen(true);
                              }}>
                                <Play className="mr-2 h-4 w-4" />
                                Apply Now
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Customize
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>
                  Current status of all cleansing suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Effort Distribution</CardTitle>
                <CardDescription>
                  Estimated effort required for suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={effortDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {effortDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quality Improvement Trends</CardTitle>
              <CardDescription>
                Data quality score before and after cleansing actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={qualityTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[80, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="before" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    name="Before Cleansing"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="after" 
                    stroke="#22C55E" 
                    strokeWidth={2}
                    name="After Cleansing"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cleansing History</CardTitle>
              <CardDescription>
                Log of all applied data cleansing actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Performed By</TableHead>
                    <TableHead>When</TableHead>
                    <TableHead>Validation</TableHead>
                    <TableHead>Before Sample</TableHead>
                    <TableHead>After Sample</TableHead>
                    <TableHead>Rollback</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((entry) => {
                    const suggestion = suggestions.find(s => s.id === entry.suggestion_id);
                    return (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{entry.action_taken}</div>
                            <div className="text-sm text-muted-foreground">
                              {suggestion?.table_name}.{suggestion?.column_name}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{entry.performed_by}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {new Date(entry.performed_at).toLocaleString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            entry.validation_status === 'success' ? 'bg-green-100 text-green-800' :
                            entry.validation_status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {entry.validation_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {JSON.stringify(entry.before_sample)}
                          </code>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-green-100 px-2 py-1 rounded">
                            {JSON.stringify(entry.after_sample)}
                          </code>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" disabled={!entry.rollback_available}>
                            {entry.rollback_available ? 'Rollback' : 'N/A'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="automated" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automated Cleansing Rules</CardTitle>
              <CardDescription>
                Configure rules for automatic data cleansing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Shield className="h-5 w-5 text-green-500" />
                      <h4 className="font-semibold">Auto-Approve Rules</h4>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Low effort fixes</span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">High confidence (&gt;95%)</span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Data type corrections</span>
                        <Switch />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <Zap className="h-5 w-5 text-blue-500" />
                      <h4 className="font-semibold">Auto-Apply Rules</h4>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Immediate safety fixes</span>
                        <Switch defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Format standardization</span>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Duplicate removal</span>
                        <Switch />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6">
                <h4 className="text-lg font-semibold mb-4">Custom Rules</h4>
                <div className="space-y-2">
                  {[
                    { name: 'Email format standardization', type: 'Format', status: 'Active', confidence: 94 },
                    { name: 'Phone number normalization', type: 'Format', status: 'Active', confidence: 97 },
                    { name: 'Missing value imputation', type: 'Completeness', status: 'Active', confidence: 89 },
                    { name: 'Date validation and correction', type: 'Accuracy', status: 'Inactive', confidence: 76 }
                  ].map((rule, index) => (
                    <div key={index} className="flex items-center justify-between border rounded-lg p-3">
                      <div className="flex items-center space-x-4">
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">{rule.type}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-sm text-muted-foreground">Confidence: {rule.confidence}%</div>
                        <Badge variant={rule.status === 'Active' ? 'default' : 'secondary'}>
                          {rule.status}
                        </Badge>
                        <Button size="sm" variant="outline">Configure</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview Cleansing Action</DialogTitle>
            <DialogDescription>
              Review the suggested changes before applying
            </DialogDescription>
          </DialogHeader>
          {selectedSuggestion && (
            <div className="grid gap-4 py-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Issue Details</h4>
                  <div className="space-y-2">
                    <div><span className="font-medium">Type:</span> {selectedSuggestion.issue_type}</div>
                    <div><span className="font-medium">Description:</span> {selectedSuggestion.issue_description}</div>
                    <div><span className="font-medium">Target:</span> {selectedSuggestion.table_name}.{selectedSuggestion.column_name}</div>
                    <div><span className="font-medium">Affected Records:</span> {selectedSuggestion.affected_records.toLocaleString()}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Suggested Action</h4>
                  <Alert>
                    <Lightbulb className="h-4 w-4" />
                    <AlertDescription>
                      {selectedSuggestion.suggested_action}
                    </AlertDescription>
                  </Alert>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Confidence Score</Label>
                    <div className="text-lg font-bold">{(selectedSuggestion.confidence_score * 100).toFixed(0)}%</div>
                    <Progress value={selectedSuggestion.confidence_score * 100} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <Label>Estimated Effort</Label>
                    <Badge className={getEffortColor(selectedSuggestion.estimated_effort)}>
                      {selectedSuggestion.estimated_effort}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <Label>Severity</Label>
                    <Badge 
                      variant="outline" 
                      className={`${getSeverityColor(selectedSuggestion.severity)} text-white border-0`}
                    >
                      {selectedSuggestion.severity}
                    </Badge>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Sample Data (Before & After)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="p-3">
                      <div className="text-sm font-medium mb-2">Before</div>
                      <code className="text-xs bg-red-50 p-2 rounded block">
                        {"{ \"email\": \"user@domain.com\" }"}
                      </code>
                    </Card>
                    <Card className="p-3">
                      <div className="text-sm font-medium mb-2">After</div>
                      <code className="text-xs bg-green-50 p-2 rounded block">
                        {"{ \"email\": \"user@domain.com\" }"}
                      </code>
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsPreviewDialogOpen(false)}>
              Cancel
            </Button>
            {selectedSuggestion?.status === 'pending' && (
              <>
                <Button variant="outline" onClick={() => handleRejectSuggestion(selectedSuggestion.id)}>
                  Reject
                </Button>
                <Button onClick={() => handleApproveSuggestion(selectedSuggestion.id)}>
                  Approve
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Apply Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply Cleansing Action</DialogTitle>
            <DialogDescription>
              This action will permanently modify your data. Are you sure?
            </DialogDescription>
          </DialogHeader>
          {selectedSuggestion && (
            <div className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  This will affect {selectedSuggestion.affected_records.toLocaleString()} records in {selectedSuggestion.table_name}.{selectedSuggestion.column_name}
                </AlertDescription>
              </Alert>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => handleApplySuggestion(selectedSuggestion.id)}>
                  Apply Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataCleansing;