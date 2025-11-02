/**
 * Webhook Manager Component
 * Manage webhooks for real-time notifications
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { 
  Webhook as WebhookIcon, 
  Plus, 
  Edit, 
  Trash2, 
  Activity,
  CheckCircle,
  AlertTriangle,
  Clock,
  Send
} from 'lucide-react';

interface Webhook {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: 'active' | 'inactive' | 'failed';
  last_triggered_at?: string;
  last_success_at?: string;
  last_failure_at?: string;
  failure_reason?: string;
  retry_attempts: number;
  created_at: string;
  metadata: Record<string, any>;
}

interface WebhookDelivery {
  id: string;
  webhook_id: string;
  event_type: string;
  payload: any;
  status: 'pending' | 'delivered' | 'failed';
  response_status_code?: number;
  attempt_count: number;
  created_at: string;
  delivered_at?: string;
  error_message?: string;
}

interface WebhookManagerProps {
  developerAccountId: string;
}

const AVAILABLE_EVENTS = [
  { id: 'model.created', label: 'Model Created', description: 'Triggered when a new model is created' },
  { id: 'model.deployed', label: 'Model Deployed', description: 'Triggered when a model is deployed' },
  { id: 'model.updated', label: 'Model Updated', description: 'Triggered when a model is updated' },
  { id: 'model.deleted', label: 'Model Deleted', description: 'Triggered when a model is deleted' },
  { id: 'api_key.created', label: 'API Key Created', description: 'Triggered when a new API key is created' },
  { id: 'api_key.revoked', label: 'API Key Revoked', description: 'Triggered when an API key is revoked' },
  { id: 'inference.completed', label: 'Inference Completed', description: 'Triggered when an inference request completes' },
  { id: 'user.registered', label: 'User Registered', description: 'Triggered when a new user registers' }
];

export const WebhookManager: React.FC<WebhookManagerProps> = ({ developerAccountId }) => {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newWebhookData, setNewWebhookData] = useState({
    name: '',
    url: '',
    events: [] as string[],
    secret: ''
  });
  const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [testPayload, setTestPayload] = useState('{}');

  useEffect(() => {
    loadWebhooks();
    loadDeliveries();
  }, [developerAccountId]);

  const loadWebhooks = async () => {
    try {
      setIsLoading(true);
      // Mock data - in real implementation, fetch from API
      const mockWebhooks: Webhook[] = [
        {
          id: 'webhook-1',
          name: 'Production Notifications',
          url: 'https://api.myapp.com/webhooks/marketplace',
          events: ['model.created', 'model.deployed', 'api_key.created'],
          status: 'active',
          last_triggered_at: new Date(Date.now() - 1800000).toISOString(),
          last_success_at: new Date(Date.now() - 1800000).toISOString(),
          retry_attempts: 0,
          created_at: new Date('2025-01-15').toISOString(),
          metadata: { description: 'Main webhook for production notifications' }
        },
        {
          id: 'webhook-2',
          name: 'Development Testing',
          url: 'https://dev.myapp.com/webhooks/test',
          events: ['model.created', 'inference.completed'],
          status: 'failed',
          last_failure_at: new Date(Date.now() - 3600000).toISOString(),
          failure_reason: 'Connection timeout',
          retry_attempts: 3,
          created_at: new Date('2025-01-20').toISOString(),
          metadata: { description: 'Testing webhook for development' }
        }
      ];
      
      setTimeout(() => {
        setWebhooks(mockWebhooks);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to load webhooks:', error);
      setIsLoading(false);
    }
  };

  const loadDeliveries = async () => {
    try {
      // Mock delivery data
      const mockDeliveries: WebhookDelivery[] = [
        {
          id: 'delivery-1',
          webhook_id: 'webhook-1',
          event_type: 'model.created',
          payload: { model_id: 'model-123', name: 'New Model' },
          status: 'delivered',
          response_status_code: 200,
          attempt_count: 1,
          created_at: new Date(Date.now() - 1800000).toISOString(),
          delivered_at: new Date(Date.now() - 1799000).toISOString()
        },
        {
          id: 'delivery-2',
          webhook_id: 'webhook-2',
          event_type: 'model.created',
          payload: { model_id: 'model-456', name: 'Test Model' },
          status: 'failed',
          attempt_count: 3,
          created_at: new Date(Date.now() - 3600000).toISOString(),
          error_message: 'Connection timeout'
        }
      ];
      
      setDeliveries(mockDeliveries);
    } catch (error) {
      console.error('Failed to load deliveries:', error);
    }
  };

  const createWebhook = async () => {
    try {
      const newWebhook: Webhook = {
        id: 'webhook-' + Date.now(),
        name: newWebhookData.name,
        url: newWebhookData.url,
        events: newWebhookData.events,
        status: 'active',
        retry_attempts: 0,
        created_at: new Date().toISOString(),
        metadata: { secret_provided: !!newWebhookData.secret }
      };

      setWebhooks(prev => [newWebhook, ...prev]);
      setShowCreateDialog(false);
      setNewWebhookData({ name: '', url: '', events: [], secret: '' });
    } catch (error) {
      console.error('Failed to create webhook:', error);
    }
  };

  const toggleWebhookStatus = async (webhookId: string) => {
    try {
      setWebhooks(prev => prev.map(webhook => 
        webhook.id === webhookId 
          ? { ...webhook, status: webhook.status === 'active' ? 'inactive' : 'active' }
          : webhook
      ));
    } catch (error) {
      console.error('Failed to toggle webhook status:', error);
    }
  };

  const deleteWebhook = async (webhookId: string) => {
    try {
      setWebhooks(prev => prev.filter(webhook => webhook.id !== webhookId));
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const testWebhook = async (webhook: Webhook) => {
    try {
      setSelectedWebhook(webhook);
      setShowTestDialog(true);
      
      // In a real implementation, this would send a test payload
      console.log('Testing webhook:', webhook.url);
    } catch (error) {
      console.error('Failed to test webhook:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      inactive: { variant: 'secondary' as const, icon: Clock, color: 'text-gray-600' },
      failed: { variant: 'destructive' as const, icon: AlertTriangle, color: 'text-red-600' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className={`${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Webhooks</h2>
          <p className="text-muted-foreground">
            Configure webhooks to receive real-time notifications
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Webhook</DialogTitle>
              <DialogDescription>
                Configure a new webhook endpoint to receive real-time notifications
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="webhook-name">Webhook Name</Label>
                  <Input
                    id="webhook-name"
                    placeholder="e.g., Production Notifications"
                    value={newWebhookData.name}
                    onChange={(e) => setNewWebhookData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="webhook-url">Endpoint URL</Label>
                  <Input
                    id="webhook-url"
                    placeholder="https://your-app.com/webhooks"
                    value={newWebhookData.url}
                    onChange={(e) => setNewWebhookData(prev => ({ ...prev, url: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="webhook-secret">Secret (Optional)</Label>
                <Input
                  id="webhook-secret"
                  type="password"
                  placeholder="Secret for webhook signature verification"
                  value={newWebhookData.secret}
                  onChange={(e) => setNewWebhookData(prev => ({ ...prev, secret: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  Used to verify webhook authenticity with HMAC-SHA256 signatures
                </p>
              </div>

              <div className="space-y-4">
                <Label>Events to Subscribe</Label>
                <div className="grid grid-cols-1 gap-3">
                  {AVAILABLE_EVENTS.map((event) => (
                    <div key={event.id} className="flex items-start space-x-3">
                      <Checkbox
                        id={event.id}
                        checked={newWebhookData.events.includes(event.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setNewWebhookData(prev => ({
                              ...prev,
                              events: [...prev.events, event.id]
                            }));
                          } else {
                            setNewWebhookData(prev => ({
                              ...prev,
                              events: prev.events.filter(e => e !== event.id)
                            }));
                          }
                        }}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={event.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {event.label}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {event.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={createWebhook}
                  disabled={!newWebhookData.name || !newWebhookData.url || newWebhookData.events.length === 0}
                >
                  Create Webhook
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Webhooks List */}
      <div className="space-y-4">
        {webhooks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <WebhookIcon className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No webhooks configured</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first webhook to receive real-time notifications
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Webhook
              </Button>
            </CardContent>
          </Card>
        ) : (
          webhooks.map((webhook) => (
            <Card key={webhook.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium">{webhook.name}</h3>
                      {getStatusBadge(webhook.status)}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span className="font-mono">{webhook.url}</span>
                      <span>•</span>
                      <span>Created: {formatDate(webhook.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => testWebhook(webhook)}
                    >
                      <Send className="w-4 h-4 mr-1" />
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleWebhookStatus(webhook.id)}
                    >
                      {webhook.status === 'active' ? 'Disable' : 'Enable'}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteWebhook(webhook.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Webhook Details */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Subscribed Events</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {webhook.events.map((event) => (
                        <Badge key={event} variant="secondary" className="text-xs">
                          {event}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Last Activity</Label>
                    <div className="text-sm mt-1">
                      {webhook.last_success_at && (
                        <span className="text-green-600">
                          Success: {formatDate(webhook.last_success_at)}
                        </span>
                      )}
                      {webhook.last_failure_at && (
                        <div className="text-red-600">
                          Failure: {formatDate(webhook.last_failure_at)}
                          {webhook.failure_reason && (
                            <span className="text-muted-foreground ml-2">
                              ({webhook.failure_reason})
                            </span>
                          )}
                        </div>
                      )}
                      {!webhook.last_success_at && !webhook.last_failure_at && (
                        <span className="text-muted-foreground">No activity yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Recent Deliveries */}
      {deliveries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Deliveries</CardTitle>
            <CardDescription>
              Latest webhook delivery attempts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deliveries.map((delivery) => {
                const webhook = webhooks.find(w => w.id === delivery.webhook_id);
                return (
                  <div key={delivery.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Badge variant={delivery.status === 'delivered' ? 'default' : 'destructive'}>
                        {delivery.status}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium">{delivery.event_type}</p>
                        <p className="text-xs text-muted-foreground">
                          {webhook?.name} • {formatDate(delivery.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      {delivery.response_status_code && (
                        <Badge variant="outline">{delivery.response_status_code}</Badge>
                      )}
                      <span>Attempt {delivery.attempt_count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Webhook Dialog */}
      <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Test Webhook</DialogTitle>
            <DialogDescription>
              Send a test payload to {selectedWebhook?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="test-payload">Test Payload (JSON)</Label>
              <Textarea
                id="test-payload"
                value={testPayload}
                onChange={(e) => setTestPayload(e.target.value)}
                rows={8}
                placeholder='{"event": "test", "data": {}}'
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowTestDialog(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowTestDialog(false)}>
                Send Test
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WebhookManager;
