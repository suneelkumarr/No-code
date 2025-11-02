import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  BarChart3
} from 'lucide-react';

// SOX Compliance Component
export const SOXCompliance: React.FC = () => {
  const [controls, setControls] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSOXData();
  }, []);

  const fetchSOXData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/sox/controls');
      const data = await response.json();
      setControls(data.controls);
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Error fetching SOX data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">SOX Compliance</h2>
          <p className="text-gray-600">Sarbanes-Oxley Act financial controls and reporting</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* SOX Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Controls</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalControls || 0}</div>
            <p className="text-xs text-muted-foreground">Documented controls</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Effective Controls</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{metrics.effectiveControls || 0}</div>
            <Progress value={(metrics.effectiveControls / metrics.totalControls) * 100 || 0} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Deficiencies</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{metrics.deficiencies || 0}</div>
            <p className="text-xs text-muted-foreground">Require remediation</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remediation Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{metrics.remediationProgress || 0}%</div>
            <Progress value={metrics.remediationProgress || 0} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="controls" className="space-y-4">
        <TabsList>
          <TabsTrigger value="controls">Controls</TabsTrigger>
          <TabsTrigger value="deficiencies">Deficiencies</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
        </TabsList>

        <TabsContent value="controls">
          <Card>
            <CardHeader>
              <CardTitle>SOX Controls Documentation</CardTitle>
              <CardDescription>Status of all Sarbanes-Oxley controls</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Control ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Effectiveness</TableHead>
                    <TableHead>Last Tested</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {controls.map((control, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{control.controlId}</TableCell>
                      <TableCell>{control.description}</TableCell>
                      <TableCell>{control.owner}</TableCell>
                      <TableCell>
                        <Badge variant={
                          control.effectiveness === 'effective' ? 'default' :
                          control.effectiveness === 'partially_effective' ? 'secondary' :
                          'destructive'
                        }>
                          {control.effectiveness}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(control.lastTested).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={
                          control.status === 'active' ? 'default' :
                          control.status === 'under_review' ? 'secondary' :
                          'destructive'
                        }>
                          {control.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deficiencies">
          <Card>
            <CardHeader>
              <CardTitle>Control Deficiencies</CardTitle>
              <CardDescription>Identified deficiencies requiring remediation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.deficiencyList?.map((deficiency: any, index: number) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{deficiency.type}</h4>
                      <Badge variant={
                        deficiency.severity === 'critical' ? 'destructive' :
                        deficiency.severity === 'high' ? 'secondary' :
                        'outline'
                      }>
                        {deficiency.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{deficiency.description}</p>
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Identified: {new Date(deficiency.identifiedDate).toLocaleDateString()}</span>
                      <span>Status: {deficiency.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assessment">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Management Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Overall Control Environment</span>
                  <Badge variant="default">Adequate</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Financial Reporting Controls</span>
                  <Badge variant="default">Effective</Badge>
                </div>
                <div className="flex justify-between">
                  <span>IT General Controls</span>
                  <Badge variant="secondary">Partially Effective</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Entity Level Controls</span>
                  <Badge variant="default">Effective</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Testing Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Controls Tested</span>
                  <span className="font-medium">{metrics.controlsTested || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Controls Passed</span>
                  <span className="font-medium text-green-600">{metrics.controlsPassed || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Controls Failed</span>
                  <span className="font-medium text-red-600">{metrics.controlsFailed || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pass Rate</span>
                  <span className="font-medium">{metrics.passRate || 0}%</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};