import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Users,
  Database,
  Lock,
  Eye,
  Download,
  Calendar,
  Target,
  BarChart3
} from 'lucide-react';

interface ComplianceMetrics {
  overallScore: number;
  criticalIssues: number;
  pendingActions: number;
  complianceFrameworks: string[];
  lastAssessment: Date;
  nextAssessment: Date;
}

interface FrameworkScore {
  framework: string;
  score: number;
  trend: 'up' | 'down' | 'stable';
  lastAssessment: Date;
  nextAssessment: Date;
  issues: number;
}

interface ComplianceOverviewProps {
  metrics: ComplianceMetrics;
  onGenerateReport: (framework: string) => void;
  onRefresh: () => void;
}

export const ComplianceOverview: React.FC<ComplianceOverviewProps> = ({
  metrics,
  onGenerateReport,
  onRefresh
}) => {
  const [frameworkScores, setFrameworkScores] = useState<FrameworkScore[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [riskMetrics, setRiskMetrics] = useState<any>({});

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const fetchOverviewData = async () => {
    try {
      // Fetch framework scores
      const scoresResponse = await fetch('/api/compliance/overview/scores');
      const scoresData = await scoresResponse.json();
      setFrameworkScores(scoresData);

      // Fetch recent activity
      const activityResponse = await fetch('/api/compliance/overview/activity');
      const activityData = await activityResponse.json();
      setRecentActivity(activityData);

      // Fetch risk metrics
      const riskResponse = await fetch('/api/compliance/overview/risk');
      const riskData = await riskResponse.json();
      setRiskMetrics(riskData);

    } catch (error) {
      console.error('Error fetching overview data:', error);
    }
  };

  const getFrameworkIcon = (framework: string) => {
    switch (framework.toLowerCase()) {
      case 'gdpr':
        return <Shield className="h-5 w-5" />;
      case 'hipaa':
        return <Users className="h-5 w-5" />;
      case 'sox':
        return <FileText className="h-5 w-5" />;
      case 'soc2':
        return <Lock className="h-5 w-5" />;
      case 'pci':
        return <Database className="h-5 w-5" />;
      default:
        return <Shield className="h-5 w-5" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <BarChart3 className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Framework Scores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Compliance Framework Scores
          </CardTitle>
          <CardDescription>
            Current compliance status across all frameworks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {frameworkScores.map((framework) => (
              <Card key={framework.framework} className="relative overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getFrameworkIcon(framework.framework)}
                      <CardTitle className="text-lg">{framework.framework}</CardTitle>
                    </div>
                    <Badge variant={framework.score >= 90 ? 'default' : framework.score >= 75 ? 'secondary' : 'destructive'}>
                      {framework.score}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Progress value={framework.score} className="h-2" />
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      {getTrendIcon(framework.trend)}
                      <span>{framework.trend === 'up' ? 'Improving' : framework.trend === 'down' ? 'Declining' : 'Stable'}</span>
                    </div>
                    <span>{framework.issues} issues</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onGenerateReport(framework.framework)}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Report
                    </Button>
                    <span className="text-xs text-gray-500">
                      Next: {framework.nextAssessment.toLocaleDateString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics and Risk Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Key Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Key Performance Indicators
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Data Subject Requests</span>
              <div className="flex items-center space-x-2">
                <span className="font-medium">{riskMetrics.dataSubjectRequests?.total || 0}</span>
                <Badge variant="outline">{riskMetrics.dataSubjectRequests?.completed || 0} completed</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Security Incidents</span>
              <div className="flex items-center space-x-2">
                <span className="font-medium">{riskMetrics.incidents?.total || 0}</span>
                <Badge variant={riskMetrics.incidents?.critical > 0 ? 'destructive' : 'secondary'}>
                  {riskMetrics.incidents?.critical || 0} critical
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Audit Findings</span>
              <div className="flex items-center space-x-2">
                <span className="font-medium">{riskMetrics.findings?.total || 0}</span>
                <Badge variant={riskMetrics.findings?.high > 0 ? 'destructive' : 'secondary'}>
                  {riskMetrics.findings?.high || 0} high risk
                </Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Control Effectiveness</span>
              <div className="flex items-center space-x-2">
                <span className="font-medium">{riskMetrics.controls?.effective || 0}%</span>
                <Progress value={riskMetrics.controls?.effective || 0} className="w-20 h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50">
                  <div className={`p-2 rounded-full ${
                    activity.type === 'assessment' ? 'bg-blue-100' :
                    activity.type === 'finding' ? 'bg-red-100' :
                    activity.type === 'remediation' ? 'bg-green-100' :
                    'bg-gray-100'
                  }`}>
                    {activity.type === 'assessment' && <FileText className="h-4 w-4 text-blue-600" />}
                    {activity.type === 'finding' && <AlertTriangle className="h-4 w-4 text-red-600" />}
                    {activity.type === 'remediation' && <CheckCircle className="h-4 w-4 text-green-600" />}
                    {activity.type === 'update' && <Eye className="h-4 w-4 text-gray-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.description}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {activity.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Assessments and Deadlines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Upcoming Assessments and Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {frameworkScores.map((framework) => {
              const daysUntilAssessment = Math.ceil(
                (new Date(framework.nextAssessment).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <Card key={framework.framework} className={
                  daysUntilAssessment <= 30 ? 'border-red-200 bg-red-50' :
                  daysUntilAssessment <= 60 ? 'border-yellow-200 bg-yellow-50' :
                  'border-green-200 bg-green-50'
                }>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{framework.framework}</span>
                      <Badge variant={
                        daysUntilAssessment <= 30 ? 'destructive' :
                        daysUntilAssessment <= 60 ? 'secondary' :
                        'default'
                      }>
                        {daysUntilAssessment} days
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      Next assessment: {framework.nextAssessment.toLocaleDateString()}
                    </p>
                    <Button size="sm" variant="outline" className="w-full">
                      <Calendar className="h-3 w-3 mr-1" />
                      Schedule
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Health Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Compliance Health Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className={`text-3xl font-bold ${getScoreColor(metrics.overallScore)}`}>
                {metrics.overallScore}%
              </div>
              <p className="text-sm text-gray-600 mt-1">Overall Compliance Score</p>
              <Progress value={metrics.overallScore} className="mt-2" />
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {metrics.criticalIssues}
              </div>
              <p className="text-sm text-gray-600 mt-1">Critical Issues</p>
              <Badge variant="destructive" className="mt-2">
                Immediate Action Required
              </Badge>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {metrics.complianceFrameworks.length}
              </div>
              <p className="text-sm text-gray-600 mt-1">Active Frameworks</p>
              <Badge variant="secondary" className="mt-2">
                Fully Operational
              </Badge>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Recommendations</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Address {metrics.criticalIssues} critical compliance issues</li>
              <li>• Complete {metrics.pendingActions} pending remediation actions</li>
              <li>• Schedule upcoming assessments within the next 30 days</li>
              <li>• Review and update compliance policies</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};