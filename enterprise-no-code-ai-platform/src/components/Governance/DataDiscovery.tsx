import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Database, 
  FileText, 
  Globe, 
  Server, 
  Brain,
  Tag,
  Eye,
  Shield,
  Clock,
  User,
  Filter,
  Download,
  Upload,
  RefreshCw,
  Map,
  Layers,
  AlertCircle,
  CheckCircle,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Progress } from '../ui/progress';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

interface DataAsset {
  id: string;
  name: string;
  type: 'database' | 'file_system' | 'api' | 'data_warehouse' | 'ai_model';
  location: string;
  sensitivity: 'public' | 'internal' | 'confidential' | 'restricted';
  classification: string;
  owner: string;
  team?: string;
  description: string;
  schema_info: Record<string, any>;
  metadata: Record<string, any>;
  last_accessed: Date;
  last_modified: Date;
  size?: string;
  record_count?: number;
  quality_score: number;
  privacy_flags: Record<string, boolean>;
  compliance_frameworks: string[];
  tags: string[];
  lineage_info: {
    upstream: string[];
    downstream: string[];
  };
  retention_status: string;
  access_count: number;
}

interface DataClassification {
  id: string;
  name: string;
  description: string;
  rules: Record<string, any>;
  examples: string[];
  auto_classification_enabled: boolean;
}

interface DiscoveryScan {
  id: string;
  name: string;
  source_type: string;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  assets_found: number;
  start_time: Date;
  estimated_completion?: Date;
  errors?: string[];
}

