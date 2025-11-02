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
  TreeDiagram,
  Node,
  Edge
} from 'recharts'; // We'll simulate this with a custom visualization
import {
  Search,
  Filter,
  RefreshCw,
  Play,
  Settings,
  MoreHorizontal,
  GitBranch,
  ArrowRight,
  Database,
  Table as TableIcon,
  Pipeline,
  Eye,
  Download,
  Upload,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  MapPin,
  Zap,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3
} from 'lucide-react';

interface DataLineageNode {
  id: string;
  name: string;
  type: 'source' | 'table' | 'view' | 'report' | 'pipeline';
  source_name: string;
  table_name?: string;
  description?: string;
  record_count?: number;
  last_updated?: string;
  data_quality_score?: number;
  parent_nodes?: string[];
  child_nodes?: string[];
}

interface DataLineageEdge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  transformation_type: 'copy' | 'filter' | 'aggregate' | 'join' | 'transform';
  description?: string;
  is_active: boolean;
}

interface DataLineageImpact {
  id: string;
  node_id: string;
  affected_nodes: string[];
  impact_type: 'direct' | 'indirect' | 'downstream' | 'upstream';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendations: string[];
  estimated_records_affected?: number;
}

const DataLineage: React.FC = () => {
  const [nodes, setNodes] = useState<DataLineageNode[]>([]);
  const [edges, setEdges] = useState<DataLineageEdge[]>([]);
  const [impacts, setImpacts] = useState<DataLineageImpact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<DataLineageNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState<'graph' | 'table' | 'impact'>('graph');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    fetchLineageData();
  }, []);

  const fetchLineageData = async () => {
    try {
      // Mock data - replace with actual API call
      const mockNodes: DataLineageNode[] = [
        {
          id: 'source_1',
          name: 'Customer Database',
          type: 'source',
          source_name: 'customer_db',
          description: 'Primary customer information source',
          record_count: 50000,
          last_updated: '2023-12-01T10:30:00Z',
          data_quality_score: 94.2,
          child_nodes: ['table_users', 'table_addresses']
        },
        {
          id: 'table_users',
          name: 'users',
          type: 'table',
          source_name: 'customer_db',
          table_name: 'users',
          description: 'User accounts and profile information',
          record_count: 45000,
          last_updated: '2023-12-01T10:30:00Z',
          data_quality_score: 96.8,
          parent_nodes: ['source_1'],
          child_nodes: ['view_active_users', 'pipeline_user_metrics']
        },
        {
          id: 'table_addresses',
          name: 'addresses',
          type: 'table',
          source_name: 'customer_db',
          table_name: 'addresses',
          description: 'Customer address information',
          record_count: 48000,
          last_updated: '2023-12-01T10:25:00Z',
          data_quality_score: 92.1,
          parent_nodes: ['source_1'],
          child_nodes: ['pipeline_address_validation']
        },
        {
          id: 'view_active_users',
          name: 'active_users_view',
          type: 'view',
          source_name: 'analytics_db',
          table_name: 'active_users_view',
          description: 'Currently active user accounts',
          record_count: 32000,
          last_updated: '2023-12-01T10:20:00Z',
          data_quality_score: 89.3,
          parent_nodes: ['table_users'],
          child_nodes: ['report_user_dashboard']
        },
        {
          id: 'pipeline_user_metrics',
          name: 'user_metrics_pipeline',
          type: 'pipeline',
          source_name: 'analytics_db',
          table_name: 'user_metrics',
          description: 'ETL pipeline for user behavior metrics',
          record_count: 125000,
          last_updated: '2023-12-01T09:45:00Z',
          data_quality_score: 87.5,
          parent_nodes: ['table_users'],
          child_nodes: ['report_user_dashboard', 'report_behavioral_analysis']
        },
        {
          id: 'pipeline_address_validation',
          name: 'address_validation_pipeline',
          type: 'pipeline',
          source_name: 'data_quality_db',
          table_name: 'validated_addresses',
          description: 'Address validation and standardization pipeline',
          record_count: 45000,
          last_updated: '2023-12-01T08:15:00Z',
          data_quality_score: 95.2,
          parent_nodes: ['table_addresses'],
          child_nodes: ['report_geographic_analysis']
        },
        {
          id: 'report_user_dashboard',
          name: 'User Dashboard Report',
          type: 'report',
          source_name: 'reporting_db',
          table_name: 'dashboard_summary',
          description: 'Executive dashboard for user metrics',
          record_count: 1500,
          last_updated: '2023-12-01T11:00:00Z',
          data_quality_score: 91.7,
          parent_nodes: ['view_active_users', 'pipeline_user_metrics']
        },
        {
          id: 'report_behavioral_analysis',
          name: 'User Behavioral Analysis',
          type: 'report',
          source_name: 'reporting_db',
          table_name: 'behavioral_metrics',
          description: 'Deep analysis of user behavior patterns',
          record_count: 850,
          last_updated: '2023-12-01T10:45:00Z',
          data_quality_score: 88.9,
          parent_nodes: ['pipeline_user_metrics']
        },
        {
          id: 'report_geographic_analysis',
          name: 'Geographic Distribution Analysis',
          type: 'report',
          source_name: 'reporting_db',
          table_name: 'geographic_summary',
          description: 'Geographic distribution of users and activities',
          record_count: 650,
          last_updated: '2023-12-01T09:30:00Z',
          data_quality_score: 93.4,
          parent_nodes: ['pipeline_address_validation']
        }
      ];

      const mockEdges: DataLineageEdge[] = [
        {
          id: 'edge_1',
          source_node_id: 'source_1',
          target_node_id: 'table_users',
          transformation_type: 'copy',
          description: 'Data extraction from customer database',
          is_active: true
        },
        {
          id: 'edge_2',
          source_node_id: 'source_1',
          target_node_id: 'table_addresses',
          transformation_type: 'copy',
          description: 'Address data extraction',
          is_active: true
        },
        {
          id: 'edge_3',
          source_node_id: 'table_users',
          target_node_id: 'view_active_users',
          transformation_type: 'filter',
          description: 'Filter for active users only',
          is_active: true
        },
        {
          id: 'edge_4',
          source_node_id: 'table_users',
          target_node_id: 'pipeline_user_metrics',
          transformation_type: 'aggregate',
          description: 'Aggregate user metrics from user data',
          is_active: true
        },
        {
          id: 'edge_5',
          source_node_id: 'table_addresses',
          target_node_id: 'pipeline_address_validation',
          transformation_type: 'transform',
          description: 'Validate and standardize addresses',
          is_active: true
        },
        {
          id: 'edge_6',
          source_node_id: 'view_active_users',
          target_node_id: 'report_user_dashboard',
          transformation_type: 'aggregate',
          description: 'Aggregate for dashboard metrics',
          is_active: true
        },
        {
          id: 'edge_7',
          source_node_id: 'pipeline_user_metrics',
          target_node_id: 'report_user_dashboard',
          transformation_type: 'join',
          description: 'Join user metrics with dashboard data',
          is_active: true
        },
        {
          id: 'edge_8',
          source_node_id: 'pipeline_user_metrics',
          target_node_id: 'report_behavioral_analysis',
          transformation_type: 'transform',
          description: 'Transform data for behavioral analysis',
          is_active: true
        },
        {
          id: 'edge_9',
          source_node_id: 'pipeline_address_validation',
          target_node_id: 'report_geographic_analysis',
          transformation_type: 'aggregate',
          description: 'Aggregate validated addresses by geography',
          is_active: true
        }
      ];

      const mockImpacts: DataLineageImpact[] = [
        {
          id: 'impact_1',
          node_id: 'table_users',
          affected_nodes: ['view_active_users', 'pipeline_user_metrics', 'report_user_dashboard', 'report_behavioral_analysis'],
          impact_type: 'downstream',
          severity: 'high',
          description: 'User table schema change will affect downstream reports',
          recommendations: [
            'Review all downstream transformations',
            'Update report queries accordingly',
            'Test user dashboard functionality',
            'Validate behavioral analysis accuracy'
          ],
          estimated_records_affected: 32000
        },
        {
          id: 'impact_2',
          node_id: 'pipeline_user_metrics',
          affected_nodes: ['report_user_dashboard', 'report_behavioral_analysis'],
          impact_type: 'direct',
          severity: 'critical',
          description: 'Pipeline failure will break key reporting',
          recommendations: [
            'Implement pipeline monitoring alerts',
            'Create backup processing path',
            'Document recovery procedures',
            'Set up automated rollback capability'
          ],
          estimated_records_affected: 125000
        },
        {
          id: 'impact_3',
          node_id: 'report_user_dashboard',
          affected_nodes: [],
          impact_type: 'upstream',
          severity: 'medium',
          description: 'Report dependency on upstream data quality',
          recommendations: [
            'Monitor data quality of dependencies',
            'Set up automated testing',
            'Create data quality alerts'
          ],
          estimated_records_affected: 1500
        }
      ];

      setNodes(mockNodes);
      setEdges(mockEdges);
      setImpacts(mockImpacts);
    } catch (error) {
      console.error('Error fetching lineage data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNodeTypeColor = (type: string) => {
    const colors = {
      source: 'bg-blue-100 text-blue-800 border-blue-200',
      table: 'bg-green-100 text-green-800 border-green-200',
      view: 'bg-purple-100 text-purple-800 border-purple-200',
      report: 'bg-orange-100 text-orange-800 border-orange-200',
      pipeline: 'bg-yellow-100 text-yellow-800 border-yellow-200'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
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

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 90) return 'text-yellow-600';
    if (score >= 80) return 'text-orange-600';
    return 'text-red-600';
  };

  const filteredNodes = nodes.filter(node => {
    const matchesSearch = node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         node.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || node.type === filterType;
    
    return matchesSearch && matchesType;
  });

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'source': return <Database className="h-4 w-4" />;
      case 'table': return <TableIcon className="h-4 w-4" />;
      case 'view': return <Eye className="h-4 w-4" />;
      case 'report': return <BarChart3 className="h-4 w-4" />;
      case 'pipeline': return <Pipeline className="h-4 w-4" />;
      default: return <Database className="h-4 w-4" />;
    }
  };

  const renderGraphView = () => (
    <div className="relative bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 h-96 overflow-auto">
      <div className="p-4">
        <div className="grid grid-cols-1 gap-4">
          {/* Simulated lineage graph */}
          <div className="flex items-center justify-center h-full">
            <div className="space-y-8">
              {/* Source Level */}
              <div className="flex justify-center">
                <div className="flex items-center space-x-4">
                  {nodes.filter(n => n.type === 'source').map(node => (
                    <Card key={node.id} className={`cursor-pointer border-2 ${getNodeTypeColor(node.type)}`} onClick={() => setSelectedNode(node)}>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          {getNodeIcon(node.type)}
                          <span className="font-medium">{node.name}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Arrows */}
              <div className="flex justify-center">
                <ArrowRight className="h-6 w-6 text-gray-400" />
              </div>

              {/* Table Level */}
              <div className="flex justify-center">
                <div className="flex items-center space-x-4">
                  {nodes.filter(n => n.type === 'table').map(node => (
                    <Card key={node.id} className={`cursor-pointer border-2 ${getNodeTypeColor(node.type)}`} onClick={() => setSelectedNode(node)}>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          {getNodeIcon(node.type)}
                          <span className="font-medium">{node.name}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Arrows */}
              <div className="flex justify-center">
                <ArrowRight className="h-6 w-6 text-gray-400" />
              </div>

              {/* Pipeline/View Level */}
              <div className="flex justify-center">
                <div className="flex items-center space-x-4">
                  {nodes.filter(n => n.type === 'pipeline' || n.type === 'view').map(node => (
                    <Card key={node.id} className={`cursor-pointer border-2 ${getNodeTypeColor(node.type)}`} onClick={() => setSelectedNode(node)}>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          {getNodeIcon(node.type)}
                          <span className="font-medium">{node.name}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Arrows */}
              <div className="flex justify-center">
                <ArrowRight className="h-6 w-6 text-gray-400" />
              </div>

              {/* Report Level */}
              <div className="flex justify-center">
                <div className="flex items-center space-x-4">
                  {nodes.filter(n => n.type === 'report').map(node => (
                    <Card key={node.id} className={`cursor-pointer border-2 ${getNodeTypeColor(node.type)}`} onClick={() => setSelectedNode(node)}>
                      <CardContent className="p-3">
                        <div className="flex items-center space-x-2">
                          {getNodeIcon(node.type)}
                          <span className="font-medium">{node.name}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTableView = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Records</TableHead>
          <TableHead>Quality Score</TableHead>
          <TableHead>Last Updated</TableHead>
          <TableHead className="w-12"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredNodes.map((node) => (
          <TableRow key={node.id}>
            <TableCell>
              <div className="flex items-center space-x-2">
                {getNodeIcon(node.type)}
                <div>
                  <div className="font-medium">{node.name}</div>
                  <div className="text-sm text-muted-foreground">{node.description}</div>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <Badge className={getNodeTypeColor(node.type)} variant="secondary">
                {node.type}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="text-sm">
                <div>{node.source_name}</div>
                {node.table_name && (
                  <div className="text-muted-foreground">{node.table_name}</div>
                )}
              </div>
            </TableCell>
            <TableCell>
              {node.record_count?.toLocaleString() || '-'}
            </TableCell>
            <TableCell>
              {node.data_quality_score ? (
                <span className={getScoreColor(node.data_quality_score)}>
                  {node.data_quality_score.toFixed(1)}%
                </span>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </TableCell>
            <TableCell>
              <div className="text-sm text-muted-foreground">
                {node.last_updated 
                  ? new Date(node.last_updated).toLocaleString()
                  : '-'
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
                  <DropdownMenuItem onClick={() => setSelectedNode(node)}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <MapPin className="mr-2 h-4 w-4" />
                    View Lineage
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Activity className="mr-2 h-4 w-4" />
                    Impact Analysis
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading data lineage...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Lineage</h1>
          <p className="text-muted-foreground">
            Track data flow, dependencies, and analyze potential impact of changes
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={fetchLineageData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <GitBranch className="h-4 w-4 mr-2" />
            Analyze Impact
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Nodes</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{nodes.length}</div>
            <p className="text-xs text-muted-foreground">
              Data assets tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Pipelines</CardTitle>
            <Pipeline className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{nodes.filter(n => n.type === 'pipeline').length}</div>
            <p className="text-xs text-muted-foreground">
              Running processes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Impact Analyses</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{impacts.filter(i => i.severity === 'high' || i.severity === 'critical').length}</div>
            <p className="text-xs text-muted-foreground">
              High/critical impact
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Quality</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {nodes.filter(n => n.data_quality_score).length > 0
                ? (nodes
                    .filter(n => n.data_quality_score)
                    .reduce((sum, n) => sum + n.data_quality_score!, 0) /
                  nodes.filter(n => n.data_quality_score).length).toFixed(1)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Lineage quality
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="graph" className="space-y-4">
        <TabsList>
          <TabsTrigger value="graph">Lineage Graph</TabsTrigger>
          <TabsTrigger value="table">Data Table</TabsTrigger>
          <TabsTrigger value="impact">Impact Analysis</TabsTrigger>
          <TabsTrigger value="transformations">Transformations</TabsTrigger>
        </TabsList>

        <TabsContent value="graph" className="space-y-4">
          {/* Controls */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search nodes..."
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
                    <SelectItem value="source">Sources</SelectItem>
                    <SelectItem value="table">Tables</SelectItem>
                    <SelectItem value="view">Views</SelectItem>
                    <SelectItem value="pipeline">Pipelines</SelectItem>
                    <SelectItem value="report">Reports</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => setViewMode('graph')}>
                  Graph View
                </Button>
                <Button variant="outline" onClick={() => setViewMode('table')}>
                  Table View
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lineage Graph */}
          <Card>
            <CardHeader>
              <CardTitle>Data Lineage Graph</CardTitle>
              <CardDescription>
                Interactive visualization of data dependencies and flow
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderGraphView()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="table" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Assets ({filteredNodes.length})</CardTitle>
              <CardDescription>
                Comprehensive view of all data lineage nodes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {renderTableView()}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impact" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Impact Analysis</CardTitle>
              <CardDescription>
                Analysis of potential downstream effects of changes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {impacts.map((impact) => {
                  const affectedNode = nodes.find(n => n.id === impact.node_id);
                  return (
                    <Card key={impact.id} className="border-l-4 border-l-orange-500">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-semibold">
                                Impact on {affectedNode?.name}
                              </h4>
                              <Badge 
                                variant="outline" 
                                className={`${getSeverityColor(impact.severity)} text-white border-0`}
                              >
                                {impact.severity}
                              </Badge>
                              <Badge variant="outline">{impact.impact_type}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">
                              {impact.description}
                            </p>
                            <div className="space-y-2">
                              <div className="text-sm">
                                <span className="font-medium">Affected Nodes ({impact.affected_nodes.length}):</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {impact.affected_nodes.map(nodeId => {
                                    const node = nodes.find(n => n.id === nodeId);
                                    return (
                                      <Badge key={nodeId} variant="secondary" className="text-xs">
                                        {node?.name}
                                      </Badge>
                                    );
                                  })}
                                </div>
                              </div>
                              {impact.estimated_records_affected && (
                                <div className="text-sm">
                                  <span className="font-medium">Estimated Impact:</span> {impact.estimated_records_affected.toLocaleString()} records
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline">Review</Button>
                            <Button size="sm">Apply Recommendations</Button>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <h5 className="font-medium mb-2">Recommendations:</h5>
                          <ul className="text-sm space-y-1">
                            {impact.recommendations.map((rec, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transformations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transformation Pipeline</CardTitle>
              <CardDescription>
                Detailed view of data transformations and their dependencies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead>Transformation</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {edges.map((edge) => {
                    const sourceNode = nodes.find(n => n.id === edge.source_node_id);
                    const targetNode = nodes.find(n => n.id === edge.target_node_id);
                    return (
                      <TableRow key={edge.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {sourceNode && getNodeIcon(sourceNode.type)}
                            <span className="font-medium">{sourceNode?.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <ArrowRight className="h-4 w-4 text-gray-400" />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {targetNode && getNodeIcon(targetNode.type)}
                            <span className="font-medium">{targetNode?.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{edge.transformation_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={edge.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                            {edge.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-muted-foreground">
                            {edge.description}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Node Detail Dialog */}
      <Dialog open={!!selectedNode} onOpenChange={() => setSelectedNode(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedNode?.name}
            </DialogTitle>
            <DialogDescription>
              Detailed information about this data asset
            </DialogDescription>
          </DialogHeader>
          {selectedNode && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Badge className={getNodeTypeColor(selectedNode.type)} variant="secondary">
                    {selectedNode.type}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label>Source</Label>
                  <div className="text-sm">{selectedNode.source_name}</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <div className="text-sm text-muted-foreground">
                  {selectedNode.description || 'No description available'}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Record Count</Label>
                  <div className="text-lg font-semibold">
                    {selectedNode.record_count?.toLocaleString() || 'N/A'}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Quality Score</Label>
                  <div className={`text-lg font-semibold ${getScoreColor(selectedNode.data_quality_score || 0)}`}>
                    {selectedNode.data_quality_score?.toFixed(1) || 'N/A'}%
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Last Updated</Label>
                  <div className="text-sm">
                    {selectedNode.last_updated 
                      ? new Date(selectedNode.last_updated).toLocaleString()
                      : 'N/A'
                    }
                  </div>
                </div>
              </div>

              {selectedNode.parent_nodes && selectedNode.parent_nodes.length > 0 && (
                <div className="space-y-2">
                  <Label>Dependencies (Parent Nodes)</Label>
                  <div className="flex flex-wrap gap-1">
                    {selectedNode.parent_nodes.map(nodeId => {
                      const node = nodes.find(n => n.id === nodeId);
                      return (
                        <Badge key={nodeId} variant="outline" className="text-xs">
                          {node?.name}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedNode.child_nodes && selectedNode.child_nodes.length > 0 && (
                <div className="space-y-2">
                  <Label>Dependent Nodes (Children)</Label>
                  <div className="flex flex-wrap gap-1">
                    {selectedNode.child_nodes.map(nodeId => {
                      const node = nodes.find(n => n.id === nodeId);
                      return (
                        <Badge key={nodeId} variant="outline" className="text-xs">
                          {node?.name}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setSelectedNode(null)}>
              Close
            </Button>
            <Button>
              <MapPin className="h-4 w-4 mr-2" />
              View in Lineage
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataLineage;