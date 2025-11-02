import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { 
  Database, 
  Play, 
  Save, 
  History, 
  Download,
  Plus,
  X,
  Clock,
  Users,
  Filter,
  BarChart3,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';

interface Query {
  id: string;
  name: string;
  description: string;
  query_type: string;
  sql_query?: string;
  mongodb_pipeline?: any;
  api_endpoint?: string;
  api_method?: string;
  api_parameters?: any;
  file_pattern?: string;
  parameters: { name: string; type: string; required: boolean; default_value?: any }[];
  is_scheduled: boolean;
  schedule_cron?: string;
  max_results: number;
  timeout_seconds: number;
  enable_caching: boolean;
  cache_ttl_seconds: number;
  is_active: boolean;
}

interface QueryResult {
  data: any[];
  columns: string[];
  rowCount: number;
  executionTime: number;
  schema?: any;
}

interface QueryBuilderProps {
  dataSourceId?: string | null;
  className?: string;
}

const QUERY_TYPES = [
  { value: 'select', label: 'SELECT Query', description: 'Standard SQL SELECT statement' },
  { value: 'mongodb', label: 'MongoDB Pipeline', description: 'MongoDB aggregation pipeline' },
  { value: 'api', label: 'API Call', description: 'REST API request' },
  { value: 'file', label: 'File Query', description: 'Query against files' },
];

const DATA_TYPES = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'date', label: 'Date' },
  { value: 'json', label: 'JSON' },
];

