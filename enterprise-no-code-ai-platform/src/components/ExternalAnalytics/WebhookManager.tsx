import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Webhook,
  Plus,
  Edit,
  Trash2,
  TestTube,
  Copy,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  Settings,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  MoreVertical
} from 'lucide-react';

interface WebhookConfig {
  id?: number;
  webhook_name: string;
  endpoint_url: string;
  events: string[];
  secret_key?: string;
  is_active: boolean;
  retry_config: {
    max_retries: number;
    retry_delay: number;
    backoff_multiplier: number;
  };
  success_count: number;
  failure_count: number;
  last_triggered_at?: string;
  last_success_at?: string;
  last_failure_at?: string;
  platform_id?: number;
  platform_name?: string;
}

interface WebhookLog {
  id?: number;
  webhook_id: number;
  webhook_name: string;
  trigger_event_id: number;
  payload: Record<string, any>;
  response_status?: number;
  response_body?: string;
  error_message?: string;
  delivery_attempts: number;
  delivered_at: string;
}

export function WebhookManager() {
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([
    {
      id: 1,
      webhook_name: 'User Registration Webhook',
      endpoint_url: 'https://api.example.com/webhooks/user-registration',
      events: ['user_signup', 'user_registration'],
      secret_key: 'whsec_1234567890abcdef',
      is_active: true,
      retry_config: {
        max_retries: 3,
        retry_delay: 60,
        backoff_multiplier: 2
      },
      success_count: 145,
      failure_count: 8,
      last_triggered_at: '2025-11-01T20:30:00Z',
      last_success_at: '2025-11-01T20:30:00Z',
      platform_id: 1,
      platform_name: 'Google Analytics'
    },
    {
      id: 2,
      webhook_name: 'Purchase Completion Webhook',
      endpoint_url: 'https://api.example.com/webhooks/purchase',
      events: ['purchase_completed', 'order_completed'],
      is_active: true,
      retry_config: {
        max_retries: 5,
        retry_delay: 30,
        backoff_multiplier: 1.5
      },
      success_count: 89,
      failure_count: 2,
      last_triggered_at: '2025-11-01T20:25:00Z',
      last_success_at: '2025-11-01T20:25:00Z',
      platform_id: 2,
      platform_name: 'Mixpanel'
    }
  ]);

  const [webhookLogs] = useState<WebhookLog[]>([
    {
      id: 1,
      webhook_id: 1,
      webhook_name: 'User Registration Webhook',
      trigger_event_id: 1,
      payload: {
        event: 'user_signup',
        user_id: '12345',
        email: 'user@example.com',
        timestamp: '2025-11-01T20:30:00Z'
      },
      response_status: 200,
      response_body: '{"status": "success"}',
      delivery_attempts: 1,
      delivered_at: '2025-11-01T20:30:00Z'
    },
    {
      id: 2,
      webhook_id: 2,
      webhook_name: 'Purchase Completion Webhook',
      trigger_event_id: 2,
      payload: {
        event: 'purchase_completed',
        transaction_id: 'tx_67890',
        amount: 99.99,
        currency: 'USD',
        timestamp: '2025-11-01T20:25:00Z'
      },
      response_status: 200,
      response_body: '{"status": "received"}',
      delivery_attempts: 1,
      delivered_at: '2025-11-01T20:25:00Z'
    }
  ]);

  const [showWebhookDialog, setShowWebhookDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookConfig | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  const [newWebhook, setNewWebhook] = useState<Partial<WebhookConfig>>({
    webhook_name: '',
    endpoint_url: '',
    events: [],
    is_active: true,
    retry_config: {
      max_retries: 3,
      retry_delay: 60,
      backoff_multiplier: 2
    }
  });

  const availableEvents = [
    'user_signup',
    'user_login',
    'purchase_completed',
    'page_view',
    'user_action',
    'conversion',
    'form_submit',
    'email_opened',
    'email_clicked'
  ];

  const availablePlatforms = [
    { id: 1, name: 'Google Analytics' },
    { id: 2, name: 'Mixpanel' },
    { id: 3, name: 'Amplitude' },
    { id: 4, name: 'Segment' },
    { id: 5, name: 'Facebook Pixel' }
  ];

  const handleCreateWebhook = () => {
    const webhook: WebhookConfig = {
      ...newWebhook,
      id: Date.now(),
      success_count: 0,
      failure_count: 0
    } as WebhookConfig;

    setWebhooks([...webhooks, webhook]);
    setShowWebhookDialog(false);
    setNewWebhook({
      webhook_name: '',
      endpoint_url: '',
      events: [],
      is_active: true,
      retry_config: {
        max_retries: 3,
        retry_delay: 60,
        backoff_multiplier: 2
      }
    });
  };

  const handleTestWebhook = async (webhook: WebhookConfig) => {
    setTesting(true);
    setTestResults({ ...testResults, [webhook.id!]: { testing: true } });

    try {
      // Simulate webhook test
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Mock test result
      const success = Math.random() > 0.1; // 90% success rate
      const responseTime = Math.floor(Math.random() * 1000) + 100;

      setTestResults({
        ...testResults,
        [webhook.id!]: {
          testing: false,
          success,
          responseTime,
          response: success ? {
            status: 200,
            body: '{"status": "success", "message": "Webhook received"}'
          } : {
            status: 500,
            body: '{"error": "Internal server error"}'
          }
        }
      });
    } catch (error) {
      setTestResults({
        ...testResults,
        [webhook.id!]: {
          testing: false,
          success: false,
          responseTime: 0,
          response: {
            status: 0,
            body: 'Network error'
          }
        }
      });
    } finally {
      setTesting(false);
    }
  };

  const generateWebhookPayload = (eventType: string) => {
    const basePayload = {
      event: eventType,
      timestamp: new Date().toISOString(),
      platform: 'external_analytics',
      data: {}
    };

    switch (eventType) {
      case 'user_signup':
        return {
          ...basePayload,
          data: {
            user_id: '12345',
            email: 'user@example.com',
            signup_method: 'email',
            ip_address: '192.168.1.1'
          }
        };
      case 'purchase_completed':
        return {
          ...basePayload,
          data: {
            transaction_id: 'tx_123456',
            amount: 99.99,
            currency: 'USD',
            items: [
              { id: 'item1', name: 'Product A', price: 49.99, quantity: 2 }
            ]
          }
        };
      default:
        return basePayload;
    }
  };

  const renderWebhookCard = (webhook: WebhookConfig) => {
    const successRate = webhook.success_count + webhook.failure_count > 0 
      ? Math.round((webhook.success_count / (webhook.success_count + webhook.failure_count)) * 100)
      : 0;

    return (
      <Card key={webhook.id}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">{webhook.webhook_name}</CardTitle>
              <CardDescription>
                {webhook.endpoint_url} • {webhook.events.length} events
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={webhook.is_active ? "default" : "secondary"}>
                {webhook.is_active ? 'Active' : 'Inactive'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleTestWebhook(webhook)}
                disabled={testing || testResults[webhook.id!]?.testing}
              >
                {testResults[webhook.id!]?.testing ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <TestTube className="h-4 w-4" />
                )}
                Test
              </Button>
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Events */}
          <div className="space-y-2 mb-4">
            <Label className="text-sm font-medium">Triggered Events</Label>
            <div className="flex flex-wrap gap-2">
              {webhook.events.map((event) => (
                <Badge key={event} variant="outline">
                  {event}
                </Badge>
              ))}
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{webhook.success_count}</div>
              <div className="text-xs text-muted-foreground">Successful</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{webhook.failure_count}</div>
              <div className="text-xs text-muted-foreground">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{successRate}%</div>
              <div className="text-xs text-muted-foreground">Success Rate</div>
            </div>
          </div>

          {/* Last Activity */}
          <div className="text-xs text-muted-foreground">
            Last triggered: {webhook.last_triggered_at ? new Date(webhook.last_triggered_at).toLocaleString() : 'Never'}
          </div>

          {/* Test Results */}
          {testResults[webhook.id!] && (
            <div className="mt-4 p-3 border rounded">
              {testResults[webhook.id!].testing ? (
                <div className="flex items-center space-x-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Testing webhook...</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Test Result: {testResults[webhook.id!].success ? 'Success' : 'Failed'}
                    </span>
                    <Badge variant={testResults[webhook.id!].success ? "default" : "destructive"}>
                      {testResults[webhook.id!].responseTime}ms
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Status: {testResults[webhook.id!].response.status}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderWebhookForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="webhook_name">Webhook Name</Label>
          <Input
            id="webhook_name"
            value={newWebhook.webhook_name || ''}
            onChange={(e) => setNewWebhook({ ...newWebhook, webhook_name: e.target.value })}
            placeholder="e.g., User Registration Webhook"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endpoint_url">Endpoint URL</Label>
          <Input
            id="endpoint_url"
            value={newWebhook.endpoint_url || ''}
            onChange={(e) => setNewWebhook({ ...newWebhook, endpoint_url: e.target.value })}
            placeholder="https://api.example.com/webhooks/..."
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Platform (Optional)</Label>
        <Select 
          value={newWebhook.platform_id?.toString() || ''} 
          onValueChange={(value) => setNewWebhook({ ...newWebhook, platform_id: parseInt(value) })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select platform (optional)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Platforms</SelectItem>
            {availablePlatforms.map((platform) => (
              <SelectItem key={platform.id} value={platform.id.toString()}>
                {platform.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Trigger Events</Label>
        <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded p-2">
          {availableEvents.map((event) => (
            <div key={event} className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={event}
                checked={newWebhook.events?.includes(event) || false}
                onChange={(e) => {
                  const events = newWebhook.events || [];
                  if (e.target.checked) {
                    setNewWebhook({ ...newWebhook, events: [...events, event] });
                  } else {
                    setNewWebhook({ ...newWebhook, events: events.filter(e => e !== event) });
                  }
                }}
                className="rounded"
              />
              <Label htmlFor={event} className="text-sm">{event}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="secret_key">Secret Key (Optional)</Label>
          <Input
            id="secret_key"
            type="password"
            value={newWebhook.secret_key || ''}
            onChange={(e) => setNewWebhook({ ...newWebhook, secret_key: e.target.value })}
            placeholder="webhook secret for verification"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Switch
              checked={newWebhook.is_active || false}
              onCheckedChange={(checked) => setNewWebhook({ ...newWebhook, is_active: checked })}
            />
            <Label>Active</Label>
          </div>
        </div>
      </div>

      {/* Retry Configuration */}
      <div className="space-y-2">
        <Label>Retry Configuration</Label>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label htmlFor="max_retries" className="text-sm">Max Retries</Label>
            <Input
              id="max_retries"
              type="number"
              min="1"
              max="10"
              value={newWebhook.retry_config?.max_retries || 3}
              onChange={(e) => setNewWebhook({
                ...newWebhook,
                retry_config: {
                  ...newWebhook.retry_config!,
                  max_retries: parseInt(e.target.value)
                }
              })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="retry_delay" className="text-sm">Initial Delay (sec)</Label>
            <Input
              id="retry_delay"
              type="number"
              min="1"
              value={newWebhook.retry_config?.retry_delay || 60}
              onChange={(e) => setNewWebhook({
                ...newWebhook,
                retry_config: {
                  ...newWebhook.retry_config!,
                  retry_delay: parseInt(e.target.value)
                }
              })}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="backoff_multiplier" className="text-sm">Backoff Multiplier</Label>
            <Input
              id="backoff_multiplier"
              type="number"
              min="1"
              step="0.1"
              value={newWebhook.retry_config?.backoff_multiplier || 2}
              onChange={(e) => setNewWebhook({
                ...newWebhook,
                retry_config: {
                  ...newWebhook.retry_config!,
                  backoff_multiplier: parseFloat(e.target.value)
                }
              })}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={() => setShowWebhookDialog(false)}>
          Cancel
        </Button>
        <Button onClick={handleCreateWebhook}>
          Create Webhook
        </Button>
      </div>
    </div>
  );

  const renderWebhookLogs = () => (
    <Card>
      <CardHeader>
        <CardTitle>Webhook Delivery Logs</CardTitle>
        <CardDescription>Recent webhook delivery attempts and responses</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Webhook</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Response Time</TableHead>
              <TableHead>Delivered</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {webhookLogs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>
                  <div className="font-medium">{log.webhook_name}</div>
                  <div className="text-sm text-muted-foreground">ID: {log.webhook_id}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{log.payload.event}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    {log.response_status ? (
                      log.response_status < 400 ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    )}
                    <Badge variant={log.response_status && log.response_status < 400 ? "default" : "destructive"}>
                      {log.response_status || 'No Response'}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {log.response_status ? '< 1s' : 'N/A'}
                </TableCell>
                <TableCell className="text-sm">
                  {new Date(log.delivered_at).toLocaleString()}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderWebhookSettings = () => (
    <Card>
      <CardHeader>
        <CardTitle>Webhook Settings</CardTitle>
        <CardDescription>Global webhook configuration and settings</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Global Settings */}
        <div className="space-y-4">
          <Label>Global Settings</Label>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Enable Webhook System</span>
                <p className="text-xs text-muted-foreground">Enable webhook delivery for all platforms</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Verify SSL Certificates</span>
                <p className="text-xs text-muted-foreground">Verify SSL certificates for webhook endpoints</p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm">Log Payload Data</span>
                <p className="text-xs text-muted-foreground">Log full payload data in delivery logs</p>
              </div>
              <Switch />
            </div>
          </div>
        </div>

        {/* Rate Limiting */}
        <div className="space-y-2">
          <Label>Rate Limiting</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="rate_limit" className="text-sm">Max Webhooks per Minute</Label>
              <Input
                id="rate_limit"
                type="number"
                defaultValue="100"
                min="1"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="burst_limit" className="text-sm">Burst Limit</Label>
              <Input
                id="burst_limit"
                type="number"
                defaultValue="10"
                min="1"
              />
            </div>
          </div>
        </div>

        {/* Timeout Settings */}
        <div className="space-y-2">
          <Label>Timeout Settings</Label>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="request_timeout" className="text-sm">Request Timeout (seconds)</Label>
              <Input
                id="request_timeout"
                type="number"
                defaultValue="30"
                min="5"
                max="300"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="total_timeout" className="text-sm">Total Timeout (seconds)</Label>
              <Input
                id="total_timeout"
                type="number"
                defaultValue="300"
                min="30"
                max="3600"
              />
            </div>
          </div>
        </div>

        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Changes to webhook settings will affect all webhooks. Make sure to test your integration after making changes.
          </AlertDescription>
        </Alert>

        <div className="flex justify-end space-x-2">
          <Button variant="outline">Reset to Defaults</Button>
          <Button>Save Settings</Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Webhook Manager</h2>
          <p className="text-muted-foreground">
            Create and manage webhooks for real-time data export to external systems
          </p>
        </div>
        <Dialog open={showWebhookDialog} onOpenChange={setShowWebhookDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Webhook</DialogTitle>
              <DialogDescription>
                Configure a new webhook to receive real-time analytics events
              </DialogDescription>
            </DialogHeader>
            {renderWebhookForm()}
          </DialogContent>
        </Dialog>
      </div>

      {/* Webhook Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Webhooks</CardTitle>
            <Webhook className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{webhooks.length}</div>
            <p className="text-xs text-muted-foreground">
              {webhooks.filter(w => w.is_active).length} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(
                (webhooks.reduce((sum, w) => sum + w.success_count, 0) /
                Math.max(webhooks.reduce((sum, w) => sum + w.success_count + w.failure_count, 0), 1)) * 100
              )}%
            </div>
            <p className="text-xs text-muted-foreground">
              {webhooks.reduce((sum, w) => sum + w.success_count, 0)} successful
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed Deliveries</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {webhooks.reduce((sum, w) => sum + w.failure_count, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Activity</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {webhooks.some(w => w.last_triggered_at) ? 
                Math.floor((new Date().getTime() - new Date(
                  Math.max(...webhooks.filter(w => w.last_triggered_at).map(w => new Date(w.last_triggered_at!).getTime()))
                ).getTime()) / (1000 * 60)) : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              minutes ago
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="webhooks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="logs">Delivery Logs</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="webhooks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {webhooks.map(renderWebhookCard)}
          </div>

          {webhooks.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="space-y-4">
                  <Webhook className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div>
                    <h3 className="text-lg font-medium">No webhooks configured</h3>
                    <p className="text-muted-foreground">Create your first webhook to start receiving real-time events</p>
                  </div>
                  <Button onClick={() => setShowWebhookDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Webhook
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          {renderWebhookLogs()}
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          {renderWebhookSettings()}
        </TabsContent>
      </Tabs>
    </div>
  );
}