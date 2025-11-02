import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  GitCompare,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  PlayCircle,
  Pause,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  Database
} from 'lucide-react';

interface ReconciliationReport {
  id: string;
  sync_config_id: string;
  config_name: string;
  source_id: string;
  target_id: string;
  source_name: string;
  target_name: string;
  reconciliation_date: string;
  total_records: number;
  matched_records: number;
  mismatched_records: number;
  missing_in_source: number;
  missing_in_target: number;
  resolution_rate: number;
  status: 'completed' | 'running' | 'failed' | 'pending';
  processing_time_ms: number;
  data_quality_score: number;
  anomalies_detected: number;
  recommendations: string[];
}

interface DataQualityMetrics {
  accuracy: number;
  completeness: number;
  consistency: number;
  timeliness: number;
  validity: number;
  overall_score: number;
}

interface AnomalyDetection {
  record_count: number;
  value_distribution: Record<string, any>;
  temporal_patterns: Record<string, any>;
  structural_anomalies: string[];
  statistical_outliers: string[];
}

export const ReconciliationDashboard: React.FC = () => {
  const [reports, setReports] = useState<ReconciliationReport[]>([]);
  const [qualityMetrics, setQualityMetrics] = useState<DataQualityMetrics>({
    accuracy: 0,
    completeness: 0,
    consistency: 0,
    timeliness: 0,
    validity: 0,
    overall_score: 0
  });
  const [anomalyDetection, setAnomalyDetection] = useState<AnomalyDetection>({
    record_count: 0,
    value_distribution: {},
    temporal_patterns: {},
    structural_anomalies: [],
    statistical_outliers: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReconciliationReport | null>(null);
  const [configFilter, setConfigFilter] = useState<string>('all');

  useEffect(() => {
    fetchReconciliationReports();
    fetchQualityMetrics();
  }, []);

  const fetchReconciliationReports = async () => {
    setIsLoading(true);
    try {
      // Simulate API call - replace with actual API integration
      const response = await fetch('/api/data-sync/reconciliation/reports');
      if (response.ok) {
        const reportsData = await response.json();
        setReports(reportsData);
      } else {
        // Mock data for demonstration
        setReports([
          {
            id: '1',
            sync_config_id: '1',
            config_name: 'User Database Sync',
            source_id: '1',
            target_id: '2',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Analytics Database',
            reconciliation_date: '2025-11-01T18:30:00Z',
            total_records: 10000,
            matched_records: 9950,
            mismatched_records: 35,
            missing_in_source: 5,
            missing_in_target: 10,
            resolution_rate: 98.5,
            status: 'completed',
            processing_time_ms: 45000,
            data_quality_score: 94.2,
            anomalies_detected: 3,
            recommendations: [
              'Review user records with incomplete email addresses',
              'Verify product category mappings in target database',
              'Update synchronization frequency for real-time data'
            ]
          },
          {
            id: '2',
            sync_config_id: '2',
            config_name: 'Product Catalog Sync',
            source_id: '2',
            target_id: '1',
            source_name: 'Product API Service',
            target_name: 'Main PostgreSQL Database',
            reconciliation_date: '2025-11-01T17:45:00Z',
            total_records: 12500,
            matched_records: 12450,
            mismatched_records: 25,
            missing_in_source: 15,
            missing_in_target: 10,
            resolution_rate: 99.2,
            status: 'completed',
            processing_time_ms: 32000,
            data_quality_score: 96.8,
            anomalies_detected: 1,
            recommendations: [
              'Standardize product naming conventions',
              'Implement data validation rules for price fields'
            ]
          },
          {
            id: '3',
            sync_config_id: '3',
            config_name: 'Analytics Data Pipeline',
            source_id: '1',
            target_id: '3',
            source_name: 'Main PostgreSQL Database',
            target_name: 'Cloud Storage Bucket',
            reconciliation_date: '2025-11-01T16:20:00Z',
            total_records: 50000,
            matched_records: 49850,
            mismatched_records: 75,
            missing_in_source: 25,
            missing_in_target: 50,
            resolution_rate: 99.5,
            status: 'completed',
            processing_time_ms: 120000,
            data_quality_score: 91.7,
            anomalies_detected: 7,
            recommendations: [
              'Implement incremental sync for large datasets',
              'Review timestamp handling in cloud storage',
              'Add data compression for better performance'
            ]
          }
        ]);
      }
    } catch (error) {
      console.error('Failed to fetch reconciliation reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchQualityMetrics = async () => {
    try {
      // Mock quality metrics calculation
      setQualityMetrics({
        accuracy: 96.5,
        completeness: 94.2,
        consistency: 97.8,
        timeliness: 92.1,
        validity: 95.3,
        overall_score: 95.2
      });

      setAnomalyDetection({
        record_count: 10000,
        value_distribution: {
          email_domains: { 'gmail.com': 4500, 'yahoo.com': 2300, 'company.com': 3200 },
          user_types: { 'premium': 1200, 'standard': 7500, 'basic': 1300 }
        },
        temporal_patterns: {
          peak_hours: ['9-11 AM', '2-4 PM'],
          daily_volume: 'increasing'
        },
        structural_anomalies: [
          'Missing required fields in 2.3% of records',
          'Unexpected null values in timestamp fields'
        ],
        statistical_outliers: [
          'User ages above 100 detected',
          'Price values exceeding 99th percentile'
        ]
      });
    } catch (error) {
      console.error('Failed to fetch quality metrics:', error);
    }
  };

  const runReconciliation = async (configId: string) => {
    try {
      // API call to run reconciliation
      console.log('Running reconciliation for config:', configId);
      
      // Create a new running report
      const newReport: ReconciliationReport = {
        id: `running_${Date.now()}`,
        sync_config_id: configId,
        config_name: 'Running Reconciliation...',
        source_id: '1',
        target_id: '2',
        source_name: 'Source Database',
        target_name: 'Target Database',
        reconciliation_date: new Date().toISOString(),
        total_records: 0,
        matched_records: 0,
        mismatched_records: 0,
        missing_in_source: 0,
        missing_in_target: 0,
        resolution_rate: 0,
        status: 'running',
        processing_time_ms: 0,
        data_quality_score: 0,
        anomalies_detected: 0,
        recommendations: []
      };
      
      setReports(prev => [newReport, ...prev]);
      
      // Simulate processing completion after a delay
      setTimeout(() => {
        const completedReport = { ...newReport, status: 'completed' as const };
        setReports(prev => prev.map(r => r.id === newReport.id ? completedReport : r));
      }, 5000);
      
    } catch (error) {
      console.error('Failed to run reconciliation:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: "default",
      running: "secondary",
      failed: "destructive",
      pending: "outline"
    };
    
    const colors: Record<string, string> = {
      completed: 'bg-green-100 text-green-800',
      running: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getQualityScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
  };

  const filteredReports = reports.filter(report => {
    if (configFilter === 'all') return true;
    return report.sync_config_id === configFilter;
  });

  const uniqueConfigs = Array.from(new Set(reports.map(r => ({ id: r.sync_config_id, name: r.config_name }))));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Reconciliation</h2>
          <p className="text-muted-foreground">
            Compare and validate data consistency across synchronized sources
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={configFilter} onValueChange={setConfigFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by config" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Configurations</SelectItem>
              {uniqueConfigs.map(config => (
                <SelectItem key={config.id} value={config.id}>
                  {config.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={fetchReconciliationReports} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Quality Metrics Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.overall_score)}`}>
              {qualityMetrics.overall_score.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.accuracy)}`}>
              {qualityMetrics.accuracy.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completeness</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.completeness)}`}>
              {qualityMetrics.completeness.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Consistency</CardTitle>
            <GitCompare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.consistency)}`}>
              {qualityMetrics.consistency.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Timeliness</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.timeliness)}`}>
              {qualityMetrics.timeliness.toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Validity</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getQualityScoreColor(qualityMetrics.validity)}`}>
              {qualityMetrics.validity.toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">Reconciliation Reports</TabsTrigger>
          <TabsTrigger value="anomalies">Anomaly Detection</TabsTrigger>
          <TabsTrigger value="trends">Quality Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reconciliation Reports</CardTitle>
              <CardDescription>
                Historical reconciliation reports and data quality analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Configuration</TableHead>
                    <TableHead>Sources</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data Quality</TableHead>
                    <TableHead>Match Rate</TableHead>
                    <TableHead>Anomalies</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.config_name}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(report.reconciliation_date).toLocaleDateString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{report.source_name}</div>
                          <div className="text-muted-foreground">→ {report.target_name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(report.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className={`font-bold ${getQualityScoreColor(report.data_quality_score)}`}>
                            {report.data_quality_score.toFixed(1)}%
                          </div>
                          <Progress value={report.data_quality_score} className="w-16 h-2" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.resolution_rate.toFixed(1)}%</div>
                          <div className="text-sm text-muted-foreground">
                            {report.matched_records.toLocaleString()} / {report.total_records.toLocaleString()}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {report.anomalies_detected > 0 ? (
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          ) : (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          )}
                          <span>{report.anomalies_detected}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDuration(report.processing_time_ms)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {report.status === 'completed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedReport(report)}
                            >
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                          )}
                          {report.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => runReconciliation(report.sync_config_id)}
                            >
                              <PlayCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anomalies" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Structural Anomalies</CardTitle>
                <CardDescription>
                  Data structure issues and inconsistencies detected
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {anomalyDetection.structural_anomalies.map((anomaly, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-yellow-50 rounded">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm">{anomaly}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Statistical Outliers</CardTitle>
                <CardDescription>
                  Unusual data patterns and values detected
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {anomalyDetection.statistical_outliers.map((outlier, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 bg-red-50 rounded">
                      <XCircle className="h-4 w-4 text-red-600" />
                      <span className="text-sm">{outlier}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Quality Trends</CardTitle>
              <CardDescription>
                Historical trends and improvements in data quality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Quality Metrics Over Time</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Overall Score</span>
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">+2.3% this month</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Accuracy</span>
                      <div className="flex items-center space-x-2">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">+1.8% this month</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Completeness</span>
                      <div className="flex items-center space-x-2">
                        <TrendingDown className="h-4 w-4 text-red-600" />
                        <span className="text-sm font-medium">-0.5% this month</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Key Insights</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div>• Data quality has improved by 2.3% over the last 30 days</div>
                    <div>• User data synchronization shows highest accuracy (98.5%)</div>
                    <div>• Analytics pipeline needs attention for data completeness</div>
                    <div>• Real-time sync implementations show better consistency</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {isLoading && (
        <div className="flex justify-center py-8">
          <RefreshCw className="h-6 w-6 animate-spin" />
        </div>
      )}
    </div>
  );
};