import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
  MoreHorizontal,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Database,
  Shield,
  Target,
  Settings,
  Clock,
  Activity
} from 'lucide-react';

interface QualityRule {
  id: number;
  name: string;
  description: string;
  rule_type: 'completeness' | 'uniqueness' | 'format' | 'range' | 'consistency' | 'accuracy' | 'timeliness';
  source_name: string;
  table_name: string;
  column_name: string;
  rule_config: any;
  is_active: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
  last_execution_date?: string;
  total_executions: number;
  passed_executions: number;
  failed_executions: number;
  avg_pass_rate: number;
}

interface CreateRuleForm {
  name: string;
  description: string;
  rule_type: string;
  source_name: string;
  table_name: string;
  column_name: string;
  rule_config: string;
  is_active: boolean;
  severity: string;
}

const DataQualityRules: React.FC = () => {
  const [rules, setRules] = useState<QualityRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedRule, setSelectedRule] = useState<QualityRule | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateRuleForm>({
    name: '',
    description: '',
    rule_type: '',
    source_name: '',
    table_name: '',
    column_name: '',
    rule_config: '',
    is_active: true,
    severity: 'medium'
  });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      // Mock data - replace with actual API call
      const mockRules: QualityRule[] = [
        {
          id: 1,
          name: 'Email Completeness Check',
          description: 'Ensures email addresses are not null or empty',
          rule_type: 'completeness',
          source_name: 'customer_db',
          table_name: 'users',
          column_name: 'email',
          rule_config: { threshold: 0.95 },
          is_active: true,
          severity: 'high',
          created_at: '2023-11-15T10:00:00Z',
          updated_at: '2023-12-01T10:00:00Z',
          last_execution_date: '2023-12-01T10:30:00Z',
          total_executions: 156,
          passed_executions: 148,
          failed_executions: 8,
          avg_pass_rate: 94.8
        },
        {
          id: 2,
          name: 'Unique User ID Validation',
          description: 'Ensures user IDs are unique across the system',
          rule_type: 'uniqueness',
          source_name: 'customer_db',
          table_name: 'users',
          column_name: 'user_id',
          rule_config: {},
          is_active: true,
          severity: 'critical',
          created_at: '2023-11-10T14:30:00Z',
          updated_at: '2023-12-01T10:25:00Z',
          last_execution_date: '2023-12-01T10:25:00Z',
          total_executions: 142,
          passed_executions: 139,
          failed_executions: 3,
          avg_pass_rate: 97.9
        },
        {
          id: 3,
          name: 'Phone Format Validation',
          description: 'Validates phone number format consistency',
          rule_type: 'format',
          source_name: 'customer_db',
          table_name: 'users',
          column_name: 'phone',
          rule_config: { pattern: '^\\+?[1-9]\\d{1,14}$' },
          is_active: true,
          severity: 'medium',
          created_at: '2023-11-12T09:15:00Z',
          updated_at: '2023-12-01T10:20:00Z',
          last_execution_date: '2023-12-01T10:20:00Z',
          total_executions: 98,
          passed_executions: 89,
          failed_executions: 9,
          avg_pass_rate: 90.8
        },
        {
          id: 4,
          name: 'Price Range Validation',
          description: 'Ensures product prices are within reasonable range',
          rule_type: 'range',
          source_name: 'product_db',
          table_name: 'products',
          column_name: 'price',
          rule_config: { min_value: 0, max_value: 10000 },
          is_active: true,
          severity: 'high',
          created_at: '2023-11-08T16:45:00Z',
          updated_at: '2023-11-28T14:20:00Z',
          last_execution_date: '2023-12-01T09:45:00Z',
          total_executions: 203,
          passed_executions: 195,
          failed_executions: 8,
          avg_pass_rate: 96.1
        },
        {
          id: 5,
          name: 'Date Consistency Check',
          description: 'Ensures dates are logical and consistent',
          rule_type: 'consistency',
          source_name: 'sales_db',
          table_name: 'transactions',
          column_name: 'transaction_date',
          rule_config: { max_future_days: 1 },
          is_active: false,
          severity: 'medium',
          created_at: '2023-11-05T11:20:00Z',
          updated_at: '2023-11-25T15:30:00Z',
          last_execution_date: '2023-11-30T11:00:00Z',
          total_executions: 87,
          passed_executions: 82,
          failed_executions: 5,
          avg_pass_rate: 94.3
        }
      ];

      setRules(mockRules);
    } catch (error) {
      console.error('Error fetching rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRule = async () => {
    try {
      const newRule: QualityRule = {
        id: rules.length + 1,
        ...createForm,
        rule_config: JSON.parse(createForm.rule_config || '{}'),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_executions: 0,
        passed_executions: 0,
        failed_executions: 0,
        avg_pass_rate: 0
      };

      setRules([...rules, newRule]);
      setIsCreateDialogOpen(false);
      setCreateForm({
        name: '',
        description: '',
        rule_type: '',
        source_name: '',
        table_name: '',
        column_name: '',
        rule_config: '',
        is_active: true,
        severity: 'medium'
      });
    } catch (error) {
      console.error('Error creating rule:', error);
    }
  };

  const handleUpdateRule = async () => {
    if (!selectedRule) return;

    try {
      const updatedRules = rules.map(rule =>
        rule.id === selectedRule.id
          ? { ...rule, ...selectedRule, updated_at: new Date().toISOString() }
          : rule
      );
      setRules(updatedRules);
      setIsEditDialogOpen(false);
      setSelectedRule(null);
    } catch (error) {
      console.error('Error updating rule:', error);
    }
  };

  const handleDeleteRule = async (ruleId: number) => {
    try {
      setRules(rules.filter(rule => rule.id !== ruleId));
    } catch (error) {
      console.error('Error deleting rule:', error);
    }
  };

  const handleToggleRule = async (ruleId: number) => {
    try {
      const updatedRules = rules.map(rule =>
        rule.id === ruleId
          ? { ...rule, is_active: !rule.is_active, updated_at: new Date().toISOString() }
          : rule
      );
      setRules(updatedRules);
    } catch (error) {
      console.error('Error toggling rule:', error);
    }
  };

  const filteredRules = rules.filter(rule => {
    const matchesSearch = rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || rule.rule_type === filterType;
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && rule.is_active) ||
                         (filterStatus === 'inactive' && !rule.is_active);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const ruleTypeStats = [
    { type: 'completeness', count: rules.filter(r => r.rule_type === 'completeness').length, color: '#22C55E' },
    { type: 'uniqueness', count: rules.filter(r => r.rule_type === 'uniqueness').length, color: '#3B82F6' },
    { type: 'format', count: rules.filter(r => r.rule_type === 'format').length, color: '#8B5CF6' },
    { type: 'range', count: rules.filter(r => r.rule_type === 'range').length, color: '#F59E0B' },
    { type: 'consistency', count: rules.filter(r => r.rule_type === 'consistency').length, color: '#EF4444' },
    { type: 'accuracy', count: rules.filter(r => r.rule_type === 'accuracy').length, color: '#6366F1' },
    { type: 'timeliness', count: rules.filter(r => r.rule_type === 'timeliness').length, color: '#06B6D4' }
  ];

  const performanceData = rules.map(rule => ({
    name: rule.name.length > 20 ? rule.name.substring(0, 20) + '...' : rule.name,
    pass_rate: rule.avg_pass_rate,
    total_executions: rule.total_executions
  }));

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getRuleTypeColor = (type: string) => {
    const colors = {
      completeness: 'bg-green-100 text-green-800',
      uniqueness: 'bg-blue-100 text-blue-800',
      format: 'bg-purple-100 text-purple-800',
      range: 'bg-yellow-100 text-yellow-800',
      consistency: 'bg-red-100 text-red-800',
      accuracy: 'bg-indigo-100 text-indigo-800',
      timeliness: 'bg-cyan-100 text-cyan-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading quality rules...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Quality Rules</h1>
          <p className="text-muted-foreground">
            Create, manage, and monitor data quality validation rules
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchRules} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Quality Rule</DialogTitle>
                <DialogDescription>
                  Create a new data quality validation rule
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Rule Name</Label>
                    <Input
                      id="name"
                      value={createForm.name}
                      onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                      placeholder="Enter rule name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rule_type">Rule Type</Label>
                    <Select value={createForm.rule_type} onValueChange={(value) => setCreateForm({...createForm, rule_type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select rule type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="completeness">Completeness</SelectItem>
                        <SelectItem value="uniqueness">Uniqueness</SelectItem>
                        <SelectItem value="format">Format</SelectItem>
                        <SelectItem value="range">Range</SelectItem>
                        <SelectItem value="consistency">Consistency</SelectItem>
                        <SelectItem value="accuracy">Accuracy</SelectItem>
                        <SelectItem value="timeliness">Timeliness</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={createForm.description}
                    onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                    placeholder="Describe the rule purpose"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source_name">Data Source</Label>
                    <Input
                      id="source_name"
                      value={createForm.source_name}
                      onChange={(e) => setCreateForm({...createForm, source_name: e.target.value})}
                      placeholder="Source name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="table_name">Table Name</Label>
                    <Input
                      id="table_name"
                      value={createForm.table_name}
                      onChange={(e) => setCreateForm({...createForm, table_name: e.target.value})}
                      placeholder="Table name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="column_name">Column Name</Label>
                    <Input
                      id="column_name"
                      value={createForm.column_name}
                      onChange={(e) => setCreateForm({...createForm, column_name: e.target.value})}
                      placeholder="Column name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity</Label>
                    <Select value={createForm.severity} onValueChange={(value) => setCreateForm({...createForm, severity: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2 pt-6">
                    <Switch
                      id="is_active"
                      checked={createForm.is_active}
                      onCheckedChange={(checked) => setCreateForm({...createForm, is_active: checked})}
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rule_config">Rule Configuration (JSON)</Label>
                  <Textarea
                    id="rule_config"
                    value={createForm.rule_config}
                    onChange={(e) => setCreateForm({...createForm, rule_config: e.target.value})}
                    placeholder='{"threshold": 0.95}'
                    className="font-mono text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRule}>Create Rule</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rules</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rules.length}</div>
            <p className="text-xs text-muted-foreground">
              {rules.filter(r => r.is_active).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{rules.filter(r => r.is_active).length}</div>
            <p className="text-xs text-muted-foreground">
              Running validations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Pass Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {rules.length > 0 ? (rules.reduce((sum, rule) => sum + rule.avg_pass_rate, 0) / rules.length).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall performance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Rules</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {rules.filter(r => r.failed_executions > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Rules List</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search rules..."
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
                    <SelectItem value="completeness">Completeness</SelectItem>
                    <SelectItem value="uniqueness">Uniqueness</SelectItem>
                    <SelectItem value="format">Format</SelectItem>
                    <SelectItem value="range">Range</SelectItem>
                    <SelectItem value="consistency">Consistency</SelectItem>
                    <SelectItem value="accuracy">Accuracy</SelectItem>
                    <SelectItem value="timeliness">Timeliness</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Rules Table */}
          <Card>
            <CardHeader>
              <CardTitle>Quality Rules ({filteredRules.length})</CardTitle>
              <CardDescription>
                Manage and monitor your data quality validation rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">{rule.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRuleTypeColor(rule.rule_type)} variant="secondary">
                          {rule.rule_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{rule.table_name}.{rule.column_name}</div>
                          <div className="text-muted-foreground">{rule.source_name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${getSeverityColor(rule.severity)} text-white border-0`}
                        >
                          {rule.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={rule.is_active}
                            onCheckedChange={() => handleToggleRule(rule.id)}
                          />
                          <span className="text-sm">
                            {rule.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{rule.avg_pass_rate.toFixed(1)}%</div>
                          <div className="text-muted-foreground">{rule.total_executions} runs</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {rule.last_execution_date 
                            ? new Date(rule.last_execution_date).toLocaleDateString()
                            : 'Never'
                          }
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
                              setSelectedRule(rule);
                              setIsEditDialogOpen(true);
                            }}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Play className="mr-2 h-4 w-4" />
                              Run Now
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteRule(rule.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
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
                <CardTitle>Rule Type Distribution</CardTitle>
                <CardDescription>
                  Distribution of rules by validation type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={ruleTypeStats}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, count }) => `${type}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {ruleTypeStats.map((entry, index) => (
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
                <CardTitle>Rule Performance</CardTitle>
                <CardDescription>
                  Pass rates for each quality rule
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="pass_rate" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Rule Templates</CardTitle>
              <CardDescription>
                Pre-built templates for common data quality validations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: 'Email Validation', type: 'format', description: 'Validate email format and completeness' },
                  { name: 'Phone Number Check', type: 'format', description: 'Ensure phone numbers follow standard format' },
                  { name: 'Date Range Validation', type: 'range', description: 'Check dates are within reasonable bounds' },
                  { name: 'Unique Key Check', type: 'uniqueness', description: 'Verify primary keys and unique constraints' },
                  { name: 'Required Fields Check', type: 'completeness', description: 'Ensure critical fields are not null' },
                  { name: 'Cross-field Consistency', type: 'consistency', description: 'Validate relationships between fields' }
                ].map((template, index) => (
                  <Card key={index} className="cursor-pointer hover:bg-gray-50">
                    <CardContent className="pt-6">
                      <h4 className="font-semibold mb-2">{template.name}</h4>
                      <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                      <Badge variant="outline" className="mb-3">{template.type}</Badge>
                      <Button size="sm" className="w-full">
                        Use Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Rule Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Quality Rule</DialogTitle>
            <DialogDescription>
              Modify the selected quality rule configuration
            </DialogDescription>
          </DialogHeader>
          {selectedRule && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_name">Rule Name</Label>
                  <Input
                    id="edit_name"
                    value={selectedRule.name}
                    onChange={(e) => setSelectedRule({...selectedRule, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_severity">Severity</Label>
                  <Select 
                    value={selectedRule.severity} 
                    onValueChange={(value) => setSelectedRule({...selectedRule, severity: value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit_description">Description</Label>
                <Textarea
                  id="edit_description"
                  value={selectedRule.description}
                  onChange={(e) => setSelectedRule({...selectedRule, description: e.target.value})}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="edit_is_active"
                  checked={selectedRule.is_active}
                  onCheckedChange={(checked) => setSelectedRule({...selectedRule, is_active: checked})}
                />
                <Label htmlFor="edit_is_active">Active</Label>
              </div>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateRule}>Update Rule</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataQualityRules;