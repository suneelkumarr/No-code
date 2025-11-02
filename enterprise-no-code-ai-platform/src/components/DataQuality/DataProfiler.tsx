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
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  Database,
  Search,
  Filter,
  RefreshCw,
  Play,
  FileText,
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Info,
  Download,
  Upload,
  Eye,
  Target,
  Activity,
  Layers,
  PieChart as PieChartIcon,
  Line as LineIcon
} from 'lucide-react';

interface DataProfile {
  id: number;
  source_name: string;
  table_name: string;
  profile_type: 'summary' | 'column' | 'statistical' | 'pattern';
  profile_data: any;
  execution_date: string;
  status: 'completed' | 'running' | 'failed';
  record_count: number;
  column_count: number;
}

interface ColumnProfile {
  column_name: string;
  data_type: string;
  null_count: number;
  null_percentage: number;
  unique_count: number;
  unique_percentage: number;
  min_value?: any;
  max_value?: any;
  avg_value?: number;
  std_dev?: number;
  most_frequent_values: Array<{ value: any; count: number }>;
  data_quality_issues: Array<{ issue: string; severity: string; description: string }>;
}

const DataProfiler: React.FC = () => {
  const [profiles, setProfiles] = useState<DataProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProfile, setSelectedProfile] = useState<DataProfile | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    source_name: '',
    table_name: '',
    profile_type: '',
    sample_size: '1000'
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      // Mock data - replace with actual API call
      const mockProfiles: DataProfile[] = [
        {
          id: 1,
          source_name: 'customer_db',
          table_name: 'users',
          profile_type: 'summary',
          profile_data: {
            total_records: 50000,
            columns: 12,
            data_quality_score: 94.2,
            completeness_score: 96.8,
            accuracy_score: 92.5,
            consistency_score: 94.1
          },
          execution_date: '2023-12-01T10:30:00Z',
          status: 'completed',
          record_count: 50000,
          column_count: 12
        },
        {
          id: 2,
          source_name: 'sales_db',
          table_name: 'transactions',
          profile_type: 'statistical',
          profile_data: {
            total_records: 125000,
            columns: 15,
            avg_transaction_amount: 156.78,
            median_amount: 89.50,
            std_deviation: 245.23,
            outlier_count: 1250,
            data_quality_score: 89.7
          },
          execution_date: '2023-12-01T09:45:00Z',
          status: 'completed',
          record_count: 125000,
          column_count: 15
        },
        {
          id: 3,
          source_name: 'product_db',
          table_name: 'products',
          profile_type: 'column',
          profile_data: {
            columns: [
              {
                column_name: 'product_id',
                data_type: 'integer',
                null_count: 0,
                unique_count: 5000,
                most_frequent_values: []
              },
              {
                column_name: 'product_name',
                data_type: 'varchar',
                null_count: 12,
                unique_count: 4988,
                most_frequent_values: [
                  { value: 'Laptop Pro', count: 15 },
                  { value: 'Wireless Mouse', count: 12 },
                  { value: 'USB Cable', count: 10 }
                ]
              },
              {
                column_name: 'price',
                data_type: 'decimal',
                null_count: 5,
                unique_count: 4850,
                min_value: 9.99,
                max_value: 2999.99,
                avg_value: 156.78
              }
            ],
            total_records: 5000,
            data_quality_score: 91.4
          },
          execution_date: '2023-12-01T08:15:00Z',
          status: 'completed',
          record_count: 5000,
          column_count: 12
        },
        {
          id: 4,
          source_name: 'marketing_db',
          table_name: 'campaigns',
          profile_type: 'pattern',
          profile_data: {
            total_records: 850,
            columns: 8,
            pattern_analysis: {
              email_patterns: 98.5,
              phone_patterns: 96.2,
              date_patterns: 94.8,
              inconsistent_formats: 15
            },
            data_quality_score: 87.3
          },
          execution_date: '2023-11-30T16:20:00Z',
          status: 'completed',
          record_count: 850,
          column_count: 8
        },
        {
          id: 5,
          source_name: 'inventory_db',
          table_name: 'stock_levels',
          profile_type: 'summary',
          profile_data: {
            total_records: 15000,
            columns: 6,
            data_quality_score: 96.1,
            completeness_score: 98.2,
            accuracy_score: 95.8,
            consistency_score: 94.3
          },
          execution_date: '2023-11-30T14:10:00Z',
          status: 'running',
          record_count: 15000,
          column_count: 6
        }
      ];

      setProfiles(mockProfiles);
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    try {
      const newProfile: DataProfile = {
        id: profiles.length + 1,
        ...createForm,
        profile_data: {},
        execution_date: new Date().toISOString(),
        status: 'running',
        record_count: 0,
        column_count: 0
      };

      setProfiles([newProfile, ...profiles]);
      setIsCreateDialogOpen(false);
      setCreateForm({
        source_name: '',
        table_name: '',
        profile_type: '',
        sample_size: '1000'
      });

      // Simulate profile completion
      setTimeout(() => {
        setProfiles(prev => prev.map(p => 
          p.id === newProfile.id 
            ? { 
                ...p, 
                status: 'completed',
                profile_data: {
                  total_records: Math.floor(Math.random() * 100000),
                  columns: Math.floor(Math.random() * 20) + 5,
                  data_quality_score: 80 + Math.random() * 20
                },
                record_count: Math.floor(Math.random() * 100000),
                column_count: Math.floor(Math.random() * 20) + 5
              }
            : p
        ));
      }, 3000);
    } catch (error) {
      console.error('Error creating profile:', error);
    }
  };

  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = profile.table_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         profile.source_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || profile.profile_type === filterType;
    const matchesStatus = filterStatus === 'all' || profile.status === filterStatus;
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const profileTypeStats = [
    { type: 'summary', count: profiles.filter(p => p.profile_type === 'summary').length, color: '#22C55E' },
    { type: 'column', count: profiles.filter(p => p.profile_type === 'column').length, color: '#3B82F6' },
    { type: 'statistical', count: profiles.filter(p => p.profile_type === 'statistical').length, color: '#8B5CF6' },
    { type: 'pattern', count: profiles.filter(p => p.profile_type === 'pattern').length, color: '#F59E0B' }
  ];

  const qualityTrends = [
    { date: '2023-11-25', score: 89.2 },
    { date: '2023-11-26', score: 91.5 },
    { date: '2023-11-27', score: 88.7 },
    { date: '2023-11-28', score: 93.1 },
    { date: '2023-11-29', score: 90.8 },
    { date: '2023-11-30', score: 92.4 },
    { date: '2023-12-01', score: 94.2 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'running': return 'bg-blue-100 text-blue-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getProfileTypeColor = (type: string) => {
    const colors = {
      summary: 'bg-green-100 text-green-800',
      column: 'bg-blue-100 text-blue-800',
      statistical: 'bg-purple-100 text-purple-800',
      pattern: 'bg-yellow-100 text-yellow-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 90) return 'text-yellow-600';
    if (score >= 80) return 'text-orange-600';
    return 'text-red-600';
  };

  const renderProfileDetails = (profile: DataProfile) => {
    switch (profile.profile_type) {
      case 'summary':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total Records</Label>
                <div className="text-2xl font-bold">{profile.profile_data.total_records?.toLocaleString()}</div>
              </div>
              <div className="space-y-2">
                <Label>Columns</Label>
                <div className="text-2xl font-bold">{profile.profile_data.columns}</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Overall Quality</span>
                  <span className={getScoreColor(profile.profile_data.data_quality_score)}>
                    {profile.profile_data.data_quality_score}%
                  </span>
                </div>
                <Progress value={profile.profile_data.data_quality_score} className="h-2" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Completeness</span>
                  <span className={getScoreColor(profile.profile_data.completeness_score)}>
                    {profile.profile_data.completeness_score}%
                  </span>
                </div>
                <Progress value={profile.profile_data.completeness_score} className="h-2" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Accuracy</span>
                  <span className={getScoreColor(profile.profile_data.accuracy_score)}>
                    {profile.profile_data.accuracy_score}%
                  </span>
                </div>
                <Progress value={profile.profile_data.accuracy_score} className="h-2" />
              </div>
            </div>
          </div>
        );
      
      case 'statistical':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total Records</Label>
                <div className="text-2xl font-bold">{profile.profile_data.total_records?.toLocaleString()}</div>
              </div>
              <div className="space-y-2">
                <Label>Outliers</Label>
                <div className="text-2xl font-bold text-orange-600">{profile.profile_data.outlier_count}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-sm">Average Amount</Label>
                <div className="text-lg font-semibold">${profile.profile_data.avg_transaction_amount}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">Median Amount</Label>
                <div className="text-lg font-semibold">${profile.profile_data.median_amount}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">Standard Deviation</Label>
                <div className="text-lg font-semibold">${profile.profile_data.std_deviation}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-sm">Quality Score</Label>
                <div className={`text-lg font-semibold ${getScoreColor(profile.profile_data.data_quality_score)}`}>
                  {profile.profile_data.data_quality_score}%
                </div>
              </div>
            </div>
          </div>
        );

      case 'column':
        return (
          <div className="space-y-4">
            <div className="space-y-3">
              {profile.profile_data.columns?.map((column: any, index: number) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">{column.column_name}</div>
                    <Badge variant="outline">{column.data_type}</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Null Count</Label>
                      <div className="font-medium">{column.null_count}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Unique Count</Label>
                      <div className="font-medium">{column.unique_count}</div>
                    </div>
                    {column.avg_value && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Average</Label>
                        <div className="font-medium">{column.avg_value}</div>
                      </div>
                    )}
                  </div>
                  {column.most_frequent_values?.length > 0 && (
                    <div className="mt-3">
                      <Label className="text-xs text-muted-foreground">Most Frequent Values</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {column.most_frequent_values.slice(0, 3).map((value: any, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {value.value} ({value.count})
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </div>
        );

      case 'pattern':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total Records</Label>
                <div className="text-2xl font-bold">{profile.profile_data.total_records?.toLocaleString()}</div>
              </div>
              <div className="space-y-2">
                <Label>Inconsistent Formats</Label>
                <div className="text-2xl font-bold text-red-600">{profile.profile_data.pattern_analysis?.inconsistent_formats}</div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Email Patterns</span>
                  <span>{profile.profile_data.pattern_analysis?.email_patterns}%</span>
                </div>
                <Progress value={profile.profile_data.pattern_analysis?.email_patterns} className="h-2" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Phone Patterns</span>
                  <span>{profile.profile_data.pattern_analysis?.phone_patterns}%</span>
                </div>
                <Progress value={profile.profile_data.pattern_analysis?.phone_patterns} className="h-2" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Date Patterns</span>
                  <span>{profile.profile_data.pattern_analysis?.date_patterns}%</span>
                </div>
                <Progress value={profile.profile_data.pattern_analysis?.date_patterns} className="h-2" />
              </div>
            </div>
          </div>
        );

      default:
        return <div>No details available</div>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading data profiles...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Profiler</h1>
          <p className="text-muted-foreground">
            Generate and analyze comprehensive data profiles and statistics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchProfiles} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Play className="h-4 w-4 mr-2" />
                Generate Profile
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate Data Profile</DialogTitle>
                <DialogDescription>
                  Create a new data profile for analysis
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source_name">Data Source</Label>
                    <Input
                      id="source_name"
                      value={createForm.source_name}
                      onChange={(e) => setCreateForm({...createForm, source_name: e.target.value})}
                      placeholder="e.g., customer_db"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="table_name">Table Name</Label>
                    <Input
                      id="table_name"
                      value={createForm.table_name}
                      onChange={(e) => setCreateForm({...createForm, table_name: e.target.value})}
                      placeholder="e.g., users"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="profile_type">Profile Type</Label>
                    <Select value={createForm.profile_type} onValueChange={(value) => setCreateForm({...createForm, profile_type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select profile type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="summary">Summary Profile</SelectItem>
                        <SelectItem value="column">Column Profile</SelectItem>
                        <SelectItem value="statistical">Statistical Profile</SelectItem>
                        <SelectItem value="pattern">Pattern Analysis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sample_size">Sample Size</Label>
                    <Select value={createForm.sample_size} onValueChange={(value) => setCreateForm({...createForm, sample_size: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="100">100 records</SelectItem>
                        <SelectItem value="1000">1,000 records</SelectItem>
                        <SelectItem value="10000">10,000 records</SelectItem>
                        <SelectItem value="100000">100,000 records</SelectItem>
                        <SelectItem value="all">All records</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateProfile}>Generate Profile</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profiles</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profiles.length}</div>
            <p className="text-xs text-muted-foreground">
              {profiles.filter(p => p.status === 'completed').length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Profiles</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{profiles.filter(p => p.status === 'running').length}</div>
            <p className="text-xs text-muted-foreground">
              Currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {profiles.filter(p => p.profile_data.data_quality_score).length > 0
                ? (profiles
                    .filter(p => p.profile_data.data_quality_score)
                    .reduce((sum, p) => sum + p.profile_data.data_quality_score, 0) /
                  profiles.filter(p => p.profile_data.data_quality_score).length).toFixed(1)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall assessment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {profiles.reduce((sum, p) => sum + p.record_count, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Analyzed records
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="profiles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="profiles">Profiles</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="profiles" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search profiles..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="summary">Summary</SelectItem>
                    <SelectItem value="column">Column</SelectItem>
                    <SelectItem value="statistical">Statistical</SelectItem>
                    <SelectItem value="pattern">Pattern</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Profiles Table */}
          <Card>
            <CardHeader>
              <CardTitle>Data Profiles ({filteredProfiles.length})</CardTitle>
              <CardDescription>
                Manage and view data profiling results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data Source</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Profile Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Quality Score</TableHead>
                    <TableHead>Generated</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProfiles.map((profile) => (
                    <TableRow key={profile.id}>
                      <TableCell>
                        <div className="font-medium">{profile.source_name}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{profile.table_name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getProfileTypeColor(profile.profile_type)} variant="secondary">
                          {profile.profile_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(profile.status)} variant="secondary">
                          {profile.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {profile.record_count.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {profile.profile_data.data_quality_score ? (
                          <span className={getScoreColor(profile.profile_data.data_quality_score)}>
                            {profile.profile_data.data_quality_score.toFixed(1)}%
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {new Date(profile.execution_date).toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedProfile(profile)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl">
                            <DialogHeader>
                              <DialogTitle>
                                Profile Details: {profile.table_name}
                              </DialogTitle>
                              <DialogDescription>
                                Detailed analysis of {profile.source_name}.{profile.table_name}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedProfile && renderProfileDetails(selectedProfile)}
                          </DialogContent>
                        </Dialog>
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
                <CardTitle>Profile Type Distribution</CardTitle>
                <CardDescription>
                  Distribution of generated profile types
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={profileTypeStats}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, count }) => `${type}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {profileTypeStats.map((entry, index) => (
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
                <CardTitle>Quality Score Distribution</CardTitle>
                <CardDescription>
                  Data quality scores across all profiles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={profiles.filter(p => p.profile_data.data_quality_score).map(p => ({
                    name: p.table_name,
                    score: p.profile_data.data_quality_score
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="score" fill="#22C55E" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Score Trends</CardTitle>
              <CardDescription>
                Historical quality score trends over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={qualityTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[80, 100]} />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Profile Execution History</CardTitle>
              <CardDescription>
                Timeline of profile generation activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profiles
                  .sort((a, b) => new Date(b.execution_date).getTime() - new Date(a.execution_date).getTime())
                  .slice(0, 10)
                  .map((profile, index) => (
                    <div key={profile.id} className="flex items-center space-x-4 border-b pb-4">
                      <div className="flex-shrink-0">
                        {profile.status === 'completed' && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {profile.status === 'running' && <Clock className="h-5 w-5 text-blue-500" />}
                        {profile.status === 'failed' && <AlertTriangle className="h-5 w-5 text-red-500" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{profile.table_name} profile generated</div>
                        <div className="text-sm text-muted-foreground">
                          {profile.profile_type} • {profile.source_name} • {new Date(profile.execution_date).toLocaleString()}
                        </div>
                      </div>
                      <Badge className={getProfileTypeColor(profile.profile_type)} variant="secondary">
                        {profile.profile_type}
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataProfiler;