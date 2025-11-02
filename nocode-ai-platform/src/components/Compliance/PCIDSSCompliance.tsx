import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Database, 
  Shield, 
  Lock, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  CreditCard
} from 'lucide-react';

// PCI DSS Compliance Component
export const PCIDSSCompliance: React.FC = () => {
  const [assessments, setAssessments] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPCIDSSData();
  }, []);

  const fetchPCIDSSData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/pci/assessments');
      const data = await response.json();
      setAssessments(data.assessments);
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching PCI DSS data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pciRequirements = [
    { id: 'Req1', name: 'Install and maintain a firewall', description: 'Properly configure firewall and router configuration standards' },
    { id: 'Req2', name: 'Do not use vendor-supplied defaults', description: 'Change vendor-supplied defaults and eliminate unnecessary default accounts' },
    { id: 'Req3', name: 'Protect stored cardholder data', description: 'Protect stored cardholder data with proper encryption' },
    { id: 'Req4', name: 'Encrypt transmission of cardholder data', description: 'Encrypt transmission of cardholder data across public networks' },
    { id: 'Req5', name: 'Use and regularly update anti-virus', description: 'Protect systems against malware' },
    { id: 'Req6', name: 'Develop and maintain secure systems', description: 'Ensure systems and applications are secure' },
    { id: 'Req7', name: 'Restrict access by business need to know', description: 'Restrict access to cardholder data to only authorized personnel' },
    { id: 'Req8', name: 'Identify and authenticate access', description: 'Assign a unique ID to each person with access' },
    { id: 'Req9', name: 'Restrict physical access', description: 'Restrict physical access to cardholder data' },
    { id: 'Req10', name: 'Track and monitor access', description: 'Track and monitor all access to network resources' },
    { id: 'Req11', name: 'Regularly test security systems', description: 'Regularly test security systems and processes' },
    { id: 'Req12', name: 'Maintain an information security policy', description: 'Maintain and implement a security policy' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">PCI DSS Compliance</h2>
          <p className="text-gray-600">Payment Card Industry Data Security Standard</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* PCI DSS Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requirements</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pciRequirements.length}</div>
            <p className="text-xs text-muted-foreground">PCI DSS v4.0</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliant</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metrics.compliantRequirements || 0}</div>
            <Progress value={(metrics.compliantRequirements / pciRequirements.length) * 100 || 0} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{metrics.nonCompliantRequirements || 0}</div>
            <p className="text-xs text-muted-foreground">Require remediation</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{metrics.complianceScore || 0}%</div>
            <Progress value={metrics.complianceScore || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Compliance Alert */}
      {metrics.complianceScore < 100 && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Attention Required:</strong> {metrics.nonCompliantRequirements || 0} PCI DSS requirements require remediation to achieve full compliance.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="requirements" className="space-y-4">
        <TabsList>
          <TabsTrigger value="requirements">Requirements</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
          <TabsTrigger value="scans">Security Scans</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="requirements">
          <Card>
            <CardHeader>
              <CardTitle>PCI DSS Requirements Status</CardTitle>
              <CardDescription>Compliance status for each PCI DSS requirement</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Requirement</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Assessment</TableHead>
                    <TableHead>Evidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pciRequirements.map((requirement, index) => {
                    const status = metrics.requirementStatus?.[requirement.id] || 'not_assessed';
                    return (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{requirement.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{requirement.name}</div>
                            <div className="text-sm text-gray-600">{requirement.description}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            status === 'compliant' ? 'default' :
                            status === 'partially_compliant' ? 'secondary' :
                            status === 'non_compliant' ? 'destructive' :
                            'outline'
                          }>
                            {status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {metrics.requirementLastAssessment?.[requirement.id] ? 
                            new Date(metrics.requirementLastAssessment[requirement.id]).toLocaleDateString() :
                            'Not assessed'
                          }
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assessment">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Latest Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {assessments.length > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span>Assessment Date</span>
                      <span className="font-medium">
                        {new Date(assessments[0].assessmentDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Assessor</span>
                      <span className="font-medium">{assessments[0].assessor || 'Internal'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Requirements Tested</span>
                      <span className="font-medium">{assessments[0].requirementsTested || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Requirements Passed</span>
                      <span className="font-medium text-green-600">{assessments[0].requirementsPassed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Requirements Failed</span>
                      <span className="font-medium text-red-600">{assessments[0].requirementsFailed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Compliance Score</span>
                      <span className="font-medium">{assessments[0].complianceScore || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status</span>
                      <Badge variant={
                        assessments[0].status === 'completed' ? 'default' :
                        assessments[0].status === 'in_progress' ? 'secondary' :
                        'destructive'
                      }>
                        {assessments[0].status}
                      </Badge>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assessment Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Compliance Progress</span>
                      <span className="text-sm font-medium">{metrics.complianceScore || 0}%</span>
                    </div>
                    <Progress value={metrics.complianceScore || 0} className="h-3" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">High Priority Issues</span>
                      <Badge variant="destructive">{metrics.highPriorityIssues || 0}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Medium Priority Issues</span>
                      <Badge variant="secondary">{metrics.mediumPriorityIssues || 0}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Low Priority Issues</span>
                      <Badge variant="outline">{metrics.lowPriorityIssues || 0}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scans">
          <Card>
            <CardHeader>
              <CardTitle>Vulnerability Scans</CardTitle>
              <CardDescription>PCI DSS requirement 11.2 - Regular security testing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <h4 className="font-medium text-lg text-green-600">External Scans</h4>
                    <p className="text-2xl font-bold">{metrics.externalScans || 0}</p>
                    <p className="text-sm text-gray-600">This quarter</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <h4 className="font-medium text-lg text-blue-600">Internal Scans</h4>
                    <p className="text-2xl font-bold">{metrics.internalScans || 0}</p>
                    <p className="text-sm text-gray-600">This quarter</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <h4 className="font-medium text-lg text-purple-600">Penetration Tests</h4>
                    <p className="text-2xl font-bold">{metrics.penTests || 0}</p>
                    <p className="text-sm text-gray-600">This year</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Recent Scan Results</h4>
                  <div className="space-y-2">
                    {metrics.recentScans?.map((scan: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <span className="font-medium">{scan.type}</span>
                          <span className="text-sm text-gray-600 ml-2">
                            {new Date(scan.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={scan.result === 'pass' ? 'default' : 'destructive'}>
                            {scan.result}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {scan.vulnerabilities} vulnerabilities
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Timeline</CardTitle>
              <CardDescription>Key dates and milestones for PCI DSS compliance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Next Assessment Due</h4>
                    <p className="text-sm text-gray-600">Annual PCI DSS assessment</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{metrics.nextAssessmentDate ? 
                      new Date(metrics.nextAssessmentDate).toLocaleDateString() : 
                      'Not scheduled'
                    }</p>
                    <Badge variant="outline">
                      {metrics.daysUntilNextAssessment || 0} days remaining
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Quarterly Scans Due</h4>
                    <p className="text-sm text-gray-600">External vulnerability scans</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">Every 3 months</p>
                    <Badge variant="default">Ongoing</Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Annual Penetration Test</h4>
                    <p className="text-sm text-gray-600">Required by PCI DSS 11.3</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">Yearly</p>
                    <Badge variant="outline">Next year</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};