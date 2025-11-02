import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { 
  TrendingUp, 
  AlertTriangle, 
  Shield, 
  Database,
  Cloud,
  Users,
  Zap,
  Clock,
  CheckCircle,
  XCircle,
  Info,
  ArrowRight,
  GitCommit,
  Activity,
  BarChart3,
  Target,
  Network
} from 'lucide-react';
import { format } from 'date-fns';

interface ImpactAnalysisProps {
  entityType: string;
  entityId?: string;
  onAnalysisComplete?: (analysis: ImpactAnalysisResult) => void;
}

interface ImpactAnalysisResult {
  overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedComponents: ComponentImpact[];
  dependencyAnalysis: DependencyImpact[];
  performanceImpact: PerformanceImpact;
  securityImpact: SecurityImpact;
  businessImpact: BusinessImpact;
  mitigationPlan: MitigationStep[];
  recommendations: Recommendation[];
  estimatedRecoveryTime: number;
}

interface ComponentImpact {
  id: string;
  name: string;
  type: 'database' | 'api' | 'frontend' | 'backend' | 'service' | 'report';
  impactLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  affectedRecords: number;
  affectedUsers: number;
  downtimeRisk: number;
  dependencies: string[];
  mitigation: string[];
}

interface DependencyImpact {
  component: string;
  dependency: string;
  impactType: 'direct' | 'transitive' | 'cascading';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  probability: number;
  description: string;
}

interface PerformanceImpact {
  queryPerformance: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedQueries: number;
    estimatedSlowdown: number;
  };
  memoryUsage: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    additionalMemory: number; // MB
  };
  throughput: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    throughputChange: number; // percentage
  };
}

interface SecurityImpact {
  vulnerabilityChanges: Array<{
    type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
  }>;
  accessControlChanges: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedPermissions: number;
  };
  dataExposure: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    riskLevel: string;
  };
}

interface BusinessImpact {
  revenueImpact: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    estimatedLoss: number;
    duration: number; // hours
  };
  userExperience: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    affectedUsers: number;
    satisfactionChange: number; // percentage
  };
  operational: {
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
    supportTickets: number;
    maintenanceOverhead: number;
  };
}

interface MitigationStep {
  id: string;
  phase: 'pre' | 'during' | 'post';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  estimatedTime: number; // minutes
  responsible: string;
  dependencies: string[];
  status: 'pending' | 'in-progress' | 'completed';
}

interface Recommendation {
  id: string;
  category: 'performance' | 'security' | 'reliability' | 'cost';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  impact: string;
  effort: 'LOW' | 'MEDIUM' | 'HIGH';
  roi: number; // return on investment
}

