import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { 
  GitMerge,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  Code,
  Filter,
  Calculator,
  Map,
  Type,
  Hash,
  Calendar,
  Eye,
  Play,
  CheckCircle,
  AlertTriangle,
  Settings,
  Zap
} from 'lucide-react';

interface DataTransformation {
  id: string;
  sync_config_id: string;
  config_name: string;
  source_field: string;
  target_field: string;
  transformation_type: 'map' | 'convert' | 'calculate' | 'format' | 'validate' | 'custom';
  transformation_rule: {
    [key: string]: any;
  };
  is_active: boolean;
  execution_order: number;
  test_data?: any;
  test_result?: any;
  last_tested?: string;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

interface TransformationTemplate {
  id: string;
  name: string;
  description: string;
  type: string;
  template: any;
  category: 'data_cleaning' | 'formatting' | 'calculation' | 'validation' | 'enrichment';
  tags: string[];
}

export const DataTransformations: React.FC = () => {
  const [transformations, setTransformations] = useState<DataTransformation[]>([]);
  const [templates, setTemplates] = useState<TransformationTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransformation, setEditingTransformation] = useState<DataTransformation | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TransformationTemplate | null>(null);
  const [testData, setTestData] = useState<string>('');
  const [testResult, setTestResult] = useState<any>(null);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [formData, setFormData] = useState({
    sync_config_id: '',
    source_field: '',
    target_field: '',
    transformation_type: 'convert',
    transformation_rule: {} as any,
    is_active: true,
    execution_order: 1
  });

  useEffect(() => {
    fetchTransformations();
    fetchTemplates();
  }, []);

  const fetchTransformations = async () => {
    setIsLoading(true);
    try {
      // Mock data for demonstration
      setTransformations([
        {
          id: '1',
          sync_config_id: '1',
          config_name: 'User Database Sync',
          source_field: 'email',
          target_field: 'email_address',
          transformation_type: 'convert',
          transformation_rule: {
            format: 'lowercase',
            validate: true,
            pattern: '^[^@]+@[^@]+\\.[^@]+$'
          },
          is_active: true,
          execution_order: 1,
          test_data: 'John.Doe@Example.Com',
          test_result: 'john.doe@example.com',
          last_tested: '2025-11-01T18:30:00Z',
          usage_count: 15420,
          created_at: '2025-10-15T10:00:00Z',
          updated_at: '2025-10-15T10:00:00Z'
        },
        {
          id: '2',
          sync_config_id: '2',
          config_name: 'Product Catalog Sync',
          source_field: 'category',
          target_field: 'product_category',
          transformation_type: 'map',
          transformation_rule: {
            mapping: {
              'electronics': 'Electronic',
              'books': 'Book',
              'clothing': 'Apparel',
              'home': 'Home & Garden'
            },
            default: 'Other'
          },
          is_active: true,
          execution_order: 1,
          usage_count: 8730,
          created_at: '2025-10-20T14:30:00Z',
          updated_at: '2025-10-20T14:30:00Z'
        },
        {
          id: '3',
          sync_config_id: '1',
          config_name: 'User Database Sync',
          source_field: 'age',
          target_field: 'age_group',
          transformation_type: 'calculate',
          transformation_rule: {
            formula: 'age < 18 ? "Minor" : age < 65 ? "Adult" : "Senior"',
            default: "Unknown"
          },
          is_active: true,
          execution_order: 2,
          test_data: 25,
          test_result: 'Adult',
          last_tested: '2025-11-01T18:25:00Z',
          usage_count: 15420,
          created_at: '2025-10-15T10:15:00Z',
          updated_at: '2025-10-15T10:15:00Z'
        },
        {
          id: '4',
          sync_config_id: '3',
          config_name: 'Analytics Data Pipeline',
          source_field: 'timestamp',
          target_field: 'event_date',
          transformation_type: 'format',
          transformation_rule: {
            input_format: 'ISO',
            output_format: 'YYYY-MM-DD',
            timezone: 'UTC'
          },
          is_active: false,
          execution_order: 1,
          test_data: '2025-11-01T18:30:15.123Z',
          test_result: '2025-11-01',
          last_tested: '2025-10-30T12:00:00Z',
          usage_count: 0,
          created_at: '2025-10-30T11:00:00Z',
          updated_at: '2025-10-30T11:00:00Z'
        },
        {
          id: '5',
          sync_config_id: '2',
          config_name: 'Product Catalog Sync',
          source_field: 'price',
          target_field: 'price_usd',
          transformation_type: 'calculate',
          transformation_rule: {
            formula: 'price * exchange_rate',
            variables: {
              exchange_rate: 1.0
            },
            precision: 2
          },
          is_active: true,
          execution_order: 3,
          test_data: 99.99,
          test_result: 99.99,
          last_tested: '2025-11-01T17:45:00Z',
          usage_count: 8730,
          created_at: '2025-10-20T14:45:00Z',
          updated_at: '2025-10-20T14:45:00Z'
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch transformations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      // Mock template data
      setTemplates([
        {
          id: '1',
          name: 'Email Normalization',
          description: 'Convert email addresses to lowercase and validate format',
          type: 'convert',
          template: {
            format: 'lowercase',
            validate: true,
            pattern: '^[^@]+@[^@]+\\.[^@]+$'
          },
          category: 'data_cleaning',
          tags: ['email', 'validation', 'normalization']
        },
        {
          id: '2',
          name: 'Category Mapping',
          description: 'Map categories to standardized values',
          type: 'map',
          template: {
            mapping: {
              'old_value1': 'new_value1',
              'old_value2': 'new_value2'
            },
            default: 'Other'
          },
          category: 'formatting',
          tags: ['mapping', 'categories', 'standardization']
        },
        {
          id: '3',
          name: 'Age Group Calculation',
          description: 'Calculate age groups based on age values',
          type: 'calculate',
          template: {
            formula: 'age < 18 ? "Minor" : age < 65 ? "Adult" : "Senior"',
            default: "Unknown"
          },
          category: 'enrichment',
          tags: ['calculation', 'age', 'grouping']
        },
        {
          id: '4',
          name: 'Date Formatting',
          description: 'Convert date formats between different standards',
          type: 'format',
          template: {
            input_format: 'ISO',
            output_format: 'YYYY-MM-DD',
            timezone: 'UTC'
          },
          category: 'formatting',
          tags: ['date', 'formatting', 'timezone']
        },
        {
          id: '5',
          name: 'Phone Number Validation',
          description: 'Validate and format phone numbers',
          type: 'validate',
          template: {
            pattern: '^\\+?[1-9]\\d{1,14}$',
            format: 'E.164',
            country_code: 'US'
          },
          category: 'validation',
          tags: ['phone', 'validation', 'formatting']
        },
        {
          id: '6',
          name: 'Currency Conversion',
          description: 'Convert between different currencies',
          type: 'calculate',
          template: {
            formula: 'amount * exchange_rate',
            precision: 2,
            variables: {
              exchange_rate: 1.0
            }
          },
          category: 'enrichment',
          tags: ['currency', 'conversion', 'calculation']
        }
      ]);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTransformation) {
        await updateTransformation(editingTransformation.id, formData);
      } else {
        await createTransformation(formData);
      }
      
      setIsDialogOpen(false);
      resetForm();
      fetchTransformations();
    } catch (error) {
      console.error('Failed to save transformation:', error);
    }
  };

  const createTransformation = async (data: any) => {
    // API call to create transformation
    console.log('Creating transformation:', data);
  };

  const updateTransformation = async (id: string, data: any) => {
    // API call to update transformation
    console.log('Updating transformation:', id, data);
  };

  const deleteTransformation = async (id: string) => {
    if (confirm('Are you sure you want to delete this transformation?')) {
      try {
        // API call to delete transformation
        console.log('Deleting transformation:', id);
        setTransformations(prev => prev.filter(t => t.id !== id));
      } catch (error) {
        console.error('Failed to delete transformation:', error);
      }
    }
  };

  const testTransformation = async (transformationId: string, data: string) => {
    try {
      const transformation = transformations.find(t => t.id === transformationId);
      if (!transformation) return;

      // Simulate transformation testing
      let result;
      switch (transformation.transformation_type) {
        case 'convert':
          if (transformation.transformation_rule.format === 'lowercase') {
            result = data.toLowerCase();
          } else {
            result = data;
          }
          break;
        case 'map':
          result = transformation.transformation_rule.mapping[data] || transformation.transformation_rule.default;
          break;
        case 'calculate':
          // Simple calculation simulation
          const value = parseFloat(data);
          if (transformation.source_field === 'age') {
            result = value < 18 ? 'Minor' : value < 65 ? 'Adult' : 'Senior';
          } else {
            result = value * (transformation.transformation_rule.variables?.exchange_rate || 1);
          }
          break;
        case 'format':
          if (transformation.target_field === 'event_date') {
            const date = new Date(data);
            result = date.toISOString().split('T')[0];
          } else {
            result = data;
          }
          break;
        default:
          result = data;
      }

      // Update test result
      setTransformations(prev => prev.map(t => 
        t.id === transformationId 
          ? { 
              ...t, 
              test_data: data,
              test_result: result,
              last_tested: new Date().toISOString(),
              usage_count: t.usage_count + 1
            }
          : t
      ));

      setTestResult(result);
    } catch (error) {
      console.error('Failed to test transformation:', error);
    }
  };

  const applyTemplate = (template: TransformationTemplate) => {
    setFormData(prev => ({
      ...prev,
      transformation_type: template.type as any,
      transformation_rule: template.template
    }));
    setSelectedTemplate(template);
  };

  const resetForm = () => {
    setFormData({
      sync_config_id: '',
      source_field: '',
      target_field: '',
      transformation_type: 'convert',
      transformation_rule: {},
      is_active: true,
      execution_order: 1
    });
    setEditingTransformation(null);
    setSelectedTemplate(null);
  };

  const handleEdit = (transformation: DataTransformation) => {
    setFormData({
      sync_config_id: transformation.sync_config_id,
      source_field: transformation.source_field,
      target_field: transformation.target_field,
      transformation_type: transformation.transformation_type,
      transformation_rule: transformation.transformation_rule,
      is_active: transformation.is_active,
      execution_order: transformation.execution_order
    });
    setEditingTransformation(transformation);
    setIsDialogOpen(true);
  };

  const getTransformationIcon = (type: string) => {
    switch (type) {
      case 'map':
        return <Map className="h-4 w-4" />;
      case 'convert':
        return <Type className="h-4 w-4" />;
      case 'calculate':
        return <Calculator className="h-4 w-4" />;
      case 'format':
        return <Hash className="h-4 w-4" />;
      case 'validate':
        return <CheckCircle className="h-4 w-4" />;
      case 'custom':
        return <Code className="h-4 w-4" />;
      default:
        return <GitMerge className="h-4 w-4" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      map: 'bg-blue-100 text-blue-800',
      convert: 'bg-green-100 text-green-800',
      calculate: 'bg-purple-100 text-purple-800',
      format: 'bg-orange-100 text-orange-800',
      validate: 'bg-red-100 text-red-800',
      custom: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[type] || 'bg-gray-100 text-gray-800'}`}>
        {type}
      </span>
    );
  };

  const filteredTransformations = transformations.filter(transformation => {
    const matchesType = typeFilter === 'all' || transformation.transformation_type === typeFilter;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && transformation.is_active) ||
      (statusFilter === 'inactive' && !transformation.is_active);
    
    return matchesType && matchesStatus;
  });

  const renderTransformationRule = (rule: any) => {
    const keys = Object.keys(rule);
    if (keys.length === 0) return <span className="text-muted-foreground">No rules</span>;
    
    return (
      <div className="space-y-1">
        {keys.slice(0, 3).map(key => (
          <div key={key} className="text-xs">
            <span className="font-medium">{key}:</span> {JSON.stringify(rule[key]).substring(0, 50)}
            {JSON.stringify(rule[key]).length > 50 && '...'}
          </div>
        ))}
        {keys.length > 3 && (
          <div className="text-xs text-muted-foreground">+{keys.length - 3} more</div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Transformations</h2>
          <p className="text-muted-foreground">
            Configure and manage data transformation rules for synchronization
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="map">Mapping</SelectItem>
              <SelectItem value="convert">Conversion</SelectItem>
              <SelectItem value="calculate">Calculation</SelectItem>
              <SelectItem value="format">Formatting</SelectItem>
              <SelectItem value="validate">Validation</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Transformation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingTransformation ? 'Edit Transformation' : 'Add New Transformation'}
                </DialogTitle>
                <DialogDescription>
                  Configure data transformation rules for synchronization
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="sync_config">Sync Configuration</Label>
                    <Select
                      value={formData.sync_config_id}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, sync_config_id: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select configuration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">User Database Sync</SelectItem>
                        <SelectItem value="2">Product Catalog Sync</SelectItem>
                        <SelectItem value="3">Analytics Data Pipeline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="execution_order">Execution Order</Label>
                    <Input
                      id="execution_order"
                      type="number"
                      value={formData.execution_order}
                      onChange={(e) => setFormData(prev => ({ ...prev, execution_order: parseInt(e.target.value) }))}
                      placeholder="1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="source_field">Source Field</Label>
                    <Input
                      id="source_field"
                      value={formData.source_field}
                      onChange={(e) => setFormData(prev => ({ ...prev, source_field: e.target.value }))}
                      placeholder="source_field"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="target_field">Target Field</Label>
                    <Input
                      id="target_field"
                      value={formData.target_field}
                      onChange={(e) => setFormData(prev => ({ ...prev, target_field: e.target.value }))}
                      placeholder="target_field"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="transformation_type">Transformation Type</Label>
                  <Select
                    value={formData.transformation_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, transformation_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="map">Mapping</SelectItem>
                      <SelectItem value="convert">Conversion</SelectItem>
                      <SelectItem value="calculate">Calculation</SelectItem>
                      <SelectItem value="format">Formatting</SelectItem>
                      <SelectItem value="validate">Validation</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Transformation Rule</Label>
                  <Textarea
                    value={JSON.stringify(formData.transformation_rule, null, 2)}
                    onChange={(e) => {
                      try {
                        const rule = JSON.parse(e.target.value);
                        setFormData(prev => ({ ...prev, transformation_rule: rule }));
                      } catch (error) {
                        // Invalid JSON, don't update
                      }
                    }}
                    placeholder="Enter transformation rule as JSON"
                    rows={6}
                    className="font-mono text-sm"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  />
                  <Label htmlFor="active">Active</Label>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingTransformation ? 'Update' : 'Create'} Transformation
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Templates Section */}
      <Card>
        <CardHeader>
          <CardTitle>Transformation Templates</CardTitle>
          <CardDescription>
            Quick-start templates for common transformation patterns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getTransformationIcon(template.type)}
                      <h4 className="font-medium">{template.name}</h4>
                    </div>
                    {getTypeBadge(template.type)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {template.description}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {template.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={() => {
                      applyTemplate(template);
                      setIsDialogOpen(true);
                    }}
                  >
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transformations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Configured Transformations</CardTitle>
          <CardDescription>
            Manage data transformation rules for each sync configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Configuration</TableHead>
                <TableHead>Field Mapping</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Rule</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransformations.map((transformation) => (
                <TableRow key={transformation.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{transformation.config_name}</div>
                      <div className="text-sm text-muted-foreground">
                        Order: {transformation.execution_order}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{transformation.source_field}</div>
                      <div className="text-muted-foreground">→ {transformation.target_field}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {getTransformationIcon(transformation.transformation_type)}
                      {getTypeBadge(transformation.transformation_type)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {renderTransformationRule(transformation.transformation_rule)}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{transformation.usage_count.toLocaleString()} uses</div>
                      {transformation.last_tested && (
                        <div className="text-muted-foreground">
                          Last: {new Date(transformation.last_tested).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={transformation.is_active ? "default" : "secondary"}>
                      {transformation.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setTestData(transformation.test_data || '');
                          testTransformation(transformation.id, transformation.test_data || 'test');
                        }}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(transformation)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteTransformation(transformation.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredTransformations.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <GitMerge className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No transformations found</h3>
              <p className="text-muted-foreground">
                {transformations.length === 0 
                  ? 'Create your first data transformation rule'
                  : 'No transformations match the current filters'}
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add Transformation
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Result Display */}
      {testResult && (
        <Card>
          <CardHeader>
            <CardTitle>Test Result</CardTitle>
            <CardDescription>
              Result of transformation test
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-sm font-medium">Input</Label>
                <div className="bg-muted p-3 rounded text-sm font-mono">
                  {testData}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Output</Label>
                <div className="bg-green-50 p-3 rounded text-sm font-mono border border-green-200">
                  {JSON.stringify(testResult, null, 2)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};