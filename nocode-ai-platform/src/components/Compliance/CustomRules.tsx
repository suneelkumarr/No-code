import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Plus, 
  Play, 
  Pause, 
  Edit, 
  Trash2, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  FileText,
  BarChart3
} from 'lucide-react';

interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  framework: string;
  controlId: string;
  ruleType: 'automated' | 'manual' | 'hybrid';
  severity: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
  conditions: any[];
  actions: any[];
  lastExecuted?: Date;
  executionCount: number;
  successCount: number;
}

export const CustomRules: React.FC = () => {
  const [rules, setRules] = useState<ComplianceRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<ComplianceRule | null>(null);
  const [executionResults, setExecutionResults] = useState<any[]>([]);
  const [newRule, setNewRule] = useState({
    name: '',
    description: '',
    framework: '',
    controlId: '',
    ruleType: 'automated' as ComplianceRule['ruleType'],
    severity: 'medium' as ComplianceRule['severity'],
    isActive: true,
    conditions: [] as any[],
    actions: [] as any[]
  });

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/compliance/custom-rules');
      const data = await response.json();
      setRules(data.rules);
    } catch (error) {
      console.error('Error fetching custom rules:', error);
    } finally {
      setLoading(false);
    }
  };

  const createRule = async () => {
    try {
      const response = await fetch('/api/compliance/custom-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRule)
      });

      if (response.ok) {
        await fetchRules();
        setIsCreateDialogOpen(false);
        setNewRule({
          name: '',
          description: '',
          framework: '',
          controlId: '',
          ruleType: 'automated',
          severity: 'medium',
          isActive: true,
          conditions: [],
          actions: []
        });
      }
    } catch (error) {
      console.error('Error creating rule:', error);
    }
  };

  const toggleRule = async (ruleId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/compliance/custom-rules/${ruleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });

      if (response.ok) {
        await fetchRules();
      }
    } catch (error) {
      console.error('Error updating rule:', error);
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      const response = await fetch(`/api/compliance/custom-rules/${ruleId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchRules();
      }
    } catch (error) {
      console.error('Error deleting rule:', error);
    }
  };

  const executeRule = async (ruleId: string) => {
    try {
      const response = await fetch(`/api/compliance/custom-rules/${ruleId}/execute`, {
        method: 'POST'
      });

      const result = await response.json();
      setExecutionResults(prev => [result, ...prev]);
      await fetchRules();
    } catch (error) {
      console.error('Error executing rule:', error);
    }
  };

  const executeAllRules = async () => {
    try {
      const response = await fetch('/api/compliance/custom-rules/execute-all', {
        method: 'POST'
      });

      const result = await response.json();
      setExecutionResults(result);
      await fetchRules();
    } catch (error) {
      console.error('Error executing all rules:', error);
    }
  };

  const addCondition = () => {
    setNewRule(prev => ({
      ...prev,
      conditions: [...prev.conditions, {
        type: 'audit_log_event',
        operator: '>=',
        value: 0
      }]
    }));
  };

  const addAction = () => {
    setNewRule(prev => ({
      ...prev,
      actions: [...prev.actions, {
        type: 'create_finding',
        violation_type: 'custom_rule_violation',
        description: 'Custom rule violation detected'
      }]
    }));
  };

  const getRuleTypeIcon = (type: string) => {
    switch (type) {
      case 'automated':
        return <Settings className="h-4 w-4 text-blue-500" />;
      case 'manual':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'hybrid':
        return <BarChart3 className="h-4 w-4 text-purple-500" />;
      default:
        return <Settings className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="destructive">Critical</Badge>;
      case 'high':
        return <Badge variant="destructive" className="bg-red-600">High</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="outline">{severity}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Custom Compliance Rules</h2>
          <p className="text-gray-600">Flexible rule engine for custom compliance requirements</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={executeAllRules} variant="outline">
            <Play className="h-4 w-4 mr-2" />
            Execute All
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Rule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Custom Compliance Rule</DialogTitle>
                <DialogDescription>
                  Define custom compliance rules with conditions and actions
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Rule Name</Label>
                    <Input
                      id="name"
                      value={newRule.name}
                      onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                      placeholder="Enter rule name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="framework">Framework</Label>
                    <Select value={newRule.framework} onValueChange={(value) => setNewRule({ ...newRule, framework: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select framework" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GDPR">GDPR</SelectItem>
                        <SelectItem value="HIPAA">HIPAA</SelectItem>
                        <SelectItem value="SOX">SOX</SelectItem>
                        <SelectItem value="SOC2">SOC 2</SelectItem>
                        <SelectItem value="PCI_DSS">PCI DSS</SelectItem>
                        <SelectItem value="CUSTOM">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newRule.description}
                    onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                    placeholder="Describe what this rule does"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="controlId">Control ID</Label>
                    <Input
                      id="controlId"
                      value={newRule.controlId}
                      onChange={(e) => setNewRule({ ...newRule, controlId: e.target.value })}
                      placeholder="e.g., GDPR.25.1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ruleType">Rule Type</Label>
                    <Select value={newRule.ruleType} onValueChange={(value: any) => setNewRule({ ...newRule, ruleType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="automated">Automated</SelectItem>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="severity">Severity</Label>
                    <Select value={newRule.severity} onValueChange={(value: any) => setNewRule({ ...newRule, severity: value })}>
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

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newRule.isActive}
                    onCheckedChange={(checked) => setNewRule({ ...newRule, isActive: checked })}
                  />
                  <Label>Active</Label>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-medium">Conditions</h4>
                    <Button size="sm" variant="outline" onClick={addCondition}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add Condition
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {newRule.conditions.map((condition, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="grid grid-cols-3 gap-2">
                          <Input
                            value={condition.type}
                            onChange={(e) => {
                              const updated = [...newRule.conditions];
                              updated[index].type = e.target.value;
                              setNewRule({ ...newRule, conditions: updated });
                            }}
                            placeholder="Condition type"
                          />
                          <Input
                            value={condition.operator || ''}
                            onChange={(e) => {
                              const updated = [...newRule.conditions];
                              updated[index].operator = e.target.value;
                              setNewRule({ ...newRule, conditions: updated });
                            }}
                            placeholder="Operator"
                          />
                          <Input
                            value={condition.value || ''}
                            onChange={(e) => {
                              const updated = [...newRule.conditions];
                              updated[index].value = e.target.value;
                              setNewRule({ ...newRule, conditions: updated });
                            }}
                            placeholder="Value"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-medium">Actions</h4>
                    <Button size="sm" variant="outline" onClick={addAction}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add Action
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {newRule.actions.map((action, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="grid grid-cols-3 gap-2">
                          <Input
                            value={action.type}
                            onChange={(e) => {
                              const updated = [...newRule.actions];
                              updated[index].type = e.target.value;
                              setNewRule({ ...newRule, actions: updated });
                            }}
                            placeholder="Action type"
                          />
                          <Input
                            value={action.description || ''}
                            onChange={(e) => {
                              const updated = [...newRule.actions];
                              updated[index].description = e.target.value;
                              setNewRule({ ...newRule, actions: updated });
                            }}
                            placeholder="Description"
                          />
                          <Input
                            value={action.severity || ''}
                            onChange={(e) => {
                              const updated = [...newRule.actions];
                              updated[index].severity = e.target.value;
                              setNewRule({ ...newRule, actions: updated });
                            }}
                            placeholder="Severity"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={createRule}>
                  Create Rule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Rules</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="rules">
          <Card>
            <CardHeader>
              <CardTitle>Custom Compliance Rules</CardTitle>
              <CardDescription>Manage and monitor custom compliance rules</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule</TableHead>
                    <TableHead>Framework</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Execution Count</TableHead>
                    <TableHead>Success Rate</TableHead>
                    <TableHead>Last Executed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map((rule) => (
                    <TableRow key={rule.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-gray-500">{rule.description}</div>
                          <div className="text-xs text-gray-400">ID: {rule.controlId}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{rule.framework}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getRuleTypeIcon(rule.ruleType)}
                          <span className="capitalize">{rule.ruleType}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getSeverityBadge(rule.severity)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={rule.isActive}
                            onCheckedChange={(checked) => toggleRule(rule.id, checked)}
                          />
                          <span className="text-sm">{rule.isActive ? 'Active' : 'Inactive'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-center">
                          <div className="font-medium">{rule.executionCount}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ 
                                width: `${rule.executionCount > 0 ? (rule.successCount / rule.executionCount) * 100 : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm">
                            {rule.executionCount > 0 ? 
                              Math.round((rule.successCount / rule.executionCount) * 100) : 0}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {rule.lastExecuted ? 
                          new Date(rule.lastExecuted).toLocaleDateString() : 
                          'Never'
                        }
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedRule(rule)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => executeRule(rule.id)}
                            disabled={!rule.isActive}
                          >
                            <Play className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteRule(rule.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="executions">
          <Card>
            <CardHeader>
              <CardTitle>Rule Execution Results</CardTitle>
              <CardDescription>Recent rule execution results and logs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {executionResults.map((result, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{result.ruleName}</h4>
                      <div className="flex items-center space-x-2">
                        {result.success ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                        <Badge variant={result.success ? 'default' : 'destructive'}>
                          {result.success ? 'Success' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      Rule ID: {result.ruleId}
                    </div>
                    <div className="text-sm text-gray-600">
                      {new Date(result.timestamp).toLocaleString()}
                    </div>
                    {result.conditionEvaluated !== undefined && (
                      <div className="text-sm">
                        Conditions: {result.conditionEvaluated ? 'Met' : 'Not Met'}
                      </div>
                    )}
                    {result.actionExecuted && (
                      <div className="text-sm">
                        Actions: Executed
                      </div>
                    )}
                    {result.error && (
                      <div className="text-sm text-red-600 mt-2">
                        Error: {result.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: 'GDPR Data Retention Check',
                description: 'Verify data retention policies are being followed',
                framework: 'GDPR',
                severity: 'high'
              },
              {
                name: 'HIPAA Access Log Monitoring',
                description: 'Monitor unauthorized access to PHI',
                framework: 'HIPAA',
                severity: 'critical'
              },
              {
                name: 'SOX Control Testing',
                description: 'Ensure financial controls are tested regularly',
                framework: 'SOX',
                severity: 'medium'
              },
              {
                name: 'SOC2 Change Management',
                description: 'Monitor changes to critical systems',
                framework: 'SOC2',
                severity: 'high'
              },
              {
                name: 'PCI DSS Vulnerability Scanning',
                description: 'Regular vulnerability assessments',
                framework: 'PCI_DSS',
                severity: 'critical'
              },
              {
                name: 'Custom Security Policy',
                description: 'Monitor custom security policy violations',
                framework: 'CUSTOM',
                severity: 'medium'
              }
            ].map((template, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Framework</span>
                    <Badge variant="outline">{template.framework}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Severity</span>
                    {getSeverityBadge(template.severity)}
                  </div>
                  <Button size="sm" variant="outline" className="w-full">
                    <FileText className="h-3 w-3 mr-1" />
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};