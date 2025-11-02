import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { 
  Plus, 
  Edit, 
  Trash2, 
  PlayCircle, 
  Pause, 
  RefreshCw,
  GitBranch,
  Clock,
  AlertTriangle,
  CheckCircle,
  Settings
} from 'lucide-react';

interface SyncConfiguration {
  id: string;
  name: string;
  description?: string;
  source_id: string;
  target_id: string;
  source_name: string;
  target_name: string;
  sync_type: 'source_to_target' | 'target_to_source' | 'bidirectional' | 'merge';
  sync_frequency: 'manual' | 'real_time' | 'hourly' | 'daily' | 'weekly';
  sync_mode: 'full' | 'incremental' | 'delta';
  conflict_resolution_strategy: 'last_write_wins' | 'merge' | 'manual_review' | 'priority_based' | 'custom';
  priority_level: number;
  is_active: boolean;
  transformation_rules: Record<string, any>;
  filter_rules: Record<string, any>;
  schedule_config: Record<string, any>;
  created_at: string;
  last_run_at?: string;
  next_run_at?: string;
  status: 'active' | 'inactive' | 'error';
}

interface NewSyncConfigForm {
  name: string;
  description: string;
  source_id: string;
  target_id: string;
  sync_type: string;
  sync_frequency: string;
  sync_mode: string;
  conflict_resolution_strategy: string;
  priority_level: number;
  is_active: boolean;
  transformation_rules: Record<string, any>;
  filter_rules: Record<string, any>;
  schedule_config: Record<string, any>;
}

