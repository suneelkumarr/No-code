import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Save, 
  Copy, 
  Share, 
  Database,
  Code,
  BarChart3,
  Filter,
  Settings,
  Clock,
  Users,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ReportDefinition } from './types';

interface ReportBuilderProps {
  reports: ReportDefinition[];
  onReportCreate: (report: ReportDefinition) => void;
  onReportUpdate: (report: ReportDefinition) => void;
  userId: number;
}

const ReportBuilder: React.FC<ReportBuilderProps> = ({
  reports,
  onReportCreate,
  onReportUpdate,
  userId
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('create');
  const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<any>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    query_sql: '',
    report_type: 'custom' as const,
    config_data: {},
    parameters: {}
  });

  const [sqlExamples] = useState([
    {
      name: 'Sales Summary',
      description: 'Total sales by month',
      query: `SELECT 
  DATE_TRUNC('month', date) as month,
  SUM(amount) as total_sales,
  COUNT(*) as transaction_count
FROM sales 
WHERE date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', date)
ORDER BY month DESC`
    },
    {
      name: 'Customer Analytics',
      description: 'Customer demographics and behavior',
      query: `SELECT 
  c.segment,
  COUNT(c.id) as customer_count,
  AVG(o.total_amount) as avg_order_value,
  COUNT(o.id) as order_count
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE c.created_at >= CURRENT_DATE - INTERVAL '6 months'
GROUP BY c.segment
ORDER BY customer_count DESC`
    },
    {
      name: 'Product Performance',
      description: 'Top performing products',
      query: `SELECT 
  p.name as product_name,
  p.category,
  SUM(s.quantity) as units_sold,
  SUM(s.amount) as total_revenue,
  AVG(s.amount / s.quantity) as avg_price
FROM products p
JOIN sales s ON p.id = s.product_id
WHERE s.date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.id, p.name, p.category
ORDER BY total_revenue DESC
LIMIT 20`
    },
    {
      name: 'Time Series Analysis',
      description: 'Daily metrics with moving averages',
      query: `WITH daily_metrics AS (
  SELECT 
    DATE(date) as day,
    SUM(amount) as daily_revenue,
    COUNT(*) as transactions,
    AVG(amount) as avg_transaction
  FROM sales 
  WHERE date >= CURRENT_DATE - INTERVAL '30 days'
  GROUP BY DATE(date)
)
SELECT 
  day,
  daily_revenue,
  transactions,
  avg_transaction,
  AVG(daily_revenue) OVER (
    ORDER BY day 
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ) as moving_avg_7d
FROM daily_metrics
ORDER BY day ASC`
    }
  ]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const reportData: ReportDefinition = {
        ...formData,
        config_data: {
          ...formData.config_data,
          created_by: userId
        },
        created_by: userId
      };

      const response = await fetch('/api/analytics/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      });

      if (response.ok) {
        const createdReport = await response.json();
        onReportCreate(createdReport);
        
        // Reset form
        setFormData({
          name: '',
          description: '',
          query_sql: '',
          report_type: 'custom',
          config_data: {},
          parameters: {}
        });
        
        toast({
          title: "Report Created",
          description: "Your report has been created successfully.",
        });
      } else {
        throw new Error('Failed to create report');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create report. Please check your query.",
        variant: "destructive"
      });
    }
  };

  const executeReport = async (report: ReportDefinition) => {
    setIsExecuting(true);
    setExecutionError(null);
    
    try {
      const response = await fetch(`/api/analytics/reports/${report.id}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      const result = await response.json();
      
      if (response.ok) {
        setExecutionResults(result.result_data);
        toast({
          title: "Report Executed",
          description: `Report completed in ${result.execution_time_ms}ms`,
        });
      } else {
        setExecutionError(result.error_message || 'Execution failed');
      }
    } catch (error) {
      setExecutionError('Failed to execute report');
    } finally {
      setIsExecuting(false);
    }
  };

  const duplicateReport = async (report: ReportDefinition) => {
    const duplicateData = {
      ...report,
      name: `${report.name} (Copy)`,
      id: undefined
    };
    
    try {
      const response = await fetch('/api/analytics/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(duplicateData)
      });

      if (response.ok) {
        const newReport = await response.json();
        onReportCreate(newReport);
        toast({
          title: "Report Duplicated",
          description: "Report has been duplicated successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to duplicate report.",
        variant: "destructive"
      });
    }
  };

  const deleteReport = async (reportId: number) => {
    try {
      const response = await fetch(`/api/analytics/reports/${reportId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        onReportUpdate({ id: reportId } as ReportDefinition);
        toast({
          title: "Report Deleted",
          description: "Report has been deleted successfully.",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete report.",
        variant: "destructive"
      });
    }
  };

  const loadExampleQuery = (example: typeof sqlExamples[0]) => {
    setFormData(prev => ({
      ...prev,
      name: example.name,
      description: example.description,
      query_sql: example.query
    }));
  };

  const formatResultData = (data: any[]) => {
    if (!data || data.length === 0) return [];

    const headers = Object.keys(data[0]);
    const maxRows = Math.min(data.length, 100); // Limit display to 100 rows
    
    return {
      headers,
      rows: data.slice(0, maxRows),
      totalRows: data.length,
      truncated: data.length > maxRows
    };
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'dashboard': return 'bg-blue-100 text-blue-800';
      case 'template': return 'bg-green-100 text-green-800';
      case 'custom': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Report Builder</h2>
          <p className="text-gray-600">Create and manage custom reports with SQL queries</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="create">Create Report</TabsTrigger>
          <TabsTrigger value="manage">Manage Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
        </TabsList>

        {/* Create Report Tab */}
        <TabsContent value="create" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Query Builder */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>SQL Query Builder</CardTitle>
                  <CardDescription>
                    Write custom SQL queries to fetch and analyze your data
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Report Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="Enter report name"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="report_type">Report Type</Label>
                        <Select 
                          value={formData.report_type} 
                          onValueChange={(value: any) => setFormData(prev => ({ ...prev, report_type: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="custom">Custom Report</SelectItem>
                            <SelectItem value="dashboard">Dashboard Widget</SelectItem>
                            <SelectItem value="template">Template</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Brief description of the report"
                      />
                    </div>

                    <div>
                      <Label htmlFor="query_sql">SQL Query</Label>
                      <Textarea
                        id="query_sql"
                        value={formData.query_sql}
                        onChange={(e) => setFormData(prev => ({ ...prev, query_sql: e.target.value }))}
                        placeholder="Write your SQL query here..."
                        rows={12}
                        className="font-mono text-sm"
                        required
                      />
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-sm text-gray-600">
                          Supports PostgreSQL syntax with advanced analytics functions
                        </span>
                        <Badge variant="secondary">
                          {formData.query_sql.split('\n').length} lines
                        </Badge>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-4">
                      <Button type="button" variant="outline">
                        Preview Query
                      </Button>
                      <Button type="submit">
                        <Save className="h-4 w-4 mr-2" />
                        Save Report
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Query Examples and Tools */}
            <div className="space-y-6">
              {/* SQL Examples */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Code className="h-4 w-4" />
                    <span>Query Examples</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {sqlExamples.map((example, index) => (
                      <div key={index} className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                           onClick={() => loadExampleQuery(example)}>
                        <div className="font-medium text-sm">{example.name}</div>
                        <div className="text-xs text-gray-600">{example.description}</div>
                        <Badge variant="outline" className="mt-1">Click to load</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Database className="h-4 w-4 mr-2" />
                    Test Connection
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Validate Query
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Filter className="h-4 w-4 mr-2" />
                    Add Parameters
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="h-4 w-4 mr-2" />
                    Advanced Options
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Manage Reports Tab */}
        <TabsContent value="manage" className="space-y-6">
          <div className="space-y-4">
            {reports.map((report) => (
              <Card key={report.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold">{report.name}</h3>
                        <Badge className={getTypeColor(report.report_type)}>
                          {report.report_type}
                        </Badge>
                        {report.is_scheduled && (
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />
                            Scheduled
                          </Badge>
                        )}
                      </div>
                      {report.description && (
                        <p className="text-gray-600 mt-1">{report.description}</p>
                      )}
                      <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                        <span>ID: {report.id}</span>
                        <span>Created: {new Date(report.created_at!).toLocaleDateString()}</span>
                        <span>Updated: {new Date(report.updated_at!).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => executeReport(report)}
                        disabled={isExecuting}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        {isExecuting ? 'Running...' : 'Execute'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => duplicateReport(report)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedReport(report)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => deleteReport(report.id!)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {executionResults && selectedReport?.id === report.id && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">Execution Results</h4>
                      {executionError ? (
                        <div className="flex items-center space-x-2 text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{executionError}</span>
                        </div>
                      ) : (
                        <div className="text-sm">
                          <p>Total rows: {formatResultData(executionResults).totalRows}</p>
                          {formatResultData(executionResults).truncated && (
                            <p className="text-gray-600">
                              Showing first {formatResultData(executionResults).rows.length} rows
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {reports.length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Yet</h3>
                  <p className="text-gray-600 mb-4">Create your first report to get started</p>
                  <Button onClick={() => setActiveTab('create')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Report
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Report Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Report Templates</CardTitle>
              <CardDescription>
                Pre-built report templates for common analytics scenarios
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    name: 'Sales Performance',
                    description: 'Comprehensive sales analytics with KPIs and trends',
                    icon: BarChart3,
                    category: 'Business'
                  },
                  {
                    name: 'Customer Analysis',
                    description: 'Customer behavior and segmentation insights',
                    icon: Users,
                    category: 'Customer'
                  },
                  {
                    name: 'Financial Dashboard',
                    description: 'Revenue, expenses, and financial KPIs',
                    icon: Database,
                    category: 'Finance'
                  },
                  {
                    name: 'Marketing ROI',
                    description: 'Campaign performance and ROI tracking',
                    icon: TrendingUp,
                    category: 'Marketing'
                  },
                  {
                    name: 'Operational Metrics',
                    description: 'Process efficiency and performance metrics',
                    icon: Settings,
                    category: 'Operations'
                  },
                  {
                    name: 'Custom Template',
                    description: 'Start from scratch with your own design',
                    icon: Plus,
                    category: 'Custom'
                  }
                ].map((template, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3 mb-3">
                      <template.icon className="h-6 w-6 text-blue-500" />
                      <div>
                        <h3 className="font-medium">{template.name}</h3>
                        <Badge variant="outline">{template.category}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{template.description}</p>
                    <Button size="sm" className="mt-3 w-full">
                      Use Template
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportBuilder;