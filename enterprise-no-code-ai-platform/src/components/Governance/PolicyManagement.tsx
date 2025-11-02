import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Copy,
  Save
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Switch } from '../ui/switch';
import { Progress } from '../ui/progress';

interface Policy {
  id: string;
  name: string;
  category: 'data_retention' | 'access_control' | 'privacy' | 'compliance' | 'security';
  description: string;
  framework?: string;
  status: 'active' | 'inactive' | 'draft';
  priority: number;
  enforcement_level: 'advisory' | 'warning' | 'block';
  violations_count: number;
  compliance_score: number;
  last_updated: Date;
  effective_date: Date;
  created_by: string;
}

interface PolicyTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  framework: string;
  variables: Record<string, any>;
  is_active: boolean;
}

const PolicyManagement: React.FC = () => {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [templates, setTemplates] = useState<PolicyTemplate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);

  // Mock data
  useEffect(() => {
    setPolicies([
      {
        id: '1',
        name: 'GDPR Data Processing Policy',
        category: 'privacy',
        description: 'Ensures GDPR compliance for all personal data processing activities',
        framework: 'GDPR',
        status: 'active',
        priority: 1,
        enforcement_level: 'block',
        violations_count: 2,
        compliance_score: 92,
        last_updated: new Date('2025-10-15'),
        effective_date: new Date('2025-01-01'),
        created_by: 'Data Protection Officer'
      },
      {
        id: '2',
        name: 'Data Retention Policy',
        category: 'data_retention',
        description: 'Defines retention periods for different data categories',
        framework: 'General',
        status: 'active',
        priority: 2,
        enforcement_level: 'warning',
        violations_count: 5,
        compliance_score: 78,
        last_updated: new Date('2025-10-20'),
        effective_date: new Date('2025-02-01'),
        created_by: 'Data Governance Team'
      },
      {
        id: '3',
        name: 'Access Control Policy',
        category: 'access_control',
        description: 'Manages user access to sensitive data and systems',
        framework: 'SOC2',
        status: 'active',
        priority: 1,
        enforcement_level: 'block',
        violations_count: 1,
        compliance_score: 95,
        last_updated: new Date('2025-10-18'),
        effective_date: new Date('2025-01-15'),
        created_by: 'Security Team'
      }
    ]);

    setTemplates([
      {
        id: '1',
        name: 'GDPR Data Processing Template',
        category: 'privacy',
        description: 'Template for GDPR-compliant data processing policies',
        framework: 'GDPR',
        variables: {
          lawful_bases: ['consent', 'contract', 'legal_obligation'],
          breach_reporting_hours: 72,
          data_retention_periods: {
            customer_data: 2555,
            employee_data: 2555,
            financial_data: 1825
          }
        },
        is_active: true
      },
      {
        id: '2',
        name: 'Data Retention Template',
        category: 'data_retention',
        description: 'Template for automated data retention policies',
        framework: 'General',
        variables: {
          retention_periods: {
            public: 365,
            internal: 1095,
            confidential: 2555,
            restricted: 3650
          },
          archival_delay_days: 30,
          deletion_notice_days: 7
        },
        is_active: true
      }
    ]);
  }, []);

  const filteredPolicies = policies.filter(policy => {
    const matchesSearch = policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         policy.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || policy.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || policy.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'draft': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'privacy': return 'bg-purple-100 text-purple-800';
      case 'data_retention': return 'bg-blue-100 text-blue-800';
      case 'access_control': return 'bg-green-100 text-green-800';
      case 'compliance': return 'bg-orange-100 text-orange-800';
      case 'security': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEnforcementColor = (level: string) => {
    switch (level) {
      case 'block': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'advisory': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const PolicyCard: React.FC<{ policy: Policy }> = ({ policy }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{policy.name}</CardTitle>
          <div className="flex items-center space-x-2">
            <Badge className={getCategoryColor(policy.category)}>
              {policy.category.replace('_', ' ')}
            </Badge>
            <Badge variant="outline" className={`${getStatusColor(policy.status)} text-white`}>
              {policy.status}
            </Badge>
          </div>
        </div>
        <CardDescription>{policy.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Framework:</span>
            <span className="font-medium">{policy.framework || 'General'}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Enforcement:</span>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${getEnforcementColor(policy.enforcement_level)}`}></div>
              <span className="font-medium">{policy.enforcement_level}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Compliance Score:</span>
              <span className="font-medium">{policy.compliance_score}%</span>
            </div>
            <Progress value={policy.compliance_score} className="h-2" />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Violations:</span>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span className="font-medium text-orange-600">{policy.violations_count}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last Updated:</span>
            <span className="font-medium">{policy.last_updated.toLocaleDateString()}</span>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
            <Button variant="outline" size="sm" className="flex-1">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline" size="sm">
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const TemplateCard: React.FC<{ template: PolicyTemplate }> = ({ template }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{template.name}</CardTitle>
          <Badge variant="outline">{template.framework}</Badge>
        </div>
        <CardDescription className="text-sm">{template.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Category:</span>
            <Badge className={getCategoryColor(template.category)} variant="secondary">
              {template.category.replace('_', ' ')}
            </Badge>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Status:</span>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${template.is_active ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="font-medium">{template.is_active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button variant="outline" size="sm" className="flex-1">
              Use Template
            </Button>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const CreatePolicyDialog: React.FC = () => {
    const [formData, setFormData] = useState({
      name: '',
      category: '',
      description: '',
      framework: '',
      enforcement_level: 'advisory',
      priority: 1,
      rules: '',
      scope: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // Handle policy creation
      console.log('Creating policy:', formData);
      setShowCreateDialog(false);
    };

    return (
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Policy</DialogTitle>
            <DialogDescription>
              Create a new governance policy from scratch or use a template.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Policy Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter policy name"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="privacy">Privacy</SelectItem>
                    <SelectItem value="data_retention">Data Retention</SelectItem>
                    <SelectItem value="access_control">Access Control</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Describe the policy purpose and scope"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="framework">Framework</Label>
                <Select value={formData.framework} onValueChange={(value) => setFormData({...formData, framework: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select framework" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GDPR">GDPR</SelectItem>
                    <SelectItem value="CCPA">CCPA</SelectItem>
                    <SelectItem value="HIPAA">HIPAA</SelectItem>
                    <SelectItem value="SOC2">SOC2</SelectItem>
                    <SelectItem value="ISO27001">ISO 27001</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="enforcement">Enforcement Level</Label>
                <Select value={formData.enforcement_level} onValueChange={(value) => setFormData({...formData, enforcement_level: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="advisory">Advisory</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="block">Block</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority.toString()} onValueChange={(value) => setFormData({...formData, priority: parseInt(value)})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 - Highest</SelectItem>
                    <SelectItem value="2">2 - High</SelectItem>
                    <SelectItem value="3">3 - Medium</SelectItem>
                    <SelectItem value="4">4 - Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rules">Policy Rules (JSON)</Label>
              <Textarea
                id="rules"
                value={formData.rules}
                onChange={(e) => setFormData({...formData, rules: e.target.value})}
                placeholder='{"data_sensitivity_restrictions": {...}}'
                rows={4}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">
                <Save className="h-4 w-4 mr-2" />
                Create Policy
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Policy Management</h1>
          <p className="text-muted-foreground mt-1">
            Create, manage, and monitor governance policies
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setShowTemplateDialog(true)}>
            <FileText className="h-4 w-4 mr-2" />
            Manage Templates
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Policy
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search policies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="privacy">Privacy</SelectItem>
            <SelectItem value="data_retention">Data Retention</SelectItem>
            <SelectItem value="access_control">Access Control</SelectItem>
            <SelectItem value="compliance">Compliance</SelectItem>
            <SelectItem value="security">Security</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="policies" className="space-y-6">
        <TabsList>
          <TabsTrigger value="policies">Policies ({filteredPolicies.length})</TabsTrigger>
          <TabsTrigger value="templates">Templates ({templates.length})</TabsTrigger>
          <TabsTrigger value="violations">Violations</TabsTrigger>
        </TabsList>

        <TabsContent value="policies" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPolicies.map((policy) => (
              <PolicyCard key={policy.id} policy={policy} />
            ))}
          </div>

          {filteredPolicies.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No policies found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterCategory !== 'all' || filterStatus !== 'all'
                  ? 'Try adjusting your search criteria'
                  : 'Create your first governance policy'
                }
              </p>
              {!searchQuery && filterCategory === 'all' && filterStatus === 'all' && (
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Policy
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Policy Templates</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="violations" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Policy Violations</h2>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-orange-600">
                {policies.reduce((sum, p) => sum + p.violations_count, 0)} total violations
              </Badge>
            </div>
          </div>

          <div className="space-y-4">
            {policies.filter(p => p.violations_count > 0).map((policy) => (
              <Card key={policy.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{policy.name}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge variant="destructive">
                        {policy.violations_count} violations
                      </Badge>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Compliance Score:</span>
                      <span className="font-medium">{policy.compliance_score}%</span>
                    </div>
                    <Progress value={policy.compliance_score} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Policy Dialog */}
      <CreatePolicyDialog />

      {/* Template Management Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Manage Policy Templates</DialogTitle>
            <DialogDescription>
              Create and manage reusable policy templates
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {templates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <CardDescription className="text-sm mt-1">
                        {template.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{template.framework}</Badge>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Variables: {Object.keys(template.variables).length} configurable
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PolicyManagement;