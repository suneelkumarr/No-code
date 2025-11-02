import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  FileText,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  RefreshCw
} from 'lucide-react';

interface SyncReport {
  id: string;
  report_type: 'daily' | 'weekly' | 'monthly' | 'custom';
  title: string;
  description: string;
  generated_at: string;
  generated_by: string;
  date_range: {
    start_date: string;
    end_date: string;
  };
  metrics: {
    total_syncs: number;
    successful_syncs: number;
    failed_syncs: number;
    total_records_processed: number;
    conflict_rate: number;
    average_sync_time: number;
    uptime_percentage: number;
  };
  performance_data: {
    sync_frequency: Record<string, number>;
    record_processing_rate: Record<string, number>;
    error_distribution: Record<string, number>;
  };
  recommendations: string[];
  status: 'generating' | 'completed' | 'failed';
  file_url?: string;
}

export const SyncReports: React.FC = () => {
  const [reports, setReports] = useState<SyncReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<SyncReport | null>(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch('/api/data-sync/reports');
      if (response.ok) {
        const reportsData = await response.json();
        setReports(reportsData);
      } else {
        // Mock data for demonstration
        setReports([
          {
            id: '1',
            report_type: 'daily',
            title: 'Daily Sync Report - November 1, 2025',
            description: 'Comprehensive daily synchronization performance report',
            generated_at: '2025-11-01T19:00:00Z',
            generated_by: 'system',
            date_range: {
              start_date: '2025-11-01T00:00:00Z',
              end_date: '2025-11-01T23:59:59Z'
            },
            metrics: {
              total_syncs: 24,
              successful_syncs: 22,
              failed_syncs: 2,
              total_records_processed: 125000,
              conflict_rate: 2.3,
              average_sync_time: 45.6,
              uptime_percentage: 98.7
            },
            performance_data: {
              sync_frequency: {
                'User Database Sync': 8,
                'Product Catalog Sync': 1,
                'Analytics Data Pipeline': 1
              },
              record_processing_rate: {
                'User Database Sync': 156,
                'Product Catalog Sync': 89,
                'Analytics Data Pipeline': 234
              },
              error_distribution: {
                'Connection Timeout': 1,
                'Data Validation Error': 1
              }
            },
            recommendations: [
              'Review connection timeout issues for external API',
              'Implement retry mechanism for failed syncs',
              'Consider upgrading database connection pool'
            ],
            status: 'completed',
            file_url: '/reports/daily-2025-11-01.pdf'
          },
          {
            id: '2',
            report_type: 'weekly',
            title: 'Weekly Sync Report - Week 44, 2025',
            description: 'Weekly performance analysis and trend report',
            generated_at: '2025-11-01T18:00:00Z',
            generated_by: 'admin',
            date_range: {
              start_date: '2025-10-26T00:00:00Z',
              end_date: '2025-11-01T23:59:59Z'
            },
            metrics: {
              total_syncs: 147,
              successful_syncs: 142,
              failed_syncs: 5,
              total_records_processed: 875000,
              conflict_rate: 1.8,
              average_sync_time: 42.3,
              uptime_percentage: 99.1
            },
            performance_data: {
              sync_frequency: {
                'User Database Sync': 56,
                'Product Catalog Sync': 7,
                'Analytics Data Pipeline': 7
              },
              record_processing_rate: {
                'User Database Sync': 145,
                'Product Catalog Sync': 92,
                'Analytics Data Pipeline': 218
              },
              error_distribution: {
                'Connection Timeout': 2,
                'Data Validation Error': 2,
                'Schema Mismatch': 1
              }
            },
            recommendations: [
              'Performance improvement of 12% compared to previous week',
              'Schema validation errors require attention',
              'Consider implementing data quality checks'
            ],
            status: 'completed',
            file_url: '/reports/weekly-2025-44.pdf'
          },
          {
            id: '3',
            report_type: 'monthly',
            title: 'Monthly Sync Report - October 2025',
            description: 'Comprehensive monthly synchronization analysis',
            generated_at: '2025-10-31T23:30:00Z',
            generated_by: 'system',
            date_range: {
              start_date: '2025-10-01T00:00:00Z',
              end_date: '2025-10-31T23:59:59Z'
            },
            metrics: {
              total_syncs: 612,
              successful_syncs: 598,
              failed_syncs: 14,
              total_records_processed: 3850000,
              conflict_rate: 2.1,
              average_sync_time: 38.9,
              uptime_percentage: 97.7
            },
            performance_data: {
              sync_frequency: {
                'User Database Sync': 248,
                'Product Catalog Sync': 31,
                'Analytics Data Pipeline': 31
              },
              record_processing_rate: {
                'User Database Sync': 138,
                'Product Catalog Sync': 87,
                'Analytics Data Pipeline': 205
              },
              error_distribution: {
                'Connection Timeout': 6,
                'Data Validation Error': 5,
                'Schema Mismatch': 2,
                'Permission Denied': 1
              }
            },
            recommendations: [
              'Monthly performance stable with slight improvement in uptime',
              'Connection timeout issues persist, consider infrastructure review',
              'Data validation errors increased by 15%, implement pre-sync validation',
              'Overall system health good, continue monitoring'
            ],
            status: 'completed',
            file_url: '/reports/monthly-2025-10.pdf'
          },
          {
            id: '4',
            report_type: 'daily',
            title: 'Daily Sync Report - October 31, 2025',
            description: 'End of month performance summary',
            generated_at: '2025-10-31T23:59:00Z',
            generated_by: 'system',
            date_range: {
              start_date: '2025-10-31T00:00:00Z',
              end_date: '2025-10-31T23:59:59Z'
            },
            metrics: {
              total_syncs: 18,
              successful_syncs: 17,
              failed_syncs: 1,
              total_records_processed: 98000,
              conflict_rate: 1.9,
              average_sync_time: 41.2,
              uptime_percentage: 99.2
            },
            performance_data: {
              sync_frequency: {
                'User Database Sync': 6,
                'Product Catalog Sync': 1,
                'Analytics Data Pipeline': 1
              },
              record_processing_rate: {
                'User Database Sync': 162,
                'Product Catalog Sync': 94,
                'Analytics Data Pipeline': 227
              },
              error_distribution: {
                'Connection Timeout': 1
              }
            },
            recommendations: [
              'Excellent daily performance with 99.2% uptime',
              'Single connection timeout issue resolved automatically',
              'Processing rates improved compared to daily average'
            ],
            status: 'completed',
            file_url: '/reports/daily-2025-10-31.pdf'
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReport = async (reportType: string) => {
    try {
      // API call to generate new report
      console.log('Generating report:', reportType);
      
      // Simulate report generation
      const newReport: SyncReport = {
        id: `gen_${Date.now()}`,
        report_type: reportType as any,
        title: `Generated ${reportType} report`,
        description: 'Newly generated synchronization report',
        generated_at: new Date().toISOString(),
        generated_by: 'current_user',
        date_range: {
          start_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          end_date: new Date().toISOString()
        },
        metrics: {
          total_syncs: 0,
          successful_syncs: 0,
          failed_syncs: 0,
          total_records_processed: 0,
          conflict_rate: 0,
          average_sync_time: 0,
          uptime_percentage: 0
        },
        performance_data: {
          sync_frequency: {},
          record_processing_rate: {},
          error_distribution: {}
        },
        recommendations: [],
        status: 'generating'
      };
      
      setReports(prev => [newReport, ...prev]);
      
      // Simulate completion after delay
      setTimeout(() => {
        const completedReport = { 
          ...newReport, 
          status: 'completed' as const,
          metrics: {
            total_syncs: 15,
            successful_syncs: 14,
            failed_syncs: 1,
            total_records_processed: 45000,
            conflict_rate: 2.8,
            average_sync_time: 39.5,
            uptime_percentage: 97.3
          }
        };
        setReports(prev => prev.map(r => r.id === newReport.id ? completedReport : r));
      }, 3000);
      
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  const downloadReport = async (report: SyncReport) => {
    try {
      // Simulate file download
      console.log('Downloading report:', report.file_url);
      
      // In a real implementation, this would trigger a file download
      const link = document.createElement('a');
      link.href = report.file_url || '#';
      link.download = `${report.title.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: "default",
      generating: "secondary",
      failed: "destructive"
    };
    
    const colors: Record<string, string> = {
      completed: 'bg-green-100 text-green-800',
      generating: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getReportTypeIcon = (type: string) => {
    switch (type) {
      case 'daily':
        return <Clock className="h-4 w-4" />;
      case 'weekly':
        return <Calendar className="h-4 w-4" />;
      case 'monthly':
        return <BarChart3 className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const formatDuration = (minutes: number) => {
    return `${minutes.toFixed(1)}m`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const filteredReports = reports.filter(report => {
    if (selectedPeriod === 'all') return true;
    return report.report_type === selectedPeriod;
  });

  const getSuccessRate = (metrics: SyncReport['metrics']) => {
    return metrics.total_syncs > 0 
      ? (metrics.successful_syncs / metrics.total_syncs) * 100 
      : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sync Reports</h2>
          <p className="text-muted-foreground">
            Generate and download comprehensive synchronization reports
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Periods</SelectItem>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => generateReport('daily')}>
            Generate Report
          </Button>
          <Button variant="outline" onClick={fetchReports} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reports.length}</div>
            <p className="text-xs text-muted-foreground">
              Generated this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.length > 0 
                ? formatPercentage(
                    reports.reduce((sum, r) => sum + getSuccessRate(r.metrics), 0) / reports.length
                  )
                : '0%'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Across all sync operations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.reduce((sum, r) => sum + r.metrics.total_records_processed, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Processed in period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.length > 0 
                ? formatPercentage(
                    reports.reduce((sum, r) => sum + r.metrics.uptime_percentage, 0) / reports.length
                  )
                : '0%'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Average across reports
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <CardTitle>Generated Reports</CardTitle>
          <CardDescription>
            Download and analyze synchronization performance reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{report.title}</div>
                      <div className="text-sm text-muted-foreground">
                        Generated by {report.generated_by} on {new Date(report.generated_at).toLocaleDateString()}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {getReportTypeIcon(report.report_type)}
                      <span className="capitalize">{report.report_type}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(report.date_range.start_date).toLocaleDateString()}</div>
                      <div className="text-muted-foreground">
                        to {new Date(report.date_range.end_date).toLocaleDateString()}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Success Rate</span>
                        <span className="text-sm font-medium">
                          {formatPercentage(getSuccessRate(report.metrics))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Avg Time</span>
                        <span className="text-sm font-medium">
                          {formatDuration(report.metrics.average_sync_time)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Uptime</span>
                        <span className="text-sm font-medium">
                          {formatPercentage(report.metrics.uptime_percentage)}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div className="font-medium">{report.metrics.total_records_processed.toLocaleString()}</div>
                      <div className="text-muted-foreground">
                        {report.metrics.conflict_rate}% conflicts
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(report.status)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      {report.status === 'completed' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedReport(report)}
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadReport(report)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {report.status === 'generating' && (
                        <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredReports.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No reports found</h3>
              <p className="text-muted-foreground mb-4">
                Generate your first synchronization report
              </p>
              <Button onClick={() => generateReport('daily')}>
                Generate Report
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

      {/* Report Detail Modal would go here in a real implementation */}
    </div>
  );
};