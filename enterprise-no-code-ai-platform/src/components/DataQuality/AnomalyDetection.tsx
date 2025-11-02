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
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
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
  Search,
  Filter,
  RefreshCw,
  Play,
  Settings,
  MoreHorizontal,
  AlertTriangle,
  Zap,
  Brain,
  TrendingUp,
  TrendingDown,
  Target,
  Activity,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  Clock,
  CheckCircle,
  XCircle,
  BarChart3,
  PieChart as PieChartIcon,
  Layers,
  Plus
} from 'lucide-react';

interface AnomalyDetectionModel {
  id: number;
  name: string;
  algorithm: 'z_score' | 'isolation_forest' | 'lstm_autoencoder' | 'one_class_svm';
  source_name: string;
  table_name: string;
  column_name: string;
  model_config: any;
  is_active: boolean;
  sensitivity: number;
  detection_frequency: string;
  created_at: string;
  updated_at: string;
  last_detection_date?: string;
  total_detections: number;
  recent_accuracy: number;
}

interface AnomalyDetectionResult {
  id: number;
  model_id: number;
  model_name: string;
  detection_date: string;
  anomaly_score: number;
  anomaly_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  affected_rows: number;
  column_value: any;
  description: string;
  status: 'detected' | 'investigated' | 'resolved' | 'false_positive';
}

interface CreateModelForm {
  name: string;
  algorithm: string;
  source_name: string;
  table_name: string;
  column_name: string;
  sensitivity: number;
  detection_frequency: string;
  model_config: string;
}

