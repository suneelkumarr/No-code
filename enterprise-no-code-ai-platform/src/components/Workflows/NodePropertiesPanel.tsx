import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Settings, 
  Trash2, 
  Copy, 
  Eye, 
  EyeOff,
  Save,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { WorkflowNode } from './WorkflowBuilder';

export interface NodePropertiesPanelProps {
  node: WorkflowNode | null;
  onUpdateNode: (updates: Partial<WorkflowNode>) => void;
  onDeleteNode: () => void;
  className?: string;
}

// Configuration schemas for different node types
const NODE_CONFIG_SCHEMAS = {
  webhook_trigger: {
    fields: [
      { key: 'method', label: 'HTTP Method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] },
      { key: 'path', label: 'Webhook Path', type: 'text', placeholder: '/webhook/endpoint' },
      { key: 'authentication', label: 'Authentication', type: 'select', options: ['none', 'bearer', 'api_key'] },
      { key: 'timeout', label: 'Timeout (seconds)', type: 'number', min: 1, max: 300 }
    ]
  },
  cron_trigger: {
    fields: [
      { key: 'cron_expression', label: 'Cron Expression', type: 'text', placeholder: '0 9 * * 1-5' },
      { key: 'timezone', label: 'Timezone', type: 'select', options: ['UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo'] },
      { key: 'enabled', label: 'Enabled', type: 'boolean' }
    ]
  },
  http_request: {
    fields: [
      { key: 'method', label: 'HTTP Method', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] },
      { key: 'url', label: 'URL', type: 'text', placeholder: 'https://api.example.com/endpoint' },
      { key: 'headers', label: 'Headers (JSON)', type: 'textarea', placeholder: '{"Authorization": "Bearer token"}' },
      { key: 'body', label: 'Request Body', type: 'textarea', placeholder: 'Request payload' },
      { key: 'timeout', label: 'Timeout (seconds)', type: 'number', min: 1, max: 300 },
      { key: 'follow_redirects', label: 'Follow Redirects', type: 'boolean' }
    ]
  },
  database_query: {
    fields: [
      { key: 'query_type', label: 'Query Type', type: 'select', options: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] },
      { key: 'query', label: 'SQL Query', type: 'textarea', placeholder: 'SELECT * FROM table WHERE condition' },
      { key: 'connection_string', label: 'Connection String', type: 'text', placeholder: 'postgresql://user:pass@host:port/db' },
      { key: 'timeout', label: 'Timeout (seconds)', type: 'number', min: 1, max: 300 }
    ]
  },
  send_email: {
    fields: [
      { key: 'to', label: 'To', type: 'text', placeholder: 'recipient@example.com' },
      { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Email subject' },
      { key: 'body', label: 'Body', type: 'textarea', placeholder: 'Email content' },
      { key: 'smtp_host', label: 'SMTP Host', type: 'text', placeholder: 'smtp.gmail.com' },
      { key: 'smtp_port', label: 'SMTP Port', type: 'number', placeholder: '587' },
      { key: 'smtp_user', label: 'SMTP Username', type: 'text' },
      { key: 'smtp_password', label: 'SMTP Password', type: 'text' }
    ]
  },
  condition: {
    fields: [
      { key: 'condition', label: 'Condition', type: 'text', placeholder: 'data.status == "active"' },
      { key: 'true_value', label: 'True Value', type: 'text', placeholder: 'Value when condition is true' },
      { key: 'false_value', label: 'False Value', type: 'text', placeholder: 'Value when condition is false' }
    ]
  },
  delay: {
    fields: [
      { key: 'duration_seconds', label: 'Duration (seconds)', type: 'number', min: 1, max: 3600 }
    ]
  },
  set_variable: {
    fields: [
      { key: 'variable_name', label: 'Variable Name', type: 'text', placeholder: 'myVariable' },
      { key: 'variable_value', label: 'Variable Value', type: 'text', placeholder: 'value or {data.path}' },
      { key: 'scope', label: 'Scope', type: 'select', options: ['workflow', 'execution'] }
    ]
  }
};

