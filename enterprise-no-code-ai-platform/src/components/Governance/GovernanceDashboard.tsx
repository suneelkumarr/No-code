import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Eye, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Users,
  Database,
  BarChart3,
  Settings,
  Search,
  Filter,
  Download,
  Plus,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';

interface GovernanceDashboardProps {
  className?: string;
}

interface ComplianceMetric {
  framework: string;
  score: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  lastAssessment: Date;
  criticalIssues: number;
}

interface PolicyViolation {
  id: string;
  policy: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detectedAt: Date;
  status: 'open' | 'investigating' | 'resolved';
  resource: string;
}

interface AccessRequest {
  id: string;
  requester: string;
  resource: string;
  permissions: string[];
  urgency: 'low' | 'normal' | 'high';
  status: 'pending' | 'approved' | 'denied';
  requestedAt: Date;
}

interface DataAsset {
  id: string;
  name: string;
  type: string;
  sensitivity: 'public' | 'internal' | 'confidential' | 'restricted';
  classification: string;
  owner: string;
  lastAccessed: Date;
  retentionStatus: string;
}

const GovernanceDashboard: React.FC<GovernanceDashboardProps> = ({ className }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFramework, setFilterFramework] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  
  // Mock data - in real implementation, this would come from API
  const [complianceMetrics] = useState<ComplianceMetric[]>([
    { framework: 'GDPR', score: 92, status: 'compliant', lastAssessment: new Date('2025-10-15'), criticalIssues: 2 },
    { framework: 'CCPA', score: 87, status: 'partial', lastAssessment: new Date('2025-10-20'), criticalIssues: 1 },
    { framework: 'HIPAA', score: 95, status: 'compliant', lastAssessment: new Date('2025-10-18'), criticalIssues: 0 },
    { framework: 'SOC2', score: 78, status: 'partial', lastAssessment: new Date('2025-10-22'), criticalIssues: 3 }
  ]);

  const [policyViolations] = useState<PolicyViolation[]>([
    {
      id: '1',
      policy: 'Data Retention Policy',
      severity: 'high',
      description: 'Customer data retained beyond policy limit',
      detectedAt: new Date('2025-10-25'),
      status: 'open',
      resource: 'Customer Database'
    },
    {
      id: '2',
      policy: 'Access Control Policy',
      severity: 'medium',
      description: 'Unauthorized access attempt detected',
      detectedAt: new Date('2025-10-24'),
      status: 'investigating',
      resource: 'Financial Records'
    }
  ]);

  const [accessRequests] = useState<AccessRequest[]>([
    {
      id: '1',
      requester: 'John Doe',
      resource: 'Customer Database',
      permissions: ['read', 'export'],
      urgency: 'high',
      status: 'pending',
      requestedAt: new Date('2025-10-28')
    },
    {
      id: '2',
      requester: 'Jane Smith',
      resource: 'Financial Records',
      permissions: ['read'],
      urgency: 'normal',
      status: 'pending',
      requestedAt: new Date('2025-10-27')
    }
  ]);

  const [dataAssets] = useState<DataAsset[]>([
    {
      id: '1',
      name: 'Customer Database',
      type: 'database',
      sensitivity: 'confidential',
      classification: 'Personal Data',
      owner: 'Data Team',
      lastAccessed: new Date('2025-10-29'),
      retentionStatus: 'Active'
    },
    {
      id: '2',
      name: 'Financial Records',
      type: 'database',
      sensitivity: 'restricted',
      classification: 'Financial Data',
      owner: 'Finance Team',
      lastAccessed: new Date('2025-10-28'),
      retentionStatus: 'Compliant'
    }
  ]);

  const refreshData = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-500';
      case 'partial': return 'bg-yellow-500';
      case 'non-compliant': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-blue-500';
      case 'medium': return 'bg-yellow-500';
      case 'high': return 'bg-orange-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'low': return 'bg-blue-100 text-blue-800';
      case 'normal': return 'bg-gray-100 text-gray-800';
      case 'high': return 'bg-red-100 text-red-800';
      case 'emergency': return 'bg-red-200 text-red-900';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const ComplianceCard: React.FC<{ metric: ComplianceMetric }> = ({ metric }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{metric.framework}</CardTitle>
        <Shield className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{metric.score}%</div>
        <div className="flex items-center space-x-2 mt-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor(metric.status)}`}></div>
          <span className="text-xs text-muted-foreground">
            {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
          </span>
        </div>
        <div className="mt-2 space-y-1">
          <div className="text-xs text-muted-foreground">
            Last assessment: {metric.lastAssessment.toLocaleDateString()}
          </div>
          <div className="text-xs text-muted-foreground">
            Critical issues: {metric.criticalIssues}
          </div>
        </div>
        <Progress value={metric.score} className="mt-2" />
      </CardContent>
    </Card>
  );

  const ViolationCard: React.FC<{ violation: PolicyViolation }> = ({ violation }) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{violation.policy}</CardTitle>
          <Badge className={getSeverityColor(violation.severity)}>
            {violation.severity}
          </Badge>
        </div>
        <CardDescription className="text-sm">
          {violation.resource}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-3">{violation.description}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{violation.detectedAt.toLocaleDateString()}</span>
          <Badge variant="outline">{violation.status}</Badge>
        </div>
      </CardContent>
    </Card>
  );

  const AccessRequestCard: React.FC<{ request: AccessRequest }> = ({ request }) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{request.requester}</CardTitle>
          <Badge className={getUrgencyColor(request.urgency)}>
            {request.urgency}
          </Badge>
        </div>
        <CardDescription className="text-sm">
          {request.resource}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {request.permissions.map(permission => (
              <Badge key={permission} variant="secondary" className="text-xs">
                {permission}
              </Badge>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{request.requestedAt.toLocaleDateString()}</span>
            <Badge variant="outline">{request.status}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const DataAssetCard: React.FC<{ asset: DataAsset }> = ({ asset }) => {
    const getSensitivityColor = (sensitivity: string) => {
      switch (sensitivity) {
        case 'public': return 'text-green-600 bg-green-100';
        case 'internal': return 'text-blue-600 bg-blue-100';
        case 'confidential': return 'text-yellow-600 bg-yellow-100';
        case 'restricted': return 'text-red-600 bg-red-100';
        default: return 'text-gray-600 bg-gray-100';
      }
    };

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">{asset.name}</CardTitle>
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4 text-muted-foreground" />
              <Badge className={getSensitivityColor(asset.sensitivity)}>
                {asset.sensitivity}
              </Badge>
            </div>
          </div>
          <CardDescription className="text-sm">
            {asset.classification}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Owner:</span>
              <span>{asset.owner}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last accessed:</span>
              <span>{asset.lastAccessed.toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Retention:</span>
              <Badge variant="outline">{asset.retentionStatus}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Governance Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Monitor compliance, manage policies, and oversee data governance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            onClick={refreshData}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Policy
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search data assets, policies, or violations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterFramework} onValueChange={setFilterFramework}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by framework" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Frameworks</SelectItem>
            <SelectItem value="gdpr">GDPR</SelectItem>
            <SelectItem value="ccpa">CCPA</SelectItem>
            <SelectItem value="hipaa">HIPAA</SelectItem>
            <SelectItem value="soc2">SOC2</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="access">Access Control</TabsTrigger>
          <TabsTrigger value="assets">Data Assets</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Data Assets</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dataAssets.length}</div>
                <p className="text-xs text-muted-foreground">
                  +2 from last month
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">
                  3 pending approval
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{accessRequests.filter(r => r.status === 'pending').length}</div>
                <p className="text-xs text-muted-foreground">
                  {accessRequests.filter(r => r.urgency === 'high').length} urgent
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Policy Violations</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{policyViolations.filter(v => v.status === 'open').length}</div>
                <p className="text-xs text-muted-foreground">
                  {policyViolations.filter(v => v.severity === 'high' || v.severity === 'critical').length} critical
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Compliance Overview */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Compliance Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {complianceMetrics.map((metric) => (
                <ComplianceCard key={metric.framework} metric={metric} />
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 className="text-xl font-semibold mb-4">Recent Policy Violations</h2>
              <div className="space-y-4">
                {policyViolations.slice(0, 3).map((violation) => (
                  <ViolationCard key={violation.id} violation={violation} />
                ))}
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-4">Pending Access Requests</h2>
              <div className="space-y-4">
                {accessRequests.slice(0, 3).map((request) => (
                  <AccessRequestCard key={request.id} request={request} />
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Compliance Reports</h2>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {complianceMetrics.map((metric) => (
              <Card key={metric.framework}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{metric.framework} Compliance</CardTitle>
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(metric.status)}`}></div>
                      <span className="text-sm font-medium">
                        {metric.score}%
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Progress value={metric.score} className="mb-4" />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant="outline">{metric.status}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Critical Issues:</span>
                      <span>{metric.criticalIssues}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Assessment:</span>
                      <span>{metric.lastAssessment.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-4">
                    <Button variant="outline" size="sm" className="flex-1">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Download Report
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="policies" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Governance Policies</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Policy
            </Button>
          </div>
          
          <div className="space-y-4">
            {['Data Retention Policy', 'Access Control Policy', 'Privacy Policy', 'Security Policy'].map((policy, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{policy}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">Active</Badge>
                      <Button variant="ghost" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription>
                    {policy} - Last updated: October 15, 2025
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Violations: </span>
                        <span className="font-medium">{Math.floor(Math.random() * 5)}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Compliance: </span>
                        <span className="font-medium">{85 + Math.floor(Math.random() * 15)}%</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">Edit</Button>
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="access" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Access Control</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Request
            </Button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Pending Access Requests</CardTitle>
                <CardDescription>
                  Review and approve access requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {accessRequests.map((request) => (
                    <div key={request.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{request.requester}</span>
                        <Badge className={getUrgencyColor(request.urgency)}>
                          {request.urgency}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{request.resource}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {request.permissions.map(permission => (
                          <Badge key={permission} variant="secondary" className="text-xs">
                            {permission}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">Approve</Button>
                        <Button size="sm" variant="outline">Deny</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Role-Based Access Control</CardTitle>
                <CardDescription>
                  Manage user roles and permissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {['Admin', 'Developer', 'Analyst', 'Viewer'].map((role, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <span className="font-medium">{role}</span>
                        <p className="text-sm text-muted-foreground">
                          {Math.floor(Math.random() * 10) + 1} users
                        </p>
                      </div>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="assets" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Data Assets</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Register Asset
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataAssets.map((asset) => (
              <DataAssetCard key={asset.id} asset={asset} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Audit Logs</h2>
            <div className="flex items-center space-x-2">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Recent Audit Events</CardTitle>
              <CardDescription>
                Monitor all governance-related activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: 'Data Access', user: 'John Doe', resource: 'Customer DB', time: '2 hours ago', outcome: 'success' },
                  { action: 'Policy Updated', user: 'Admin', resource: 'Access Policy', time: '4 hours ago', outcome: 'success' },
                  { action: 'Access Denied', user: 'Unknown', resource: 'Financial Records', time: '6 hours ago', outcome: 'denied' },
                  { action: 'Data Export', user: 'Jane Smith', resource: 'Analytics Data', time: '1 day ago', outcome: 'success' },
                ].map((event, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-2 h-2 rounded-full ${
                        event.outcome === 'success' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <span className="font-medium">{event.action}</span>
                        <p className="text-sm text-muted-foreground">
                          {event.user} accessed {event.resource}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-muted-foreground">{event.time}</span>
                      <div className="text-xs">
                        <Badge variant="outline" className={
                          event.outcome === 'success' ? 'text-green-600' : 'text-red-600'
                        }>
                          {event.outcome}
                        </Badge>
                      </div>
                    </div>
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

export default GovernanceDashboard;