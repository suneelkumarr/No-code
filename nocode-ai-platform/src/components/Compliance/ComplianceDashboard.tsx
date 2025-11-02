import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Users,
  Database,
  Lock,
  Eye,
  Settings,
  Download,
  Calendar
} from 'lucide-react';
import { ComplianceOverview } from './ComplianceOverview';
import { GDPRCompliance } from './GDPRCompliance';
import { HIPAACompliance } from './HIPAACompliance';
import { SOXCompliance } from './SOXCompliance';
import { SOC2Compliance } from './SOC2Compliance';
import { PCIDSSCompliance } from './PCIDSSCompliance';
import { AuditTrail } from './AuditTrail';
import { CustomRules } from './CustomRules';
import { ComplianceReports } from './ComplianceReports';

interface ComplianceMetrics {
  overallScore: number;
  criticalIssues: number;
  pendingActions: number;
  complianceFrameworks: string[];
  lastAssessment: Date;
  nextAssessment: Date;
}

interface ComplianceAlert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  framework?: string;
}

export const ComplianceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<ComplianceMetrics>({
    overallScore: 0,
    criticalIssues: 0,
    pendingActions: 0,
    complianceFrameworks: [],
    lastAssessment: new Date(),
    nextAssessment: new Date()
  });
  
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchComplianceData();
    const interval = setInterval(fetchComplianceData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchComplianceData = async () => {
    try {
      setLoading(true);
      
      // Fetch compliance metrics
      const metricsResponse = await fetch('/api/compliance/metrics');
      const metricsData = await metricsResponse.json();
      setMetrics(metricsData);

      // Fetch compliance alerts
      const alertsResponse = await fetch('/api/compliance/alerts');
      const alertsData = await alertsResponse.json();
      setAlerts(alertsData);

    } catch (error) {
      console.error('Error fetching compliance data:', error);
      setAlerts(prev => [...prev, {
        id: uuidv4(),
        type: 'error',
        title: 'Data Fetch Error',
        message: 'Failed to fetch compliance data. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (framework: string) => {
    try {
      const response = await fetch('/api/compliance/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportType: framework,
          periodStart: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
          periodEnd: new Date()
        })
      });

      const result = await response.json();
      
      setAlerts(prev => [...prev, {
        id: uuidv4(),
        type: 'success',
        title: 'Report Generated',
        message: `${framework} compliance report generated successfully`,
        timestamp: new Date(),
        framework
      }]);

    } catch (error) {
      setAlerts(prev => [...prev, {
        id: uuidv4(),
        type: 'error',
        title: 'Report Generation Failed',
        message: `Failed to generate ${framework} report`,
        timestamp: new Date()
      }]);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (score: number): "default" | "secondary" | "destructive" | "outline" => {
    if (score >= 90) return 'default';
    if (score >= 75) return 'secondary';
    return 'destructive';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Compliance Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Monitor and manage compliance across all frameworks
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => fetchComplianceData()}
              variant="outline"
              size="sm"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => generateReport('COMPREHENSIVE')}>
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>
      </div>

      {/* Compliance Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.slice(-3).map((alert) => (
            <Alert key={alert.id} className={
              alert.type === 'error' ? 'border-red-200 bg-red-50' :
              alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
              alert.type === 'success' ? 'border-green-200 bg-green-50' :
              'border-blue-200 bg-blue-50'
            }>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>{alert.title}:</strong> {alert.message}
                <span className="text-sm text-gray-500 ml-2">
                  {alert.timestamp.toLocaleTimeString()}
                </span>
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(metrics.overallScore)}`}>
              {metrics.overallScore}%
            </div>
            <Badge variant={getScoreBadgeVariant(metrics.overallScore)} className="mt-2">
              {metrics.overallScore >= 90 ? 'Excellent' : 
               metrics.overallScore >= 75 ? 'Good' : 'Needs Improvement'}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {metrics.criticalIssues}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {metrics.pendingActions}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Actions due soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Frameworks</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {metrics.complianceFrameworks.length}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Active compliance frameworks
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="gdpr">GDPR</TabsTrigger>
          <TabsTrigger value="hipaa">HIPAA</TabsTrigger>
          <TabsTrigger value="sox">SOX</TabsTrigger>
          <TabsTrigger value="soc2">SOC 2</TabsTrigger>
          <TabsTrigger value="pci">PCI DSS</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
          <TabsTrigger value="rules">Custom Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <ComplianceOverview 
            metrics={metrics}
            onGenerateReport={generateReport}
            onRefresh={fetchComplianceData}
          />
        </TabsContent>

        <TabsContent value="gdpr" className="space-y-4">
          <GDPRCompliance />
        </TabsContent>

        <TabsContent value="hipaa" className="space-y-4">
          <HIPAACompliance />
        </TabsContent>

        <TabsContent value="sox" className="space-y-4">
          <SOXCompliance />
        </TabsContent>

        <TabsContent value="soc2" className="space-y-4">
          <SOC2Compliance />
        </TabsContent>

        <TabsContent value="pci" className="space-y-4">
          <PCIDSSCompliance />
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <AuditTrail />
        </TabsContent>

        <TabsContent value="rules" className="space-y-4">
          <CustomRules />
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Helper function for generating UUIDs
const uuidv4 = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export default ComplianceDashboard;