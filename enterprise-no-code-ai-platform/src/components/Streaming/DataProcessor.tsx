import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  Settings,
  Filter,
  Transform,
  BarChart3,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface DataProcessor {
  id: string;
  name: string;
  processor_type: 'filter' | 'transform' | 'aggregate' | 'validate' | 'enrich';
  processor_config: any;
  pipeline_order: number;
  is_active: boolean;
  error_count: number;
  processed_count: number;
  average_processing_time: number;
  created_at: string;
}

interface ProcessingStats {
  total_processed: number;
  total_errors: number;
  average_latency: number;
  throughput: number;
  active_processors: number;
}

export const DataProcessor: React.FC = () => {
  const [processors, setProcessors] = useState<DataProcessor[]>([]);
  const [stats, setStats] = useState<ProcessingStats | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedProcessor, setSelectedProcessor] = useState<DataProcessor | null>(null);
  const [newProcessor, setNewProcessor] = useState({
    name: '',
    processor_type: 'filter' as const,
    processor_config: '{}',
    pipeline_order: 0
  });

  useEffect(() => {
    fetchProcessors();
    fetchStats();
  }, []);

  const fetchProcessors = async () => {
    try {
      const response = await fetch('/api/streaming/processors');
      const data = await response.json();
      setProcessors(data);
    } catch (error) {
      console.error('Failed to fetch processors:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/streaming/processors/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleCreateProcessor = async () => {
    try {
      const processorData = {
        ...newProcessor,
        processor_config: JSON.parse(newProcessor.processor_config),
        is_active: true
      };

      const response = await fetch('/api/streaming/processors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(processorData)
      });

      if (response.ok) {
        await fetchProcessors();
        setIsCreateDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to create processor:', error);
    }
  };

  const handleToggleProcessor = async (processorId: string, isActive: boolean) => {
    try {
      await fetch(`/api/streaming/processors/${processorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive })
      });
      await fetchProcessors();
    } catch (error) {
      console.error('Failed to toggle processor:', error);
    }
  };

  const handleDeleteProcessor = async (processorId: string) => {
    try {
      await fetch(`/api/streaming/processors/${processorId}`, {
        method: 'DELETE'
      });
      await fetchProcessors();
    } catch (error) {
      console.error('Failed to delete processor:', error);
    }
  };

  const resetForm = () => {
    setNewProcessor({
      name: '',
      processor_type: 'filter',
      processor_config: '{}',
      pipeline_order: 0
    });
  };

  const getProcessorIcon = (type: string) => {
    switch (type) {
      case 'filter':
        return <Filter className="h-4 w-4" />;
      case 'transform':
        return <Settings className="h-4 w-4" />;
      case 'aggregate':
        return <BarChart3 className="h-4 w-4" />;
      case 'validate':
        return <CheckCircle className="h-4 w-4" />;
      case 'enrich':
        return <Plus className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const getProcessorColor = (type: string) => {
    const colors = {
      'filter': 'bg-blue-100 text-blue-800',
      'transform': 'bg-green-100 text-green-800',
      'aggregate': 'bg-purple-100 text-purple-800',
      'validate': 'bg-orange-100 text-orange-800',
      'enrich': 'bg-yellow-100 text-yellow-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getErrorRate = (processor: DataProcessor) => {
    if (processor.processed_count === 0) return 0;
    return (processor.error_count / processor.processed_count) * 100;
  };

  const sortedProcessors = [...processors].sort((a, b) => a.pipeline_order - b.pipeline_order);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Data Processors</h2>
          <p className="text-muted-foreground">
            Manage data processing pipeline components
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Processor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Data Processor</DialogTitle>
              <DialogDescription>
                Add a new component to the data processing pipeline
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Processor Name</Label>
                <Input
                  id="name"
                  value={newProcessor.name}
                  onChange={(e) => setNewProcessor({...newProcessor, name: e.target.value})}
                  placeholder="Enter processor name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="type">Processor Type</Label>
                <Select 
                  value={newProcessor.processor_type}
                  onValueChange={(value: any) => setNewProcessor({...newProcessor, processor_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="filter">Filter</SelectItem>
                    <SelectItem value="transform">Transform</SelectItem>
                    <SelectItem value="aggregate">Aggregate</SelectItem>
                    <SelectItem value="validate">Validate</SelectItem>
                    <SelectItem value="enrich">Enrich</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pipeline_order">Pipeline Order</Label>
                <Input
                  id="pipeline_order"
                  type="number"
                  value={newProcessor.pipeline_order}
                  onChange={(e) => setNewProcessor({...newProcessor, pipeline_order: parseInt(e.target.value) || 0})}
                  placeholder="0"
                />
                <p className="text-xs text-muted-foreground">
                  Lower numbers execute first
                </p>
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="config">Processor Configuration (JSON)</Label>
                <Textarea
                  id="config"
                  value={newProcessor.processor_config}
                  onChange={(e) => setNewProcessor({...newProcessor, processor_config: e.target.value})}
                  placeholder='{"field": "value", "condition": "equals"}'
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateProcessor}>
                Create Processor
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Processing Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Processed</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total_processed.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Errors</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.total_errors}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Latency</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.average_latency.toFixed(1)}ms</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Throughput</CardTitle>
              <Transform className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.throughput.toFixed(1)}/s</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Processors</CardTitle>
              <Play className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.active_processors}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="processors" className="space-y-4">
        <TabsList>
          <TabsTrigger value="processors">Processors</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline View</TabsTrigger>
        </TabsList>

        <TabsContent value="processors" className="space-y-4">
          <div className="grid gap-4">
            {sortedProcessors.map((processor) => (
              <Card key={processor.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getProcessorIcon(processor.processor_type)}
                      <div>
                        <CardTitle className="text-lg">{processor.name}</CardTitle>
                        <CardDescription>
                          Order: {processor.pipeline_order} • Created: {new Date(processor.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getProcessorColor(processor.processor_type)}>
                        {processor.processor_type}
                      </Badge>
                      <Badge variant={processor.is_active ? "default" : "secondary"}>
                        {processor.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleProcessor(processor.id, processor.is_active)}
                      >
                        {processor.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteProcessor(processor.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Processed</Label>
                      <div className="text-lg font-bold">{processor.processed_count.toLocaleString()}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Errors</Label>
                      <div className="text-lg font-bold text-red-600">{processor.error_count}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Error Rate</Label>
                      <div className="text-lg font-bold">
                        {getErrorRate(processor).toFixed(2)}%
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Avg Time</Label>
                      <div className="text-lg font-bold">{processor.average_processing_time.toFixed(1)}ms</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Config</Label>
                      <div className="text-sm font-mono">
                        {Object.keys(processor.processor_config).length} params
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedProcessor(processor)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      View Configuration
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Processing Pipeline</CardTitle>
              <CardDescription>
                Visual representation of the data processing pipeline
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sortedProcessors.map((processor, index) => (
                  <div key={processor.id} className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-bold">
                      {processor.pipeline_order}
                    </div>
                    <div className="flex-1 p-3 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {getProcessorIcon(processor.processor_type)}
                          <span className="font-medium">{processor.name}</span>
                          <Badge className={getProcessorColor(processor.processor_type)} variant="secondary">
                            {processor.processor_type}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={processor.is_active ? "default" : "secondary"}>
                            {processor.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    {index < sortedProcessors.length - 1 && (
                      <div className="w-8 flex justify-center">
                        <div className="w-px h-8 bg-border"></div>
                      </div>
                    )}
                  </div>
                ))}
                
                {sortedProcessors.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No processors configured. Create one to start building your pipeline.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Processor Configuration Dialog */}
      {selectedProcessor && (
        <Dialog open={!!selectedProcessor} onOpenChange={() => setSelectedProcessor(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Processor Configuration: {selectedProcessor.name}</DialogTitle>
              <DialogDescription>
                Detailed configuration for {selectedProcessor.processor_type} processor
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">ID</Label>
                  <p className="font-mono text-sm">{selectedProcessor.id}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Type</Label>
                  <p className="font-medium">{selectedProcessor.processor_type}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Pipeline Order</Label>
                  <p className="font-medium">{selectedProcessor.pipeline_order}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <Badge variant={selectedProcessor.is_active ? "default" : "secondary"}>
                    {selectedProcessor.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Configuration</Label>
                <Textarea 
                  value={JSON.stringify(selectedProcessor.processor_config, null, 2)}
                  readOnly
                  rows={10}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedProcessor(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default DataProcessor;