/**
 * API Key Manager Component
 * Allows developers to create, manage, and monitor API keys
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Key, 
  Plus, 
  Copy, 
  Eye, 
  EyeOff, 
  Trash2, 
  Edit,
  Calendar,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: 'active' | 'inactive' | 'expired' | 'revoked';
  permissions: string[];
  rate_limit_hourly: number;
  rate_limit_daily: number;
  rate_limit_monthly: number;
  expires_at?: string;
  last_used_at?: string;
  usage_count: number;
  created_at: string;
  metadata: Record<string, any>;
}

interface ApiKeyManagerProps {
  developerAccountId: string;
}

const AVAILABLE_PERMISSIONS = [
  { id: 'models:read', label: 'Read Models', description: 'View available AI models' },
  { id: 'models:write', label: 'Write Models', description: 'Create and update models' },
  { id: 'models:delete', label: 'Delete Models', description: 'Remove models' },
  { id: 'deployment:write', label: 'Deploy Models', description: 'Deploy models for inference' },
  { id: 'inference:execute', label: 'Run Inference', description: 'Execute model predictions' },
  { id: 'analytics:read', label: 'View Analytics', description: 'Access analytics and metrics' },
  { id: 'datasets:read', label: 'Read Datasets', description: 'View datasets' },
  { id: 'datasets:write', label: 'Write Datasets', description: 'Create and update datasets' }
];

export const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ developerAccountId }) => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newKeyData, setNewKeyData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
    rate_limit_hourly: 1000,
    rate_limit_daily: 10000,
    rate_limit_monthly: 100000,
    expires_at: ''
  });
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<{key: string, apiKey: ApiKey} | null>(null);

  useEffect(() => {
    loadApiKeys();
  }, [developerAccountId]);

  const loadApiKeys = async () => {
    try {
      setIsLoading(true);
      // Mock data - in real implementation, fetch from API
      const mockKeys: ApiKey[] = [
        {
          id: 'key-1',
          name: 'Production API Key',
          prefix: 'mk_abcd1234',
          status: 'active',
          permissions: ['models:read', 'inference:execute', 'analytics:read'],
          rate_limit_hourly: 2000,
          rate_limit_daily: 50000,
          rate_limit_monthly: 1000000,
          usage_count: 15420,
          last_used_at: new Date().toISOString(),
          created_at: new Date('2025-01-20').toISOString(),
          metadata: { description: 'Main production key' }
        },
        {
          id: 'key-2',
          name: 'Development API Key',
          prefix: 'mk_efgh5678',
          status: 'active',
          permissions: ['models:read', 'inference:execute'],
          rate_limit_hourly: 500,
          rate_limit_daily: 10000,
          rate_limit_monthly: 200000,
          usage_count: 2340,
          last_used_at: new Date(Date.now() - 3600000).toISOString(),
          created_at: new Date('2025-01-25').toISOString(),
          metadata: { description: 'Development and testing' }
        }
      ];
      
      setTimeout(() => {
        setApiKeys(mockKeys);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to load API keys:', error);
      setIsLoading(false);
    }
  };

  const createApiKey = async () => {
    try {
      // Mock creation - in real implementation, call API
      const mockNewKey: ApiKey = {
        id: 'key-' + Date.now(),
        name: newKeyData.name,
        prefix: 'mk_' + Math.random().toString(36).substring(2, 10),
        status: 'active',
        permissions: newKeyData.permissions,
        rate_limit_hourly: newKeyData.rate_limit_hourly,
        rate_limit_daily: newKeyData.rate_limit_daily,
        rate_limit_monthly: newKeyData.rate_limit_monthly,
        expires_at: newKeyData.expires_at || undefined,
        usage_count: 0,
        created_at: new Date().toISOString(),
        metadata: { description: newKeyData.description }
      };

      const plainTextKey = `${mockNewKey.prefix}_${Math.random().toString(36).substring(2, 32)}`;
      
      setNewlyCreatedKey({ key: plainTextKey, apiKey: mockNewKey });
      setApiKeys(prev => [mockNewKey, ...prev]);
      setShowCreateDialog(false);
      setNewKeyData({
        name: '',
        description: '',
        permissions: [],
        rate_limit_hourly: 1000,
        rate_limit_daily: 10000,
        rate_limit_monthly: 100000,
        expires_at: ''
      });
    } catch (error) {
      console.error('Failed to create API key:', error);
    }
  };

  const revokeApiKey = async (keyId: string) => {
    try {
      setApiKeys(prev => prev.map(key => 
        key.id === keyId ? { ...key, status: 'revoked' as const } : key
      ));
      // In real implementation, call API to revoke key
    } catch (error) {
      console.error('Failed to revoke API key:', error);
    }
  };

  const deleteApiKey = async (keyId: string) => {
    try {
      setApiKeys(prev => prev.filter(key => key.id !== keyId));
      // In real implementation, call API to delete key
    } catch (error) {
      console.error('Failed to delete API key:', error);
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    setVisibleKeys(prev => {
      const newSet = new Set(prev);
      if (newSet.has(keyId)) {
        newSet.delete(keyId);
      } else {
        newSet.add(keyId);
      }
      return newSet;
    });
  };

  const copyToClipboard = async (text: string, keyId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(keyId);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { variant: 'default' as const, icon: CheckCircle, color: 'text-green-600' },
      inactive: { variant: 'secondary' as const, icon: Clock, color: 'text-gray-600' },
      revoked: { variant: 'destructive' as const, icon: AlertTriangle, color: 'text-red-600' },
      expired: { variant: 'secondary' as const, icon: AlertTriangle, color: 'text-orange-600' }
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
    return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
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
          <h2 className="text-2xl font-bold">API Keys</h2>
          <p className="text-muted-foreground">
            Manage your API keys for accessing the marketplace API
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create API Key
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New API Key</DialogTitle>
              <DialogDescription>
                Create a new API key with specific permissions and rate limits
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="key-name">Key Name</Label>
                  <Input
                    id="key-name"
                    placeholder="e.g., Production API Key"
                    value={newKeyData.name}
                    onChange={(e) => setNewKeyData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expires-at">Expires At (Optional)</Label>
                  <Input
                    id="expires-at"
                    type="datetime-local"
                    value={newKeyData.expires_at}
                    onChange={(e) => setNewKeyData(prev => ({ ...prev, expires_at: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the purpose of this API key"
                  value={newKeyData.description}
                  onChange={(e) => setNewKeyData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid grid-cols-2 gap-4">
                  {AVAILABLE_PERMISSIONS.map((permission) => (
                    <div key={permission.id} className="flex items-start space-x-3">
                      <Checkbox
                        id={permission.id}
                        checked={newKeyData.permissions.includes(permission.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setNewKeyData(prev => ({
                              ...prev,
                              permissions: [...prev.permissions, permission.id]
                            }));
                          } else {
                            setNewKeyData(prev => ({
                              ...prev,
                              permissions: prev.permissions.filter(p => p !== permission.id)
                            }));
                          }
                        }}
                      />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={permission.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {permission.label}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rate-hourly">Hourly Limit</Label>
                  <Input
                    id="rate-hourly"
                    type="number"
                    value={newKeyData.rate_limit_hourly}
                    onChange={(e) => setNewKeyData(prev => ({ ...prev, rate_limit_hourly: parseInt(e.target.value) }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rate-daily">Daily Limit</Label>
                  <Input
                    id="rate-daily"
                    type="number"
                    value={newKeyData.rate_limit_daily}
                    onChange={(e) => setNewKeyData(prev => ({ ...prev, rate_limit_daily: parseInt(e.target.value) }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rate-monthly">Monthly Limit</Label>
                  <Input
                    id="rate-monthly"
                    type="number"
                    value={newKeyData.rate_limit_monthly}
                    onChange={(e) => setNewKeyData(prev => ({ ...prev, rate_limit_monthly: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={createApiKey}
                  disabled={!newKeyData.name || newKeyData.permissions.length === 0}
                >
                  Create API Key
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* New Key Created Dialog */}
      {newlyCreatedKey && (
        <Dialog open={!!newlyCreatedKey} onOpenChange={() => setNewlyCreatedKey(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-green-600">API Key Created Successfully!</DialogTitle>
              <DialogDescription>
                Copy your API key now. You won't be able to see it again.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <Label className="text-sm font-medium">API Key</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="flex-1 p-2 bg-white rounded border text-sm font-mono">
                    {newlyCreatedKey.key}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(newlyCreatedKey.key, newlyCreatedKey.apiKey.id)}
                  >
                    {copiedKey === newlyCreatedKey.apiKey.id ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setNewlyCreatedKey(null)}>
                  I've copied the key
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* API Keys List */}
      <div className="space-y-4">
        {apiKeys.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Key className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No API keys yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first API key to start integrating with the marketplace
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create API Key
              </Button>
            </CardContent>
          </Card>
        ) : (
          apiKeys.map((key) => (
            <Card key={key.id}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="font-medium">{key.name}</h3>
                      {getStatusBadge(key.status)}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>Key: {visibleKeys.has(key.id) ? `${key.prefix}_${'•'.repeat(32)}` : `${key.prefix}_••••••••`}</span>
                      <span>•</span>
                      <span>Created: {formatDate(key.created_at)}</span>
                      {key.last_used_at && (
                        <>
                          <span>•</span>
                          <span>Last used: {formatDate(key.last_used_at)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleKeyVisibility(key.id)}
                    >
                      {visibleKeys.has(key.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                    {key.status === 'active' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => revokeApiKey(key.id)}
                      >
                        Revoke
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteApiKey(key.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Key Details */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Usage</Label>
                    <p className="text-sm">{key.usage_count.toLocaleString()} requests</p>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Rate Limits</Label>
                    <p className="text-sm">
                      {key.rate_limit_hourly.toLocaleString()}h / {key.rate_limit_daily.toLocaleString()}d / {key.rate_limit_monthly.toLocaleString()}m
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground">Permissions</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {key.permissions.slice(0, 3).map((permission) => (
                        <Badge key={permission} variant="secondary" className="text-xs">
                          {permission}
                        </Badge>
                      ))}
                      {key.permissions.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{key.permissions.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ApiKeyManager;
