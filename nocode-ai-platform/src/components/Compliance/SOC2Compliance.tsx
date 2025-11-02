import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  Lock, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  Calendar
} from 'lucide-react';

// SOC 2 Compliance Component
export const SOC2Compliance: React.FC = () => {
  const [assessments, setAssessments] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSOC2Data();
  }, []);

  const fetchSOC2Data = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/soc2/assessments');
      const data = await response.json();
      setAssessments(data.assessments);
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching SOC 2 data:', error);
    } finally {
      setLoading(false);
    }
  };

  const trustServicesCriteria = [
    { id: 'security', name: 'Security', description: 'Protection against unauthorized access' },
    { id: 'availability', name: 'Availability', description: 'System availability for operation and use' },
    { id: 'confidentiality', name: 'Confidentiality', description: 'Protection of confidential information' },
    { id: 'processing', name: 'Processing Integrity', description: 'System processing completeness and accuracy' },
    { id: 'privacy', name: 'Privacy', description: 'Personal information collection and use' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">SOC 2 Compliance</h2>
          <p className="text-gray-600">Service Organization Control 2 reporting</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* SOC 2 Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trust Criteria</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trustServicesCriteria.length}</div>
            <p className="text-xs text-muted-foreground">Applicable criteria</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Controls Tested</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{metrics.controlsTested || 0}</div>
            <p className="text-xs text-muted-foreground">Last assessment</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Controls Passed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metrics.controlsPassed || 0}</div>
            <Progress value={(metrics.controlsPassed / metrics.controlsTested) * 100 || 0} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {metrics.complianceStatus || 'Pending'}
            </div>
            <p className="text-xs text-muted-foreground">Current status</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="criteria" className="space-y-4">
        <TabsList>
          <TabsTrigger value="criteria">Trust Services Criteria</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="criteria">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trustServicesCriteria.map((criteria) => (
              <Card key={criteria.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{criteria.name}</CardTitle>
                  <CardDescription>{criteria.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Status</span>
                    <Badge variant="default">Compliant</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Controls</span>
                    <span className="text-sm font-medium">{metrics[`${criteria.id}Controls`] || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Last Assessment</span>
                    <span className="text-sm text-gray-600">
                      {metrics[`${criteria.id}LastAssessment`] ? 
                        new Date(metrics[`${criteria.id}LastAssessment`]).toLocaleDateString() : 
                        'Not assessed'
                      }
                    </span>
                  </div>
                  <Button size="sm" variant="outline" className="w-full">
                    <Eye className="h-3 w-3 mr-1" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="assessments">
          <Card>
            <CardHeader>
              <CardTitle>SOC 2 Assessments</CardTitle>
              <CardDescription>Historical assessment results and findings</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assessment Date</TableHead>
                    <TableHead>Assessor</TableHead>
                    <TableHead>Trust Criteria</TableHead>
                    <TableHead>Controls Tested</TableHead>
                    <TableHead>Conclusion</TableHead>
                    <TableHead>Report</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assessments.map((assessment, index) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(assessment.assessmentDate).toLocaleDateString()}</TableCell>
                      <TableCell>{assessment.assessor}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {assessment.trustServicesCriteria?.map((criteria: string) => (
                            <Badge key={criteria} variant="outline" className="text-xs">
                              {criteria}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{assessment.controlsTested}</TableCell>
                      <TableCell>
                        <Badge variant={
                          assessment.conclusion === 'unqualified' ? 'default' :
                          assessment.conclusion === 'qualified' ? 'secondary' :
                          'destructive'
                        }>
                          {assessment.conclusion}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          <FileText className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations">
          <Card>
            <CardHeader>
              <CardTitle>Control Recommendations</CardTitle>
              <CardDescription>Improvement recommendations from assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.recommendations?.map((recommendation: any, index: number) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{recommendation.description}</h4>
                      <Badge variant={
                        recommendation.priority === 'high' ? 'destructive' :
                        recommendation.priority === 'medium' ? 'secondary' :
                        'outline'
                      }>
                        {recommendation.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Control: {recommendation.controlId}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Category: {recommendation.category} | Effort: {recommendation.estimatedEffort}
                      </span>
                      <span className="text-xs text-gray-500">
                        Due: {new Date(recommendation.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};