export const SyncConfiguration: React.FC = () => {
  const [configurations, setConfigurations] = useState<SyncConfiguration[]>([]);
  const [dataSources, setDataSources] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<SyncConfiguration | null>(null);
  const [activeTab, setActiveTab] = useState('active');

  const [formData, setFormData] = useState<NewSyncConfigForm>({
    name: '',
    description: '',
    source_id: '',
    target_id: '',
    sync_type: 'bidirectional',
    sync_frequency: 'manual',
    sync_mode: 'incremental',
    conflict_resolution_strategy: 'last_write_wins',
    priority_level: 1,
    is_active: true,
    transformation_rules: {},
    filter_rules: {},
    schedule_config: {}
  });

  useEffect(() => {
    fetchConfigurations();
    fetchDataSources();
  }, []);

  const fetchConfigurations = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch('/api/data-sync/configurations');
      if (response.ok) {
        const configs = await response.json();
        setConfigurations(configs);
      } else {
        // Mock data for demonstration
        setConfigurations([
          {
            id: '1',
            name: 'User Database Sync',
            description: 'Synchronize user data between main database and analytics DB',
            source_id: '1',
            target_id: '2',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Analytics Database',
            sync_type: 'bidirectional',
            sync_frequency: 'hourly',
            sync_mode: 'incremental',
            conflict_resolution_strategy: 'last_write_wins',
            priority_level: 1,
            is_active: true,
            transformation_rules: {},
            filter_rules: {},
            schedule_config: { cron: '0 * * * *' },
            created_at: '2025-10-01T10:00:00Z',
            last_run_at: '2025-11-01T18:00:00Z',
            next_run_at: '2025-11-01T19:00:00Z',
            status: 'active'
          },
          {
            id: '2',
            name: 'Product Catalog Sync',
            description: 'Sync product data from API to main database',
            source_id: '2',
            target_id: '1',
            source_name: 'Product API Service',
            target_name: 'Main PostgreSQL Database',
            sync_type: 'source_to_target',
            sync_frequency: 'daily',
            sync_mode: 'full',
            conflict_resolution_strategy: 'merge',
            priority_level: 2,
            is_active: true,
            transformation_rules: {
              'price': {
                type: 'convert',
                format: 'number'
              },
              'category': {
                type: 'map',
                mapping: {
                  'electronics': 'Electronic',
                  'books': 'Book',
                  'clothing': 'Apparel'
                }
              }
            },
            filter_rules: {
              'status': 'active'
            },
            schedule_config: { cron: '0 2 * * *' },
            created_at: '2025-10-15T14:30:00Z',
            last_run_at: '2025-11-01T02:00:00Z',
            next_run_at: '2025-11-02T02:00:00Z',
            status: 'active'
          },
          {
            id: '3',
            name: 'Analytics Data Pipeline',
            description: 'Complex data transformation and sync for analytics',
            source_id: '1',
            target_id: '3',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Cloud Storage Bucket',
            sync_type: 'source_to_target',
            sync_frequency: 'weekly',
            sync_mode: 'delta',
            conflict_resolution_strategy: 'manual_review',
            priority_level: 3,
            is_active: false,
            transformation_rules: {},
            filter_rules: {},
            schedule_config: { cron: '0 0 * * 0' },
            created_at: '2025-10-20T09:15:00Z',
            last_run_at: '2025-10-27T00:00:00Z',
            next_run_at: '2025-11-03T00:00:00Z',
            status: 'inactive'
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch configurations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDataSources = async () => {
    try {
      // Mock data sources
      setDataSources([
        { id: '1', name: 'Main PostgreSQL Database' },
        { id: '2', name: 'Analytics Database' },
        { id: '3', name: 'Product API Service' },
        { id: '4', name: 'Cloud Storage Bucket' }
      ]);
    } catch (error) {
      console.error('Failed to fetch data sources:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingConfig) {
        await updateConfiguration(editingConfig.id, formData);
      } else {
        await createConfiguration(formData);
      }
      
      setIsDialogOpen(false);
      resetForm();
      fetchConfigurations();
    } catch (error) {
      console.error('Failed to save configuration:', error);
    }
  };

  const createConfiguration = async (data: NewSyncConfigForm) => {
    // API call to create configuration
    console.log('Creating configuration:', data);
  };

  const updateConfiguration = async (id: string, data: NewSyncConfigForm) => {
    // API call to update configuration
    console.log('Updating configuration:', id, data);
  };

  const deleteConfiguration = async (id: string) => {
    if (confirm('Are you sure you want to delete this configuration?')) {
      try {
        // API call to delete configuration
        console.log('Deleting configuration:', id);
        setConfigurations(prev => prev.filter(config => config.id !== id));
      } catch (error) {
        console.error('Failed to delete configuration:', error);
      }
    }
  };

  const toggleConfiguration = async (id: string, isActive: boolean) => {
    try {
      // API call to toggle configuration status
      console.log('Toggling configuration:', id, isActive);
      setConfigurations(prev => prev.map(config => 
        config.id === id 
          ? { ...config, is_active: isActive, status: isActive ? 'active' as const : 'inactive' as const }
          : config
      ));
    } catch (error) {
      console.error('Failed to toggle configuration:', error);
    }
  };

  const startSync = async (configId: string) => {
    try {
      // API call to start sync
      console.log('Starting sync for configuration:', configId);
      // You would typically navigate to the sync monitor or show a progress dialog
    } catch (error) {
      console.error('Failed to start sync:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      source_id: '',
      target_id: '',
      sync_type: 'bidirectional',
      sync_frequency: 'manual',
      sync_mode: 'incremental',
      conflict_resolution_strategy: 'last_write_wins',
      priority_level: 1,
      is_active: true,
      transformation_rules: {},
      filter_rules: {},
      schedule_config: {}
    });
    setEditingConfig(null);
  };

  const handleEdit = (config: SyncConfiguration) => {
    setFormData({
      name: config.name,
      description: config.description || '',
      source_id: config.source_id,
      target_id: config.target_id,
      sync_type: config.sync_type,
      sync_frequency: config.sync_frequency,
      sync_mode: config.sync_mode,
      conflict_resolution_strategy: config.conflict_resolution_strategy,
      priority_level: config.priority_level,
      is_active: config.is_active,
      transformation_rules: config.transformation_rules,
      filter_rules: config.filter_rules,
      schedule_config: config.schedule_config
    });
    setEditingConfig(config);
    setIsDialogOpen(true);
  };

  const getStatusBadge = (status: string, isActive: boolean) => {
    if (!isActive) return <Badge variant="secondary">Inactive</Badge>;
    
    switch (status) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getSyncTypeIcon = (syncType: string) => {
    switch (syncType) {
      case 'bidirectional':
        return <RefreshCw className="h-4 w-4" />;
      case 'source_to_target':
        return <GitBranch className="h-4 w-4" />;
      default:
        return <GitBranch className="h-4 w-4" />;
    }
  };

  const formatSchedule = (config: any) => {
    if (config.cron) {
      return `Cron: ${config.cron}`;
    }
    if (config.interval) {
      return `Every ${config.interval} minutes`;
    }
    return 'Manual';
  };

  const filteredConfigurations = configurations.filter(config => {
    if (activeTab === 'active') return config.is_active;
    if (activeTab === 'inactive') return !config.is_active;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sync Configurations</h2>
          <p className="text-muted-foreground">
            Configure and manage data synchronization rules and schedules
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingConfig ? 'Edit Sync Configuration' : 'Add New Sync Configuration'}
              </DialogTitle>
              <DialogDescription>
                Configure data synchronization between sources and targets
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Sync Configuration Name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="priority">Priority Level</Label>
                  <Input
                    id="priority"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.priority_level}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      priority_level: parseInt(e.target.value) 
                    }))}
                    placeholder="1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Optional description of this sync configuration"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="source">Source</Label>
                  <Select
                    value={formData.source_id}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, source_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSources.map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="target">Target</Label>
                  <Select
                    value={formData.target_id}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, target_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select target" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataSources.map((source) => (
                        <SelectItem key={source.id} value={source.id}>
                          {source.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="sync_type">Sync Type</Label>
                  <Select
                    value={formData.sync_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sync_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="source_to_target">Source to Target</SelectItem>
                      <SelectItem value="target_to_source">Target to Source</SelectItem>
                      <SelectItem value="bidirectional">Bidirectional</SelectItem>
                      <SelectItem value="merge">Merge</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sync_mode">Sync Mode</Label>
                  <Select
                    value={formData.sync_mode}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sync_mode: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Sync</SelectItem>
                      <SelectItem value="incremental">Incremental</SelectItem>
                      <SelectItem value="delta">Delta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sync_frequency">Frequency</Label>
                  <Select
                    value={formData.sync_frequency}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, sync_frequency: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="real_time">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="conflict_strategy">Conflict Resolution Strategy</Label>
                <Select
                  value={formData.conflict_resolution_strategy}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, conflict_resolution_strategy: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_write_wins">Last Write Wins</SelectItem>
                    <SelectItem value="merge">Merge</SelectItem>
                    <SelectItem value="manual_review">Manual Review</SelectItem>
                    <SelectItem value="priority_based">Priority Based</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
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
                  {editingConfig ? 'Update' : 'Create'} Configuration
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="inactive">Inactive</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Configurations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Configurations</CardTitle>
          <CardDescription>
            Manage synchronization configurations and settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Source → Target</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Last Run</TableHead>
                <TableHead>Next Run</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConfigurations.map((config) => (
                <TableRow key={config.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{config.name}</div>
                      {config.description && (
                        <div className="text-sm text-muted-foreground">{config.description}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{config.source_name}</div>
                      <div className="text-muted-foreground">→ {config.target_name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {getSyncTypeIcon(config.sync_type)}
                      <span className="capitalize">{config.sync_type.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {config.sync_mode}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span className="capitalize">{config.sync_frequency}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {config.last_run_at ? new Date(config.last_run_at).toLocaleDateString() : 'Never'}
                  </TableCell>
                  <TableCell>
                    {config.next_run_at ? new Date(config.next_run_at).toLocaleDateString() : 'Manual'}
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(config.status, config.is_active)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => startSync(config.id)}
                        disabled={!config.is_active}
                      >
                        <PlayCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleConfiguration(config.id, !config.is_active)}
                      >
                        {config.is_active ? <Pause className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(config)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteConfiguration(config.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredConfigurations.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No configurations found</h3>
              <p className="text-muted-foreground mb-4">
                {activeTab === 'active' 
                  ? 'No active sync configurations'
                  : 'No configurations match the current filter'}
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Configuration
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};