export function QueryBuilder({ dataSourceId, className }: QueryBuilderProps) {
  const [activeTab, setActiveTab] = useState('design');
  const [queries, setQueries] = useState<Query[]>([]);
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [currentQuery, setCurrentQuery] = useState<Partial<Query>>({
    name: '',
    description: '',
    query_type: 'select',
    parameters: [],
    max_results: 1000,
    timeout_seconds: 30,
    enable_caching: true,
    cache_ttl_seconds: 3600,
    is_active: true,
  });
  
  const [isExecuting, setIsExecuting] = useState(false);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryHistory, setQueryHistory] = useState<Array<{
    query: string;
    timestamp: string;
    executionTime: number;
    rowCount: number;
    status: 'success' | 'error';
  }>>([]);

  // Mock data
  useEffect(() => {
    const mockQueries: Query[] = [
      {
        id: '1',
        name: 'Get Active Users',
        description: 'Retrieve all active users from the database',
        query_type: 'select',
        sql_query: 'SELECT * FROM users WHERE active = true ORDER BY created_at DESC',
        parameters: [],
        is_scheduled: false,
        max_results: 100,
        timeout_seconds: 30,
        enable_caching: true,
        cache_ttl_seconds: 1800,
        is_active: true,
      },
      {
        id: '2',
        name: 'Analytics Dashboard Data',
        description: 'Complex analytics query for dashboard',
        query_type: 'select',
        sql_query: `SELECT 
    DATE_TRUNC('month', created_at) as month,
    COUNT(*) as user_count,
    AVG(session_duration) as avg_session_duration
FROM user_sessions 
WHERE created_at >= $1::date 
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC`,
        parameters: [
          { name: 'start_date', type: 'date', required: true, default_value: '2024-01-01' }
        ],
        is_scheduled: true,
        schedule_cron: '0 6 * * *',
        max_results: 1000,
        timeout_seconds: 60,
        enable_caching: true,
        cache_ttl_seconds: 3600,
        is_active: true,
      },
      {
        id: '3',
        name: 'Weather Data API',
        description: 'Fetch weather data from external API',
        query_type: 'api',
        api_endpoint: '/weather/current',
        api_method: 'GET',
        api_parameters: { city: 'New York', units: 'celsius' },
        parameters: [
          { name: 'city', type: 'string', required: true, default_value: 'New York' },
          { name: 'units', type: 'string', required: false, default_value: 'celsius' }
        ],
        is_scheduled: false,
        max_results: 1,
        timeout_seconds: 10,
        enable_caching: true,
        cache_ttl_seconds: 600,
        is_active: true,
      },
    ];

    const mockHistory = [
      {
        query: 'SELECT * FROM users WHERE active = true',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        executionTime: 145,
        rowCount: 234,
        status: 'success' as const,
      },
      {
        query: 'SELECT COUNT(*) FROM orders WHERE status = \'completed\'',
        timestamp: new Date(Date.now() - 900000).toISOString(),
        executionTime: 89,
        rowCount: 1,
        status: 'success' as const,
      },
      {
        query: 'SELECT * FROM products WHERE price > 100',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        executionTime: 256,
        rowCount: 45,
        status: 'error' as const,
      },
    ];

    setQueries(mockQueries);
    setQueryHistory(mockHistory);
  }, []);

  const executeQuery = async () => {
    if (!currentQuery.sql_query && !currentQuery.api_endpoint) {
      return;
    }

    setIsExecuting(true);
    setQueryResult(null);

    try {
      // Simulate query execution
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock result
      const mockResult: QueryResult = {
        data: [
          { id: 1, name: 'John Doe', email: 'john@example.com', active: true },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', active: true },
          { id: 3, name: 'Bob Johnson', email: 'bob@example.com', active: false },
        ],
        columns: ['id', 'name', 'email', 'active'],
        rowCount: 3,
        executionTime: Math.floor(Math.random() * 500) + 100,
        schema: {
          id: { type: 'number' },
          name: { type: 'string' },
          email: { type: 'string' },
          active: { type: 'boolean' },
        },
      };

      setQueryResult(mockResult);
      
      // Add to history
      setQueryHistory(prev => [{
        query: currentQuery.sql_query || 'API Request',
        timestamp: new Date().toISOString(),
        executionTime: mockResult.executionTime,
        rowCount: mockResult.rowCount,
        status: 'success',
      }, ...prev].slice(0, 20));

    } catch (error) {
      // Add failed query to history
      setQueryHistory(prev => [{
        query: currentQuery.sql_query || 'API Request',
        timestamp: new Date().toISOString(),
        executionTime: 0,
        rowCount: 0,
        status: 'error',
      }, ...prev].slice(0, 20));
    } finally {
      setIsExecuting(false);
    }
  };

  const saveQuery = () => {
    if (!currentQuery.name || !currentQuery.query_type) {
      return;
    }

    const newQuery: Query = {
      id: Date.now().toString(),
      name: currentQuery.name,
      description: currentQuery.description || '',
      query_type: currentQuery.query_type,
      sql_query: currentQuery.sql_query,
      api_endpoint: currentQuery.api_endpoint,
      api_method: currentQuery.api_method,
      api_parameters: currentQuery.api_parameters,
      parameters: currentQuery.parameters || [],
      is_scheduled: currentQuery.is_scheduled || false,
      schedule_cron: currentQuery.schedule_cron,
      max_results: currentQuery.max_results || 1000,
      timeout_seconds: currentQuery.timeout_seconds || 30,
      enable_caching: currentQuery.enable_caching || false,
      cache_ttl_seconds: currentQuery.cache_ttl_seconds || 3600,
      is_active: true,
    };

    setQueries(prev => [...prev, newQuery]);
    setSelectedQuery(newQuery);
  };

  const addParameter = () => {
    const newParam = {
      name: `param_${(currentQuery.parameters?.length || 0) + 1}`,
      type: 'string',
      required: false,
      default_value: '',
    };
    
    setCurrentQuery(prev => ({
      ...prev,
      parameters: [...(prev.parameters || []), newParam],
    }));
  };

  const updateParameter = (index: number, field: string, value: any) => {
    setCurrentQuery(prev => ({
      ...prev,
      parameters: prev.parameters?.map((param, i) => 
        i === index ? { ...param, [field]: value } : param
      ) || [],
    }));
  };

  const removeParameter = (index: number) => {
    setCurrentQuery(prev => ({
      ...prev,
      parameters: prev.parameters?.filter((_, i) => i !== index) || [],
    }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const downloadResults = () => {
    if (!queryResult) return;
    
    const csvContent = [
      queryResult.columns.join(','),
      ...queryResult.data.map(row => 
        queryResult.columns.map(col => {
          const value = row[col];
          return typeof value === 'string' ? `"${value}"` : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `query_results_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Query Builder</h2>
          <p className="text-muted-foreground">
            Build and execute queries against your data sources
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setActiveTab('history')}>
            <History className="h-4 w-4 mr-2" />
            History
          </Button>
          {dataSourceId ? (
            <Button onClick={saveQuery}>
              <Save className="h-4 w-4 mr-2" />
              Save Query
            </Button>
          ) : (
            <div className="text-sm text-muted-foreground">
              Select a data source to save queries
            </div>
          )}
        </div>
      </div>

      {/* Query Builder Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="design">Design</TabsTrigger>
          <TabsTrigger value="execute">Execute</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="design" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            {/* Query Type Selection */}
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle className="text-base">Query Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {QUERY_TYPES.map((type) => (
                  <div 
                    key={type.value}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      currentQuery.query_type === type.value 
                        ? 'border-primary bg-primary/5' 
                        : 'hover:border-muted-foreground/50'
                    }`}
                    onClick={() => setCurrentQuery(prev => ({ ...prev, query_type: type.value }))}
                  >
                    <div className="font-medium text-sm">{type.label}</div>
                    <div className="text-xs text-muted-foreground">{type.description}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Query Configuration */}
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle className="text-base">Query Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Basic Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="query_name">Query Name</Label>
                    <Input
                      id="query_name"
                      value={currentQuery.name || ''}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="My Query"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="query_description">Description</Label>
                    <Input
                      id="query_description"
                      value={currentQuery.description || ''}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Query description"
                    />
                  </div>
                </div>

                {/* Query Content */}
                {currentQuery.query_type === 'select' && (
                  <div className="space-y-2">
                    <Label htmlFor="sql_query">SQL Query</Label>
                    <Textarea
                      id="sql_query"
                      value={currentQuery.sql_query || ''}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, sql_query: e.target.value }))}
                      placeholder="SELECT * FROM table_name WHERE condition"
                      rows={6}
                    />
                  </div>
                )}

                {currentQuery.query_type === 'api' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="api_endpoint">API Endpoint</Label>
                        <Input
                          id="api_endpoint"
                          value={currentQuery.api_endpoint || ''}
                          onChange={(e) => setCurrentQuery(prev => ({ ...prev, api_endpoint: e.target.value }))}
                          placeholder="/api/data"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="api_method">HTTP Method</Label>
                        <Select value={currentQuery.api_method} onValueChange={(value) => setCurrentQuery(prev => ({ ...prev, api_method: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GET">GET</SelectItem>
                            <SelectItem value="POST">POST</SelectItem>
                            <SelectItem value="PUT">PUT</SelectItem>
                            <SelectItem value="DELETE">DELETE</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="api_parameters">API Parameters (JSON)</Label>
                      <Textarea
                        id="api_parameters"
                        value={JSON.stringify(currentQuery.api_parameters || {}, null, 2)}
                        onChange={(e) => {
                          try {
                            const parsed = JSON.parse(e.target.value);
                            setCurrentQuery(prev => ({ ...prev, api_parameters: parsed }));
                          } catch (error) {
                            // Invalid JSON, ignore for now
                          }
                        }}
                        placeholder='{"key": "value"}'
                        rows={4}
                      />
                    </div>
                  </div>
                )}

                {/* Parameters */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Query Parameters</Label>
                    <Button variant="outline" size="sm" onClick={addParameter}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Parameter
                    </Button>
                  </div>
                  
                  {(currentQuery.parameters || []).map((param, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 border rounded-lg">
                      <Input
                        value={param.name}
                        onChange={(e) => updateParameter(index, 'name', e.target.value)}
                        placeholder="parameter_name"
                        className="flex-1"
                      />
                      <Select value={param.type} onValueChange={(value) => updateParameter(index, 'type', value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {DATA_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={param.required}
                          onChange={(e) => updateParameter(index, 'required', e.target.checked)}
                          className="rounded"
                        />
                        <Label className="text-xs">Required</Label>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeParameter(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Execution Settings */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="max_results">Max Results</Label>
                    <Input
                      id="max_results"
                      type="number"
                      value={currentQuery.max_results || 1000}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, max_results: parseInt(e.target.value) }))}
                      min="1"
                      max="10000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeout_seconds">Timeout (seconds)</Label>
                    <Input
                      id="timeout_seconds"
                      type="number"
                      value={currentQuery.timeout_seconds || 30}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, timeout_seconds: parseInt(e.target.value) }))}
                      min="1"
                      max="300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cache_ttl">Cache TTL (seconds)</Label>
                    <Input
                      id="cache_ttl"
                      type="number"
                      value={currentQuery.cache_ttl_seconds || 3600}
                      onChange={(e) => setCurrentQuery(prev => ({ ...prev, cache_ttl_seconds: parseInt(e.target.value) }))}
                      min="60"
                      max="86400"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="execute" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {/* Query Editor */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Query Editor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={currentQuery.sql_query || currentQuery.api_endpoint || ''}
                  onChange={(e) => setCurrentQuery(prev => ({ 
                    ...prev, 
                    sql_query: e.target.value 
                  }))}
                  placeholder="Enter your query here..."
                  rows={12}
                  className="font-mono text-sm"
                />
                
                <div className="flex items-center space-x-2">
                  <Button 
                    onClick={executeQuery}
                    disabled={isExecuting || !dataSourceId}
                    className="flex-1"
                  >
                    {isExecuting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Executing...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Execute Query
                      </>
                    )}
                  </Button>
                  
                  {queryResult && (
                    <Button variant="outline" onClick={downloadResults}>
                      <Download className="h-4 w-4 mr-2" />
                      Download CSV
                    </Button>
                  )}
                </div>

                {/* Execution Results */}
                {queryResult && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Badge variant="outline" className="flex items-center space-x-1">
                          <Users className="h-3 w-3" />
                          <span>{queryResult.rowCount} rows</span>
                        </Badge>
                        <Badge variant="outline" className="flex items-center space-x-1">
                          <Clock className="h-3 w-3" />
                          <span>{queryResult.executionTime}ms</span>
                        </Badge>
                      </div>
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>

                    <ScrollArea className="h-96 border rounded">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {queryResult.columns.map((column) => (
                              <TableHead key={column} className="font-medium">
                                {column}
                              </TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {queryResult.data.map((row, index) => (
                            <TableRow key={index}>
                              {queryResult.columns.map((column) => (
                                <TableCell key={column} className="font-mono text-xs">
                                  {typeof row[column] === 'object' 
                                    ? JSON.stringify(row[column])
                                    : String(row[column])
                                  }
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </div>
                )}

                {isExecuting && (
                  <Alert>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <AlertDescription>
                      Executing query... Please wait for results.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Saved Queries */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Saved Queries</CardTitle>
                <CardDescription>
                  Your previously saved queries
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <ScrollArea className="h-96">
                  {queries.map((query) => (
                    <div
                      key={query.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedQuery?.id === query.id 
                          ? 'border-primary bg-primary/5' 
                          : 'hover:border-muted-foreground/50'
                      }`}
                      onClick={() => {
                        setSelectedQuery(query);
                        setCurrentQuery(query);
                      }}
                    >
                      <div className="font-medium text-sm">{query.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-2">
                        {query.description}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="outline" className="text-xs">
                          {query.query_type}
                        </Badge>
                        {query.is_scheduled && (
                          <Badge variant="default" className="text-xs">
                            <BarChart3 className="h-3 w-3 mr-1" />
                            Scheduled
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Query History</CardTitle>
              <CardDescription>
                Recent query executions and their results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-2">
                  {queryHistory.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center space-x-2">
                          {item.status === 'success' ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          <code className="text-sm bg-muted px-2 py-1 rounded flex-1">
                            {item.query}
                          </code>
                        </div>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>{formatDate(item.timestamp)}</span>
                          {item.executionTime > 0 && (
                            <span>{item.executionTime}ms</span>
                          )}
                          {item.rowCount > 0 && (
                            <span>{item.rowCount} rows</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}