const AnomalyDetection: React.FC = () => {
  const [models, setModels] = useState<AnomalyDetectionModel[]>([]);
  const [results, setResults] = useState<AnomalyDetectionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedModel, setSelectedModel] = useState<AnomalyDetectionModel | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateModelForm>({
    name: '',
    algorithm: '',
    source_name: '',
    table_name: '',
    column_name: '',
    sensitivity: 0.5,
    detection_frequency: 'daily',
    model_config: ''
  });

  useEffect(() => {
    fetchModels();
    fetchResults();
  }, []);

  const fetchModels = async () => {
    try {
      // Mock data - replace with actual API call
      const mockModels: AnomalyDetectionModel[] = [
        {
          id: 1,
          name: 'Sales Amount Z-Score Detection',
          algorithm: 'z_score',
          source_name: 'sales_db',
          table_name: 'transactions',
          column_name: 'amount',
          model_config: { threshold: 3.0 },
          is_active: true,
          sensitivity: 0.8,
          detection_frequency: 'hourly',
          created_at: '2023-11-15T10:00:00Z',
          updated_at: '2023-12-01T10:30:00Z',
          last_detection_date: '2023-12-01T10:30:00Z',
          total_detections: 45,
          recent_accuracy: 92.5
        },
        {
          id: 2,
          name: 'User Activity Isolation Forest',
          algorithm: 'isolation_forest',
          source_name: 'analytics_db',
          table_name: 'user_sessions',
          column_name: 'session_duration',
          model_config: { contamination: 0.1 },
          is_active: true,
          sensitivity: 0.7,
          detection_frequency: 'daily',
          created_at: '2023-11-10T14:30:00Z',
          updated_at: '2023-12-01T09:45:00Z',
          last_detection_date: '2023-12-01T09:45:00Z',
          total_detections: 23,
          recent_accuracy: 89.3
        },
        {
          id: 3,
          name: 'Temperature LSTM Anomaly Detector',
          algorithm: 'lstm_autoencoder',
          source_name: 'iot_db',
          table_name: 'sensor_readings',
          column_name: 'temperature',
          model_config: { sequence_length: 24, epochs: 50 },
          is_active: true,
          sensitivity: 0.6,
          detection_frequency: 'real_time',
          created_at: '2023-11-08T16:45:00Z',
          updated_at: '2023-12-01T08:15:00Z',
          last_detection_date: '2023-12-01T08:15:00Z',
          total_detections: 67,
          recent_accuracy: 95.1
        },
        {
          id: 4,
          name: 'Customer Age One-Class SVM',
          algorithm: 'one_class_svm',
          source_name: 'customer_db',
          table_name: 'users',
          column_name: 'age',
          model_config: { nu: 0.1 },
          is_active: false,
          sensitivity: 0.5,
          detection_frequency: 'weekly',
          created_at: '2023-11-05T11:20:00Z',
          updated_at: '2023-11-25T15:30:00Z',
          last_detection_date: '2023-11-30T11:00:00Z',
          total_detections: 12,
          recent_accuracy: 87.8
        },
        {
          id: 5,
          name: 'Stock Level Z-Score Monitor',
          algorithm: 'z_score',
          source_name: 'inventory_db',
          table_name: 'stock_levels',
          column_name: 'quantity',
          model_config: { threshold: 2.5 },
          is_active: true,
          sensitivity: 0.75,
          detection_frequency: 'hourly',
          created_at: '2023-11-12T09:15:00Z',
          updated_at: '2023-12-01T07:30:00Z',
          last_detection_date: '2023-12-01T07:30:00Z',
          total_detections: 34,
          recent_accuracy: 91.2
        }
      ];

      setModels(mockModels);
    } catch (error) {
      console.error('Error fetching models:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchResults = async () => {
    try {
      // Mock data - replace with actual API call
      const mockResults: AnomalyDetectionResult[] = [
        {
          id: 1,
          model_id: 1,
          model_name: 'Sales Amount Z-Score Detection',
          detection_date: '2023-12-01T10:30:00Z',
          anomaly_score: 4.2,
          anomaly_type: 'statistical_outlier',
          severity: 'high',
          affected_rows: 1,
          column_value: 15420.50,
          description: 'Transaction amount significantly higher than normal range',
          status: 'detected'
        },
        {
          id: 2,
          model_id: 2,
          model_name: 'User Activity Isolation Forest',
          detection_date: '2023-12-01T09:45:00Z',
          anomaly_score: 0.78,
          anomaly_type: 'pattern_anomaly',
          severity: 'medium',
          affected_rows: 1,
          column_value: 86400,
          description: 'Unusually long user session duration detected',
          status: 'investigated'
        },
        {
          id: 3,
          model_id: 3,
          model_name: 'Temperature LSTM Anomaly Detector',
          detection_date: '2023-12-01T08:15:00Z',
          anomaly_score: 0.92,
          anomaly_type: 'temporal_anomaly',
          severity: 'critical',
          affected_rows: 1,
          column_value: 78.5,
          description: 'Temperature spike outside expected pattern',
          status: 'resolved'
        },
        {
          id: 4,
          model_id: 1,
          model_name: 'Sales Amount Z-Score Detection',
          detection_date: '2023-12-01T07:20:00Z',
          anomaly_score: 3.1,
          anomaly_type: 'statistical_outlier',
          severity: 'medium',
          affected_rows: 1,
          column_value: 45.20,
          description: 'Transaction amount lower than normal range',
          status: 'false_positive'
        },
        {
          id: 5,
          model_id: 5,
          model_name: 'Stock Level Z-Score Monitor',
          detection_date: '2023-12-01T06:45:00Z',
          anomaly_score: 2.8,
          anomaly_type: 'inventory_anomaly',
          severity: 'low',
          affected_rows: 1,
          column_value: 0,
          description: 'Stock level at zero for product with high demand',
          status: 'detected'
        },
        {
          id: 6,
          model_id: 3,
          model_name: 'Temperature LSTM Anomaly Detector',
          detection_date: '2023-11-30T22:30:00Z',
          anomaly_score: 0.85,
          anomaly_type: 'temporal_anomaly',
          severity: 'high',
          affected_rows: 1,
          column_value: -5.2,
          description: 'Temperature drop below expected minimum',
          status: 'investigated'
        }
      ];

      setResults(mockResults);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  const handleCreateModel = async () => {
    try {
      const newModel: AnomalyDetectionModel = {
        id: models.length + 1,
        ...createForm,
        model_config: JSON.parse(createForm.model_config || '{}'),
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        total_detections: 0,
        recent_accuracy: 0
      };

      setModels([...models, newModel]);
      setIsCreateDialogOpen(false);
      setCreateForm({
        name: '',
        algorithm: '',
        source_name: '',
        table_name: '',
        column_name: '',
        sensitivity: 0.5,
        detection_frequency: 'daily',
        model_config: ''
      });
    } catch (error) {
      console.error('Error creating model:', error);
    }
  };

  const handleToggleModel = async (modelId: number) => {
    try {
      const updatedModels = models.map(model =>
        model.id === modelId
          ? { ...model, is_active: !model.is_active, updated_at: new Date().toISOString() }
          : model
      );
      setModels(updatedModels);
    } catch (error) {
      console.error('Error toggling model:', error);
    }
  };

  const handleDeleteModel = async (modelId: number) => {
    try {
      setModels(models.filter(model => model.id !== modelId));
    } catch (error) {
      console.error('Error deleting model:', error);
    }
  };

  const filteredResults = results.filter(result => {
    const matchesSearch = result.model_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         result.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = filterSeverity === 'all' || result.severity === filterSeverity;
    const matchesStatus = filterStatus === 'all' || result.status === filterStatus;
    
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getAlgorithmColor = (algorithm: string) => {
    const colors = {
      z_score: 'bg-blue-100 text-blue-800',
      isolation_forest: 'bg-green-100 text-green-800',
      lstm_autoencoder: 'bg-purple-100 text-purple-800',
      one_class_svm: 'bg-orange-100 text-orange-800'
    };
    return colors[algorithm as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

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
      case 'detected': return 'bg-red-100 text-red-800';
      case 'investigated': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'false_positive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const anomalyTrends = [
    { date: '2023-11-25', critical: 2, high: 5, medium: 12, low: 8 },
    { date: '2023-11-26', critical: 1, high: 3, medium: 8, low: 15 },
    { date: '2023-11-27', critical: 0, high: 7, medium: 10, low: 6 },
    { date: '2023-11-28', critical: 3, high: 2, medium: 14, low: 9 },
    { date: '2023-11-29', critical: 1, high: 4, medium: 11, low: 12 },
    { date: '2023-11-30', critical: 0, high: 6, medium: 7, low: 10 },
    { date: '2023-12-01', critical: 1, high: 3, medium: 9, low: 5 }
  ];

  const severityDistribution = [
    { name: 'Critical', value: results.filter(r => r.severity === 'critical').length, color: '#EF4444' },
    { name: 'High', value: results.filter(r => r.severity === 'high').length, color: '#F97316' },
    { name: 'Medium', value: results.filter(r => r.severity === 'medium').length, color: '#EAB308' },
    { name: 'Low', value: results.filter(r => r.severity === 'low').length, color: '#3B82F6' }
  ];

  const algorithmPerformance = models.map(model => ({
    name: model.name.length > 15 ? model.name.substring(0, 15) + '...' : model.name,
    accuracy: model.recent_accuracy,
    detections: model.total_detections
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading anomaly detection...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Anomaly Detection</h1>
          <p className="text-muted-foreground">
            Configure and monitor machine learning-based anomaly detection models
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => { fetchModels(); fetchResults(); }} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Model
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Anomaly Detection Model</DialogTitle>
                <DialogDescription>
                  Configure a new machine learning model for anomaly detection
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Model Name</Label>
                    <Input
                      id="name"
                      value={createForm.name}
                      onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                      placeholder="Enter model name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="algorithm">Algorithm</Label>
                    <Select value={createForm.algorithm} onValueChange={(value) => setCreateForm({...createForm, algorithm: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select algorithm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="z_score">Z-Score</SelectItem>
                        <SelectItem value="isolation_forest">Isolation Forest</SelectItem>
                        <SelectItem value="lstm_autoencoder">LSTM Autoencoder</SelectItem>
                        <SelectItem value="one_class_svm">One-Class SVM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="source_name">Data Source</Label>
                    <Input
                      id="source_name"
                      value={createForm.source_name}
                      onChange={(e) => setCreateForm({...createForm, source_name: e.target.value})}
                      placeholder="e.g., sales_db"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="table_name">Table Name</Label>
                    <Input
                      id="table_name"
                      value={createForm.table_name}
                      onChange={(e) => setCreateForm({...createForm, table_name: e.target.value})}
                      placeholder="e.g., transactions"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="column_name">Column Name</Label>
                    <Input
                      id="column_name"
                      value={createForm.column_name}
                      onChange={(e) => setCreateForm({...createForm, column_name: e.target.value})}
                      placeholder="e.g., amount"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sensitivity">Sensitivity: {createForm.sensitivity}</Label>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={createForm.sensitivity}
                      onChange={(e) => setCreateForm({...createForm, sensitivity: parseFloat(e.target.value)})}
                      className="w-full"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="detection_frequency">Detection Frequency</Label>
                    <Select value={createForm.detection_frequency} onValueChange={(value) => setCreateForm({...createForm, detection_frequency: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="real_time">Real-time</SelectItem>
                        <SelectItem value="hourly">Hourly</SelectItem>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model_config">Model Configuration (JSON)</Label>
                  <Textarea
                    id="model_config"
                    value={createForm.model_config}
                    onChange={(e) => setCreateForm({...createForm, model_config: e.target.value})}
                    placeholder='{"threshold": 3.0}'
                    className="font-mono text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateModel}>Create Model</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Models</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{models.filter(m => m.is_active).length}</div>
            <p className="text-xs text-muted-foreground">
              Running detections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Anomalies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{results.filter(r => r.status === 'detected').length}</div>
            <p className="text-xs text-muted-foreground">
              Needs attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {models.length > 0 ? (models.reduce((sum, m) => sum + m.recent_accuracy, 0) / models.length).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Model performance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Detections</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{models.reduce((sum, m) => sum + m.total_detections, 0)}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="detections" className="space-y-4">
        <TabsList>
          <TabsTrigger value="detections">Detections</TabsTrigger>
          <TabsTrigger value="models">Models</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
        </TabsList>

        <TabsContent value="detections" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search detections..."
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
                    <SelectItem value="detected">Detected</SelectItem>
                    <SelectItem value="investigated">Investigated</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="false_positive">False Positive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Detections Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Detections ({filteredResults.length})</CardTitle>
              <CardDescription>
                Latest anomaly detection results requiring attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead>Anomaly Score</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Detected</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResults.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell>
                        <div className="font-medium">{result.model_name}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{result.anomaly_score.toFixed(2)}</div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`${getSeverityColor(result.severity)} text-white border-0`}
                        >
                          {result.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{result.anomaly_type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {typeof result.column_value === 'number' 
                            ? result.column_value.toLocaleString() 
                            : String(result.column_value)
                          }
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(result.status)} variant="secondary">
                          {result.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {new Date(result.detection_date).toLocaleString()}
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
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Mark Investigated
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark Resolved
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <XCircle className="mr-2 h-4 w-4" />
                              False Positive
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

        <TabsContent value="models" className="space-y-4">
          {/* Models Table */}
          <Card>
            <CardHeader>
              <CardTitle>Detection Models ({models.length})</CardTitle>
              <CardDescription>
                Manage anomaly detection model configurations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model Name</TableHead>
                    <TableHead>Algorithm</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sensitivity</TableHead>
                    <TableHead>Performance</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {models.map((model) => (
                    <TableRow key={model.id}>
                      <TableCell>
                        <div className="font-medium">{model.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getAlgorithmColor(model.algorithm)} variant="secondary">
                          {model.algorithm.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{model.table_name}.{model.column_name}</div>
                          <div className="text-muted-foreground">{model.source_name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={model.is_active}
                            onCheckedChange={() => handleToggleModel(model.id)}
                          />
                          <span className="text-sm">
                            {model.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{(model.sensitivity * 100).toFixed(0)}%</div>
                          <Progress value={model.sensitivity * 100} className="h-1" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">{model.recent_accuracy.toFixed(1)}%</div>
                          <div className="text-muted-foreground">{model.total_detections} detections</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {model.last_detection_date 
                            ? new Date(model.last_detection_date).toLocaleDateString()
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
                              setSelectedModel(model);
                              setIsConfigDialogOpen(true);
                            }}>
                              <Settings className="mr-2 h-4 w-4" />
                              Configure
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Play className="mr-2 h-4 w-4" />
                              Run Detection
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDeleteModel(model.id)}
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
                <CardTitle>Detection Trends</CardTitle>
                <CardDescription>
                  Daily anomaly detection counts by severity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={anomalyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="critical" stackId="1" stroke="#EF4444" fill="#EF4444" />
                    <Area type="monotone" dataKey="high" stackId="1" stroke="#F97316" fill="#F97316" />
                    <Area type="monotone" dataKey="medium" stackId="1" stroke="#EAB308" fill="#EAB308" />
                    <Area type="monotone" dataKey="low" stackId="1" stroke="#3B82F6" fill="#3B82F6" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Severity Distribution</CardTitle>
                <CardDescription>
                  Current distribution of detected anomalies
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {severityDistribution.map((entry, index) => (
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
              <CardTitle>Model Performance</CardTitle>
              <CardDescription>
                Accuracy and detection count for each model
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={algorithmPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis yAxisId="left" orientation="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" dataKey="accuracy" fill="#3B82F6" name="Accuracy %" />
                  <Bar yAxisId="right" dataKey="detections" fill="#22C55E" name="Total Detections" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Model Training & Configuration</CardTitle>
              <CardDescription>
                Train and optimize anomaly detection models
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">LSTM Autoencoder Training</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Training Progress</Label>
                        <Progress value={75} className="h-2" />
                        <div className="text-sm text-muted-foreground">75% Complete</div>
                      </div>
                      <div className="space-y-2">
                        <Label>Current Epoch</Label>
                        <div className="text-lg font-bold">38 / 50</div>
                      </div>
                      <div className="space-y-2">
                        <Label>Loss</Label>
                        <div className="text-lg font-bold">0.0234</div>
                      </div>
                      <div className="space-y-2">
                        <Label>Validation Accuracy</Label>
                        <div className="text-lg font-bold text-green-600">94.2%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Isolation Forest Tuning</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Best Contamination Rate</Label>
                        <div className="text-lg font-bold">0.08</div>
                        <Progress value={80} className="h-2" />
                      </div>
                      <div className="space-y-2">
                        <Label>Cross-validation Score</Label>
                        <div className="text-lg font-bold text-blue-600">0.892</div>
                      </div>
                      <div className="space-y-2">
                        <Label>Optimal Parameters</Label>
                        <div className="text-sm space-y-1">
                          <div>n_estimators: 200</div>
                          <div>max_samples: 256</div>
                          <div>contamination: 0.08</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-6">
                <h4 className="text-lg font-semibold mb-4">Training Queue</h4>
                <div className="space-y-2">
                  {[
                    { model: 'Temperature LSTM', status: 'Training', progress: 75 },
                    { model: 'Sales Z-Score', status: 'Optimized', progress: 100 },
                    { model: 'User Activity Forest', status: 'Queued', progress: 0 },
                    { model: 'Stock Level SVM', status: 'Completed', progress: 100 }
                  ].map((job, index) => (
                    <div key={index} className="flex items-center space-x-4 border rounded-lg p-3">
                      <div className="flex-1">
                        <div className="font-medium">{job.model}</div>
                        <div className="text-sm text-muted-foreground">{job.status}</div>
                      </div>
                      <div className="w-32">
                        <Progress value={job.progress} className="h-2" />
                      </div>
                      <div className="text-sm">{job.progress}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Configuration Dialog */}
      <Dialog open={isConfigDialogOpen} onOpenChange={setIsConfigDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Configure Model</DialogTitle>
            <DialogDescription>
              Adjust model parameters and settings
            </DialogDescription>
          </DialogHeader>
          {selectedModel && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Model Name</Label>
                  <Input value={selectedModel.name} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>Algorithm</Label>
                  <Select value={selectedModel.algorithm} disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="z_score">Z-Score</SelectItem>
                      <SelectItem value="isolation_forest">Isolation Forest</SelectItem>
                      <SelectItem value="lstm_autoencoder">LSTM Autoencoder</SelectItem>
                      <SelectItem value="one_class_svm">One-Class SVM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Sensitivity: {(selectedModel.sensitivity * 100).toFixed(0)}%</Label>
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={selectedModel.sensitivity}
                  onChange={(e) => setSelectedModel({
                    ...selectedModel, 
                    sensitivity: parseFloat(e.target.value)
                  })}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label>Detection Frequency</Label>
                <Select value={selectedModel.detection_frequency} onValueChange={(value) => 
                  setSelectedModel({...selectedModel, detection_frequency: value})
                }>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="real_time">Real-time</SelectItem>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Model Configuration (JSON)</Label>
                <Textarea
                  value={JSON.stringify(selectedModel.model_config, null, 2)}
                  onChange={(e) => {
                    try {
                      const config = JSON.parse(e.target.value);
                      setSelectedModel({...selectedModel, model_config: config});
                    } catch (error) {
                      // Invalid JSON, ignore
                    }
                  }}
                  className="font-mono text-sm"
                  rows={6}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsConfigDialogOpen(false)}>
              Cancel
            </Button>
            <Button>Update Model</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnomalyDetection;