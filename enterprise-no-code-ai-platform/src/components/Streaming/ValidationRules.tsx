import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  AlertTriangle,
  Shield,
  Settings,
  Filter
} from 'lucide-react';

interface ValidationRule {
  id: string;
  rule_name: string;
  stream_config_id: string;
  validation_type: 'schema' | 'range' | 'pattern' | 'custom';
  validation_config: any;
  error_handling: 'reject' | 'log' | 'transform' | 'quarantine';
  severity: 'low' | 'medium' | 'high' | 'critical';
  is_active: boolean;
  created_at: string;
  validation_count: number;
  failure_count: number;
}

interface ValidationStats {
  total_validations: number;
  total_failures: number;
  failure_rate: number;
  active_rules: number;
  quarantine_count: number;
}

export const ValidationRules: React.FC = () => {
  const [rules, setRules] = useState<ValidationRule[]>([]);
  const [stats, setStats] = useState<ValidationStats | null>(null);
  const [streamConfigs, setStreamConfigs] = useState<any[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<ValidationRule | null>(null);
  const [newRule, setNewRule] = useState({
    rule_name: '',
    stream_config_id: '',
    validation_type: 'schema' as const,
    validation_config: '{}',
    error_handling: 'reject' as const,
    severity: 'medium' as const
  });

  useEffect(() => {
    fetchRules();
    fetchStats();
    fetchStreamConfigs();
  }, []);

  const fetchRules = async () => {
    try {
      const response = await fetch('/api/streaming/validation-rules');
      const data = await response.json();
      setRules(data);
    } catch (error) {
      console.error('Failed to fetch validation rules:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/streaming/validation-rules/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch validation stats:', error);
    }
  };

  const fetchStreamConfigs = async () => {
    try {
      const response = await fetch('/api/streaming/configs');
      const data = await response.json();
      setStreamConfigs(data);
    } catch (error) {
      console.error('Failed to fetch stream configs:', error);
    }
  };

  const handleCreateRule = async () => {
    try {
      const ruleData = {
        ...newRule,
        validation_config: JSON.parse(newRule.validation_config),
        is_active: true
      };

      const response = await fetch('/api/streaming/validation-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData)
      });

      if (response.ok) {
        await fetchRules();
        setIsCreateDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to create validation rule:', error);
    }
  };

  const handleToggleRule = async (ruleId: string, isActive: boolean) => {
    try {
      await fetch(`/api/streaming/validation-rules/${ruleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive })
      });
      await fetchRules();
    } catch (error) {
      console.error('Failed to toggle validation rule:', error);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    try {
      await fetch(`/api/streaming/validation-rules/${ruleId}`, {
        method: 'DELETE'
      });
      await fetchRules();
    } catch (error) {
      console.error('Failed to delete validation rule:', error);
    }
  };

  const resetForm = () => {
    setNewRule({
      rule_name: '',
      stream_config_id: '',
      validation_type: 'schema',
      validation_config: '{}',
      error_handling: 'reject',
      severity: 'medium'
    });
  };

  const getValidationTypeIcon = (type: string) => {
    switch (type) {
      case 'schema':
        return <CheckCircle className="h-4 w-4" />;
      case 'range':
        return <Filter className="h-4 w-4" />;
      case 'pattern':
        return <Settings className="h-4 w-4" />;
      case 'custom':
        return <Shield className="h-4 w-4" />;
      default:
        return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getValidationTypeColor = (type: string) => {
    const colors = {
      'schema': 'bg-blue-100 text-blue-800',
      'range': 'bg-green-100 text-green-800',
      'pattern': 'bg-purple-100 text-purple-800',
      'custom': 'bg-orange-100 text-orange-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      'low': 'bg-gray-100 text-gray-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800'
    };
    return colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getErrorHandlingColor = (handling: string) => {
    const colors = {
      'reject': 'bg-red-100 text-red-800',
      'log': 'bg-blue-100 text-blue-800',
      'transform': 'bg-green-100 text-green-800',
      'quarantine': 'bg-yellow-100 text-yellow-800'
    };
    return colors[handling as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getFailureRate = (rule: ValidationRule) => {
    if (rule.validation_count === 0) return 0;
    return (rule.failure_count / rule.validation_count) * 100;
  };

  const getStreamConfigName = (streamId: string) => {
    const config = streamConfigs.find(c => c.id === streamId);
    return config ? config.name : 'Unknown Stream';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Data Validation Rules</h2>
          <p className="text-muted-foreground">
            Manage real-time data validation and quality checks
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Validation Rule</DialogTitle>
              <DialogDescription>
                Add a new data validation rule to the streaming pipeline
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rule_name">Rule Name</Label>
                <Input
                  id="rule_name"
                  value={newRule.rule_name}
                  onChange={(e) => setNewRule({...newRule, rule_name: e.target.value})}
                  placeholder="Enter rule name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="stream_config">Stream Configuration</Label>
                <Select 
                  value={newRule.stream_config_id}
                  onValueChange={(value) => setNewRule({...newRule, stream_config_id: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select stream configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {streamConfigs.map(config => (
                      <SelectItem key={config.id} value={config.id}>
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="validation_type">Validation Type</Label>
                <Select 
                  value={newRule.validation_type}
                  onValueChange={(value: any) => setNewRule({...newRule, validation_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="schema">Schema Validation</SelectItem>
                    <SelectItem value="range">Range Validation</SelectItem>
                    <SelectItem value="pattern">Pattern Validation</SelectItem>
                    <SelectItem value="custom">Custom Validation</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="error_handling">Error Handling</Label>
                <Select 
                  value={newRule.error_handling}
                  onValueChange={(value: any) => setNewRule({...newRule, error_handling: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reject">Reject Data</SelectItem>
                    <SelectItem value="log">Log Only</SelectItem>
                    <SelectItem value="transform">Transform Data</SelectItem>
                    <SelectItem value="quarantine">Quarantine</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="severity">Severity Level</Label>
                <Select 
                  value={newRule.severity}
                  onValueChange={(value: any) => setNewRule({...newRule, severity: value})}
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

              <div className="col-span-2 space-y-2">
                <Label htmlFor="validation_config">Validation Configuration (JSON)</Label>
                <Textarea
                  id="validation_config"
                  value={newRule.validation_config}
                  onChange={(e) => setNewRule({...newRule, validation_config: e.target.value})}
                  placeholder='{"field": "value", "condition": "equals", "expected": "valid"}'
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  Configuration format depends on validation type
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateRule} disabled={!newRule.rule_name || !newRule.stream_config_id}>
                Create Rule
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Validation Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Validations</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_validations.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failed Validations</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.total_failures.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failure Rate</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.failure_rate * 100).toFixed(2)}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Rules</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.active_rules}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quarantined</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.quarantine_count}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Validation Rules List */}
      <div className="space-y-4">
        {rules.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No validation rules configured</p>
              <p className="text-sm text-muted-foreground">
                Create validation rules to ensure data quality in your streams
              </p>
            </CardContent>
          </Card>
        ) : (
          rules.map((rule) => (
            <Card key={rule.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getValidationTypeIcon(rule.validation_type)}
                    <div>
                      <CardTitle className="text-lg">{rule.rule_name}</CardTitle>
                      <CardDescription>
                        Stream: {getStreamConfigName(rule.stream_config_id)} • 
                        Created: {new Date(rule.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getValidationTypeColor(rule.validation_type)}>
                      {rule.validation_type}
                    </Badge>
                    <Badge className={getSeverityColor(rule.severity)}>
                      {rule.severity}
                    </Badge>
                    <Badge variant={rule.is_active ? "default" : "secondary"}>
                      {rule.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleRule(rule.id, rule.is_active)}
                    >
                      {rule.is_active ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Validations</Label>
                    <div className="text-lg font-bold">{rule.validation_count.toLocaleString()}</div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Failures</Label>
                    <div className="text-lg font-bold text-red-600">{rule.failure_count}</div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Failure Rate</Label>
                    <div className="text-lg font-bold">{getFailureRate(rule).toFixed(2)}%</div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Error Handling</Label>
                    <div>
                      <Badge className={getErrorHandlingColor(rule.error_handling)} variant="secondary">
                        {rule.error_handling}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Config Params</Label>
                    <div className="text-lg font-bold">{Object.keys(rule.validation_config).length}</div>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedRule(rule)}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    View Configuration
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Rule Configuration Dialog */}
      {selectedRule && (
        <Dialog open={!!selectedRule} onOpenChange={() => setSelectedRule(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Validation Rule: {selectedRule.rule_name}</DialogTitle>
              <DialogDescription>
                Detailed configuration for {selectedRule.validation_type} validation
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">ID</Label>
                  <p className="font-mono text-sm">{selectedRule.id}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Type</Label>
                  <p className="font-medium">{selectedRule.validation_type}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Error Handling</Label>
                  <p className="font-medium">{selectedRule.error_handling}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Severity</Label>
                  <Badge className={getSeverityColor(selectedRule.severity)} variant="secondary">
                    {selectedRule.severity}
                  </Badge>
                </div>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Stream Configuration</Label>
                <p className="font-medium">{getStreamConfigName(selectedRule.stream_config_id)}</p>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Validation Configuration</Label>
                <Textarea 
                  value={JSON.stringify(selectedRule.validation_config, null, 2)}
                  readOnly
                  rows={8}
                  className="font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Total Validations</Label>
                  <p className="font-bold">{selectedRule.validation_count}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Failures</Label>
                  <p className="font-bold text-red-600">{selectedRule.failure_count}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Success Rate</Label>
                  <p className="font-bold text-green-600">
                    {((selectedRule.validation_count - selectedRule.failure_count) / selectedRule.validation_count * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedRule(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ValidationRules;