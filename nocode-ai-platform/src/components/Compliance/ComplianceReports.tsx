import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Download, 
  Calendar, 
  Clock, 
  Mail, 
  Settings, 
  BarChart3,
  CheckCircle,
  AlertTriangle,
  Eye,
  Share,
  Printer
} from 'lucide-react';

interface ComplianceReport {
  id: string;
  type: string;
  title: string;
  organizationId: string;
  periodStart: Date;
  periodEnd: Date;
  generatedAt: Date;
  generatedBy: string;
  status: 'generating' | 'completed' | 'failed' | 'scheduled';
  fileSize?: number;
  filePath?: string;
  checksum?: string;
  frameworks: string[];
  complianceScore: number;
  criticalIssues: number;
  recommendations: number;
}

interface ReportSchedule {
  id: string;
  organizationId: string;
  reportType: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  recipients: string[];
  isActive: boolean;
  nextRunDate: Date;
  lastRunDate?: Date;
}

export const ComplianceReports: React.FC = () => {
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [schedules, setSchedules] = useState<ReportSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ComplianceReport | null>(null);
  const [newReport, setNewReport] = useState({
    type: 'COMPREHENSIVE',
    title: '',
    organizationId: '',
    periodStart: '',
    periodEnd: '',
    frameworks: [] as string[],
    recipients: [] as string[]
  });
  const [newSchedule, setNewSchedule] = useState({
    reportType: 'COMPREHENSIVE',
    frequency: 'monthly' as ReportSchedule['frequency'],
    recipients: '',
    isActive: true
  });

  useEffect(() => {
    fetchReports();
    fetchSchedules();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/compliance/reports');
      const data = await response.json();
      setReports(data.reports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await fetch('/api/compliance/report-schedules');
      const data = await response.json();
      setSchedules(data.schedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const generateReport = async () => {
    try {
      const response = await fetch('/api/compliance/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newReport,
          periodStart: new Date(newReport.periodStart),
          periodEnd: new Date(newReport.periodEnd),
          recipients: newReport.recipients.filter(r => r.trim())
        })
      });

      if (response.ok) {
        await fetchReports();
        setIsGenerateDialogOpen(false);
        setNewReport({
          type: 'COMPREHENSIVE',
          title: '',
          organizationId: '',
          periodStart: '',
          periodEnd: '',
          frameworks: [],
          recipients: []
        });
      }
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const scheduleReport = async () => {
    try {
      const response = await fetch('/api/compliance/reports/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newSchedule,
          recipients: newSchedule.recipients.split(',').map(r => r.trim()).filter(r => r)
        })
      });

      if (response.ok) {
        await fetchSchedules();
        setIsScheduleDialogOpen(false);
        setNewSchedule({
          reportType: 'COMPREHENSIVE',
          frequency: 'monthly',
          recipients: '',
          isActive: true
        });
      }
    } catch (error) {
      console.error('Error scheduling report:', error);
    }
  };

  const downloadReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/compliance/reports/${reportId}/download`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance-report-${reportId}.pdf`;
      a.click();
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const toggleSchedule = async (scheduleId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/compliance/report-schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });

      if (response.ok) {
        await fetchSchedules();
      }
    } catch (error) {
      console.error('Error updating schedule:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
      case 'generating':
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="h-3 w-3 mr-1" />Generating</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="h-3 w-3 mr-1" />Failed</Badge>;
      case 'scheduled':
        return <Badge className="bg-purple-100 text-purple-800"><Calendar className="h-3 w-3 mr-1" />Scheduled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getFrameworkColor = (framework: string) => {
    switch (framework.toLowerCase()) {
      case 'gdpr':
        return 'bg-blue-100 text-blue-800';
      case 'hipaa':
        return 'bg-green-100 text-green-800';
      case 'sox':
        return 'bg-yellow-100 text-yellow-800';
      case 'soc2':
        return 'bg-purple-100 text-purple-800';
      case 'pci_dss':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Compliance Reports</h2>
          <p className="text-gray-600">Generate, schedule, and manage compliance reports</p>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Report
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Schedule Compliance Report</DialogTitle>
                <DialogDescription>
                  Set up automated report generation and delivery
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="scheduleReportType">Report Type</Label>
                  <Select value={newSchedule.reportType} onValueChange={(value) => setNewSchedule({ ...newSchedule, reportType: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPREHENSIVE">Comprehensive</SelectItem>
                      <SelectItem value="GDPR">GDPR</SelectItem>
                      <SelectItem value="HIPAA">HIPAA</SelectItem>
                      <SelectItem value="SOX">SOX</SelectItem>
                      <SelectItem value="SOC2">SOC 2</SelectItem>
                      <SelectItem value="PCI_DSS">PCI DSS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="frequency">Frequency</Label>
                  <Select value={newSchedule.frequency} onValueChange={(value: any) => setNewSchedule({ ...newSchedule, frequency: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="recipients">Recipients (comma-separated emails)</Label>
                  <Textarea
                    id="recipients"
                    value={newSchedule.recipients}
                    onChange={(e) => setNewSchedule({ ...newSchedule, recipients: e.target.value })}
                    placeholder="email1@example.com, email2@example.com"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={scheduleReport}>
                  Schedule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={isGenerateDialogOpen} onOpenChange={setIsGenerateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Generate Compliance Report</DialogTitle>
                <DialogDescription>
                  Create a new compliance report for your organization
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reportTitle">Report Title</Label>
                    <Input
                      id="reportTitle"
                      value={newReport.title}
                      onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                      placeholder="Enter report title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="organizationId">Organization ID</Label>
                    <Input
                      id="organizationId"
                      value={newReport.organizationId}
                      onChange={(e) => setNewReport({ ...newReport, organizationId: e.target.value })}
                      placeholder="Enter organization ID"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="reportType">Report Type</Label>
                  <Select value={newReport.type} onValueChange={(value) => setNewReport({ ...newReport, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPREHENSIVE">Comprehensive</SelectItem>
                      <SelectItem value="GDPR">GDPR</SelectItem>
                      <SelectItem value="HIPAA">HIPAA</SelectItem>
                      <SelectItem value="SOX">SOX</SelectItem>
                      <SelectItem value="SOC2">SOC 2</SelectItem>
                      <SelectItem value="PCI_DSS">PCI DSS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="periodStart">Period Start</Label>
                    <Input
                      id="periodStart"
                      type="date"
                      value={newReport.periodStart}
                      onChange={(e) => setNewReport({ ...newReport, periodStart: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="periodEnd">Period End</Label>
                    <Input
                      id="periodEnd"
                      type="date"
                      value={newReport.periodEnd}
                      onChange={(e) => setNewReport({ ...newReport, periodEnd: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="recipients">Recipients (comma-separated emails)</Label>
                  <Textarea
                    id="recipients"
                    value={newReport.recipients.join(', ')}
                    onChange={(e) => setNewReport({ ...newReport, recipients: e.target.value.split(',').map(r => r.trim()) })}
                    placeholder="email1@example.com, email2@example.com"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsGenerateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={generateReport}>
                  Generate Report
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">Generated Reports</TabsTrigger>
          <TabsTrigger value="schedules">Scheduled Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="analytics">Report Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Generated Reports</CardTitle>
              <CardDescription>View and manage compliance reports</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Generated</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.title}</div>
                          <div className="text-sm text-gray-500">{report.id.substring(0, 8)}...</div>
                          <div className="flex space-x-1 mt-1">
                            {report.frameworks.map((framework) => (
                              <Badge key={framework} className={`text-xs ${getFrameworkColor(framework)}`}>
                                {framework}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{report.type}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{new Date(report.periodStart).toLocaleDateString()}</div>
                          <div className="text-gray-500">to {new Date(report.periodEnd).toLocaleDateString()}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{report.complianceScore}%</span>
                          {report.criticalIssues > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              {report.criticalIssues} issues
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{new Date(report.generatedAt).toLocaleDateString()}</div>
                          <div className="text-gray-500">by {report.generatedBy}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {report.fileSize ? `${(report.fileSize / 1024 / 1024).toFixed(1)} MB` : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedReport(report)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          {report.status === 'completed' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => downloadReport(report.id)}
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Share className="h-3 w-3" />
                              </Button>
                            </>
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

        <TabsContent value="schedules">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>Manage automated report generation</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report Type</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules.map((schedule) => (
                    <TableRow key={schedule.id}>
                      <TableCell>
                        <div className="font-medium">{schedule.reportType}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{schedule.frequency}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-32 truncate" title={schedule.recipients.join(', ')}>
                          {schedule.recipients.length} recipient(s)
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${schedule.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                          <span className="text-sm">{schedule.isActive ? 'Active' : 'Inactive'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {new Date(schedule.nextRunDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {schedule.lastRunDate ? 
                          new Date(schedule.lastRunDate).toLocaleDateString() : 
                          'Never'
                        }
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleSchedule(schedule.id, !schedule.isActive)}
                          >
                            {schedule.isActive ? <Pause className="h-3 w-3" /> : <Settings className="h-3 w-3" />}
                          </Button>
                          <Button size="sm" variant="outline">
                            <Settings className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: 'Executive Summary',
                description: 'High-level compliance overview for executives',
                frameworks: ['All'],
                sections: ['Executive Summary', 'Key Metrics', 'Critical Issues', 'Recommendations']
              },
              {
                name: 'Detailed Assessment',
                description: 'Comprehensive compliance assessment report',
                frameworks: ['GDPR', 'HIPAA', 'SOX'],
                sections: ['Framework Overview', 'Control Assessment', 'Findings', 'Evidence']
              },
              {
                name: 'Risk Assessment',
                description: 'Compliance risk analysis and mitigation',
                frameworks: ['All'],
                sections: ['Risk Matrix', 'Threat Analysis', 'Mitigation Plans', 'Timeline']
              },
              {
                name: 'Audit Trail Report',
                description: 'Detailed audit log analysis and verification',
                frameworks: ['All'],
                sections: ['Audit Summary', 'Event Analysis', 'Integrity Verification', 'Recommendations']
              },
              {
                name: 'Framework-Specific',
                description: 'Single framework deep-dive analysis',
                frameworks: ['GDPR', 'HIPAA', 'SOX', 'SOC2', 'PCI_DSS'],
                sections: ['Framework Overview', 'Control Testing', 'Deficiency Analysis', 'Remediation']
              },
              {
                name: 'Comparative Analysis',
                description: 'Year-over-year compliance comparison',
                frameworks: ['All'],
                sections: ['Trend Analysis', 'Improvement Areas', 'Regression Analysis', 'Action Plan']
              }
            ].map((template, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-sm">Frameworks</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {template.frameworks.map((framework) => (
                        <Badge key={framework} variant="outline" className="text-xs">
                          {framework}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm">Sections</Label>
                    <ul className="text-xs text-gray-600 mt-1 space-y-1">
                      {template.sections.map((section) => (
                        <li key={section}>• {section}</li>
                      ))}
                    </ul>
                  </div>
                  <Button size="sm" variant="outline" className="w-full">
                    <FileText className="h-3 w-3 mr-1" />
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Report Generation Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-medium">{reports.filter(r => 
                      new Date(r.generatedAt).getMonth() === new Date().getMonth()
                    ).length} reports</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Month</span>
                    <span className="font-medium">{reports.filter(r => {
                      const lastMonth = new Date();
                      lastMonth.setMonth(lastMonth.getMonth() - 1);
                      return new Date(r.generatedAt).getMonth() === lastMonth.getMonth();
                    }).length} reports</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Generation Time</span>
                    <span className="font-medium">2.3 minutes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Success Rate</span>
                    <span className="font-medium text-green-600">
                      {Math.round((reports.filter(r => r.status === 'completed').length / reports.length) * 100)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Report Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Report distribution chart would go here
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Report Details Dialog */}
      {selectedReport && (
        <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedReport.title}</DialogTitle>
              <DialogDescription>
                Report ID: {selectedReport.id}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Type</Label>
                  <p className="text-sm">{selectedReport.type}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedReport.status)}</div>
                </div>
                <div>
                  <Label>Period</Label>
                  <p className="text-sm">
                    {new Date(selectedReport.periodStart).toLocaleDateString()} - {new Date(selectedReport.periodEnd).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label>Generated</Label>
                  <p className="text-sm">
                    {new Date(selectedReport.generatedAt).toLocaleString()} by {selectedReport.generatedBy}
                  </p>
                </div>
              </div>

              <div>
                <Label>Frameworks</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedReport.frameworks.map((framework) => (
                    <Badge key={framework} className={getFrameworkColor(framework)}>
                      {framework}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{selectedReport.complianceScore}%</div>
                  <div className="text-sm text-green-700">Compliance Score</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{selectedReport.criticalIssues}</div>
                  <div className="text-sm text-red-700">Critical Issues</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{selectedReport.recommendations}</div>
                  <div className="text-sm text-blue-700">Recommendations</div>
                </div>
              </div>

              {selectedReport.fileSize && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>File Size</Label>
                    <p className="text-sm">{(selectedReport.fileSize / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  <div>
                    <Label>Checksum</Label>
                    <p className="text-sm font-mono text-xs">{selectedReport.checksum?.substring(0, 16)}...</p>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedReport(null)}>
                Close
              </Button>
              {selectedReport.status === 'completed' && (
                <>
                  <Button onClick={() => downloadReport(selectedReport.id)}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline">
                    <Printer className="h-4 w-4 mr-2" />
                    Print
                  </Button>
                  <Button variant="outline">
                    <Share className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};