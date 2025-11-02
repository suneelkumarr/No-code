import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { 
  FileText, 
  Download, 
  Calendar, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Plus,
  Eye,
  RefreshCw,
  BarChart3,
  Settings,
  Filter
} from 'lucide-react';

interface ComplianceReport {
  id: string;
  reportName: string;
  reportType: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  complianceFramework: string;
  overallRiskLevel: string;
  riskScore: number;
  reportStatus: string;
  findingsCount: number;
  violationsCount: number;
  recommendationsCount: number;
  generatedAt: string;
  generatedBy?: string;
  filePath?: string;
  fileFormat?: string;
}

interface ComplianceReportsPanelProps {
  teamId: string;
  compact?: boolean;
  showCreateButton?: boolean;
}

export const ComplianceReportsPanel: React.FC<ComplianceReportsPanelProps> = ({ 
  teamId, 
  compact = false, 
  showCreateButton = true 
}) => {
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ComplianceReport | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [reportTypes] = useState([
    { value: 'gdpr', label: 'GDPR - European Data Protection' },
    { value: 'hipaa', label: 'HIPAA - Healthcare Data Security' },
    { value: 'sox', label: 'SOX - Sarbanes-Oxley Act' },
    { value: 'pci_dss', label: 'PCI DSS - Payment Card Industry' },
    { value: 'iso_27001', label: 'ISO 27001 - Information Security' },
    { value: 'custom', label: 'Custom Compliance Framework' }
  ]);
  const [newReport, setNewReport] = useState({
    reportType: '',
    startDate: '',
    endDate: '',
    framework: '',
    description: ''
  });
  const [stats, setStats] = useState({
    total: 0,
    compliant: 0,
    nonCompliant: 0,
    pending: 0,
    criticalIssues: 0
  });

  useEffect(() => {
    loadComplianceReports();
  }, [teamId]);

  const loadComplianceReports = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/audit/compliance-reports?teamId=${teamId}`);
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
        setStats(data.stats || {});
      }
    } catch (error) {
      console.error('Failed to load compliance reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReport = async () => {
    try {
      const response = await fetch('/api/audit/compliance-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId,
          reportType: newReport.reportType,
          reportingPeriodStart: newReport.startDate,
          reportingPeriodEnd: newReport.endDate,
          complianceFramework: newReport.framework,
          description: newReport.description
        })
      });

      if (response.ok) {
        setShowCreateDialog(false);
        setNewReport({
          reportType: '',
          startDate: '',
          endDate: '',
          framework: '',
          description: ''
        });
        await loadComplianceReports();
      }
    } catch (error) {
      console.error('Failed to create compliance report:', error);
    }
  };

  const handleDownloadReport = async (reportId: string, format: 'pdf' | 'excel' | 'json') => {
    try {
      const response = await fetch(`/api/audit/compliance-reports/${reportId}/download?format=${format}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `compliance-report-${reportId}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateRange = (start: string, end: string) => {
    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  if (compact) {
    return (
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-medium">Compliance Status</h3>
          {showCreateButton && (
            <Button size="sm" variant="outline" onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-1" />
              New Report
            </Button>
          )}
        </div>
        
        <div className="space-y-2">
          {reports.slice(0, 3).map(report => (
            <div key={report.id} className="flex items-center justify-between p-2 border rounded">
              <div className="flex-1">
                <p className="text-sm font-medium">{report.reportType.toUpperCase()}</p>
                <p className="text-xs text-gray-500">{formatDateRange(report.reportingPeriodStart, report.reportingPeriodEnd)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getRiskLevelColor(report.overallRiskLevel)}>
                  {report.overallRiskLevel}
                </Badge>
                <Badge className={getStatusColor(report.reportStatus)}>
                  {report.reportStatus}
                </Badge>
              </div>
            </div>
          ))}
          
          {reports.length === 0 && (
            <p className="text-sm text-gray-500">No compliance reports available</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Compliance Reports
            </CardTitle>
            <CardDescription>
              Monitor and manage compliance across regulatory frameworks
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadComplianceReports} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            {showCreateButton && (
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliant</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.compliant}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.nonCompliant}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
              <Shield className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.criticalIssues}</div>
            </CardContent>
          </Card>
        </div>

        {/* Reports List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
              Loading compliance reports...
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No compliance reports found</p>
              <p className="text-sm mt-2">Generate your first compliance report to get started</p>
            </div>
          ) : (
            reports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="font-medium">{report.reportName}</h3>
                          <p className="text-sm text-gray-500">{report.complianceFramework}</p>
                        </div>
                        
                        <div className="flex gap-2 ml-auto">
                          <Badge className={getRiskLevelColor(report.overallRiskLevel)}>
                            {report.overallRiskLevel} Risk
                          </Badge>
                          <Badge className={getStatusColor(report.reportStatus)}>
                            {report.reportStatus}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Period:</span>
                          <p>{formatDateRange(report.reportingPeriodStart, report.reportingPeriodEnd)}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Findings:</span>
                          <p>{report.findingsCount}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Violations:</span>
                          <p className="text-red-600">{report.violationsCount}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Generated:</span>
                          <p>{formatDate(report.generatedAt)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>Risk Score: {report.riskScore}/100</span>
                          <span>{report.recommendationsCount} recommendations</span>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedReport(report)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Report
                          </Button>
                          
                          {report.reportStatus === 'completed' && report.filePath && (
                            <Select onValueChange={(format) => handleDownloadReport(report.id, format as any)}>
                              <SelectTrigger className="w-32">
                                <Download className="h-4 w-4 mr-2" />
                                Export
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pdf">PDF Report</SelectItem>
                                <SelectItem value="excel">Excel Export</SelectItem>
                                <SelectItem value="json">JSON Data</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </CardContent>

      {/* Create Report Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generate Compliance Report</DialogTitle>
            <DialogDescription>
              Create a new compliance report for analysis
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={newReport.reportType} onValueChange={(value) => 
                setNewReport({...newReport, reportType: value})
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <input
                  type="date"
                  className="w-full p-2 border rounded"
                  value={newReport.startDate}
                  onChange={(e) => setNewReport({...newReport, startDate: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="endDate">End Date</Label>
                <input
                  type="date"
                  className="w-full p-2 border rounded"
                  value={newReport.endDate}
                  onChange={(e) => setNewReport({...newReport, endDate: e.target.value})}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="framework">Compliance Framework</Label>
              <Input
                placeholder="e.g., GDPR Article 30"
                value={newReport.framework}
                onChange={(e) => setNewReport({...newReport, framework: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                placeholder="Additional details about this report..."
                value={newReport.description}
                onChange={(e) => setNewReport({...newReport, description: e.target.value})}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateReport}
                disabled={!newReport.reportType || !newReport.startDate || !newReport.endDate}
              >
                Generate Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Report Details Dialog */}
      {selectedReport && (
        <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedReport.reportName}</DialogTitle>
              <DialogDescription>
                {selectedReport.complianceFramework} - {formatDateRange(selectedReport.reportingPeriodStart, selectedReport.reportingPeriodEnd)}
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="summary" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="findings">Findings</TabsTrigger>
                <TabsTrigger value="violations">Violations</TabsTrigger>
                <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
              </TabsList>
              
              <TabsContent value="summary" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Overall Risk Level</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center">
                        <div className={`text-3xl font-bold mb-2 ${
                          selectedReport.overallRiskLevel === 'critical' ? 'text-red-600' :
                          selectedReport.overallRiskLevel === 'high' ? 'text-orange-600' :
                          selectedReport.overallRiskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                        }`}>
                          {selectedReport.overallRiskLevel.toUpperCase()}
                        </div>
                        <p className="text-sm text-gray-600">Risk Score: {selectedReport.riskScore}/100</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Report Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <Badge className={getStatusColor(selectedReport.reportStatus)}>
                            {selectedReport.reportStatus}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Generated:</span>
                          <span>{formatDate(selectedReport.generatedAt)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Framework:</span>
                          <span>{selectedReport.complianceFramework}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Findings</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-600">{selectedReport.findingsCount}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Violations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-red-600">{selectedReport.violationsCount}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-600">{selectedReport.recommendationsCount}</div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="findings">
                <div className="space-y-4">
                  <p className="text-gray-500">Detailed findings would be displayed here...</p>
                </div>
              </TabsContent>
              
              <TabsContent value="violations">
                <div className="space-y-4">
                  <p className="text-gray-500">Violation details would be displayed here...</p>
                </div>
              </TabsContent>
              
              <TabsContent value="recommendations">
                <div className="space-y-4">
                  <p className="text-gray-500">Recommendations would be displayed here...</p>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
};