import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  User,
  Database,
  Globe,
  FileText,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';

interface DataPrivacyRule {
  id?: number;
  rule_name: string;
  rule_type: 'data_completeness' | 'data_consistency' | 'format_validation' | 'business_logic';
  rule_config: Record<string, any>;
  severity: 'info' | 'warning' | 'error' | 'critical';
  is_active: boolean;
  last_checked?: string;
  violations_found?: number;
}

interface DataRetention {
  id?: number;
  data_type: string;
  retention_period_days: number;
  anonymization_required: boolean;
  auto_delete_enabled: boolean;
  last_cleanup?: string;
  records_affected?: number;
}

interface PrivacyCompliance {
  regulation: string;
  is_compliant: boolean;
  compliance_score: number;
  last_assessment: string;
  issues: Array<{
    id: string;
    title: string;
    severity: string;
    description: string;
    resolved: boolean;
  }>;
}

export function DataPrivacyControls() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRegulation, setSelectedRegulation] = useState<string>('gdpr');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data privacy rules
  const [privacyRules] = useState<DataPrivacyRule[]>([
    {
      id: 1,
      rule_name: 'PII Data Encryption Check',
      rule_type: 'data_consistency',
      rule_config: { fields: ['email', 'phone', 'ssn'], required_encryption: true },
      severity: 'critical',
      is_active: true,
      last_checked: '2025-11-01T20:00:00Z',
      violations_found: 0
    },
    {
      id: 2,
      rule_name: 'Consent Validation',
      rule_type: 'business_logic',
      rule_config: { require_consent_for_tracking: true, require_consent_for_marketing: true },
      severity: 'error',
      is_active: true,
      last_checked: '2025-11-01T19:30:00Z',
      violations_found: 2
    },
    {
      id: 3,
      rule_name: 'Data Anonymization Check',
      rule_type: 'data_completeness',
      rule_config: { required_fields: ['ip_address', 'user_agent'], anonymization_fields: ['user_id'] },
      severity: 'warning',
      is_active: true,
      last_checked: '2025-11-01T19:00:00Z',
      violations_found: 5
    }
  ]);

  // Mock data retention policies
  const [dataRetention] = useState<DataRetention[]>([
    {
      id: 1,
      data_type: 'User Analytics Data',
      retention_period_days: 365,
      anonymization_required: true,
      auto_delete_enabled: true,
      last_cleanup: '2025-11-01T00:00:00Z',
      records_affected: 1250
    },
    {
      id: 2,
      data_type: 'Event Tracking Data',
      retention_period_days: 90,
      anonymization_required: false,
      auto_delete_enabled: true,
      last_cleanup: '2025-10-31T00:00:00Z',
      records_affected: 15420
    },
    {
      id: 3,
      data_type: 'Conversion Data',
      retention_period_days: 730,
      anonymization_required: true,
      auto_delete_enabled: false,
      records_affected: 890
    }
  ]);

  // Mock compliance data
  const [compliance] = useState<PrivacyCompliance[]>([
    {
      regulation: 'GDPR',
      is_compliant: true,
      compliance_score: 94,
      last_assessment: '2025-11-01T18:00:00Z',
      issues: [
        {
          id: 'gdpr-001',
          title: 'Incomplete consent records',
          severity: 'medium',
          description: 'Some users have incomplete consent records for marketing tracking',
          resolved: false
        }
      ]
    },
    {
      regulation: 'CCPA',
      is_compliant: true,
      compliance_score: 88,
      last_assessment: '2025-11-01T17:00:00Z',
      issues: [
        {
          id: 'ccpa-001',
          title: 'Data deletion requests pending',
          severity: 'low',
          description: '5 data deletion requests are pending processing',
          resolved: false
        }
      ]
    },
    {
      regulation: 'PIPEDA',
      is_compliant: false,
      compliance_score: 76,
      last_assessment: '2025-11-01T16:00:00Z',
      issues: [
        {
          id: 'pipeda-001',
          title: 'Insufficient data retention documentation',
          severity: 'high',
          description: 'Data retention policies need better documentation for PIPEDA compliance',
          resolved: false
        },
        {
          id: 'pipeda-002',
          title: 'Third-party data sharing disclosure',
          severity: 'medium',
          description: 'Need to update privacy policy for third-party data sharing disclosures',
          resolved: true
        }
      ]
    }
  ]);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default:
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    const variants = {
      critical: 'destructive',
      error: 'destructive',
      warning: 'default',
      info: 'secondary'
    } as const;

    const colors = {
      critical: 'bg-red-100 text-red-800',
      error: 'bg-red-100 text-red-800',
      warning: 'bg-yellow-100 text-yellow-800',
      info: 'bg-blue-100 text-blue-800'
    };

    return (
      <Badge className={colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {severity}
      </Badge>
    );
  };

  const renderOverview = () => {
    const totalViolations = privacyRules.reduce((sum, rule) => sum + (rule.violations_found || 0), 0);
    const activeRules = privacyRules.filter(rule => rule.is_active).length;
    const lastCleanup = dataRetention.reduce((latest, policy) => {
      if (policy.last_cleanup) {
        const cleanupDate = new Date(policy.last_cleanup);
        return cleanupDate > latest ? cleanupDate : latest;
      }
      return latest;
    }, new Date(0));

    const avgComplianceScore = compliance.reduce((sum, comp) => sum + comp.compliance_score, 0) / compliance.length;

    return (
      <div className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Data Violations</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{totalViolations}</div>
              <p className="text-xs text-muted-foreground">
                Across {activeRules} active rules
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{avgComplianceScore.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground">
                Average across regulations
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Data Cleanup</CardTitle>
              <RefreshCw className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {lastCleanup.getTime() > 0 ? Math.floor((new Date().getTime() - lastCleanup.getTime()) / (1000 * 60 * 60 * 24)) : 'Never'}
              </div>
              <p className="text-xs text-muted-foreground">days ago</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Protected Records</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dataRetention.reduce((sum, policy) => sum + (policy.records_affected || 0), 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Under privacy protection
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Status */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Overview</CardTitle>
            <CardDescription>Privacy regulation compliance status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {compliance.map((reg) => (
                <div key={reg.regulation} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{reg.regulation}</h4>
                    {reg.is_compliant ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Compliance Score</span>
                      <span className="font-medium">{reg.compliance_score}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${reg.compliance_score >= 90 ? 'bg-green-500' : reg.compliance_score >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${reg.compliance_score}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {reg.issues.filter(issue => !issue.resolved).length} open issues
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Violations */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Privacy Violations</CardTitle>
            <CardDescription>Latest data privacy rule violations</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rule</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Violations</TableHead>
                  <TableHead>Last Checked</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {privacyRules.filter(rule => (rule.violations_found || 0) > 0).map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <div className="font-medium">{rule.rule_name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{rule.rule_type.replace('_', ' ')}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(rule.severity)}
                        {getSeverityBadge(rule.severity)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-red-600">{rule.violations_found}</span>
                    </TableCell>
                    <TableCell className="text-sm">
                      {rule.last_checked ? new Date(rule.last_checked).toLocaleString() : 'Never'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={rule.is_active ? "default" : "secondary"}>
                        {rule.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderDataRetention = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Data Retention Policies</h3>
        <Button>
          <Settings className="h-4 w-4 mr-2" />
          Create Policy
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Retention Configuration</CardTitle>
          <CardDescription>Manage data retention and deletion policies</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data Type</TableHead>
                <TableHead>Retention Period</TableHead>
                <TableHead>Anonymization</TableHead>
                <TableHead>Auto Delete</TableHead>
                <TableHead>Records Affected</TableHead>
                <TableHead>Last Cleanup</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dataRetention.map((policy) => (
                <TableRow key={policy.id}>
                  <TableCell>
                    <div className="font-medium">{policy.data_type}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4" />
                      <span>{policy.retention_period_days} days</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {policy.anonymization_required ? (
                        <Shield className="h-4 w-4 text-green-500" />
                      ) : (
                        <Unlock className="h-4 w-4 text-gray-400" />
                      )}
                      <span>{policy.anonymization_required ? 'Required' : 'Optional'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {policy.auto_delete_enabled ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-gray-400" />
                      )}
                      <Badge variant={policy.auto_delete_enabled ? "default" : "secondary"}>
                        {policy.auto_delete_enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{policy.records_affected?.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {policy.last_cleanup ? new Date(policy.last_cleanup).toLocaleDateString() : 'Never'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderPrivacyRules = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Privacy Rules</h3>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Privacy Rules</CardTitle>
          <CardDescription>Configure validation rules for data privacy compliance</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rule Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Violations</TableHead>
                <TableHead>Last Checked</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {privacyRules.map((rule) => (
                <TableRow key={rule.id}>
                  <TableCell>
                    <div className="font-medium">{rule.rule_name}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{rule.rule_type.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getSeverityIcon(rule.severity)}
                      {getSeverityBadge(rule.severity)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${(rule.violations_found || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {rule.violations_found || 0}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {rule.last_checked ? new Date(rule.last_checked).toLocaleString() : 'Never'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={rule.is_active ? "default" : "secondary"}>
                      {rule.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderComplianceReports = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Compliance Reports</h3>
        <div className="flex space-x-2">
          <Select value={selectedRegulation} onValueChange={setSelectedRegulation}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Regulations</SelectItem>
              <SelectItem value="gdpr">GDPR</SelectItem>
              <SelectItem value="ccpa">CCPA</SelectItem>
              <SelectItem value="pipeda">PIPEDA</SelectItem>
            </SelectContent>
          </Select>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {compliance
          .filter(reg => selectedRegulation === 'all' || reg.regulation.toLowerCase() === selectedRegulation)
          .map((reg) => (
            <Card key={reg.regulation}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{reg.regulation} Compliance</CardTitle>
                  <div className="flex items-center space-x-2">
                    {reg.is_compliant ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                    <Badge variant={reg.is_compliant ? "default" : "destructive"}>
                      {reg.is_compliant ? 'Compliant' : 'Non-Compliant'}
                    </Badge>
                  </div>
                </div>
                <CardDescription>
                  Last assessed: {new Date(reg.last_assessment).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Compliance Score</span>
                      <span className="text-sm">{reg.compliance_score}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${reg.compliance_score >= 90 ? 'bg-green-500' : reg.compliance_score >= 75 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${reg.compliance_score}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium mb-2">Open Issues</h4>
                    <div className="space-y-2">
                      {reg.issues.filter(issue => !issue.resolved).map((issue) => (
                        <div key={issue.id} className="flex items-start space-x-2 p-2 border rounded">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              {getSeverityIcon(issue.severity)}
                              <span className="text-sm font-medium">{issue.title}</span>
                              <Badge variant="outline" className="text-xs">
                                {issue.severity}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{issue.description}</p>
                          </div>
                        </div>
                      ))}
                      {reg.issues.filter(issue => !issue.resolved).length === 0 && (
                        <div className="text-sm text-muted-foreground text-center py-2">
                          No open issues
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );

  const renderDataExport = () => (
    <div className="space-y-4">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Data export and deletion requests are processed according to privacy regulations.
          All exports are logged and encrypted for security.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Data Export Requests</CardTitle>
            <CardDescription>Manage user data export requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Pending Requests</div>
                  <div className="text-sm text-muted-foreground">3 requests awaiting processing</div>
                </div>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Process All
                </Button>
              </div>
              
              <div className="space-y-2">
                {[
                  { id: 'req-001', user: 'user@example.com', date: '2025-11-01', type: 'Complete Export' },
                  { id: 'req-002', user: 'user2@example.com', date: '2025-10-31', type: 'Analytics Data' },
                  { id: 'req-003', user: 'user3@example.com', date: '2025-10-30', type: 'Account Data' }
                ].map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">{request.user}</div>
                      <div className="text-xs text-muted-foreground">{request.type} • {request.date}</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deletion Requests</CardTitle>
            <CardDescription>Handle data deletion and right to be forgotten</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Pending Deletions</div>
                  <div className="text-sm text-muted-foreground">2 requests requiring action</div>
                </div>
                <Button variant="outline">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Process All
                </Button>
              </div>
              
              <div className="space-y-2">
                {[
                  { id: 'del-001', user: 'user4@example.com', date: '2025-11-01', type: 'Complete Deletion' },
                  { id: 'del-002', user: 'user5@example.com', date: '2025-10-31', type: 'Analytics Only' }
                ].map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">{request.user}</div>
                      <div className="text-xs text-muted-foreground">{request.type} • {request.date}</div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Privacy Controls</h2>
          <p className="text-muted-foreground">
            Manage data privacy compliance, retention policies, and regulatory requirements
          </p>
        </div>
        <Button>
          <RefreshCw className="h-4 w-4 mr-2" />
          Run Compliance Check
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="retention">Data Retention</TabsTrigger>
          <TabsTrigger value="rules">Privacy Rules</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="export">Data Export</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {renderOverview()}
        </TabsContent>

        <TabsContent value="retention" className="space-y-4">
          {renderDataRetention()}
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          {renderPrivacyRules()}
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          {renderComplianceReports()}
        </TabsContent>

        <TabsContent value="export" className="space-y-4">
          {renderDataExport()}
        </TabsContent>
      </Tabs>
    </div>
  );
}