export const NodePropertiesPanel: React.FC<NodePropertiesPanelProps> = ({
  node,
  onUpdateNode,
  onDeleteNode,
  className
}) => {
  const [localConfig, setLocalConfig] = useState<any>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (node) {
      setLocalConfig(node.config || {});
      setHasChanges(false);
    }
  }, [node]);

  if (!node) {
    return (
      <div className={cn("p-4 text-center text-gray-500", className)}>
        <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Select a node to configure its properties</p>
      </div>
    );
  }

  const schema = NODE_CONFIG_SCHEMAS[node.node_type as keyof typeof NODE_CONFIG_SCHEMAS];
  const configFields = schema?.fields || [];

  const handleConfigChange = (key: string, value: any) => {
    const newConfig = { ...localConfig, [key]: value };
    setLocalConfig(newConfig);
    setHasChanges(true);
  };

  const handleSave = () => {
    onUpdateNode({ config: localConfig });
    setHasChanges(false);
  };

  const handleReset = () => {
    setLocalConfig(node.config || {});
    setHasChanges(false);
  };

  const handleDuplicate = () => {
    // Implementation would duplicate the node
    console.log('Duplicate node:', node.id);
  };

  const handleToggleActive = () => {
    onUpdateNode({ is_active: !node.is_active });
  };

  const renderField = (field: any) => {
    const value = localConfig[field.key] || '';

    switch (field.type) {
      case 'text':
        return (
          <Input
            value={value}
            onChange={(e) => handleConfigChange(field.key, e.target.value)}
            placeholder={field.placeholder}
          />
        );
      
      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => handleConfigChange(field.key, parseInt(e.target.value) || 0)}
            min={field.min}
            max={field.max}
            placeholder={field.placeholder}
          />
        );
      
      case 'textarea':
        return (
          <Textarea
            value={value}
            onChange={(e) => handleConfigChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            rows={3}
          />
        );
      
      case 'select':
        return (
          <Select value={value} onValueChange={(val) => handleConfigChange(field.key, val)}>
            <SelectTrigger>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {field.options.map((option: string) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      case 'boolean':
        return (
          <Switch
            checked={value || false}
            onCheckedChange={(checked) => handleConfigChange(field.key, checked)}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={cn("bg-white border-t", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{node.name}</CardTitle>
            <div className="flex items-center space-x-2 mt-1">
              <Badge variant="outline">{node.category}</Badge>
              <Badge variant="secondary">{node.node_type}</Badge>
              {!node.is_active && (
                <Badge variant="destructive" className="text-xs">Inactive</Badge>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleActive}
              title={node.is_active ? 'Deactivate' : 'Activate'}
            >
              {node.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDuplicate}
              title="Duplicate"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDeleteNode}
              title="Delete"
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Tabs defaultValue="config" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="config">Config</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="config" className="space-y-4">
            {/* Basic Configuration */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="node-name">Node Name</Label>
                <Input
                  id="node-name"
                  value={node.name}
                  onChange={(e) => onUpdateNode({ name: e.target.value })}
                />
              </div>

              {configFields.map(field => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key}>{field.label}</Label>
                  {renderField(field)}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-4 border-t">
              <Button
                onClick={handleSave}
                disabled={!hasChanges}
                size="sm"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={!hasChanges}
                size="sm"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            {/* Advanced Configuration */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="timeout">Timeout (seconds)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value={node.timeout_seconds}
                  onChange={(e) => onUpdateNode({ timeout_seconds: parseInt(e.target.value) || 300 })}
                  min={1}
                  max={3600}
                />
              </div>

              <div>
                <Label htmlFor="retry-count">Retry Count</Label>
                <Input
                  id="retry-count"
                  type="number"
                  value={node.retry_count}
                  onChange={(e) => onUpdateNode({ retry_count: parseInt(e.target.value) || 0 })}
                  min={0}
                  max={10}
                />
              </div>

              <div>
                <Label htmlFor="retry-delay">Retry Delay (seconds)</Label>
                <Input
                  id="retry-delay"
                  type="number"
                  value={node.retry_delay_seconds}
                  onChange={(e) => onUpdateNode({ retry_delay_seconds: parseInt(e.target.value) || 0 })}
                  min={0}
                  max={3600}
                />
              </div>

              <Separator />

              <div>
                <Label>Error Handling</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="error-fail"
                      name="error-strategy"
                      checked={node.error_handling?.strategy === 'fail'}
                      onChange={() => onUpdateNode({ 
                        error_handling: { 
                          ...node.error_handling, 
                          strategy: 'fail' 
                        } 
                      })}
                    />
                    <Label htmlFor="error-fail">Fail workflow</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="error-skip"
                      name="error-strategy"
                      checked={node.error_handling?.strategy === 'skip'}
                      onChange={() => onUpdateNode({ 
                        error_handling: { 
                          ...node.error_handling, 
                          strategy: 'skip' 
                        } 
                      })}
                    />
                    <Label htmlFor="error-skip">Skip node</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="error-continue"
                      name="error-strategy"
                      checked={node.error_handling?.strategy === 'continue'}
                      onChange={() => onUpdateNode({ 
                        error_handling: { 
                          ...node.error_handling, 
                          strategy: 'continue' 
                        } 
                      })}
                    />
                    <Label htmlFor="error-continue">Continue with default value</Label>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="logs" className="space-y-4">
            {/* Execution Logs */}
            <div className="space-y-2">
              <div className="text-sm text-gray-600">
                Recent execution logs will appear here
              </div>
              <div className="bg-gray-50 p-3 rounded-lg text-xs font-mono">
                <div className="text-gray-500">No execution history yet</div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </div>
  );
};