/**
 * Performance Monitor Component
 * Query performance monitoring and optimization recommendations
 */

import React, { useState, useEffect } from 'react';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle,
  Database,
  Search,
  Filter,
  RefreshCw,
  Download,
  Eye,
  BarChart3,
  LineChart,
  PieChart,
  Target,
  AlertCircle,
  XCircle,
  Settings
} from 'lucide-react';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Input } from '../../../ui/input';
import { Label } from '../../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';
import { Badge } from '../../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Progress } from '../../../ui/progress';
import { LineChart as LineChartComponent } from './charts/LineChart';
import { BarChart } from './charts/BarChart';

interface QueryPerformance {
  id: string;
  queryId: string;
  query: string;
  reportName: string;
  executionTime: number;
  rowCount: number;
  cached: boolean;
  hasErrors: boolean;
  timestamp: string;
  dataSource: string;
  userId: string;
  userName: string;
  parameters?: Record<string, any>;
  errorMessage?: string;
  optimizationSuggestions?: string[];
}

interface PerformanceMetrics {
  totalQueries: number;
  averageExecutionTime: number;
  slowQueries: number;
  errorRate: number;
  cacheHitRate: number;
  topSlowQueries: QueryPerformance[];
  trendData: {
    period: string;
    avgExecutionTime: number;
    queryCount: number;
    errorRate: number;
  }[];
}

interface OptimizationRecommendation {
  id: string;
  type: 'index' | 'query' | 'cache' | 'data';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  impact: string;
  effort: 'low' | 'medium' | 'high';
  estimatedImprovement: number;
  affectedQueries: string[];
  recommendedActions: string[];
  documentation?: string;
}

interface DataSourceHealth {
  id: string;
  name: string;
  type: string;
  avgResponseTime: number;
  errorRate: number;
  connectionPoolUsage: number;
  lastOptimization: string;
  recommendations: OptimizationRecommendation[];
}

