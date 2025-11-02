import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  BarChart3,
  Clock,
  Activity,
  TrendingUp,
  Settings
} from 'lucide-react';

interface AnalyticsWindow {
  id: string;
  name: string;
  window_type: 'tumbling' | 'sliding' | 'session';
  window_size: number; // in milliseconds
  slide_interval?: number; // for sliding windows
  session_timeout?: number; // for session windows
  aggregation_functions: string[];
  metrics_config: any;
  retention_period: number; // in milliseconds
  is_active: boolean;
  created_at: string;
  last_processed?: string;
  data_count?: number;
}

interface AggregationResult {
  window_id: string;
  window_name: string;
  window_key: string;
  aggregation_results: {
    [key: string]: number;
  };
  data_count: number;
  timestamp: string;
}

interface NewAnalyticsWindow {
  name: string;
  window_type: string;
  window_size: string;
  slide_interval?: string;
  session_timeout?: string;
  aggregation_functions: string[];
  retention_period: string;
}

export const AnalyticsWindow: React.FC = () => {
  const [windows, setWindows] = useState<AnalyticsWindow[]>([]);
  const [results, setResults] = useState<AggregationResult[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState<AnalyticsWindow | null>(null);
  const [newWindow, setNewWindow] = useState<NewAnalyticsWindow>({
    name: '',
    window_type: 'tumbling',
    window_size: '60000', // 1 minute in ms
    slide_interval: '10000', // 10 seconds in ms
    session_timeout: '300000', // 5 minutes in ms
    aggregation_functions: ['avg', 'count'],
    retention_period: '604800000' // 7 days in ms
  });

  useEffect(() => {
    fetchWindows();
    fetchResults();
  }, []);

  const fetchWindows = async () => {
    try {
      const response = await fetch('/api/streaming/analytics/windows');
      const data = await response.json();
      setWindows(data);
    } catch (error) {
      console.error('Failed to fetch analytics windows:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const response = await fetch('/api/streaming/analytics/results');
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Failed to fetch aggregation results:', error);
    }
  };

  const handleCreateWindow = async () => {
    try {
      const windowData = {
        ...newWindow,
        window_size: parseInt(newWindow.window_size),
        slide_interval: newWindow.slide_interval ? parseInt(newWindow.slide_interval) : null,
        session_timeout: newWindow.session_timeout ? parseInt(newWindow.session_timeout) : null,
        retention_period: parseInt(newWindow.retention_period),
        aggregation_functions: newWindow.aggregation_functions,
        is_active: true,
        metrics_config: {}
      };

      const response = await fetch('/api/streaming/analytics/windows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(windowData)
      });

      if (response.ok) {
        await fetchWindows();
        setIsCreateDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to create window:', error);
    }
  };

  const handleToggleWindow = async (windowId: string, isActive: boolean) => {
    try {
      await fetch(`/api/streaming/analytics/windows/${windowId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive })
      });
      await fetchWindows();
    } catch (error) {
      console.error('Failed to toggle window:', error);
    }
  };

  const handleDeleteWindow = async (windowId: string) => {
    try {
      await fetch(`/api/streaming/analytics/windows/${windowId}`, {
        method: 'DELETE'
      });
      await fetchWindows();
    } catch (error) {
      console.error('Failed to delete window:', error);
    }
  };

  const resetForm = () => {
    setNewWindow({
      name: '',
      window_type: 'tumbling',
      window_size: '60000',
      slide_interval: '10000',
      session_timeout: '300000',
      aggregation_functions: ['avg', 'count'],
      retention_period: '604800000'
    });
  };

  const formatWindowSize = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`;
    return `${(ms / 3600000).toFixed(1)}h`;
  };

  const getWindowTypeIcon = (type: string) => {
    switch (type) {
      case 'tumbling':
        return <Clock className="h-4 w-4" />;
      case 'sliding':
        return <Activity className="h-4 w-4" />;
      case 'session':
        return <BarChart3 className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getAggregationFunctionColor = (func: string) => {
    const colors = {
      'avg': 'bg-blue-100 text-blue-800',
      'sum': 'bg-green-100 text-green-800',
      'count': 'bg-purple-100 text-purple-800',
      'max': 'bg-red-100 text-red-800',
      'min': 'bg-orange-100 text-orange-800',
      'stddev': 'bg-yellow-100 text-yellow-800'
    };
    return colors[func as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const handleAggregationFunctionToggle = (func: string) => {
    const current = newWindow.aggregation_functions;
    const updated = current.includes(func)
      ? current.filter(f => f !== func)
      : [...current, func];
    setNewWindow({ ...newWindow, aggregation_functions: updated });
  };

  const selectedWindowResults = results.filter(r => r.window_id === selectedWindow?.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Windows</h2>
          <p className="text-muted-foreground">
            Manage windowed analytics for real-time aggregations
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Window
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Analytics Window</DialogTitle>
              <DialogDescription>
                Configure a new window for real-time data aggregations
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Window Name</Label>
                <Input
                  id="name"
                  value={newWindow.name}
                  onChange={(e) => setNewWindow({...newWindow, name: e.target.value})}
                  placeholder="Enter window name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="window_type">Window Type</Label>
                <Select 
                  value={newWindow.window_type}
                  onValueChange={(value) => setNewWindow({...newWindow, window_type: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tumbling">Tumbling Window</SelectItem>
                    <SelectItem value="sliding">Sliding Window</SelectItem>
                    <SelectItem value="session">Session Window</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="window_size">Window Size (ms)</Label>
                <Input
                  id="window_size"
                  type="number"
                  value={newWindow.window_size}
                  onChange={(e) => setNewWindow({...newWindow, window_size: e.target.value})}
                  placeholder="60000"
                />
                <p className="text-xs text-muted-foreground">
                  {formatWindowSize(parseInt(newWindow.window_size) || 0)}
                </p>
              </div>

              {newWindow.window_type === 'sliding' && (
                <div className="space-y-2">
                  <Label htmlFor="slide_interval">Slide Interval (ms)</Label>
                  <Input
                    id="slide_interval"
                    type="number"
                    value={newWindow.slide_interval}
                    onChange={(e) => setNewWindow({...newWindow, slide_interval: e.target.value})}
                    placeholder="10000"
                  />
                  <p className="text-xs text-muted-foreground">
                    {formatWindowSize(parseInt(newWindow.slide_interval || '0') || 0)}
                  </p>
                </div>
              )}

              {newWindow.window_type === 'session' && (
                <div className="space-y-2">
                  <Label htmlFor="session_timeout">Session Timeout (ms)</Label>
                  <Input
                    id="session_timeout"
                    type="number"
                    value={newWindow.session_timeout}
                    onChange={(e) => setNewWindow({...newWindow, session_timeout: e.target.value})}
                    placeholder="300000"
                  />
                  <p className="text-xs text-muted-foreground">
                    {formatWindowSize(parseInt(newWindow.session_timeout || '0') || 0)}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="retention_period">Retention Period (ms)</Label>
                <Input
                  id="retention_period"
                  type="number"
                  value={newWindow.retention_period}
                  onChange={(e) => setNewWindow({...newWindow, retention_period: e.target.value})}
                  placeholder="604800000"
                />
                <p className="text-xs text-muted-foreground">
                  {formatWindowSize(parseInt(newWindow.retention_period) || 0)}
                </p>
              </div>

              <div className="col-span-2 space-y-2">
                <Label>Aggregation Functions</Label>
                <div className="flex flex-wrap gap-2">
                  {['avg', 'sum', 'count', 'max', 'min', 'stddev'].map(func => (
                    <Button
                      key={func}
                      variant={newWindow.aggregation_functions.includes(func) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleAggregationFunctionToggle(func)}
                    >
                      {func}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateWindow}>
                Create Window
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="windows" className="space-y-4">
        <TabsList>
          <TabsTrigger value="windows">Window Configurations</TabsTrigger>
          <TabsTrigger value="results">Aggregation Results</TabsTrigger>
        </TabsList>

        <TabsContent value="windows" className="space-y-4">
          <div className="grid gap-4">
            {windows.map((window) => (
              <Card key={window.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getWindowTypeIcon(window.window_type)}
                      <div>
                        <CardTitle className="text-lg">{window.name}</CardTitle>
                        <CardDescription>
                          {window.window_type} window • {formatWindowSize(window.window_size)}
                          {window.window_type === 'sliding' && window.slide_interval && 
                            ` • slide: ${formatWindowSize(window.slide_interval)}`
                          }
                          {window.window_type === 'session' && window.session_timeout &&
                            ` • timeout: ${formatWindowSize(window.session_timeout)}`
                          }
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={window.is_active ? "default" : "secondary"}>
                        {window.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleWindow(window.id, window.is_active)}
                      >
                        {window.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteWindow(window.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Aggregation Functions</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {window.aggregation_functions.map(func => (
                          <Badge key={func} className={getAggregationFunctionColor(func)} variant="secondary">
                            {func}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Retention Period</Label>
                      <p className="font-medium">{formatWindowSize(window.retention_period)}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Data Count</Label>
                      <p className="font-medium">{window.data_count?.toLocaleString() || 0}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Last Processed</Label>
                      <p className="font-medium">
                        {window.last_processed ? 
                          new Date(window.last_processed).toLocaleString() : 
                          'Never'
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Created: {new Date(window.created_at).toLocaleDateString()}</span>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedWindow(window)}
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      View Results
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          <div className="grid gap-4">
            {results.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No aggregation results available</p>
                  <p className="text-sm text-muted-foreground">
                    Active windows will generate results as data is processed
                  </p>
                </CardContent>
              </Card>
            ) : (
              results.map((result) => (
                <Card key={`${result.window_id}-${result.window_key}`} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{result.window_name}</CardTitle>
                        <CardDescription>
                          Window Key: {result.window_key} • {result.data_count} data points
                        </CardDescription>
                      </div>
                      <Badge variant="outline">
                        {new Date(result.timestamp).toLocaleString()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {Object.entries(result.aggregation_results).map(([func, value]) => (
                        <div key={func} className="text-center">
                          <div className="text-2xl font-bold">
                            {typeof value === 'number' ? value.toFixed(2) : value}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <Badge className={getAggregationFunctionColor(func)} variant="secondary">
                              {func}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {selectedWindow && (
        <Dialog open={!!selectedWindow} onOpenChange={() => setSelectedWindow(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Window Results: {selectedWindow.name}</DialogTitle>
              <DialogDescription>
                Real-time aggregation results for {selectedWindow.window_type} window
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {selectedWindowResults.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No results yet for this window</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {selectedWindowResults.map((result) => (
                    <Card key={result.window_key}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">Window Key: {result.window_key}</CardTitle>
                          <Badge variant="outline">
                            {result.data_count} data points
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                          {Object.entries(result.aggregation_results).map(([func, value]) => (
                            <div key={func} className="text-center">
                              <div className="text-xl font-bold">
                                {typeof value === 'number' ? value.toFixed(2) : value}
                              </div>
                              <div className="text-xs text-muted-foreground">{func}</div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedWindow(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AnalyticsWindow;