import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Activity,
  DollarSign,
  Users,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface KPIDefinition {
  id?: number;
  name: string;
  description: string;
  category: 'financial' | 'operational' | 'customer' | 'growth';
  calculation_method: string;
  data_source: string;
  refresh_frequency: 'real_time' | 'hourly' | 'daily' | 'weekly' | 'monthly';
  targets: {
    min?: number;
    target?: number;
    max?: number;
    comparison_period?: string;
  };
  is_active: boolean;
}

interface KPIManagerProps {
  onKpiCreated?: (kpi: KPIDefinition) => void;
}

const KPIManager: React.FC<KPIManagerProps> = ({ onKpiCreated }) => {
  const [kpis, setKpis] = useState<KPIDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingKpi, setEditingKpi] = useState<KPIDefinition | null>(null);
  const [formData, setFormData] = useState<Partial<KPIDefinition>>({
    name: '',
    description: '',
    category: 'financial',
    calculation_method: '',
    data_source: '',
    refresh_frequency: 'daily',
    targets: { min: 0, target: 0, max: 0 },
    is_active: true
  });

  useEffect(() => {
    fetchKpis();
  }, []);

  const fetchKpis = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockKpis: KPIDefinition[] = [
        {
          id: 1,
          name: 'Monthly Recurring Revenue',
          description: 'Total MRR from active subscriptions',
          category: 'financial',
          calculation_method: 'SELECT COALESCE(SUM(monthly_price), 0) FROM subscriptions WHERE status = \'active\'',
          data_source: 'subscriptions',
          refresh_frequency: 'daily',
          targets: { min: 50000, target: 100000, max: 200000 },
          is_active: true
        },
        {
          id: 2,
          name: 'Customer Churn Rate',
          description: 'Percentage of customers who cancelled',
          category: 'customer',
          calculation_method: 'SELECT COALESCE(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM subscriptions), 0) FROM subscriptions WHERE status = \'cancelled\'',
          data_source: 'subscriptions',
          refresh_frequency: 'daily',
          targets: { min: 2, target: 5, max: 10 },
          is_active: true
        },
        {
          id: 3,
          name: 'User Activation Rate',
          description: 'Percentage of new users who complete onboarding',
          category: 'growth',
          calculation_method: 'SELECT COALESCE(COUNT(CASE WHEN completed_onboarding THEN 1 END) * 100.0 / COUNT(*), 0) FROM user_registrations',
          data_source: 'user_registrations',
          refresh_frequency: 'daily',
          targets: { min: 50, target: 70, max: 90 },
          is_active: true
        },
        {
          id: 4,
          name: 'Feature Adoption Rate',
          description: 'Percentage of users using key features',
          category: 'operational',
          calculation_method: 'SELECT COALESCE(COUNT(DISTINCT user_id) * 100.0 / (SELECT COUNT(*) FROM users), 0) FROM user_activity_logs',
          data_source: 'user_activity_logs',
          refresh_frequency: 'daily',
          targets: { min: 60, target: 80, max: 95 },
          is_active: true
        }
      ];
      setKpis(mockKpis);
    } catch (error) {
      console.error('Error fetching KPIs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Mock create/update - replace with actual API call
      const newKpi: KPIDefinition = {
        id: editingKpi?.id || Date.now(),
        name: formData.name!,
        description: formData.description!,
        category: formData.category!,
        calculation_method: formData.calculation_method!,
        data_source: formData.data_source!,
        refresh_frequency: formData.refresh_frequency!,
        targets: formData.targets!,
        is_active: formData.is_active!
      };

      if (editingKpi) {
        setKpis(prev => prev.map(kpi => kpi.id === editingKpi.id ? newKpi : kpi));
      } else {
        setKpis(prev => [...prev, newKpi]);
        onKpiCreated?.(newKpi);
      }

      // Reset form
      setFormData({
        name: '',
        description: '',
        category: 'financial',
        calculation_method: '',
        data_source: '',
        refresh_frequency: 'daily',
        targets: { min: 0, target: 0, max: 0 },
        is_active: true
      });
      setShowCreateForm(false);
      setEditingKpi(null);
    } catch (error) {
      console.error('Error saving KPI:', error);
    }
  };

  const handleEdit = (kpi: KPIDefinition) => {
    setFormData(kpi);
    setEditingKpi(kpi);
    setShowCreateForm(true);
  };

  const handleDelete = async (id: number) => {
    try {
      setKpis(prev => prev.filter(kpi => kpi.id !== id));
    } catch (error) {
      console.error('Error deleting KPI:', error);
    }
  };

  const toggleKpiStatus = async (id: number) => {
    try {
      setKpis(prev => prev.map(kpi => 
        kpi.id === id ? { ...kpi, is_active: !kpi.is_active } : kpi
      ));
    } catch (error) {
      console.error('Error toggling KPI status:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'financial':
        return <DollarSign className="h-4 w-4" />;
      case 'operational':
        return <Activity className="h-4 w-4" />;
      case 'customer':
        return <Users className="h-4 w-4" />;
      case 'growth':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case 'real_time':
        return 'bg-red-100 text-red-800';
      case 'hourly':
        return 'bg-orange-100 text-orange-800';
      case 'daily':
        return 'bg-blue-100 text-blue-800';
      case 'weekly':
        return 'bg-green-100 text-green-800';
      case 'monthly':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (showCreateForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {editingKpi ? 'Edit KPI' : 'Create New KPI'}
          </h2>
          <Button 
            variant="outline" 
            onClick={() => {
              setShowCreateForm(false);
              setEditingKpi(null);
              setFormData({
                name: '',
                description: '',
                category: 'financial',
                calculation_method: '',
                data_source: '',
                refresh_frequency: 'daily',
                targets: { min: 0, target: 0, max: 0 },
                is_active: true
              });
            }}
          >
            Cancel
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>KPI Configuration</CardTitle>
            <CardDescription>
              Define a new key performance indicator to track
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">KPI Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Monthly Recurring Revenue"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="financial">Financial</SelectItem>
                      <SelectItem value="operational">Operational</SelectItem>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="growth">Growth</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of what this KPI measures"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="data_source">Data Source</Label>
                  <Input
                    id="data_source"
                    value={formData.data_source}
                    onChange={(e) => setFormData(prev => ({ ...prev, data_source: e.target.value }))}
                    placeholder="e.g., subscriptions, users, transactions"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="refresh_frequency">Refresh Frequency</Label>
                  <Select 
                    value={formData.refresh_frequency} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, refresh_frequency: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="real_time">Real Time</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="calculation_method">SQL Calculation Method</Label>
                <textarea
                  id="calculation_method"
                  value={formData.calculation_method}
                  onChange={(e) => setFormData(prev => ({ ...prev, calculation_method: e.target.value }))}
                  placeholder="SQL query to calculate the KPI value"
                  className="w-full h-24 px-3 py-2 border border-input rounded-md text-sm"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Target Values</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="target_min" className="text-xs">Minimum</Label>
                    <Input
                      id="target_min"
                      type="number"
                      value={formData.targets?.min || 0}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        targets: { 
                          ...prev.targets!, 
                          min: parseFloat(e.target.value) || 0 
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="target_value" className="text-xs">Target</Label>
                    <Input
                      id="target_value"
                      type="number"
                      value={formData.targets?.target || 0}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        targets: { 
                          ...prev.targets!, 
                          target: parseFloat(e.target.value) || 0 
                        }
                      }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="target_max" className="text-xs">Maximum</Label>
                    <Input
                      id="target_max"
                      type="number"
                      value={formData.targets?.max || 0}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        targets: { 
                          ...prev.targets!, 
                          max: parseFloat(e.target.value) || 0 
                        }
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="rounded"
                />
                <Label htmlFor="is_active">Active</Label>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="submit">
                  {editingKpi ? 'Update KPI' : 'Create KPI'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">KPI Management</h2>
          <p className="text-muted-foreground">
            Define and manage your key performance indicators
          </p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add KPI
        </Button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-muted-foreground">Loading KPIs...</p>
              </div>
            </CardContent>
          </Card>
        ) : kpis.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center h-32">
              <div className="text-center">
                <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">No KPIs defined yet</p>
                <Button 
                  variant="outline" 
                  className="mt-2" 
                  onClick={() => setShowCreateForm(true)}
                >
                  Create your first KPI
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {kpis.map((kpi) => (
              <Card key={kpi.id} className={!kpi.is_active ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getCategoryIcon(kpi.category)}
                      <div>
                        <CardTitle className="text-lg">{kpi.name}</CardTitle>
                        <CardDescription>{kpi.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getFrequencyColor(kpi.refresh_frequency)}>
                        {kpi.refresh_frequency.replace('_', ' ')}
                      </Badge>
                      <Badge variant={kpi.is_active ? 'default' : 'secondary'}>
                        {kpi.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <div className="flex space-x-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleEdit(kpi)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => toggleKpiStatus(kpi.id!)}
                        >
                          {kpi.is_active ? <AlertCircle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDelete(kpi.id!)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Data Source</div>
                        <div className="font-medium">{kpi.data_source}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Category</div>
                        <div className="font-medium capitalize">{kpi.category}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Target</div>
                        <div className="font-medium">
                          {kpi.targets.target?.toLocaleString() || 'Not set'}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Range</div>
                        <div className="font-medium">
                          {kpi.targets.min?.toLocaleString()} - {kpi.targets.max?.toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Calculation Method</div>
                      <code className="text-xs bg-muted p-2 rounded block overflow-x-auto">
                        {kpi.calculation_method}
                      </code>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KPIManager;