export const PerformanceMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [queryHistory, setQueryHistory] = useState<QueryPerformance[]>([]);
  const [recommendations, setRecommendations] = useState<OptimizationRecommendation[]>([]);
  const [dataSourceHealth, setDataSourceHealth] = useState<DataSourceHealth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadPerformanceData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadPerformanceData, 30000);
    return () => clearInterval(interval);
  }, [selectedTimeRange]);

  const loadPerformanceData = async () => {
    try {
      setIsLoading(true);
      
      const [metricsResponse, historyResponse, recommendationsResponse, healthResponse] = await Promise.all([
        fetch(`/api/performance/metrics?timeRange=${selectedTimeRange}`),
        fetch(`/api/performance/queries?timeRange=${selectedTimeRange}&limit=100`),
        fetch(`/api/performance/recommendations`),
        fetch(`/api/performance/data-source-health`)
      ]);

      if (metricsResponse.ok) {
        const metricsData = await metricsResponse.json();
        setMetrics(metricsData);
      }

      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setQueryHistory(historyData.queries || []);
      }

      if (recommendationsResponse.ok) {
        const recommendationsData = await recommendationsResponse.json();
        setRecommendations(recommendationsData.recommendations || []);
      }

      if (healthResponse.ok) {
        const healthData = await healthResponse.json();
        setDataSourceHealth(healthData.health || []);
      }
    } catch (error) {
      console.error('Failed to load performance data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyOptimization = async (recommendationId: string) => {
    try {
      await fetch(`/api/performance/recommendations/${recommendationId}/apply`, {
        method: 'POST'
      });
      
      // Refresh data after applying optimization
      setTimeout(loadPerformanceData, 2000);
    } catch (error) {
      console.error('Failed to apply optimization:', error);
    }
  };

  const handleExportReport = async (format: 'pdf' | 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/performance/export?format=${format}&timeRange=${selectedTimeRange}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `performance-report-${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  const getSeverityColor = (severity: OptimizationRecommendation['severity']) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: OptimizationRecommendation['severity']) => {
    switch (severity) {
      case 'critical': return <XCircle className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'info': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getEffortColor = (effort: OptimizationRecommendation['effort']) => {
    switch (effort) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatExecutionTime = (time: number) => {
    if (time < 1000) return `${time}ms`;
    if (time < 60000) return `${(time / 1000).toFixed(1)}s`;
    return `${(time / 60000).toFixed(1)}m`;
  };

  const filteredQueries = queryHistory.filter(query => {
    const matchesSearch = query.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         query.reportName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'slow' && query.executionTime > 5000) ||
                         (filterType === 'errors' && query.hasErrors) ||
                         (filterType === 'cached' && query.cached);
    
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="performance-monitor space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Performance Monitor</h1>
          <p className="text-gray-600 mt-1">
            Monitor query performance and optimize report efficiency
          </p>
        </div>
        
        <div className="flex gap-3">
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={loadPerformanceData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button onClick={() => handleExportReport('pdf')} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Queries</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.totalQueries.toLocaleString()}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Execution</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatExecutionTime(metrics.averageExecutionTime)}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Slow Queries</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.slowQueries}</p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Error Rate</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.errorRate.toFixed(1)}%</p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cache Hit Rate</p>
                <p className="text-3xl font-bold text-gray-900">{metrics.cacheHitRate.toFixed(1)}%</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="queries">Query History</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          <TabsTrigger value="health">Data Source Health</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Performance Trends */}
          {metrics && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h3>
              <div className="h-80">
                <LineChartComponent
                  data={metrics.trendData.map(d => ({
                    name: d.period,
                    value: d.avgExecutionTime
                  }))}
                  color="#3B82F6"
                />
              </div>
            </Card>
          )}

          {/* Top Slow Queries */}
          {metrics && metrics.topSlowQueries.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Slow Queries</h3>
              <div className="space-y-3">
                {metrics.topSlowQueries.slice(0, 5).map((query) => (
                  <div key={query.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant="outline">{query.reportName}</Badge>
                        <span className="text-sm text-gray-600">
                          {formatExecutionTime(query.executionTime)}
                        </span>
                        {query.cached && (
                          <Badge variant="secondary" className="text-xs">Cached</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 font-mono truncate max-w-md">
                        {query.query.substring(0, 100)}...
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {new Date(query.timestamp).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        {query.rowCount.toLocaleString()} rows
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Optimization Recommendations Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Critical Issues</h3>
                <Badge className={getSeverityColor('critical')}>
                  {recommendations.filter(r => r.severity === 'critical').length}
                </Badge>
              </div>
              <div className="space-y-2">
                {recommendations.filter(r => r.severity === 'critical').slice(0, 3).map((rec) => (
                  <div key={rec.id} className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span className="text-sm text-gray-700">{rec.title}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Potential Savings</h3>
                <Badge variant="secondary">
                  {recommendations.length} optimizations
                </Badge>
              </div>
              <div className="space-y-2">
                {recommendations.slice(0, 3).map((rec) => (
                  <div key={rec.id} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{rec.title}</span>
                    <span className="text-sm font-medium text-green-600">
                      {rec.estimatedImprovement}% faster
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="queries" className="space-y-6">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search queries..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Queries</SelectItem>
                  <SelectItem value="slow">Slow (&gt;5s)</SelectItem>
                  <SelectItem value="errors">With Errors</SelectItem>
                  <SelectItem value="cached">Cached</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Query History */}
          <Card className="p-6">
            <div className="space-y-4">
              {filteredQueries.map((query) => (
                <div key={query.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant="outline">{query.reportName}</Badge>
                        <span className="text-sm font-mono">
                          {formatExecutionTime(query.executionTime)}
                        </span>
                        {query.cached && (
                          <Badge variant="secondary" className="text-xs">Cached</Badge>
                        )}
                        {query.hasErrors && (
                          <Badge variant="destructive" className="text-xs">Error</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 font-mono mb-2">
                        {query.query.length > 200 ? `${query.query.substring(0, 200)}...` : query.query}
                      </p>
                      {query.errorMessage && (
                        <p className="text-sm text-red-600 mb-2">{query.errorMessage}</p>
                      )}
                      {query.optimizationSuggestions && query.optimizationSuggestions.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-600">Suggestions:</p>
                          {query.optimizationSuggestions.slice(0, 2).map((suggestion, index) => (
                            <p key={index} className="text-xs text-blue-600">• {suggestion}</p>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right text-sm text-gray-500">
                      <p>{new Date(query.timestamp).toLocaleString()}</p>
                      <p>{query.rowCount.toLocaleString()} rows</p>
                      <p>{query.dataSource}</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredQueries.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Database className="h-8 w-8 mx-auto mb-2" />
                  <p>No queries found for the selected criteria</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Optimization Recommendations</h3>
              <Button variant="outline" onClick={loadPerformanceData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            <div className="space-y-4">
              {recommendations.map((recommendation) => (
                <div key={recommendation.id} className={`border rounded-lg p-6 ${getSeverityColor(recommendation.severity)}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getSeverityIcon(recommendation.severity)}
                      <div>
                        <h4 className="font-semibold text-gray-900">{recommendation.title}</h4>
                        <p className="text-sm text-gray-600">{recommendation.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={getEffortColor(recommendation.effort)}>
                        {recommendation.effort} effort
                      </Badge>
                      <p className="text-sm text-gray-600 mt-1">
                        ~{recommendation.estimatedImprovement}% faster
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Impact</h5>
                      <p className="text-sm text-gray-600">{recommendation.impact}</p>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900 mb-2">Affected Queries</h5>
                      <p className="text-sm text-gray-600">{recommendation.affectedQueries.length} queries</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h5 className="font-medium text-gray-900 mb-2">Recommended Actions</h5>
                    <ul className="list-disc list-inside space-y-1">
                      {recommendation.recommendedActions.map((action, index) => (
                        <li key={index} className="text-sm text-gray-600">{action}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                      <Badge variant="outline">{recommendation.type}</Badge>
                      <Badge variant="outline">Severity: {recommendation.severity}</Badge>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleApplyOptimization(recommendation.id)}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Apply
                    </Button>
                  </div>
                </div>
              ))}

              {recommendations.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <p>No optimization recommendations at this time</p>
                  <p className="text-sm">Your queries are performing well!</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dataSourceHealth.map((source) => (
              <Card key={source.id} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Database className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{source.name}</h3>
                      <p className="text-sm text-gray-500">{source.type}</p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {source.avgResponseTime}ms avg
                  </Badge>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Error Rate</span>
                    <span className="text-sm font-medium">{source.errorRate.toFixed(2)}%</span>
                  </div>
                  <Progress value={source.errorRate} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Connection Pool</span>
                    <span className="text-sm font-medium">{source.connectionPoolUsage.toFixed(0)}%</span>
                  </div>
                  <Progress value={source.connectionPoolUsage} className="h-2" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900 text-sm">Recommendations</h4>
                  {source.recommendations.slice(0, 2).map((rec) => (
                    <div key={rec.id} className="flex items-center space-x-2">
                      {getSeverityIcon(rec.severity)}
                      <span className="text-sm text-gray-600">{rec.title}</span>
                    </div>
                  ))}
                  {source.recommendations.length === 0 && (
                    <p className="text-sm text-gray-500">No recommendations</p>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Last optimized: {new Date(source.lastOptimization).toLocaleDateString()}
                  </span>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};