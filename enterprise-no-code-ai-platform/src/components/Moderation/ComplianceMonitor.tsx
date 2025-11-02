import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Clock,
  Download,
  Eye,
  Plus,
  Settings,
  Scale,
  Globe,
  Building,
  Users
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CompliancePolicy {
  id: string;
  name: string;
  description: string;
  policy_type: 'legal' | 'terms_of_service' | 'community_guidelines' | 'industry_standard';
  jurisdiction?: string;
  violation_categories: string[];
  auto_enforcement: boolean;
  is_active: boolean;
  total_violations: number;
  last_violation?: string;
}

interface PolicyViolation {
  id: string;
  content_id: string;
  content_title: string;
  user_id: string;
  user_name: string;
  policy_id: string;
  policy_name: string;
  violation_type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  violation_details: any;
  detection_method: 'automated' | 'manual_report' | 'audit';
  status: 'active' | 'contested' | 'resolved' | 'dismissed';
  detected_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

interface ComplianceReport {
  id: string;
  report_name: string;
  report_type: string;
  report_period_start: string;
  report_period_end: string;
  summary_stats: any;
  generated_at: string;
}

export function ComplianceMonitor() {
  const [policies, setPolicies] = useState<CompliancePolicy[]>([]);
  const [violations, setViolations] = useState<PolicyViolation[]>([]);
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedViolation, setSelectedViolation] = useState<PolicyViolation | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchComplianceData();
  }, []);

  const fetchComplianceData = async () => {
    try {
      // In a real implementation, this would call the API
      const mockPolicies: CompliancePolicy[] = [
        {
          id: '1',
          name: 'Community Guidelines',
          description: 'Rules and standards for community behavior and content',
          policy_type: 'community_guidelines',
          jurisdiction: 'global',
          violation_categories: ['harassment', 'hate_speech', 'inappropriate_content'],
          auto_enforcement: true,
          is_active: true,
          total_violations: 23,
          last_violation: '2024-01-15T14:30:00Z'
        },
        {
          id: '2',
          name: 'GDPR Compliance',
          description: 'General Data Protection Regulation requirements',
          policy_type: 'legal',
          jurisdiction: 'EU',
          violation_categories: ['privacy_violation', 'data_processing', 'consent'],
          auto_enforcement: false,
          is_active: true,
          total_violations: 5,
          last_violation: '2024-01-15T11:20:00Z'
        },
        {
          id: '3',
          name: 'Terms of Service',
          description: 'User agreement and platform usage terms',
          policy_type: 'terms_of_service',
          jurisdiction: 'global',
          violation_categories: ['copyright', 'spam', 'fraud'],
          auto_enforcement: true,
          is_active: true,
          total_violations: 18,
          last_violation: '2024-01-15T13:45:00Z'
        },
        {
          id: '4',
          name: 'HIPAA Compliance',
          description: 'Health Insurance Portability and Accountability Act requirements',
          policy_type: 'legal',
          jurisdiction: 'US',
          violation_categories: ['privacy_violation', 'data_security'],
          auto_enforcement: false,
          is_active: true,
          total_violations: 2,
          last_violation: '2024-01-15T09:15:00Z'
        },
        {
          id: '5',
          name: 'SOC 2 Compliance',
          description: 'Service Organization Control 2 security standards',
          policy_type: 'industry_standard',
          jurisdiction: 'global',
          violation_categories: ['data_security', 'access_control', 'audit'],
          auto_enforcement: false,
          is_active: true,
          total_violations: 8,
          last_violation: '2024-01-15T10:30:00Z'
        }
      ];

      const mockViolations: PolicyViolation[] = [
        {
          id: '1',
          content_id: 'content-123',
          content_title: 'Tutorial on Data Processing',
          user_id: 'user-456',
          user_name: 'Jane Doe',
          policy_id: '2',
          policy_name: 'GDPR Compliance',
          violation_type: 'privacy_violation',
          severity: 'high',
          violation_details: {
            issue: 'Processing personal data without consent',
            data_types: ['email', 'name', 'behavioral_data'],
            affected_records: 1250
          },
          detection_method: 'automated',
          status: 'active',
          detected_at: '2024-01-15T14:30:00Z'
        },
        {
          id: '2',
          content_id: 'content-789',
          content_title: 'AI Model Discussion',
          user_id: 'user-123',
          user_name: 'John Smith',
          policy_id: '1',
          policy_name: 'Community Guidelines',
          violation_type: 'harassment',
          severity: 'critical',
          violation_details: {
            issue: 'Harassing language directed at specific users',
            reported_by: 'user-789',
            evidence: ['screenshot_1.jpg', 'comment_history.pdf']
          },
          detection_method: 'manual_report',
          status: 'resolved',
          detected_at: '2024-01-15T13:45:00Z',
          resolved_at: '2024-01-15T14:15:00Z',
          resolution_notes: 'Content removed, user warned. User completed harassment training.'
        },
        {
          id: '3',
          content_id: 'content-456',
          content_title: 'Data Analysis Report',
          user_id: 'user-789',
          user_name: 'Bob Wilson',
          policy_id: '4',
          policy_name: 'HIPAA Compliance',
          violation_type: 'privacy_violation',
          severity: 'critical',
          violation_details: {
            issue: 'Exposure of protected health information',
            phi_types: ['patient_records', 'medical_history'],
            exposure_level: 'public'
          },
          detection_method: 'automated',
          status: 'contested',
          detected_at: '2024-01-15T12:20:00Z'
        },
        {
          id: '4',
          content_id: 'content-101',
          content_title: 'Product Review',
          user_id: 'user-321',
          user_name: 'Alice Brown',
          policy_id: '3',
          policy_name: 'Terms of Service',
          violation_type: 'copyright',
          severity: 'medium',
          violation_details: {
            issue: 'Copyrighted content used without permission',
            source: 'external_website',
            similarity_score: 0.92
          },
          detection_method: 'automated',
          status: 'dismissed',
          detected_at: '2024-01-15T11:10:00Z',
          resolved_at: '2024-01-15T11:30:00Z',
          resolution_notes: 'Fair use exception applies - educational content with proper attribution.'
        },
        {
          id: '5',
          content_id: 'content-202',
          content_title: 'Security Audit Results',
          user_id: 'user-654',
          user_name: 'Charlie Davis',
          policy_id: '5',
          policy_name: 'SOC 2 Compliance',
          violation_type: 'data_security',
          severity: 'high',
          violation_details: {
            issue: 'Insufficient access controls for sensitive data',
            affected_systems: ['database', 'api', 'file_storage'],
            risk_level: 'high'
          },
          detection_method: 'audit',
          status: 'active',
          detected_at: '2024-01-15T10:30:00Z'
        }
      ];

      const mockReports: ComplianceReport[] = [
        {
          id: '1',
          report_name: 'Monthly Compliance Summary',
          report_type: 'violations_summary',
          report_period_start: '2024-01-01',
          report_period_end: '2024-01-31',
          summary_stats: {
            total_violations: 56,
            critical_violations: 8,
            resolved_violations: 42,
            auto_enforced: 28,
            manual_review: 28
          },
          generated_at: '2024-01-15T15:00:00Z'
        },
        {
          id: '2',
          report_name: 'GDPR Compliance Audit',
          report_type: 'audit_report',
          report_period_start: '2024-01-01',
          report_period_end: '2024-01-15',
          summary_stats: {
            data_processing_activities: 125,
            consent_rate: 0.94,
            data_subject_requests: 8,
            average_response_time: '2.3 days'
          },
          generated_at: '2024-01-15T14:30:00Z'
        }
      ];

      setPolicies(mockPolicies);
      setViolations(mockViolations);
      setReports(mockReports);
    } catch (error) {
      console.error('Failed to fetch compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPolicyTypeIcon = (type: string) => {
    switch (type) {
      case 'legal': return <Scale className="h-4 w-4" />;
      case 'terms_of_service': return <FileText className="h-4 w-4" />;
      case 'community_guidelines': return <Users className="h-4 w-4" />;
      case 'industry_standard': return <Building className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600';
      case 'resolved': return 'text-green-600';
      case 'contested': return 'text-yellow-600';
      case 'dismissed': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const handleResolveViolation = async (violationId: string, resolutionNotes: string) => {
    try {
      // In a real implementation, this would call the API
      setViolations(prev => 
        prev.map(violation => 
          violation.id === violationId 
            ? { 
                ...violation, 
                status: 'resolved' as any, 
                resolution_notes: resolutionNotes,
                resolved_at: new Date().toISOString()
              }
            : violation
        )
      );
      setSelectedViolation(null);
    } catch (error) {
      console.error('Failed to resolve violation:', error);
    }
  };

  const handleDismissViolation = async (violationId: string, reason: string) => {
    try {
      // In a real implementation, this would call the API
      setViolations(prev => 
        prev.map(violation => 
          violation.id === violationId 
            ? { 
                ...violation, 
                status: 'dismissed' as any, 
                resolution_notes: reason,
                resolved_at: new Date().toISOString()
              }
            : violation
        )
      );
      setSelectedViolation(null);
    } catch (error) {
      console.error('Failed to dismiss violation:', error);
    }
  };

  const handleGenerateReport = async () => {
    // In a real implementation, this would generate and download a report
    console.log('Generating compliance report...');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const criticalViolations = violations.filter(v => v.severity === 'critical' && v.status === 'active');
  const highViolations = violations.filter(v => v.severity === 'high' && v.status === 'active');

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Compliance Monitor</h1>
          <p className="text-muted-foreground">
            Monitor policy violations and ensure regulatory compliance
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleGenerateReport}>
            <Download className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Configure Policies
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Policy
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Violations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {violations.filter(v => v.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {criticalViolations.length} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved This Month</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {violations.filter(v => v.status === 'resolved').length}
            </div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Policies</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {policies.filter(p => p.is_active).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {policies.filter(p => p.auto_enforcement).length} auto-enforced
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">94.2%</div>
            <Progress value={94.2} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="violations">Violations</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Violations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Recent Violations
                </CardTitle>
                <CardDescription>
                  Latest policy violations requiring attention
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {violations.slice(0, 5).map((violation) => (
                  <div key={violation.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{violation.violation_type.replace('_', ' ')}</p>
                      <p className="text-sm text-muted-foreground">
                        {violation.policy_name} • {violation.user_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(violation.detected_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getSeverityColor(violation.severity)}>
                        {violation.severity}
                      </Badge>
                      <span className={getStatusColor(violation.status)}>
                        {violation.status}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Policy Violations by Type */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Violations by Type
                </CardTitle>
                <CardDescription>
                  Breakdown of violation categories
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['privacy_violation', 'harassment', 'copyright', 'data_security', 'spam'].map((type) => {
                  const count = violations.filter(v => v.violation_type === type).length;
                  const percentage = (count / violations.length) * 100;
                  return (
                    <div key={type}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="capitalize">{type.replace('_', ' ')}</span>
                        <span>{count} ({percentage.toFixed(0)}%)</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="violations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Policy Violations
              </CardTitle>
              <CardDescription>
                All detected policy violations and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {violations.map((violation) => (
                  <div key={violation.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{violation.violation_type.replace('_', ' ')}</h3>
                        <p className="text-sm text-muted-foreground">
                          {violation.policy_name} • {violation.user_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(violation.detected_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getSeverityColor(violation.severity)}>
                          {violation.severity}
                        </Badge>
                        <Badge variant={violation.detection_method === 'automated' ? 'default' : 'secondary'}>
                          {violation.detection_method}
                        </Badge>
                        <span className={getStatusColor(violation.status)}>
                          {violation.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium">Content:</span>
                        <p className="text-sm">{violation.content_title}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">User:</span>
                        <p className="text-sm">{violation.user_name}</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Violation Details:</span>
                      <pre className="text-xs bg-gray-50 p-2 rounded mt-1">
                        {JSON.stringify(violation.violation_details, null, 2)}
                      </pre>
                    </div>

                    {violation.resolution_notes && (
                      <div className="mb-3">
                        <span className="text-sm font-medium">Resolution Notes:</span>
                        <p className="text-sm mt-1">{violation.resolution_notes}</p>
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      {violation.status === 'active' && (
                        <>
                          <Button 
                            size="sm"
                            onClick={() => setSelectedViolation(violation)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Review
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleResolveViolation(violation.id, 'Violation confirmed and resolved')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Resolve
                          </Button>
                        </>
                      )}
                      {violation.status === 'active' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDismissViolation(violation.id, 'No violation found')}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Dismiss
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Compliance Policies
              </CardTitle>
              <CardDescription>
                Manage and configure compliance policies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {policies.map((policy) => (
                  <div key={policy.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        {getPolicyTypeIcon(policy.policy_type)}
                        <div>
                          <h3 className="font-medium">{policy.name}</h3>
                          <p className="text-sm text-muted-foreground">{policy.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={policy.is_active ? 'default' : 'secondary'}>
                          {policy.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        {policy.jurisdiction && (
                          <Badge variant="outline">{policy.jurisdiction}</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <span className="text-sm font-medium">Type:</span>
                        <p className="text-sm capitalize">{policy.policy_type.replace('_', ' ')}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Violations:</span>
                        <p className="text-sm">{policy.total_violations}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Auto-enforcement:</span>
                        <p className="text-sm">{policy.auto_enforcement ? 'Yes' : 'No'}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium">Last Violation:</span>
                        <p className="text-sm">
                          {policy.last_violation ? new Date(policy.last_violation).toLocaleDateString() : 'None'}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className="text-sm font-medium">Violation Categories:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {policy.violation_categories.map((category, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {category.replace('_', ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Export
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Compliance Reports
              </CardTitle>
              <CardDescription>
                Generate and view compliance reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reports.map((report) => (
                  <div key={report.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{report.report_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(report.report_period_start).toLocaleDateString()} - {new Date(report.report_period_end).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Generated: {new Date(report.generated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{report.report_type.replace('_', ' ')}</Badge>
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(report.summary_stats).map(([key, value]) => (
                        <div key={key} className="text-center">
                          <div className="text-lg font-semibold">
                            {typeof value === 'number' && key.includes('rate') ? `${(value * 100).toFixed(1)}%` : 
                             typeof value === 'number' ? value.toLocaleString() : value}
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {key.replace(/_/g, ' ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Violation Review Modal */}
      {selectedViolation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Review Violation</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Violation Details</label>
                <pre className="text-sm bg-gray-50 p-3 rounded mt-1">
                  {JSON.stringify(selectedViolation.violation_details, null, 2)}
                </pre>
              </div>
              
              <div>
                <label className="text-sm font-medium">Resolution Notes</label>
                <Textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Add resolution notes..."
                  rows={4}
                />
              </div>
              
              <div className="flex items-center justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSelectedViolation(null);
                    setResolutionNotes('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => handleResolveViolation(selectedViolation.id, resolutionNotes)}
                >
                  Resolve Violation
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}