import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Users, 
  Shield, 
  Lock, 
  FileText, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Eye,
  Calendar,
  BarChart3
} from 'lucide-react';

// HIPAA Compliance Component
export const HIPAACompliance: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHIPAAData();
  }, []);

  const fetchHIPAAData = async () => {
    try {
      setLoading(true);
      // Fetch HIPAA-specific data
      const response = await fetch('/api/hipaa/audit-logs');
      const data = await response.json();
      setAuditLogs(data.logs);
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching HIPAA data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">HIPAA Compliance</h2>
          <p className="text-gray-600">Healthcare data protection and privacy controls</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* HIPAA Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Audit Events</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalEvents || 0}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{metrics.securityEvents || 0}</div>
            <p className="text-xs text-muted-foreground">Requiring review</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Access Violations</CardTitle>
            <Lock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{metrics.accessViolations || 0}</div>
            <p className="text-xs text-muted-foreground">Unauthorized attempts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metrics.complianceScore || 0}%</div>
            <Progress value={metrics.complianceScore || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="audit" className="space-y-4">
        <TabsList>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
          <TabsTrigger value="safeguards">Safeguards</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
        </TabsList>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>HIPAA Audit Log</CardTitle>
              <CardDescription>All access events and security activities</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Patient ID</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Outcome</TableHead>
                    <TableHead>Severity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log, index) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{log.userId}</TableCell>
                      <TableCell>{log.patientId || 'N/A'}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>
                        <Badge variant={log.outcome === 'success' ? 'default' : 'destructive'}>
                          {log.outcome}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          log.severity === 'critical' ? 'destructive' :
                          log.severity === 'high' ? 'secondary' :
                          'outline'
                        }>
                          {log.severity}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="safeguards">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Administrative Safeguards</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Security Management</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Workforce Security</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Information Access</span>
                  <Badge variant="secondary">Partially</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Security Awareness</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Physical Safeguards</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Facility Access</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Workstation Use</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Device Controls</span>
                  <Badge variant="secondary">Partially</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Technical Safeguards</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Access Control</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Audit Controls</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Integrity</span>
                  <Badge variant="default">Implemented</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Transmission Security</span>
                  <Badge variant="secondary">Partially</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="incidents">
          <Card>
            <CardHeader>
              <CardTitle>Security Incidents</CardTitle>
              <CardDescription>HIPAA-related security incidents and breaches</CardDescription>
            </CardHeader>
            <CardContent>
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  No security incidents reported in the last 90 days.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};