const DataDiscovery: React.FC = () => {
  const [assets, setAssets] = useState<DataAsset[]>([]);
  const [classifications, setClassifications] = useState<DataClassification[]>([]);
  const [scans, setScans] = useState<DiscoveryScan[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterSensitivity, setFilterSensitivity] = useState('all');
  const [selectedAsset, setSelectedAsset] = useState<DataAsset | null>(null);
  const [showAssetDialog, setShowAssetDialog] = useState(false);
  const [showScanDialog, setShowScanDialog] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Mock data
  useEffect(() => {
    setAssets([
      {
        id: '1',
        name: 'Customer Database',
        type: 'database',
        location: 'PostgreSQL: prod-db-01:5432/customers',
        sensitivity: 'confidential',
        classification: 'Personal Data',
        owner: 'John Smith',
        team: 'Data Engineering',
        description: 'Customer information database containing personal identifiers',
        schema_info: {
          tables: ['users', 'profiles', 'orders'],
          columns: ['id', 'email', 'name', 'address', 'phone'],
          data_types: ['UUID', 'VARCHAR', 'TEXT', 'DATE']
        },
        metadata: {
          engine: 'PostgreSQL',
          version: '13.4',
          collation: 'en_US.UTF-8'
        },
        last_accessed: new Date('2025-10-29'),
        last_modified: new Date('2025-10-25'),
        size: '2.4 GB',
        record_count: 125000,
        quality_score: 92,
        privacy_flags: {
          gdpr_relevant: true,
          contains_pii: true,
          requires_consent: true,
          cross_border_transfer: false
        },
        compliance_frameworks: ['GDPR', 'CCPA'],
        tags: ['customer', 'personal_data', 'production'],
        lineage_info: {
          upstream: ['raw_events_db', 'external_apis'],
          downstream: ['analytics_db', 'reporting_system']
        },
        retention_status: 'Compliant',
        access_count: 156
      },
      {
        id: '2',
        name: 'Financial Records',
        type: 'database',
        location: 'MySQL: finance-db-01:3306/financial',
        sensitivity: 'restricted',
        classification: 'Financial Data',
        owner: 'Sarah Johnson',
        team: 'Finance',
        description: 'Financial transaction records and account information',
        schema_info: {
          tables: ['transactions', 'accounts', 'balances'],
          columns: ['id', 'account_number', 'amount', 'currency', 'timestamp'],
          data_types: ['BIGINT', 'DECIMAL', 'VARCHAR', 'TIMESTAMP']
        },
        metadata: {
          engine: 'MySQL',
          version: '8.0.28',
          encryption: 'AES-256'
        },
        last_accessed: new Date('2025-10-28'),
        last_modified: new Date('2025-10-26'),
        size: '1.8 GB',
        record_count: 89000,
        quality_score: 97,
        privacy_flags: {
          gdpr_relevant: true,
          contains_pii: true,
          requires_consent: false,
          cross_border_transfer: true
        },
        compliance_frameworks: ['GDPR', 'SOX', 'PCI-DSS'],
        tags: ['financial', 'restricted', 'regulated'],
        lineage_info: {
          upstream: ['payment_gateway', 'bank_apis'],
          downstream: ['reporting_system', 'audit_logs']
        },
        retention_status: 'Compliant',
        access_count: 42
      },
      {
        id: '3',
        name: 'AI Model Artifacts',
        type: 'ai_model',
        location: 's3://models-prod/artifacts/',
        sensitivity: 'internal',
        classification: 'AI/ML Models',
        owner: 'AI Team',
        team: 'Machine Learning',
        description: 'Trained machine learning models and their artifacts',
        schema_info: {
          models: ['customer_churn', 'fraud_detection', 'recommendation'],
          formats: ['ONNX', 'TensorFlow', 'PyTorch'],
          versions: ['1.0', '1.1', '2.0']
        },
        metadata: {
          framework: 'PyTorch',
          deployment_status: 'production',
          accuracy: 0.94,
          latency_ms: 120
        },
        last_accessed: new Date('2025-10-29'),
        last_modified: new Date('2025-10-27'),
        size: '850 MB',
        quality_score: 88,
        privacy_flags: {
          gdpr_relevant: true,
          contains_pii: false,
          requires_consent: false,
          cross_border_transfer: false
        },
        compliance_frameworks: ['GDPR'],
        tags: ['ai', 'models', 'production'],
        lineage_info: {
          upstream: ['training_data', 'feature_store'],
          downstream: ['api_gateway', 'inference_service']
        },
        retention_status: 'Active',
        access_count: 89
      }
    ]);

    setClassifications([
      {
        id: '1',
        name: 'Personal Data',
        description: 'Data that can identify individuals',
        rules: {
          pii_patterns: ['email', 'phone', 'ssn', 'address'],
          gdpr_relevant: true,
          requires_consent: true
        },
        examples: ['Customer emails', 'User profiles', 'Contact information'],
        auto_classification_enabled: true
      },
      {
        id: '2',
        name: 'Financial Data',
        description: 'Financial and payment information',
        rules: {
          keywords: ['payment', 'transaction', 'account', 'balance'],
          encryption_required: true,
          access_logging: true
        },
        examples: ['Credit card numbers', 'Bank statements', 'Transaction logs'],
        auto_classification_enabled: true
      },
      {
        id: '3',
        name: 'Health Data',
        description: 'Medical and health information',
        rules: {
          hipaa_relevant: true,
          special_handling: true,
          encryption_required: true
        },
        examples: ['Medical records', 'Health metrics', 'Insurance data'],
        auto_classification_enabled: false
      }
    ]);

    setScans([
      {
        id: '1',
        name: 'Production Database Scan',
        source_type: 'PostgreSQL',
        status: 'running',
        progress: 65,
        assets_found: 12,
        start_time: new Date('2025-10-29T10:00:00'),
        estimated_completion: new Date('2025-10-29T11:30:00')
      },
      {
        id: '2',
        name: 'File System Discovery',
        source_type: 'S3',
        status: 'completed',
        progress: 100,
        assets_found: 45,
        start_time: new Date('2025-10-29T09:00:00')
      }
    ]);
  }, []);

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         asset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || asset.type === filterType;
    const matchesSensitivity = filterSensitivity === 'all' || asset.sensitivity === filterSensitivity;
    
    return matchesSearch && matchesType && matchesSensitivity;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'database': return <Database className="h-5 w-5" />;
      case 'file_system': return <FileText className="h-5 w-5" />;
      case 'api': return <Globe className="h-5 w-5" />;
      case 'data_warehouse': return <Server className="h-5 w-5" />;
      case 'ai_model': return <Brain className="h-5 w-5" />;
      default: return <Database className="h-5 w-5" />;
    }
  };

  const getSensitivityColor = (sensitivity: string) => {
    switch (sensitivity) {
      case 'public': return 'text-green-600 bg-green-100';
      case 'internal': return 'text-blue-600 bg-blue-100';
      case 'confidential': return 'text-yellow-600 bg-yellow-100';
      case 'restricted': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const AssetCard: React.FC<{ asset: DataAsset }> = ({ asset }) => (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => {
      setSelectedAsset(asset);
      setShowAssetDialog(true);
    }}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getTypeIcon(asset.type)}
            <CardTitle className="text-base">{asset.name}</CardTitle>
          </div>
          <Badge className={getSensitivityColor(asset.sensitivity)}>
            {asset.sensitivity}
          </Badge>
        </div>
        <CardDescription className="text-sm">
          {asset.classification}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center text-sm text-muted-foreground">
            <Map className="h-4 w-4 mr-2" />
            <span className="truncate">{asset.location}</span>
          </div>

          <div className="flex items-center text-sm">
            <User className="h-4 w-4 mr-2 text-muted-foreground" />
            <span>{asset.owner}</span>
            {asset.team && <span className="text-muted-foreground ml-1">• {asset.team}</span>}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Quality Score:</span>
              <span className={`font-medium ${getQualityColor(asset.quality_score)}`}>
                {asset.quality_score}%
              </span>
            </div>
            <Progress value={asset.quality_score} className="h-1" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last Accessed:</span>
            <span>{asset.last_accessed.toLocaleDateString()}</span>
          </div>

          <div className="flex flex-wrap gap-1 mt-2">
            {asset.tags.slice(0, 3).map(tag => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {asset.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{asset.tags.length - 3} more
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
              <span>{asset.record_count?.toLocaleString()} records</span>
              <span>{asset.size}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs">{asset.access_count}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const ScanCard: React.FC<{ scan: DiscoveryScan }> = ({ scan }) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{scan.name}</CardTitle>
          <Badge variant={scan.status === 'completed' ? 'default' : scan.status === 'running' ? 'secondary' : 'destructive'}>
            {scan.status}
          </Badge>
        </div>
        <CardDescription>
          {scan.source_type} • {scan.assets_found} assets found
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>Progress:</span>
              <span>{scan.progress}%</span>
            </div>
            <Progress value={scan.progress} className="h-2" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Started:</span>
            <span>{scan.start_time.toLocaleTimeString()}</span>
          </div>

          {scan.estimated_completion && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">ETA:</span>
              <span>{scan.estimated_completion.toLocaleTimeString()}</span>
            </div>
          )}

          {scan.status === 'running' && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Scanning in progress...</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Discovery & Catalog</h1>
          <p className="text-muted-foreground mt-1">
            Discover, catalog, and classify data assets across your organization
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setRefreshing(true)} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Catalog
          </Button>
          <Button onClick={() => setShowScanDialog(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Start Discovery Scan
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search data assets, tags, or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="database">Database</SelectItem>
            <SelectItem value="file_system">File System</SelectItem>
            <SelectItem value="api">API</SelectItem>
            <SelectItem value="data_warehouse">Data Warehouse</SelectItem>
            <SelectItem value="ai_model">AI Model</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterSensitivity} onValueChange={setFilterSensitivity}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sensitivity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            <SelectItem value="public">Public</SelectItem>
            <SelectItem value="internal">Internal</SelectItem>
            <SelectItem value="confidential">Confidential</SelectItem>
            <SelectItem value="restricted">Restricted</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="assets" className="space-y-6">
        <TabsList>
          <TabsTrigger value="assets">Data Assets ({filteredAssets.length})</TabsTrigger>
          <TabsTrigger value="classifications">Classifications ({classifications.length})</TabsTrigger>
          <TabsTrigger value="scans">Discovery Scans ({scans.length})</TabsTrigger>
          <TabsTrigger value="lineage">Data Lineage</TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{assets.length}</div>
                <p className="text-xs text-muted-foreground">
                  +3 from last scan
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sensitive Data</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {assets.filter(a => a.sensitivity === 'confidential' || a.sensitivity === 'restricted').length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round((assets.filter(a => a.sensitivity === 'confidential' || a.sensitivity === 'restricted').length / assets.length) * 100)}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Quality Score</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(assets.reduce((sum, a) => sum + a.quality_score, 0) / assets.length)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Across all assets
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round((assets.filter(a => a.retention_status === 'Compliant').length / assets.length) * 100)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Retention compliant
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Asset Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))}
          </div>

          {filteredAssets.length === 0 && (
            <div className="text-center py-12">
              <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No data assets found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterType !== 'all' || filterSensitivity !== 'all'
                  ? 'Try adjusting your search criteria'
                  : 'Start a discovery scan to find data assets'
                }
              </p>
              {!searchQuery && filterType === 'all' && filterSensitivity === 'all' && (
                <Button onClick={() => setShowScanDialog(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Start Discovery Scan
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="classifications" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Data Classification Rules</h2>
            <Button>
              <Tag className="h-4 w-4 mr-2" />
              Create Classification
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {classifications.map((classification) => (
              <Card key={classification.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{classification.name}</CardTitle>
                    <Badge variant={classification.auto_classification_enabled ? 'default' : 'secondary'}>
                      {classification.auto_classification_enabled ? 'Auto' : 'Manual'}
                    </Badge>
                  </div>
                  <CardDescription>{classification.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Classification Rules</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {Object.entries(classification.rules).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span>{key.replace('_', ' ')}:</span>
                            <span className="font-mono">{typeof value === 'boolean' ? (value ? 'Yes' : 'No') : JSON.stringify(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Examples</h4>
                      <div className="flex flex-wrap gap-1">
                        {classification.examples.map((example, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {example}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit Rules
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Test Classification
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scans" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Discovery Scans</h2>
            <Button onClick={() => setShowScanDialog(true)}>
              <Upload className="h-4 w-4 mr-2" />
              New Scan
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {scans.map((scan) => (
              <ScanCard key={scan.id} scan={scan} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="lineage" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Data Lineage</h2>
            <div className="flex items-center space-x-2">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Lineage
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Data Flow Visualization</CardTitle>
              <CardDescription>
                Track data dependencies and transformations across your data assets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Layers className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Lineage Visualization</h3>
                <p className="text-muted-foreground mb-4">
                  Interactive data lineage visualization will be displayed here
                </p>
                <Button variant="outline">
                  Launch Lineage Viewer
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {assets.map((asset) => (
              <Card key={asset.id}>
                <CardHeader>
                  <CardTitle className="text-base">{asset.name}</CardTitle>
                  <CardDescription>{asset.location}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Upstream Dependencies</h4>
                      <div className="space-y-1">
                        {asset.lineage_info.upstream.map((dep, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-1">
                            {dep}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium mb-2">Downstream Dependencies</h4>
                      <div className="space-y-1">
                        {asset.lineage_info.downstream.map((dep, index) => (
                          <Badge key={index} variant="secondary" className="text-xs mr-1">
                            {dep}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Asset Detail Dialog */}
      <Dialog open={showAssetDialog} onOpenChange={setShowAssetDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              {selectedAsset && getTypeIcon(selectedAsset.type)}
              <span>{selectedAsset?.name}</span>
            </DialogTitle>
            <DialogDescription>
              Detailed information about this data asset
            </DialogDescription>
          </DialogHeader>
          
          {selectedAsset && (
            <div className="space-y-6">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="schema">Schema</TabsTrigger>
                  <TabsTrigger value="lineage">Lineage</TabsTrigger>
                  <TabsTrigger value="compliance">Compliance</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(selectedAsset.type)}
                        <span className="capitalize">{selectedAsset.type.replace('_', ' ')}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Sensitivity Level</Label>
                      <Badge className={getSensitivityColor(selectedAsset.sensitivity)}>
                        {selectedAsset.sensitivity}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <Label>Owner</Label>
                      <span>{selectedAsset.owner}</span>
                    </div>

                    <div className="space-y-2">
                      <Label>Team</Label>
                      <span>{selectedAsset.team || 'N/A'}</span>
                    </div>

                    <div className="space-y-2">
                      <Label>Size</Label>
                      <span>{selectedAsset.size}</span>
                    </div>

                    <div className="space-y-2">
                      <Label>Record Count</Label>
                      <span>{selectedAsset.record_count?.toLocaleString()}</span>
                    </div>

                    <div className="space-y-2">
                      <Label>Quality Score</Label>
                      <div className="flex items-center space-x-2">
                        <Progress value={selectedAsset.quality_score} className="h-2 w-24" />
                        <span className={`font-medium ${getQualityColor(selectedAsset.quality_score)}`}>
                          {selectedAsset.quality_score}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Retention Status</Label>
                      <Badge variant="outline">{selectedAsset.retention_status}</Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <p className="text-sm text-muted-foreground">{selectedAsset.description}</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Location</Label>
                    <p className="text-sm font-mono bg-muted p-2 rounded">{selectedAsset.location}</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Tags</Label>
                    <div className="flex flex-wrap gap-1">
                      {selectedAsset.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Privacy Flags</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(selectedAsset.privacy_flags).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${value ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                          <span className="text-sm">{key.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="schema" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Schema Information</h3>
                      <p className="text-sm text-muted-foreground">Technical details about the data structure</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-base">Tables/Models</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {Object.entries(selectedAsset.schema_info).filter(([key]) => 
                            ['tables', 'models'].includes(key)
                          ).map(([key, values]) => (
                            <div key={key}>
                              <span className="text-sm font-medium capitalize">{key}:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {(values as string[]).map((value: string) => (
                                  <Badge key={value} variant="secondary" className="text-xs">
                                    {value}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-base">Columns/Features</Label>
                        <div className="mt-1">
                          <span className="text-sm font-medium">Columns: </span>
                          {selectedAsset.schema_info.columns?.map((col: string) => (
                            <Badge key={col} variant="outline" className="text-xs mr-1">
                              {col}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-base">Data Types</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedAsset.schema_info.data_types?.map((type: string) => (
                            <Badge key={type} variant="secondary" className="text-xs">
                              {type}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lineage" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Data Lineage</h3>
                      <p className="text-sm text-muted-foreground">Track data dependencies and transformations</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium mb-2">Upstream Dependencies</h4>
                        <div className="space-y-2">
                          {selectedAsset.lineage_info.upstream.map((dep, index) => (
                            <div key={index} className="flex items-center space-x-2 p-2 border rounded">
                              <Database className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{dep}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium mb-2">Downstream Dependencies</h4>
                        <div className="space-y-2">
                          {selectedAsset.lineage_info.downstream.map((dep, index) => (
                            <div key={index} className="flex items-center space-x-2 p-2 border rounded">
                              <Database className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{dep}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="compliance" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-medium">Compliance & Governance</h3>
                      <p className="text-sm text-muted-foreground">Regulatory compliance and governance status</p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-base">Applicable Frameworks</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedAsset.compliance_frameworks.map((framework) => (
                            <Badge key={framework} className="bg-blue-100 text-blue-800">
                              {framework}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-base">Privacy Controls</Label>
                        <div className="mt-2 space-y-2">
                          {Object.entries(selectedAsset.privacy_flags).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between p-2 border rounded">
                              <span className="text-sm capitalize">{key.replace('_', ' ')}</span>
                              <Badge variant={value ? 'default' : 'secondary'}>
                                {value ? 'Yes' : 'No'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-base">Access History</Label>
                        <div className="mt-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Total Access Count</span>
                            <span className="font-medium">{selectedAsset.access_count}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Last Accessed</span>
                            <span className="font-medium">{selectedAsset.last_accessed.toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Last Modified</span>
                            <span className="font-medium">{selectedAsset.last_modified.toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end space-x-2 pt-4">
                <Button variant="outline" onClick={() => setShowAssetDialog(false)}>
                  Close
                </Button>
                <Button variant="outline">
                  <Eye className="h-4 w-4 mr-2" />
                  View Data
                </Button>
                <Button variant="outline">
                  <Tag className="h-4 w-4 mr-2" />
                  Update Classification
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Discovery Scan Dialog */}
      <Dialog open={showScanDialog} onOpenChange={setShowScanDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start New Discovery Scan</DialogTitle>
            <DialogDescription>
              Scan data sources to discover and catalog new data assets
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="scan-name">Scan Name</Label>
              <Input
                id="scan-name"
                placeholder="Enter scan name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="source-type">Data Source Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select data source type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="postgresql">PostgreSQL</SelectItem>
                  <SelectItem value="mysql">MySQL</SelectItem>
                  <SelectItem value="mongodb">MongoDB</SelectItem>
                  <SelectItem value="s3">Amazon S3</SelectItem>
                  <SelectItem value="filesystem">File System</SelectItem>
                  <SelectItem value="api">REST API</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="connection">Connection Details</Label>
              <Textarea
                id="connection"
                placeholder="Enter connection string or configuration..."
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input type="checkbox" id="auto-classify" className="rounded" defaultChecked />
              <Label htmlFor="auto-classify">Enable automatic classification</Label>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowScanDialog(false)}>
                Cancel
              </Button>
              <Button>
                <Upload className="h-4 w-4 mr-2" />
                Start Scan
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DataDiscovery;