const ImpactAnalysis: React.FC<ImpactAnalysisProps> = ({
  entityType,
  entityId,
  onAnalysisComplete
}) => {
  const [analysisType, setAnalysisType] = useState<'manual' | 'scheduled' | 'realtime'>('manual');
  const [targetVersion, setTargetVersion] = useState<string>('');
  const [changeDescription, setChangeDescription] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<ImpactAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState<string>('');
  const [availableVersions, setAvailableVersions] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>('overview');

  useEffect(() => {
    loadAvailableVersions();
  }, [entityType, entityId]);

  const loadAvailableVersions = async () => {
    try {
      // Mock versions
      const versions = [
        'v2.1.0',
        'v2.0.5', 
        'v2.0.4',
        'v2.0.3',
        'v1.9.8'
      ];
      setAvailableVersions(versions);
      setTargetVersion(versions[0]);
    } catch (error) {
      console.error('Failed to load versions:', error);
    }
  };

  const runImpactAnalysis = async () => {
    if (!targetVersion || !changeDescription.trim()) {
      alert('Please provide both target version and change description');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setCurrentPhase('Initializing analysis...');

    try {
      // Simulate analysis phases
      const phases = [
        { name: 'Scanning dependencies', duration: 2000 },
        { name: 'Analyzing component impact', duration: 3000 },
        { name: 'Evaluating performance impact', duration: 2500 },
        { name: 'Assessing security implications', duration: 2000 },
        { name: 'Calculating business impact', duration: 1500 },
        { name: 'Generating recommendations', duration: 1000 }
      ];

      let progress = 0;
      for (let i = 0; i < phases.length; i++) {
        setCurrentPhase(phases[i].name);
        await new Promise(resolve => setTimeout(resolve, phases[i].duration));
        
        progress = ((i + 1) / phases.length) * 100;
        setAnalysisProgress(progress);
      }

      // Generate mock analysis result
      const result = generateMockAnalysis();
      setAnalysisResult(result);
      onAnalysisComplete?.(result);

      setCurrentPhase('Analysis completed');
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Impact analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateMockAnalysis = (): ImpactAnalysisResult => {
    return {
      overallRisk: 'MEDIUM',
      affectedComponents: [
        {
          id: 'db1',
          name: 'User Database',
          type: 'database',
          impactLevel: 'HIGH',
          affectedRecords: 125000,
          affectedUsers: 85000,
          downtimeRisk: 0.3,
          dependencies: ['user_service', 'auth_service', 'profile_service'],
          mitigation: ['Implement blue-green deployment', 'Prepare rollback script']
        },
        {
          id: 'api1',
          name: 'User API',
          type: 'api',
          impactLevel: 'MEDIUM',
          affectedRecords: 125000,
          affectedUsers: 85000,
          downtimeRisk: 0.15,
          dependencies: ['user_database', 'cache_service'],
          mitigation: ['API versioning', 'Gradual rollout']
        },
        {
          id: 'fe1',
          name: 'User Dashboard',
          type: 'frontend',
          impactLevel: 'LOW',
          affectedRecords: 0,
          affectedUsers: 25000,
          downtimeRisk: 0.05,
          dependencies: ['user_api', 'analytics_service'],
          mitigation: ['Client-side fallbacks', 'Feature flags']
        }
      ],
      dependencyAnalysis: [
        {
          component: 'User Database',
          dependency: 'Analytics Service',
          impactType: 'transitive',
          severity: 'MEDIUM',
          probability: 0.4,
          description: 'Schema changes may affect analytics queries'
        },
        {
          component: 'User API',
          dependency: 'Cache Service',
          impactType: 'direct',
          severity: 'LOW',
          probability: 0.8,
          description: 'Cache invalidation required'
        }
      ],
      performanceImpact: {
        queryPerformance: {
          impact: 'MEDIUM',
          affectedQueries: 45,
          estimatedSlowdown: 15
        },
        memoryUsage: {
          impact: 'LOW',
          additionalMemory: 250
        },
        throughput: {
          impact: 'LOW',
          throughputChange: -5
        }
      },
      securityImpact: {
        vulnerabilityChanges: [
          {
            type: 'SQL Injection',
            severity: 'LOW',
            description: 'Input validation improved'
          }
        ],
        accessControlChanges: {
          impact: 'LOW',
          affectedPermissions: 12
        },
        dataExposure: {
          impact: 'LOW',
          riskLevel: 'REDUCED'
        }
      },
      businessImpact: {
        revenueImpact: {
          impact: 'MEDIUM',
          estimatedLoss: 50000,
          duration: 2
        },
        userExperience: {
          impact: 'LOW',
          affectedUsers: 85000,
          satisfactionChange: -2
        },
        operational: {
          impact: 'MEDIUM',
          supportTickets: 25,
          maintenanceOverhead: 30
        }
      },
      mitigationPlan: [
        {
          id: 'step1',
          phase: 'pre',
          priority: 'CRITICAL',
          description: 'Create full system backup',
          estimatedTime: 60,
          responsible: 'DevOps Team',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'step2',
          phase: 'pre',
          priority: 'HIGH',
          description: 'Notify stakeholders and customers',
          estimatedTime: 30,
          responsible: 'Product Manager',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'step3',
          phase: 'during',
          priority: 'HIGH',
          description: 'Monitor system metrics during deployment',
          estimatedTime: 120,
          responsible: 'Operations Team',
          dependencies: [],
          status: 'pending'
        },
        {
          id: 'step4',
          phase: 'post',
          priority: 'MEDIUM',
          description: 'Verify all functionality post-deployment',
          estimatedTime: 90,
          responsible: 'QA Team',
          dependencies: [],
          status: 'pending'
        }
      ],
      recommendations: [
        {
          id: 'rec1',
          category: 'performance',
          priority: 'HIGH',
          title: 'Optimize Database Queries',
          description: 'Add indexes for frequently queried fields',
          impact: 'Reduce query time by 40%',
          effort: 'MEDIUM',
          roi: 85
        },
        {
          id: 'rec2',
          category: 'reliability',
          priority: 'CRITICAL',
          title: 'Implement Circuit Breakers',
          description: 'Add circuit breaker pattern for external services',
          impact: 'Improve system resilience by 60%',
          effort: 'HIGH',
          roi: 95
        },
        {
          id: 'rec3',
          category: 'cost',
          priority: 'MEDIUM',
          title: 'Optimize Resource Usage',
          description: 'Right-size compute resources based on usage patterns',
          impact: 'Reduce infrastructure costs by 25%',
          effort: 'LOW',
          roi: 70
        }
      ],
      estimatedRecoveryTime: 180
    };
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'LOW': return 'text-green-600 bg-green-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'HIGH': return 'text-orange-600 bg-orange-100';
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getComponentIcon = (type: string) => {
    switch (type) {
      case 'database': return <Database className="h-4 w-4" />;
      case 'api': return <Cloud className="h-4 w-4" />;
      case 'frontend': return <Users className="h-4 w-4" />;
      case 'backend': return <Zap className="h-4 w-4" />;
      case 'service': return <Activity className="h-4 w-4" />;
      case 'report': return <BarChart3 className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Change Impact Analysis</span>
            {analysisResult && (
              <Badge className={getRiskColor(analysisResult.overallRisk)}>
                {analysisResult.overallRisk} Risk
              </Badge>
            )}
          </CardTitle>
          <CardDescription>
            Comprehensive analysis of change impact on system components, dependencies, and business operations
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Analysis Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Analysis Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Analysis Type</Label>
              <Select value={analysisType} onValueChange={(v) => setAnalysisType(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual Analysis</SelectItem>
                  <SelectItem value="scheduled">Scheduled Analysis</SelectItem>
                  <SelectItem value="realtime">Real-time Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Target Version</Label>
              <Select value={targetVersion} onValueChange={setTargetVersion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableVersions.map((version) => (
                    <SelectItem key={version} value={version}>
                      {version}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button 
                onClick={runImpactAnalysis}
                disabled={isAnalyzing || !targetVersion || !changeDescription.trim()}
                className="w-full"
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Run Analysis
                  </>
                )}
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="change-description">Change Description</Label>
            <Textarea
              id="change-description"
              value={changeDescription}
              onChange={(e) => setChangeDescription(e.target.value)}
              placeholder="Describe the changes you want to analyze impact for..."
              rows={3}
            />
          </div>

          {/* Analysis Progress */}
          {isAnalyzing && (
            <div className="space-y-2 p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span>{currentPhase}</span>
                <span>{Math.round(analysisProgress)}%</span>
              </div>
              <Progress value={analysisProgress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisResult && (
        <>
          {/* Overall Risk Assessment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Risk Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(analysisResult.overallRisk)}`}>
                    {analysisResult.overallRisk}
                  </div>
                  <div className="text-sm text-gray-500 mt-2">Overall Risk</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {analysisResult.affectedComponents.length}
                  </div>
                  <div className="text-sm text-gray-500 mt-2">Affected Components</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {Math.round(analysisResult.estimatedRecoveryTime / 60)}h
                  </div>
                  <div className="text-sm text-gray-500 mt-2">Recovery Time</div>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    ${(analysisResult.businessImpact.revenueImpact.estimatedLoss / 1000).toFixed(0)}K
                  </div>
                  <div className="text-sm text-gray-500 mt-2">Est. Revenue Impact</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Analysis Tabs */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="components">Components</TabsTrigger>
              <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
              <TabsTrigger value="business">Business</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Security Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>Security Impact</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Vulnerability Changes</span>
                        <Badge className={getRiskColor(analysisResult.securityImpact.vulnerabilityChanges[0]?.severity || 'LOW')}>
                          {analysisResult.securityImpact.vulnerabilityChanges[0]?.severity || 'None'}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Access Control</span>
                        <Badge variant="outline">{analysisResult.securityImpact.accessControlChanges.impact}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Data Exposure</span>
                        <Badge variant="outline">{analysisResult.securityImpact.dataExposure.riskLevel}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Performance Impact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="h-4 w-4" />
                      <span>Performance Impact</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Query Performance</span>
                          <span className={getRiskColor(analysisResult.performanceImpact.queryPerformance.impact)}>
                            {analysisResult.performanceImpact.queryPerformance.impact}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {analysisResult.performanceImpact.queryPerformance.affectedQueries} queries affected
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Memory Usage</span>
                          <span className={getRiskColor(analysisResult.performanceImpact.memoryUsage.impact)}>
                            {analysisResult.performanceImpact.memoryUsage.impact}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          +{analysisResult.performanceImpact.memoryUsage.additionalMemory}MB additional
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                  <CardDescription>
                    Prioritized recommendations to minimize impact and improve system resilience
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {analysisResult.recommendations.map((rec) => (
                        <div key={rec.id} className="p-3 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{rec.title}</span>
                                <Badge variant="outline">{rec.category}</Badge>
                                <Badge className={getRiskColor(rec.priority)}>
                                  {rec.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                              <div className="text-xs text-gray-500 mt-2">
                                Impact: {rec.impact} • Effort: {rec.effort} • ROI: {rec.roi}%
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="components" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Affected Components</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {analysisResult.affectedComponents.map((component) => (
                        <div key={component.id} className="p-4 border rounded-lg">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              {getComponentIcon(component.type)}
                              <span className="font-medium">{component.name}</span>
                              <Badge className={getRiskColor(component.impactLevel)}>
                                {component.impactLevel}
                              </Badge>
                            </div>
                            <Badge variant="outline">{component.type}</Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="text-gray-500">Affected Records</div>
                              <div className="font-mono">{component.affectedRecords.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Affected Users</div>
                              <div className="font-mono">{component.affectedUsers.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Downtime Risk</div>
                              <div className="font-mono">{Math.round(component.downtimeRisk * 100)}%</div>
                            </div>
                            <div>
                              <div className="text-gray-500">Dependencies</div>
                              <div className="font-mono">{component.dependencies.length}</div>
                            </div>
                          </div>
                          
                          {component.mitigation.length > 0 && (
                            <div className="mt-3">
                              <div className="text-sm text-gray-500 mb-1">Mitigation Strategies</div>
                              <ul className="text-xs space-y-1">
                                {component.mitigation.map((strategy, index) => (
                                  <li key={index} className="flex items-center space-x-1">
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    <span>{strategy}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="dependencies" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Dependency Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {analysisResult.dependencyAnalysis.map((dep, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Network className="h-4 w-4 text-blue-500" />
                              <span className="font-medium">{dep.component}</span>
                              <ArrowRight className="h-3 w-3 text-gray-400" />
                              <span>{dep.dependency}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{dep.impactType}</Badge>
                              <Badge className={getRiskColor(dep.severity)}>
                                {dep.severity}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{dep.description}</p>
                          <div className="text-xs text-gray-500 mt-1">
                            Probability: {Math.round(dep.probability * 100)}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Query Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.performanceImpact.queryPerformance.impact)}>
                          {analysisResult.performanceImpact.queryPerformance.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.performanceImpact.queryPerformance.affectedQueries} queries affected
                      </div>
                      <div className="text-sm text-gray-500">
                        ~{analysisResult.performanceImpact.queryPerformance.estimatedSlowdown}% slowdown
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Memory Usage</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.performanceImpact.memoryUsage.impact)}>
                          {analysisResult.performanceImpact.memoryUsage.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        +{analysisResult.performanceImpact.memoryUsage.additionalMemory}MB additional
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Throughput</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.performanceImpact.throughput.impact)}>
                          {analysisResult.performanceImpact.throughput.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.performanceImpact.throughput.throughputChange > 0 ? '+' : ''}
                        {analysisResult.performanceImpact.throughput.throughputChange}% change
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="business" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Revenue Impact</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.businessImpact.revenueImpact.impact)}>
                          {analysisResult.businessImpact.revenueImpact.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        ${analysisResult.businessImpact.revenueImpact.estimatedLoss.toLocaleString()} estimated loss
                      </div>
                      <div className="text-sm text-gray-500">
                        Duration: {analysisResult.businessImpact.revenueImpact.duration}h
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">User Experience</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.businessImpact.userExperience.impact)}>
                          {analysisResult.businessImpact.userExperience.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.businessImpact.userExperience.affectedUsers.toLocaleString()} users affected
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.businessImpact.userExperience.satisfactionChange}% satisfaction change
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Operational Impact</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Impact Level</span>
                        <Badge className={getRiskColor(analysisResult.businessImpact.operational.impact)}>
                          {analysisResult.businessImpact.operational.impact}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.businessImpact.operational.supportTickets} support tickets
                      </div>
                      <div className="text-sm text-gray-500">
                        {analysisResult.businessImpact.operational.maintenanceOverhead}% overhead increase
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Mitigation Plan */}
          <Card>
            <CardHeader>
              <CardTitle>Mitigation Plan</CardTitle>
              <CardDescription>
                Step-by-step plan to minimize impact during and after deployment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {analysisResult.mitigationPlan.map((step) => (
                    <div key={step.id} className="p-3 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <Badge variant="outline">{step.phase}</Badge>
                            <Badge className={getRiskColor(step.priority)}>
                              {step.priority}
                            </Badge>
                            <span className="text-sm text-gray-500">{step.estimatedTime}min</span>
                          </div>
                          <p className="text-sm">{step.description}</p>
                          <div className="text-xs text-gray-500 mt-1">
                            Responsible: {step.responsible}
                          </div>
                        </div>
                        <div className={`w-3 h-3 rounded-full ${
                          step.status === 'completed' ? 'bg-green-500' :
                          step.status === 'in-progress' ? 'bg-yellow-500' :
                          'bg-gray-300'
                        }`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default ImpactAnalysis;