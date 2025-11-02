import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Download,
  RefreshCw,
  Calendar,
  BarChart3,
  FileText,
  Clock,
  Users,
  Target,
  Activity,
  Eye,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Label } from '../ui/label';

interface ComplianceFramework {
  id: string;
  name: string;
  score: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  lastAssessment: Date;
  nextReview: Date;
  criticalIssues: number;
  warnings: number;
  trend: 'improving' | 'declining' | 'stable';
  metrics: {
    [key: string]: {
      current: number;
      target: number;
      status: 'good' | 'warning' | 'critical';
    };
  };
}

interface ComplianceIssue {
  id: string;
  framework: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  detectedAt: Date;
  dueDate?: Date;
  assignedTo?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'dismissed';
  remediation?: string;
}

interface ComplianceReport {
  id: string;
  framework: string;
  type: 'quarterly' | 'annual' | 'ad-hoc' | 'incident';
  status: 'generating' | 'completed' | 'failed';
  generatedAt: Date;
  generatedBy: string;
  summary: {
    overall_score: number;
    key_findings: string[];
    critical_issues: number;
    recommendations: string[];
  };
}

const ComplianceMonitoring: React.FC = () => {
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [issues, setIssues] = useState<ComplianceIssue[]>([]);
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [selectedFramework, setSelectedFramework] = useState('all');
  const [timeRange, setTimeRange] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);

  // Mock data
  useEffect(() => {
    setFrameworks([
      {
        id: '1',
        name: 'GDPR',
        score: 92,
        status: 'compliant',
        lastAssessment: new Date('2025-10-25'),
        nextReview: new Date('2025-11-25'),
        criticalIssues: 2,
        warnings: 5,
        trend: 'improving',
        metrics: {
          data_subject_rights: { current: 95, target: 90, status: 'good' },
          consent_management: { current: 88, target: 85, status: 'good' },
          data_retention: { current: 78, target: 80, status: 'warning' },
          breach_notification: { current: 100, target: 95, status: 'good' }
        }
      },
      {
        id: '2',
        name: 'CCPA',
        score: 87,
        status: 'partial',
        lastAssessment: new Date('2025-10-20'),
        nextReview: new Date('2025-11-20'),
        criticalIssues: 1,
        warnings: 3,
        trend: 'stable',
        metrics: {
          consumer_rights: { current: 85, target: 90, status: 'warning' },
          opt_out_mechanisms: { current: 90, target: 85, status: 'good' },
          data_disclosure: { current: 88, target: 80, status: 'good' }
        }
      },
      {
        id: '3',
        name: 'HIPAA',
        score: 95,
        status: 'compliant',
        lastAssessment: new Date('2025-10-22'),
        nextReview: new Date('2025-11-22'),
        criticalIssues: 0,
        warnings: 2,
        trend: 'improving',
        metrics: {
          access_controls: { current: 98, target: 95, status: 'good' },
          audit_logging: { current: 92, target: 90, status: 'good' },
          encryption: { current: 96, target: 95, status: 'good' },
          breach_notification: { current: 100, target: 95, status: 'good' }
        }
      },
      {
        id: '4',
        name: 'SOC 2',
        score: 78,
        status: 'partial',
        lastAssessment: new Date('2025-10-18'),
        nextReview: new Date('2025-11-18'),
        criticalIssues: 3,
        warnings: 7,
        trend: 'declining',
        metrics: {
          security_controls: { current: 75, target: 80, status: 'warning' },
          availability: { current: 99.9, target: 99.5, status: 'good' },
          processing_integrity: { current: 72, target: 80, status: 'critical' },
          confidentiality: { current: 82, target: 85, status: 'warning' },
          privacy: { current: 78, target: 80, status: 'warning' }
        }
      }
    ]);

    setIssues([
      {
        id: '1',
        framework: 'GDPR',
        category: 'Data Retention',
        severity: 'high',
        title: 'Customer data retained beyond policy limit',
        description: 'Some customer records are being retained longer than the 2-year policy limit',
        detectedAt: new Date('2025-10-25'),
        dueDate: new Date('2025-11-25'),
        assignedTo: 'Data Team',
        status: 'open',
        remediation: 'Review and delete records exceeding retention policy'
      },
      {
        id: '2',
        framework: 'CCPA',
        category: 'Consumer Rights',
        severity: 'medium',
        title: 'Data portability response delays',
        description: 'Average response time for data portability requests exceeds 30-day requirement',
        detectedAt: new Date('2025-10-20'),
        dueDate: new Date('2025-11-20'),
        assignedTo: 'Privacy Team',
        status: 'in_progress',
        remediation: 'Implement automated data export process'
      },
      {
        id: '3',
        framework: 'SOC 2',
        category: 'Security Controls',
        severity: 'critical',
        title: 'Incomplete access log reviews',
        description: 'Monthly access log reviews not completed for 2 consecutive months',
        detectedAt: new Date('2025-10-18'),
        dueDate: new Date('2025-11-01'),
        assignedTo: 'Security Team',
        status: 'open'
      },
      {
        id: '4',
        framework: 'GDPR',
        category: 'Consent Management',
        severity: 'low',
        title: 'Outdated consent forms',
        description: 'Some consent forms contain outdated legal basis references',
        detectedAt: new Date('2025-10-22'),
        dueDate: new Date('2025-12-01'),
        assignedTo: 'Legal Team',
        status: 'in_progress'
      }
    ]);

    setReports([
      {
        id: '1',
        framework: 'GDPR',
        type: 'quarterly',
        status: 'completed',
        generatedAt: new Date('2025-10-01'),
        generatedBy: 'Compliance Officer',
        summary: {
          overall_score: 92,
          key_findings: [
            'Strong data subject rights compliance',
            'Improved consent management processes',
            'Some retention policy violations identified'
          ],
          critical_issues: 2,
          recommendations: [
            'Automate data retention enforcement',
            'Enhance consent withdrawal processes',
            'Implement additional audit controls'
          ]
        }
      },
      {
        id: '2',
        framework: 'HIPAA',
        type: 'quarterly',
        status: 'completed',
        generatedAt: new Date('2025-09-30'),
        generatedBy: 'Security Officer',
        summary: {
          overall_score: 95,
          key_findings: [
            'Excellent access control implementation',
            'Strong audit logging capabilities',
            'All PHI encryption requirements met'
          ],
          critical_issues: 0,
          recommendations: [
            'Continue current security practices',
            'Regular penetration testing'
          ]
        }
      }
    ]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'bg-green-500';
      case 'partial': return 'bg-yellow-500';
      case 'non-compliant': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-500" />;
      case 'stable': return <Minus className="h-4 w-4 text-gray-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getMetricStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-blue-100 text-blue-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const FrameworkCard: React.FC<{ framework: ComplianceFramework }> = ({ framework }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{framework.name}</CardTitle>
          <div className="flex items-center space-x-2">
            {getTrendIcon(framework.trend)}
            <Badge className={getStatusColor(framework.status)}>
              {framework.status}
            </Badge>
          </div>
        </div>
        <CardDescription>
          Last assessment: {framework.lastAssessment.toLocaleDateString()}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Score</span>
              <span className="text-2xl font-bold">{framework.score}%</span>
            </div>
            <Progress value={framework.score} className="h-3" />
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="text-lg font-semibold text-red-600">{framework.criticalIssues}</div>
              <div className="text-muted-foreground">Critical</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-600">{framework.warnings}</div>
              <div className="text-muted-foreground">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-green-600">
                {Object.values(framework.metrics).filter(m => m.status === 'good').length}
              </div>
              <div className="text-muted-foreground">Compliant</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Next Review:</span>
              <span className="font-medium">{framework.nextReview.toLocaleDateString()}</span>
            </div>
          </div>

          <div className="flex space-x-2 pt-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const IssueCard: React.FC<{ issue: ComplianceIssue }> = ({ issue }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <CardTitle className="text-base">{issue.title}</CardTitle>
          </div>
          <Badge className={getSeverityColor(issue.severity)}>
            {issue.severity}
          </Badge>
        </div>
        <CardDescription>
          {issue.framework} • {issue.category}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{issue.description}</p>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Detected:</span>
              <span>{issue.detectedAt.toLocaleDateString()}</span>
            </div>
            
            {issue.dueDate && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Due Date:</span>
                <span className={issue.dueDate < new Date() ? 'text-red-600 font-medium' : ''}>
                  {issue.dueDate.toLocaleDateString()}
                </span>
              </div>
            )}
            
            {issue.assignedTo && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Assigned:</span>
                <span>{issue.assignedTo}</span>
              </div>
            )}
            
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant="outline" className="text-xs">
                {issue.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>

          {issue.remediation && (
            <div className="mt-3 p-2 bg-muted rounded text-xs">
              <strong>Remediation:</strong> {issue.remediation}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const ReportCard: React.FC<{ report: ComplianceReport }> = ({ report }) => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{report.framework} {report.type} Report</CardTitle>
          <Badge variant={report.status === 'completed' ? 'default' : 'secondary'}>
            {report.status}
          </Badge>
        </div>
        <CardDescription>
          Generated on {report.generatedAt.toLocaleDateString()} by {report.generatedBy}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Overall Score:</span>
              <span className="text-lg font-bold">{report.summary.overall_score}%</span>
            </div>
            <Progress value={report.summary.overall_score} className="h-2" />
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium">Key Findings:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {report.summary.key_findings.map((finding, index) => (
                <li key={index} className="flex items-start">
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 mr-2 flex-shrink-0"></span>
                  {finding}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Badge variant="destructive" className="text-xs">
              {report.summary.critical_issues} critical issues
            </Badge>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const MetricCard: React.FC<{ name: string; metric: any }> = ({ name, metric }) => (
    <div className="p-4 border rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium capitalize">{name.replace('_', ' ')}</span>
        <span className={`text-sm font-medium ${getMetricStatusColor(metric.status)}`}>
          {metric.status}
        </span>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Current: {typeof metric.current === 'number' && metric.current > 1 ? `${metric.current}%` : metric.current}</span>
          <span>Target: {typeof metric.target === 'number' && metric.target > 1 ? `${metric.target}%` : metric.target}</span>
        </div>
        <Progress 
          value={typeof metric.current === 'number' && metric.current <= 1 ? metric.current * 100 : metric.current} 
          className="h-2" 
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compliance Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Monitor regulatory compliance across all frameworks and standards
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setRefreshing(true)} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setShowReportDialog(true)}>
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Summary Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(frameworks.reduce((sum, f) => sum + f.score, 0) / frameworks.length)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Across all frameworks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {issues.filter(i => i.severity === 'critical').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {issues.filter(i => i.severity === 'critical' && i.status === 'open').length} open
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Issues</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {issues.filter(i => i.status === 'open' || i.status === 'in_progress').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {issues.filter(i => i.dueDate && i.dueDate < new Date() && i.status !== 'resolved').length} overdue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliant Frameworks</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {frameworks.filter(f => f.status === 'compliant').length}/{frameworks.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {frameworks.filter(f => f.trend === 'improving').length} improving
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="frameworks" className="space-y-6">
        <TabsList>
          <TabsTrigger value="frameworks">Frameworks ({frameworks.length})</TabsTrigger>
          <TabsTrigger value="issues">Issues ({issues.length})</TabsTrigger>
          <TabsTrigger value="reports">Reports ({reports.length})</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="frameworks" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Compliance Frameworks</h2>
            <div className="flex items-center space-x-2">
              <Select value={selectedFramework} onValueChange={setSelectedFramework}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Frameworks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Frameworks</SelectItem>
                  {frameworks.map(framework => (
                    <SelectItem key={framework.id} value={framework.id}>
                      {framework.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {frameworks
              .filter(f => selectedFramework === 'all' || f.id === selectedFramework)
              .map((framework) => (
                <FrameworkCard key={framework.id} framework={framework} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="issues" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Compliance Issues</h2>
            <div className="flex items-center space-x-2">
              <Badge variant="outline">
                {issues.filter(i => i.status === 'open').length} open
              </Badge>
              <Badge variant="secondary">
                {issues.filter(i => i.dueDate && i.dueDate < new Date() && i.status !== 'resolved').length} overdue
              </Badge>
            </div>
          </div>

          <div className="space-y-4">
            {issues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>

          {issues.length === 0 && (
            <div className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No compliance issues</h3>
              <p className="text-muted-foreground">
                All compliance requirements are currently being met
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Compliance Reports</h2>
            <Button onClick={() => setShowReportDialog(true)}>
              <FileText className="h-4 w-4 mr-2" />
              Generate New Report
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>

          {/* Recommendations Section */}
          <Card>
            <CardHeader>
              <CardTitle>Recommendations</CardTitle>
              <CardDescription>
                Suggested actions to improve compliance posture
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                  <div>
                    <p className="font-medium">Address critical SOC 2 security control gaps</p>
                    <p className="text-sm text-muted-foreground">
                      Complete monthly access log reviews and implement automated monitoring
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2"></div>
                  <div>
                    <p className="font-medium">Improve GDPR data retention compliance</p>
                    <p className="text-sm text-muted-foreground">
                      Implement automated data lifecycle management for customer records
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                  <div>
                    <p className="font-medium">Enhance CCPA consumer rights response times</p>
                    <p className="text-sm text-muted-foreground">
                      Streamline data portability request processing workflow
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <div className="space-y-6">
            {frameworks.map((framework) => (
              <Card key={framework.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <span>{framework.name} Metrics</span>
                      <Badge className={getStatusColor(framework.status)}>
                        {framework.status}
                      </Badge>
                    </CardTitle>
                    <div className="flex items-center space-x-2">
                      {getTrendIcon(framework.trend)}
                      <span className="text-sm font-medium">{framework.score}%</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(framework.metrics).map(([name, metric]) => (
                      <MetricCard key={name} name={name} metric={metric} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Generate Report Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Compliance Report</DialogTitle>
            <DialogDescription>
              Create a new compliance report for a specific framework
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Framework</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select framework" />
                </SelectTrigger>
                <SelectContent>
                  {frameworks.map(framework => (
                    <SelectItem key={framework.id} value={framework.id}>
                      {framework.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="ad-hoc">Ad-hoc</SelectItem>
                  <SelectItem value="incident">Incident Response</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Include Recommendations</Label>
              <div className="flex items-center space-x-2">
                <input type="checkbox" id="include-recommendations" defaultChecked className="rounded" />
                <Label htmlFor="include-recommendations" className="text-sm">
                  Include actionable recommendations
                </Label>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowReportDialog(false)}>
                Cancel
              </Button>
              <Button>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComplianceMonitoring;