import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Clock,
  Download,
  Eye,
  Plus
} from 'lucide-react';

interface ComplianceReport {
  id: string;
  type: 'SOC2' | 'ISO27001' | 'GDPR' | 'HIPAA' | 'PCI_DSS';
  name: string;
  status: 'draft' | 'in_review' | 'completed' | 'submitted';
  period: string;
  complianceScore: number;
  generatedAt: Date;
  controlsCount: number;
  compliantControls: number;
  findingsCount: number;
}

const ComplianceReports: React.FC = () => {
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockReports: ComplianceReport[] = [
        {
          id: '1',
          type: 'SOC2',
          name: 'SOC 2 Type II Report Q4 2024',
          status: 'completed',
          period: 'Q4 2024',
          complianceScore: 95,
          generatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          controlsCount: 64,
          compliantControls: 61,
          findingsCount: 3
        },
        {
          id: '2',
          type: 'ISO27001',
          name: 'ISO 27001 Annual Assessment',
          status: 'in_review',
          period: '2024',
          complianceScore: 87,
          generatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          controlsCount: 114,
          compliantControls: 99,
          findingsCount: 15
        },
        {
          id: '3',
          type: 'GDPR',
          name: 'GDPR Compliance Report',
          status: 'draft',
          period: 'Q4 2024',
          complianceScore: 78,
          generatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          controlsCount: 25,
          compliantControls: 19,
          findingsCount: 6
        }
      ];

      setReports(mockReports);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: ComplianceReport['status']) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'in_review': return 'bg-yellow-100 text-yellow-700';
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'submitted': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: ComplianceReport['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in_review': return <Clock className="h-4 w-4" />;
      case 'draft': return <FileText className="h-4 w-4" />;
      case 'submitted': return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const generateNewReport = () => {
    alert('Generate new compliance report functionality would be implemented here');
  };

  if (loading) {
    return <div className="animate-pulse h-64 bg-gray-200 rounded"></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Compliance Reports</h2>
          <p className="text-gray-600">Generate and manage compliance reports</p>
        </div>
        <Button onClick={generateNewReport}>
          <Plus className="h-4 w-4 mr-2" />
          Generate Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Overall Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">87%</div>
            <Progress value={87} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Active Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{reports.filter(r => r.status !== 'completed').length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pending Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">
              {reports.reduce((sum, r) => sum + r.findingsCount, 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {reports.map(report => (
          <Card key={report.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{report.name}</CardTitle>
                  <CardDescription>{report.period}</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(report.status)}>
                    {getStatusIcon(report.status)}
                    <span className="ml-1 capitalize">{report.status.replace('_', ' ')}</span>
                  </Badge>
                  <Badge variant="outline">{report.type}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-2xl font-bold text-green-600">{report.complianceScore}%</div>
                  <div className="text-sm text-gray-600">Compliance Score</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{report.compliantControls}/{report.controlsCount}</div>
                  <div className="text-sm text-gray-600">Controls Compliant</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-600">{report.findingsCount}</div>
                  <div className="text-sm text-gray-600">Findings</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Generated</div>
                  <div className="text-sm">{report.generatedAt.toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Progress value={report.complianceScore} className="flex-1 mr-4" />
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ComplianceReports;