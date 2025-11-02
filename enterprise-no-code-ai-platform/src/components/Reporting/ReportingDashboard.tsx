/**
 * Main Reporting Dashboard Component
 * Entry point for all reporting and BI functionality
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Share2, 
  Settings, 
  Plus,
  Filter,
  Download,
  Play
} from 'lucide-react';

import { ReportBuilder } from './ReportBuilder';
import { InteractiveDashboard } from './InteractiveDashboard';
import { ExecutiveDashboard } from './ExecutiveDashboard';
import { DataSourceManager } from './DataSourceManager';
import { ReportScheduler } from './ReportScheduler';
import { ReportSharing } from './ReportSharing';
import { VisualizationLibrary } from './VisualizationLibrary';
import { ReportVersions } from './ReportVersions';
import { PerformanceMonitor } from './PerformanceMonitor';
import { ReportTemplates } from './ReportTemplates';

import { Card } from '../../../ui/card';
import { Button } from '../../../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs';
import { Badge } from '../../../ui/badge';
import { Input } from '../../../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../ui/select';

interface Report {
  id: string;
  name: string;
  type: 'standard' | 'dashboard' | 'executive' | 'scheduled';
  description?: string;
  createdAt: string;
  lastModified: string;
  status: 'draft' | 'published' | 'scheduled';
  category?: string;
  tags: string[];
  executionCount: number;
  averageExecutionTime: number;
}

interface DashboardData {
  kpis: KPI[];
  trends: TrendData[];
  alerts: Alert[];
  summary: DashboardSummary;
}

interface KPI {
  name: string;
  value: number;
  type: 'revenue' | 'conversion' | 'growth' | 'performance';
  trend: 'up' | 'down' | 'stable';
  target: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface TrendData {
  metric: string;
  date: string;
  value: number;
  type: string;
}

interface Alert {
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  createdAt: string;
  metric: string;
}

interface DashboardSummary {
  totalKPIs: number;
  alertsCount: number;
  criticalAlerts: number;
  healthyKPIs: number;
  lastUpdated: string;
}

export const ReportingDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [reports, setReports] = useState<Report[]>([]);
  const [dashboards, setDashboards] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadReportingData();
  }, []);

  const loadReportingData = async () => {
    try {
      setLoading(true);
      
      // Load reports
      const reportsResponse = await fetch('/api/reports');
      const reportsData = await reportsResponse.json();
      setReports(reportsData.reports || []);

      // Load dashboard data
      const dashboardResponse = await fetch('/api/reporting/dashboard');
      const dashboardData = await dashboardResponse.json();
      setDashboards(dashboardData);

    } catch (error) {
      console.error('Failed to load reporting data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = filterType === 'all' || report.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: Report['status']) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatExecutionTime = (time: number) => {
    if (time < 1000) return `${time}ms`;
    return `${(time / 1000).toFixed(1)}s`;
  };

  const handleCreateReport = async (type: 'standard' | 'dashboard' | 'executive') => {
    setShowCreateModal(true);
    // The actual creation will be handled by the ReportBuilder component
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="reporting-dashboard space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reporting & Business Intelligence</h1>
          <p className="text-gray-600 mt-1">
            Create, manage, and analyze business reports with advanced visualizations
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => handleCreateReport('standard')}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Report
          </Button>
          <Button
            variant="outline"
            onClick={() => handleCreateReport('dashboard')}
            className="flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            New Dashboard
          </Button>
          <Button
            onClick={() => handleCreateReport('executive')}
            className="flex items-center gap-2"
          >
            <TrendingUp className="h-4 w-4" />
            Executive Dashboard
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      {dashboards && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Reports</p>
                <p className="text-3xl font-bold text-gray-900">{reports.length}</p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Dashboards</p>
                <p className="text-3xl font-bold text-gray-900">
                  {reports.filter(r => r.type === 'dashboard').length}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Scheduled Reports</p>
                <p className="text-3xl font-bold text-gray-900">
                  {reports.filter(r => r.status === 'scheduled').length}
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Data Sources</p>
                <p className="text-3xl font-bold text-gray-900">12</p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Settings className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="dashboards">Dashboards</TabsTrigger>
          <TabsTrigger value="data-sources">Data Sources</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Executive KPIs */}
          {dashboards && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {dashboards.kpis.map((kpi, index) => (
                <Card key={index} className="p-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-600">{kpi.name}</p>
                      <Badge 
                        variant={kpi.status === 'healthy' ? 'default' : kpi.status === 'warning' ? 'secondary' : 'destructive'}
                        className="text-xs"
                      >
                        {kpi.status}
                      </Badge>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">
                          {kpi.value.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          Target: {kpi.target.toLocaleString()}
                        </p>
                      </div>
                      <div className={`flex items-center text-sm ${
                        kpi.trend === 'up' ? 'text-green-600' : 
                        kpi.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {kpi.trend === 'up' ? '↗' : kpi.trend === 'down' ? '↘' : '→'}
                        {Math.abs(((kpi.value - kpi.target) / kpi.target) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Recent Reports */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Recent Reports</h3>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </div>
            <div className="space-y-3">
              {reports.slice(0, 5).map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{report.name}</p>
                      <p className="text-sm text-gray-500">
                        {report.executionCount} runs • Avg: {formatExecutionTime(report.averageExecutionTime)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(report.status)}>
                      {report.status}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                  <SelectItem value="executive">Executive</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          {/* Reports List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <Card key={report.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{report.name}</h3>
                        <p className="text-sm text-gray-500">{report.type}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(report.status)}>
                      {report.status}
                    </Badge>
                  </div>
                  
                  {report.description && (
                    <p className="text-sm text-gray-600">{report.description}</p>
                  )}
                  
                  <div className="flex flex-wrap gap-1">
                    {report.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {report.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{report.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{report.executionCount} runs</span>
                    <span>{formatExecutionTime(report.averageExecutionTime)} avg</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      Edit
                    </Button>
                    <Button variant="outline" size="sm">
                      <Share2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="dashboards">
          <InteractiveDashboard />
        </TabsContent>

        <TabsContent value="data-sources">
          <DataSourceManager />
        </TabsContent>

        <TabsContent value="templates">
          <ReportTemplates />
        </TabsContent>

        <TabsContent value="analytics">
          <PerformanceMonitor />
        </TabsContent>
      </Tabs>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
            <ReportBuilder 
              onClose={() => setShowCreateModal(false)}
              onSave={() => {
                setShowCreateModal(false);
                loadReportingData();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};